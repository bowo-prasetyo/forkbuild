import { readFileSync, readdirSync } from 'node:fs';
import { LOCALES, PSEUDO_RTL_LOCALE, findLocale, negotiateLocale } from '../ui/i18n/locales.js';
import { pseudoMirror } from '../ui/i18n/pseudoLocalize.js';
import { applyDocumentLanguage, inlineGlyph, isRightToLeft, readingArrowKey, setAppLocale, t } from '../ui/i18n/i18n.js';
import { endEdge, startEdge, textDirection } from '../renderer/canvasText.js';
import { gridNeighbor } from '../ui/components/BuildLibraryPanel.js';
import { assert } from './support/Assert.js';

// Right-to-left languages (docs/Translating.md, "Right to left"): the
// stylesheets say start and end, the right-to-left pseudo-locale mirrors the
// app, and glyphs, arrow keys and drawn text follow the language's direction.

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const filesIn = (dir, extension) => readdirSync(new URL(dir, root), { recursive: true })
    .filter((name) => name.endsWith(extension))
    .map((name) => `${dir}/${name}`);

// 1. No stylesheet says left or right, except on a line that says why it
// must ("/* physical: … */"): everything else mirrors with the language.
{
    const PHYSICAL = [
        [/(^|[\s{;])(left|right)\s*:/, 'left/right (use inset-inline-start/end)'],
        [/(margin|padding)-(left|right)\s*:/, 'margin/padding-left/right (use -inline-start/end)'],
        [/border-(left|right)(-[a-z]+)?\s*:/, 'border-left/right (use border-inline-start/end)'],
        [/border-(top|bottom)-(left|right)-radius\s*:/, 'a corner by left/right (use border-start-start-radius …)'],
        [/text-align\s*:\s*(left|right)/, 'text-align: left/right (use start/end)'],
        [/(float|clear)\s*:\s*(left|right)/, 'float/clear left/right (use inline-start/end)'],
        [/translateX\((?![^;]*--inline-sign)/, 'translateX without var(--inline-sign)'],
        [/content\s*:[^;]*['"][^'"]*[→←▸◂]/, 'an arrow drawn as content (use var(--forward-arrow) or var(--closed-marker))']
    ];
    // Four-value shorthands whose left differs from their right.
    const sides = (value) => value.replace(/!important/, '').trim().split(/\s+(?![^(]*\))/);
    const lopsided = (property, value) => {
        const parts = sides(value);
        if (parts.length !== 4) return false;
        return property === 'border-radius' ? parts[0] !== parts[1] || parts[2] !== parts[3] : parts[1] !== parts[3];
    };
    const problems = [];
    const files = ['css/main.css', 'css/embed.css', 'css/guide.css', ...filesIn('css/main', '.css')];
    for (const file of files) {
        let inComment = false;
        read(file).split('\n').forEach((raw, index) => {
            let line = raw;
            const allowed = /\/\*\s*physical:\s*\S/.test(line);
            if (inComment) {
                const end = line.indexOf('*/');
                if (end < 0) return;
                line = line.slice(end + 2);
                inComment = false;
            }
            line = line.replace(/\/\*.*?\*\//g, '');
            const open = line.indexOf('/*');
            if (open >= 0) {
                line = line.slice(0, open);
                inComment = true;
            }
            if (allowed) return;
            for (const [pattern, what] of PHYSICAL) {
                if (pattern.test(line)) problems.push(`${file}:${index + 1}: ${what}: ${raw.trim()}`);
            }
            const shorthand = line.match(/(?:^|[\s{;])(margin|padding|inset|border-radius|border-width)\s*:\s*([^;}]+)/);
            if (shorthand && lopsided(shorthand[1], shorthand[2])) {
                problems.push(`${file}:${index + 1}: a ${shorthand[1]} with different left and right (use -block and -inline): ${raw.trim()}`);
            }
        });
    }
    assert(problems.length === 0, `stylesheets say start and end, not left and right, or say why not:\n${problems.join('\n')}`);
    console.log('✓ 1. No stylesheet rule says left or right without a "physical:" reason');
}

// 2. Nor do styles set from the UI's JavaScript; a centred element's
// left: '50%' is the same either way.
{
    const problems = [];
    for (const file of filesIn('ui', '.js').filter((name) => !name.startsWith('ui/i18n/messages/'))) {
        read(file).split('\n').forEach((line, index) => {
            if (/\b(margin|padding|border)(Left|Right)\b\s*:/.test(line)
                || /textAlign\s*:\s*['"](left|right)/.test(line)
                || /[{,\s](left|right)\s*:\s*['"`](?!50%)/.test(line)
                || /\.style\.(left|right|marginLeft|marginRight|paddingLeft|paddingRight)\b/.test(line)) {
                problems.push(`${file}:${index + 1}: ${line.trim()}`);
            }
        });
    }
    assert(problems.length === 0, `inline styles say start and end (insetInlineStart, marginInlineStart, textAlign: 'start'):\n${problems.join('\n')}`);
    console.log('✓ 2. No inline style in ui/ says left or right');
}

// 3. The direction variables the stylesheets lean on exist both ways.
{
    const direction = read('css/main/direction.css');
    assert(/:root \{\s*--inline-sign: 1;\s*--forward-arrow: '→';\s*--closed-marker: '▸';\s*\}/.test(direction), 'left to right, --inline-sign is 1 and the glyphs point right');
    assert(/:root\[dir="rtl"\] \{\s*--inline-sign: -1;\s*--forward-arrow: '←';\s*--closed-marker: '◂';\s*\}/.test(direction), 'right to left, --inline-sign is -1 and the glyphs point left');
    console.log('✓ 3. --inline-sign, --forward-arrow and --closed-marker flip with the page');
}

// 4. The right-to-left pseudo-locale: English with every word in a
// right-to-left override, bracketed, placeholders untouched.
{
    const mirrored = pseudoMirror('Save {name}\'s 3 bricks');
    assert(mirrored === '⟦\u202ESave\u202C {name}\'\u202Es\u202C 3 \u202Ebricks\u202C⟧', `every word is right to left, placeholders and numbers stay (${JSON.stringify(mirrored)})`);
    assert(pseudoMirror('🔔') === '⟦🔔⟧', 'nothing to mirror without letters');
    const locale = findLocale(PSEUDO_RTL_LOCALE);
    assert(locale && locale.dir === 'rtl' && locale.pseudo && locale.intlLocale === 'en', 'ar-XB is a right-to-left pseudo-locale that formats as English');
    assert(LOCALES.filter((entry) => entry.pseudo).length === 2, 'two pseudo-locales are offered under For translators');
    assert(negotiateLocale(null, ['ar', 'ar-XB']) === 'en', 'it is never chosen from the browser, not even for Arabic');
    assert(negotiateLocale(PSEUDO_RTL_LOCALE, ['en']) === PSEUDO_RTL_LOCALE, 'it can be chosen');
    console.log('✓ 4. The right-to-left pseudo-locale mirrors every word and is only chosen by hand');
}

// 5. Chosen, it marks the page right to left, mirrors the app's own glyphs
// and turns Left and Right round for lists; English leaves all of it alone.
{
    await setAppLocale(PSEUDO_RTL_LOCALE);
    const doc = { documentElement: { lang: '', dir: '' } };
    applyDocumentLanguage(doc);
    assert(doc.documentElement.dir === 'rtl' && doc.documentElement.lang === 'en', `the page is marked right to left (${JSON.stringify(doc.documentElement)})`);
    assert(isRightToLeft(), 'isRightToLeft() says so');
    assert(t('app.nav.home') === pseudoMirror('Home'), 'text comes from the right-to-left pseudo-locale');
    assert(inlineGlyph('▸') === '◂' && inlineGlyph('→') === '←' && inlineGlyph('↶') === '↷' && inlineGlyph('›') === '‹', 'glyphs along the line are mirrored');
    assert(inlineGlyph('▾') === '▾' && inlineGlyph('✕') === '✕', 'others stay');
    assert(readingArrowKey('ArrowLeft') === 'ArrowRight' && readingArrowKey('ArrowRight') === 'ArrowLeft', 'Left steps forward, Right back');
    assert(readingArrowKey('ArrowUp') === 'ArrowUp' && readingArrowKey('Home') === 'Home', 'Up, Down and the rest stay');
    const groups = [['a', 'b', 'c']];
    assert(gridNeighbor(groups, 'b', readingArrowKey('ArrowLeft')) === 'c', 'in the brick grid, Left goes to the next tile, drawn on its left');

    await setAppLocale('en');
    applyDocumentLanguage(doc);
    assert(doc.documentElement.dir === 'ltr' && !isRightToLeft(), 'English is left to right');
    assert(inlineGlyph('▸') === '▸' && readingArrowKey('ArrowLeft') === 'ArrowLeft', 'and leaves glyphs and keys as they are');
    assert(gridNeighbor(groups, 'b', readingArrowKey('ArrowLeft')) === 'a', 'Left goes to the previous tile');
    console.log('✓ 5. Right to left, the page, its glyphs and its arrow keys follow the language');
}

// 6. Drawn text: each string in its own direction, hung from the edge the
// page's language starts at.
{
    assert(textDirection('My house!') === 'ltr', 'English is left to right');
    assert(textDirection('بيتي!') === 'rtl' && textDirection('הבית שלי') === 'rtl', 'Arabic and Hebrew are right to left');
    assert(textDirection('3 بيوت') === 'rtl', 'by the first letter, not the first character');
    assert(textDirection('123', 'rtl') === 'rtl' && textDirection('', 'ltr') === 'ltr', 'with no letters, the fallback');
    assert(textDirection(pseudoMirror('Hello')) === 'rtl', 'a right-to-left override counts as right to left');
    assert(startEdge('rtl') === 'right' && endEdge('rtl') === 'left' && startEdge('ltr') === 'left' && endEdge('ltr') === 'right', 'a line starts on the right right to left');
    console.log('✓ 6. Text drawn into a canvas takes its own direction');
}
