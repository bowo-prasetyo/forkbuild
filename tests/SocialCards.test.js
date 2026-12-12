import { readFileSync, readdirSync } from 'node:fs';
import { SOURCE_LOCALE, findLocale } from '../ui/i18n/locales.js';
import { CARDS_MANIFEST, CARD_HEIGHT, CARD_WIDTH, cardAlt, cardText, cardTextHash, socialCardFile } from '../scripts/socialCards.mjs';
import { buildSearchPages, languagePageLocales, searchLocales, siteUrlOf } from '../scripts/languagePages.mjs';
import { buildGuidePages } from '../scripts/guidePages.mjs';
import { assert } from './support/Assert.js';

// The link-preview cards, one for each language (scripts/socialCards.mjs,
// drawn by scripts/brand-icons.mjs), and the pages that show them.

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url));
const html = read('index.html').toString('utf8');
const SITE = siteUrlOf(html);
const metaOf = (page, name) => page.match(new RegExp(`<meta property="${name}" content="([^"]*)">`))?.[1];
const unescape = (text) => text.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// Every language has its card: a PNG the size the pages say, drawn with the
// words its messages say now.
{
    const manifest = JSON.parse(read(CARDS_MANIFEST).toString('utf8'));
    assert(JSON.stringify(Object.keys(manifest).sort()) === JSON.stringify(searchLocales().map((locale) => locale.code).sort()),
        `${CARDS_MANIFEST} lists every shipped language's card and no other (${Object.keys(manifest)})`);
    for (const locale of searchLocales()) {
        const file = socialCardFile(locale.code);
        const png = read(file);
        assert(png.subarray(1, 4).toString('ascii') === 'PNG' && png.readUInt32BE(16) === CARD_WIDTH && png.readUInt32BE(20) === CARD_HEIGHT,
            `${file} is a ${CARD_WIDTH} × ${CARD_HEIGHT} PNG`);
        const messages = await locale.loadMessages();
        assert(manifest[locale.code].file === file && manifest[locale.code].text === cardTextHash(messages),
            `${file} shows ${locale.code}'s Home heading, lead and tagline as they are now; draw the cards again: node scripts/brand-icons.mjs`);
        const alt = cardAlt(messages);
        assert(alt.includes(cardText(messages).title) && !alt.includes('{'), `${locale.code}'s card is described in its language, with its heading (${alt})`);
    }
    const cards = readdirSync(new URL('../assets/social/', import.meta.url)).filter((name) => name.endsWith('.png'));
    assert(cards.length === searchLocales().length, `no card is left for a language that doesn't ship (${cards.join(', ')})`);
    assert(socialCardFile(SOURCE_LOCALE) === 'assets/social/forkbuild-card.png', 'English\'s card keeps the address other places point at');
    console.log(`✓ ${searchLocales().length} cards, each ${CARD_WIDTH} × ${CARD_HEIGHT}, drawn with its language's words as they are now`);
}

// Every page shows its language's card and describes it in that language:
// index.html in the repository, the built app pages and the guide's pages.
{
    const english = await findLocale(SOURCE_LOCALE).loadMessages();
    assert(metaOf(html, 'og:image') === SITE + socialCardFile(SOURCE_LOCALE) && unescape(metaOf(html, 'og:image:alt')) === cardAlt(english),
        'index.html shows English\'s card, described as English\'s messages describe it');
    const pages = await buildSearchPages(html);
    for (const locale of searchLocales()) {
        const page = pages.get(locale.code === SOURCE_LOCALE ? 'index.html' : `${locale.code}/index.html`);
        const messages = await locale.loadMessages();
        assert(metaOf(page, 'og:image') === SITE + socialCardFile(locale.code), `${locale.code}'s page shows its own card`);
        assert(unescape(metaOf(page, 'og:image:alt')) === cardAlt(messages), `${locale.code}'s page describes its card in its language`);
    }
    const files = ['docs/user/README.md', 'docs/user/FAQ.md', 'docs/user/ja/README.md', 'docs/user/ja/FAQ.md'];
    const guide = await buildGuidePages({ files, read: (file) => read(file).toString('utf8'), siteUrl: SITE, stylesheet: 'bundle/guide.css' });
    const ja = guide.files.get('ja/guide/faq/index.html');
    assert(metaOf(ja, 'og:image') === SITE + socialCardFile('ja') && unescape(metaOf(ja, 'og:image:alt')) === cardAlt(await findLocale('ja').loadMessages())
        && metaOf(ja, 'og:image:width') === String(CARD_WIDTH) && metaOf(ja, 'og:image:height') === String(CARD_HEIGHT), 'a Japanese guide page shows the Japanese card, its size and description');
    assert(metaOf(guide.files.get('guide/faq/index.html'), 'og:image') === SITE + socialCardFile(SOURCE_LOCALE), 'an English guide page shows English\'s card');
    assert(languagePageLocales().every((locale) => socialCardFile(locale.code) !== socialCardFile(SOURCE_LOCALE)), 'each translation has a card of its own');
    console.log('✓ index.html, each language page and each guide page show their language\'s card, described in that language');
}
