import { readFileSync } from 'node:fs';
import { SOURCE_LOCALE, findLocale } from '../ui/i18n/locales.js';
import {
    OPEN_GRAPH_LOCALES, buildSearchPages, introOf, languagePageLocales, pageText, renderIntro, renderPage,
    renderRobots, renderSitemap, searchLocales, siteUrlOf
} from '../scripts/languagePages.mjs';
import { LANGUAGE_PAGE_META, appAddress, languagePageAddress, languagePageLocale, reloadApp, startPreference, suggestedLanguages } from '../ui/i18n/languagePage.js';
import { assert } from './support/Assert.js';

// What the published site gives search engines in every language
// (scripts/languagePages.mjs) and how a language page's language reaches the
// app (ui/i18n/languagePage.js). tests/run-bundle.mjs opens the pages it
// builds in Chromium.

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const SITE = 'https://bowo-prasetyo.github.io/forkbuild/';

const english = await findLocale(SOURCE_LOCALE).loadMessages();
const linksOf = (page) => [...page.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => `${m[1]} ${m[2]}`);
const canonicalOf = (page) => page.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
const metaOf = (page, attribute, name) => page.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)">`))?.[1];

// Every shipped language has a page; the pseudo-locale never does, and English
// is the root, with no folder of its own.
{
    const codes = searchLocales().map((locale) => locale.code);
    assert(codes[0] === SOURCE_LOCALE && !codes.some((code) => findLocale(code).pseudo), `English first and no pseudo-locale (${codes})`);
    assert(languagePageLocales().every((locale) => locale.code !== SOURCE_LOCALE) && languagePageLocales().length === codes.length - 1, 'every language but English has a folder');
    for (const code of codes) {
        assert(/^[a-z]{2}_[A-Z]{2}$/.test(OPEN_GRAPH_LOCALES[code] || ''), `${code} has an og:locale (language_TERRITORY) in OPEN_GRAPH_LOCALES`);
    }
    assert(siteUrlOf(html) === SITE, `the site's address is index.html's og:url (${siteUrlOf(html)})`);
    console.log('✓ every shipped language has a page, English at the root, the pseudo-locale nowhere');
}

// The repository's index.html shows English's Home heading and lead until the
// app has loaded: the same as the messages, so the two never drift apart.
{
    assert(introOf(html) === renderIntro(english), `index.html's intro block is English's messages; write it as renderIntro() does:\n${renderIntro(english)}`);
    console.log('✓ index.html\'s intro block matches English\'s messages');
}

// Each page: its own language, title, description and previews; the root's
// addresses through <base href="../">, which the Content Security Policy
// allows; a canonical link to itself; and the same alternates as every other page.
{
    const pages = new Map();
    for (const locale of searchLocales()) {
        pages.set(locale.code, renderPage(html, locale, await locale.loadMessages()));
    }
    const expectedLinks = [
        ...searchLocales().map((locale) => `${locale.code} ${SITE}${locale.code === SOURCE_LOCALE ? '' : `${locale.code}/`}`),
        `x-default ${SITE}`
    ];
    for (const [code, page] of pages) {
        const url = code === SOURCE_LOCALE ? SITE : `${SITE}${code}/`;
        assert(canonicalOf(page) === url && metaOf(page, 'property', 'og:url') === url, `${code}: canonical and og:url are its own address`);
        assert(JSON.stringify(linksOf(page)) === JSON.stringify(expectedLinks), `${code}: links to every language's page and the root as the default:\n  ${linksOf(page).join('\n  ')}`);
        assert(metaOf(page, 'property', 'og:locale') === OPEN_GRAPH_LOCALES[code], `${code}: og:locale is its own`);
        const alternates = [...page.matchAll(/<meta property="og:locale:alternate" content="([^"]+)">/g)].map((m) => m[1]);
        assert(alternates.length === pages.size - 1 && !alternates.includes(OPEN_GRAPH_LOCALES[code]), `${code}: og:locale:alternate names every other language`);
        assert(introOf(page).includes(`hreflang="${code}" lang="${code}" aria-current="page"`), `${code}: its intro links to every language, itself as current`);
    }

    const root = pages.get(SOURCE_LOCALE);
    assert(!root.includes('<base ') && !root.includes(LANGUAGE_PAGE_META) && root.includes("base-uri 'none'"), 'the root has no base and keeps base-uri \'none\'');
    assert(root.match(/<title>([^<]*)<\/title>/)[1] === html.match(/<title>([^<]*)<\/title>/)[1], 'the root keeps index.html\'s own title');
    assert(metaOf(root, 'name', 'description') === metaOf(html, 'name', 'description'), 'the root keeps index.html\'s own description');

    for (const locale of languagePageLocales()) {
        const page = pages.get(locale.code);
        const text = pageText(await locale.loadMessages());
        const dir = locale.dir && locale.dir !== 'ltr' ? ` dir="${locale.dir}"` : '';
        assert(page.includes(`<html lang="${locale.code}"${dir}>`), `${locale.code}: <html lang> is its language, and dir its direction`);
        const policy = page.indexOf('http-equiv="Content-Security-Policy"');
        const base = page.indexOf('<base href="../">');
        assert(policy > 0 && base > policy && base < page.indexOf('<link ') && base < page.indexOf('<script'), `${locale.code}: <base href="../"> comes after the policy and before every address`);
        assert(page.includes("base-uri 'self'") && !page.includes("base-uri 'none'"), `${locale.code}: the policy allows a base on this site only`);
        assert(metaOf(page, 'name', LANGUAGE_PAGE_META) === locale.code, `${locale.code}: names its language for the app`);
        const title = page.match(/<title>([^<]*)<\/title>/)[1];
        assert(title === text.title.replace(/&/g, '&amp;') && metaOf(page, 'property', 'og:title') === title, `${locale.code}: title and og:title are in its language (${title})`);
        assert(metaOf(page, 'name', 'description').startsWith(text.lead.slice(0, 20)) && metaOf(page, 'property', 'og:description') === text.lead.replace(/&/g, '&amp;'), `${locale.code}: description and og:description are in its language`);
        assert(introOf(page).includes(text.heading), `${locale.code}: its intro is in its language`);
    }
    // Japanese and Chinese join sentences without a space.
    assert(!pageText(await findLocale('ja').loadMessages()).description.includes('。 '), 'Japanese sentences join without a space');
    assert(pageText(english).description.includes('. No account'), 'English sentences join with a space');
    console.log(`✓ the root and ${languagePageLocales().length} language pages each carry their own language, canonical link and previews, and the same alternates`);
}

// buildSearchPages() writes every page, the sitemap and robots.txt.
{
    const files = await buildSearchPages(html);
    const expected = ['index.html', ...languagePageLocales().map((locale) => `${locale.code}/index.html`), 'sitemap.xml', 'robots.txt'];
    assert(JSON.stringify([...files.keys()]) === JSON.stringify(expected), `every file is written (${[...files.keys()]})`);

    const sitemap = renderSitemap(SITE);
    assert(files.get('sitemap.xml') === sitemap, 'the sitemap is written as rendered');
    const urls = sitemap.split('<url>').slice(1);
    assert(urls.length === searchLocales().length, 'the sitemap lists every page');
    for (const [index, locale] of searchLocales().entries()) {
        const url = `${SITE}${locale.code === SOURCE_LOCALE ? '' : `${locale.code}/`}`;
        assert(urls[index].includes(`<loc>${url}</loc>`), `the sitemap lists ${url}`);
        assert((urls[index].match(/<xhtml:link /g) || []).length === searchLocales().length + 1 && urls[index].includes('hreflang="x-default"'),
            `the sitemap gives ${url} every language's page and the default`);
    }
    assert(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>') && sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'the sitemap declares its namespaces');
    assert(renderRobots(SITE) === `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` && files.get('robots.txt') === renderRobots(SITE), 'robots.txt names the sitemap');

    // A copy hosted elsewhere, which changed og:url, gets its own addresses.
    const copy = await buildSearchPages(html.replace(`content="${SITE}"`, 'content="https://example.org/build"'));
    assert(canonicalOf(copy.get('de/index.html')) === 'https://example.org/build/de/' && copy.get('sitemap.xml').includes('<loc>https://example.org/build/</loc>'),
        'a copy hosted elsewhere gets addresses of its own, from og:url');
    console.log('✓ buildSearchPages() writes every page, a sitemap with each page\'s alternates, and robots.txt naming it');
}

// The app's side: a language page's language wins over a saved choice, which
// the root uses; links for other people go to the root, and a language change
// on a language page to the chosen language's page.
{
    const fakeDocument = (code, baseURI) => ({
        baseURI,
        querySelector: (selector) => (code && selector === `meta[name="${LANGUAGE_PAGE_META}"]` ? { getAttribute: () => code } : null)
    });
    const plain = fakeDocument(null, `${SITE}`);
    const japanese = fakeDocument('ja', `${SITE}`);

    assert(languagePageLocale(plain) === null && languagePageLocale(japanese) === 'ja', 'a language page names its language; another page none');
    assert(startPreference('id', japanese) === 'ja', 'on a language page, its language wins over a saved choice');
    assert(startPreference(null, japanese) === 'ja', 'on a language page with nothing saved, its language');
    assert(startPreference('id', plain) === 'id' && startPreference(null, plain) === null, 'at the root, the saved choice, if any');
    assert(JSON.stringify(suggestedLanguages(['de-DE', 'en'], japanese)) === '["ja","de-DE","en"]', 'the page\'s language comes before the browser\'s');
    assert(JSON.stringify(suggestedLanguages(['de-DE'], plain)) === '["de-DE"]', 'elsewhere, only the browser\'s');
    assert(JSON.stringify(suggestedLanguages(undefined, plain)) === '[]', 'no browser languages, none');

    const at = (href) => {
        const url = new URL(href);
        const location = { href: url.href, hash: url.hash, assigned: null, reloaded: false };
        location.assign = (to) => { location.assigned = to; };
        location.reload = () => { location.reloaded = true; };
        return location;
    };
    assert(appAddress(at(`${SITE}ja/#/editor`), japanese) === `${SITE}#/editor`, 'a link for someone else drops the language page, keeping the route');
    assert(appAddress(at(`${SITE}ja/`), japanese) === SITE, 'from the language page\'s home, the root');
    assert(appAddress(at(`${SITE}?x=1#/walk`), plain) === `${SITE}?x=1#/walk`, 'elsewhere, the address as it is');

    const toIndonesian = at(`${SITE}ja/#/settings/language`);
    reloadApp('id', toIndonesian, japanese);
    assert(toIndonesian.assigned === `${SITE}id/#/settings/language` && !toIndonesian.reloaded, 'a language change on a language page goes on to that language\'s page, keeping the route');
    const toEnglish = at(`${SITE}ja/#/settings/language`);
    reloadApp('en', toEnglish, japanese);
    assert(toEnglish.assigned === `${SITE}#/settings/language`, 'English, which has no folder, goes on to the root');
    const toBrowser = at(`${SITE}ja/#/settings/language`);
    reloadApp(null, toBrowser, japanese);
    assert(toBrowser.assigned === `${SITE}#/settings/language`, '"Match this browser" goes on to the root');
    assert(languagePageAddress('en-XA', at(`${SITE}ja/`), japanese) === SITE, 'a pseudo-locale, which has no page, goes on to the root');
    assert(languagePageAddress('pt-br', at(`${SITE}ja/#/walk`), japanese) === `${SITE}pt-BR/#/walk`, 'a language\'s page is named by its code as shipped');
    const fromRoot = at(`${SITE}#/settings/language`);
    reloadApp('ja', fromRoot, plain);
    assert(fromRoot.reloaded && fromRoot.assigned === null, 'elsewhere, the page reloads');
    console.log('✓ a language page\'s language wins over a saved choice, links for others go to the root, and a language change goes to the chosen language\'s page');
}
