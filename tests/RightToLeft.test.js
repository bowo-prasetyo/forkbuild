import { readFileSync, readdirSync } from 'node:fs';
import { LOCALES, PSEUDO_RTL_LOCALE, findLocale, negotiateLocale } from '../ui/i18n/locales.js';
import { pseudoMirror } from '../ui/i18n/pseudoLocalize.js';
import { applyDocumentLanguage, inlineGlyph, isRightToLeft, plainDisplayText, plainText, readingArrowKey, setAppLocale, t } from '../ui/i18n/i18n.js';
import { Translator } from '../ui/i18n/Translator.js';
import { runsAgainst } from '../core/app/TextDirection.js';
import { message } from '../core/app/Message.js';
import { videoDescription } from '../ui/components/buildVideo/buildVideoText.js';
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
    assert(negotiateLocale(null, ['ar-XB']) === 'ar', 'it is never chosen from the browser: Arabic, which ships, is chosen instead');
    assert(negotiateLocale(null, ['he']) === 'en', 'nor for another right-to-left language the app does not ship');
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

// 7. A name or title filled into a sentence that runs the other way from the
// language is isolated (U+2068 … U+2069), so it can't pull the sentence out
// of order; one that runs the same way gets no extra characters.
{
    const FSI = '\u2068';
    const PDI = '\u2069';
    const messages = { by: 'By {author}', count: 'By {author}, {count} bricks', remix: 'Remix of {title}', names: 'With {names}', nested: 'Seen: {what}' };
    const english = new Translator({ locale: 'en', messages });
    const arabic = new Translator({ locale: 'ar', intlLocale: 'en', direction: 'rtl', messages });
    assert(english.translate('by', { author: 'Sam' }) === 'By Sam', 'an English name in English stays as it is');
    assert(english.translate('by', { author: 'سامي' }) === `By ${FSI}سامي${PDI}`, 'an Arabic name in English is isolated');
    assert(arabic.translate('remix', { title: 'My house!' }) === `Remix of ${FSI}My house!${PDI}`, 'an English title in a right-to-left language is isolated');
    assert(arabic.translate('by', { author: 'سامي' }) === 'By سامي', 'an Arabic name in Arabic stays as it is');
    assert(arabic.translate('count', { author: 'سامي', count: 3 }) === 'By سامي, 3 bricks', 'numbers are never isolated');
    assert(arabic.translate('remix', { title: 'build-2026-12-13' }) === `Remix of ${FSI}build-2026-12-13${PDI}`, 'Latin build identifiers stay together inside Arabic sentences');
    assert(arabic.translate('remix', { title: 'https://example.com/world/abc?x=1' }) === `Remix of ${FSI}https://example.com/world/abc?x=1${PDI}`, 'URLs stay in their natural direction inside Arabic sentences');
    assert(arabic.translate('names', { names: ['Sam', 'سامي'] }) === `With ${FSI}Sam${PDI}, سامي`, 'each name in a list on its own');
    assert(english.translate('nested', { what: message('remix', { title: 'بيتي' }) }) === `Seen: Remix of ${FSI}بيتي${PDI}`, 'a message filled in is the language\'s own; only what it fills in is isolated');
    assert(arabic.translate('remix', { title: 'My house!' }, { isolate: false }) === 'Remix of My house!', '{ isolate: false } leaves the marks out');
    assert(runsAgainst('Hello', 'rtl') && runsAgainst('مرحبا', 'ltr') && !runsAgainst('Hello 3', 'ltr') && !runsAgainst('42 !', 'rtl'), 'runsAgainst() goes by the letters');
    console.log('✓ 7. Text filled in that runs against the language is isolated, and only then');
}

// 8. Text that is saved or leaves the app has no marks: plainText(), a
// remix's title (ui/main.js) and a video's description to paste elsewhere.
{
    await setAppLocale(PSEUDO_RTL_LOCALE);
    const shown = t('document.forkOf', { title: 'My house!' });
    assert(shown.includes('\u2068My house!\u2069'), 'on screen, an English title in the right-to-left pseudo-locale is isolated');
    assert(!/[\u2066-\u2069]/.test(plainText('document.forkOf', { title: 'My house!' })), 'plainText() leaves the marks out');
    assert(!/[\u2066-\u2069]/.test(plainDisplayText(message('document.copyOf', { title: 'My house!' }))), 'and so does plainDisplayText()');
    const main = read('ui/main.js');
    assert(/forkOf: \(title\) => plainText\('document\.forkOf'/.test(main) && /copyOf: \(title\) => plainText\('document\.copyOf'/.test(main), 'a remix\'s and a copy\'s saved titles are plain');
    const described = videoDescription({ author: 'Sam', builtWith: [{ name: 'Ana' }], license: { id: 'CC-BY-4.0' }, tags: [] }, { name: 'My house!', buildUrl: 'https://example.com/b', shape: 'wide' });
    assert(!/[\u2066-\u2069]/.test(described.title + described.text), `a video's title and description to paste elsewhere are plain (${JSON.stringify(described.title)})`);
    await setAppLocale('en');
    console.log('✓ 8. Saved and pasted text has no direction marks');
}

// 9. Where the app shows a title or a name people wrote, it is in a <bdi>, so
// it keeps its own direction (SVG text, which can't hold one, aside).
{
    const SVG_ONLY = new Set(['ui/components/WorldMapPanel.js']);
    const shown = /\{\{\s*[a-zA-Z_.?]*\.(title|author|authorName|displayName|username|ownerName|placeName|worldTitle)\s*\}\}/g;
    const problems = [];
    for (const file of filesIn('ui', '.js').filter((name) => !SVG_ONLY.has(name) && !name.startsWith('ui/i18n/'))) {
        read(file).split('\n').forEach((line, index) => {
            for (const match of line.matchAll(shown)) {
                const before = line.slice(0, match.index);
                const after = line.slice(match.index + match[0].length);
                if (!(before.endsWith('<bdi>') && after.startsWith('</bdi>'))) problems.push(`${file}:${index + 1}: ${match[0]}`);
            }
        });
    }
    assert(problems.length === 0, `titles and names people wrote are shown in a <bdi>:\n${problems.join('\n')}`);
    const direction = read('css/main/direction.css');
    assert(/input,\s*textarea,[^{]*\{\s*unicode-bidi: plaintext;/.test(direction), 'fields, descriptions, comments and chat take their own direction (css/main/direction.css)');
    console.log('✓ 9. Titles and names are in a <bdi>; fields and longer text take their own direction');
}

// 10. The touch pad is laid out left to right in every language, and what
// sits over its joystick and its buttons follows it on a right-to-left page.
{
    const touch = read('css/main/touch-and-compact.css');
    assert(/\.touch-pad \{[^}]*direction: ltr; \/\* physical:/.test(touch), 'the touch pad is left to right, and says why');
    assert(/\.touch-pad-btn \{[^}]*unicode-bidi: plaintext;/.test(touch), 'its buttons\' labels keep their own direction');
    assert(/:root\[dir="rtl"\] \.world-view-walk-toggle \{\s*inset-inline-start: auto;\s*inset-inline-end: 1rem;/.test(touch), 'the Walk toggle stays over the joystick');
    assert(/:root\[dir="rtl"\] \.world-view-sound \{\s*inset-inline-end: auto;\s*inset-inline-start: 1\.5rem;/.test(touch), 'the sound control stays over the buttons');
    const pad = read('ui/components/TouchMovementPad.js');
    assert(!pad.includes('inlineGlyph'), 'its glyphs aren\'t mirrored');
    console.log('✓ 10. The touch pad keeps its joystick on the left');
}
