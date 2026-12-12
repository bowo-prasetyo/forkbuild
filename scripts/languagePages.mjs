// What the published site gives search engines, in every language ForkBuild
// ships (docs/Deployment.md, "Search engines and languages"). scripts/build.mjs
// calls buildSearchPages() with the index.html it has just built, and writes:
//
// - <code>/index.html for each shipped translation (de/, ja/, pt-BR/, …): the
//   app's own page, with its language, title, description and link previews
//   in that language (its link-preview card too: scripts/socialCards.mjs),
//   and a <base href="../"> so that every address in it,
//   the bundle's, the manifest's, the user guide's, the service worker's, is
//   the site's root. The app reads the page's language from a tag
//   (ui/i18n/languagePage.js) and uses it when nothing is saved on the device.
//   English is the site's root, index.html itself; it has no folder of its
//   own, so no two addresses show the same page.
// - On every page, the root's too: a canonical link to itself, an alternate
//   link to every language's page (hreflang) and to the root as the default
//   (x-default), and og:locale with the others as og:locale:alternate. Every
//   page lists the same set, so each language's page links back to the rest.
// - In every page's "intro" block (index.html), the Home page's heading and
//   lead in the page's language, which shows until the app has loaded and is
//   read by search engines that don't run JavaScript, with a link to every
//   language's page.
// - sitemap.xml: every page, each with its alternates, the user guide's
//   pages too (scripts/guidePages.mjs).
// - robots.txt, naming the sitemap. Search engines read it only at the root
//   of a host, so it counts where the site is a host's root (a custom domain);
//   on a project site like bowo-prasetyo.github.io/forkbuild/, the sitemap is
//   submitted to the search engines themselves.
//
// The text comes from each language's messages (ui/i18n/messages/), the same
// the Home page shows, so a language gets its page, translated, as soon as it
// ships (docs/Translating.md). The addresses are absolute, from index.html's
// og:url, so a copy hosted elsewhere that changes that line gets its own.
import { LOCALES, SOURCE_LOCALE } from '../ui/i18n/locales.js';
import { LANGUAGE_PAGE_META } from '../ui/i18n/languagePage.js';
import { GUIDE_META } from '../ui/i18n/userGuide.js';
import { cardAlt, socialCardFile } from './socialCards.mjs';

// og:locale wants language_TERRITORY. A language missing here falls back to
// its own code, which tests/LanguagePages.test.js does not allow.
export const OPEN_GRAPH_LOCALES = Object.freeze({
    en: 'en_US', ar: 'ar_AR', de: 'de_DE', es: 'es_ES', fr: 'fr_FR', id: 'id_ID', ja: 'ja_JP', ko: 'ko_KR', 'pt-BR': 'pt_BR', zh: 'zh_CN'
});

export const SITEMAP_FILE = 'sitemap.xml';
export const ROBOTS_FILE = 'robots.txt';

// Every language with a page: the shipped ones, English (the root) first.
export function searchLocales(locales = LOCALES) {
    return locales.filter((locale) => !locale.pseudo);
}

// The languages with a folder of their own: every one but English.
export function languagePageLocales(locales = LOCALES) {
    return searchLocales(locales).filter((locale) => locale.code !== SOURCE_LOCALE);
}

export function openGraphLocale(code) {
    return OPEN_GRAPH_LOCALES[code] || code.replace('-', '_');
}

// The site's address, from index.html's og:url, ending in '/'.
export function siteUrlOf(page) {
    const match = page.match(/<meta property="og:url" content="([^"]+)">/);
    if (!match) throw new Error('index.html: no og:url to take the site\'s address from');
    return match[1].endsWith('/') ? match[1] : `${match[1]}/`;
}

// A language's page, relative to the site's root: '' for English, 'ja/' for Japanese.
export function pagePath(code) {
    return code === SOURCE_LOCALE ? '' : `${code}/`;
}

export function pageUrl(siteUrl, code) {
    return siteUrl + pagePath(code);
}

function escapeHtml(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const escapeXml = escapeHtml;

// The text a page's head and intro are made of, from a language's messages.
// The title is the Home page's heading after the name, as English's is; the
// description is its lead and the line under it, joined with a space unless
// the lead ends in a full-width stop (Japanese and Chinese join sentences
// without one).
export function pageText(messages) {
    const lead = messages['homeView.heroLead'];
    const note = messages['homeView.noAccountNeeded'];
    for (const [key, value] of [['homeView.heroTitle', messages['homeView.heroTitle']], ['homeView.heroLead', lead], ['homeView.noAccountNeeded', note]]) {
        if (typeof value !== 'string' || value === '') throw new Error(`languagePages: no ${key} message`);
    }
    return {
        heading: messages['homeView.heroTitle'],
        lead,
        note,
        title: `ForkBuild: ${messages['homeView.heroTitle']}`,
        description: /[。！？]$/.test(lead) ? lead + note : `${lead} ${note}`,
        languagesLabel: messages['app.nav.language']
    };
}

// index.html's intro block for a language. `links` adds a link to every
// language's page; the repository's own index.html has none, since it has no
// language pages to link to. Links are relative to the root, which is every
// page's base.
export function renderIntro(messages, { code = SOURCE_LOCALE, links = false, guide = false, locales = LOCALES } = {}) {
    const text = pageText(messages);
    const lines = [
        '<div class="boot-intro">',
        '    <p class="boot-intro-name">ForkBuild</p>',
        `    <h1 class="boot-intro-title">${escapeHtml(text.heading)}</h1>`,
        `    <p class="boot-intro-lead">${escapeHtml(text.lead)}</p>`,
        `    <p class="boot-intro-note">${escapeHtml(text.note)}</p>`
    ];
    if (links) {
        const items = searchLocales(locales).map((locale) => {
            const current = locale.code === code ? ' aria-current="page"' : '';
            return `<a href="./${pagePath(locale.code)}" hreflang="${locale.code}" lang="${locale.code}"${current}>${escapeHtml(locale.name)}</a>`;
        });
        lines.push(`    <p class="boot-intro-languages" aria-label="${escapeHtml(text.languagesLabel)}">${items.join(' · ')}</p>`);
    }
    if (guide) {
        lines.push(`    <p class="boot-intro-guide"><a href="./${pagePath(code)}guide/">${escapeHtml(messages['homeView.userGuide'])}</a></p>`);
    }
    lines.push('</div>');
    return lines.map((line) => `        ${line}`).join('\n');
}

const INTRO = /(<!-- intro:start[\s\S]*?-->\n)[\s\S]*?(\n\s*<!-- intro:end -->)/;

// The intro block of a page, as it stands.
export function introOf(page) {
    const match = page.match(INTRO);
    if (!match) throw new Error('index.html: no intro block (<!-- intro:start --> … <!-- intro:end -->)');
    return page.slice(match.index + match[1].length, match.index + match[0].length - match[2].length);
}

// The head's links every page has: itself as canonical, every language's
// page, and the root as the default.
export function alternateLinks(siteUrl, code, locales = LOCALES) {
    return [
        `<link rel="canonical" href="${escapeHtml(pageUrl(siteUrl, code))}">`,
        ...searchLocales(locales).map((locale) => `<link rel="alternate" hreflang="${locale.code}" href="${escapeHtml(pageUrl(siteUrl, locale.code))}">`),
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrl(siteUrl, SOURCE_LOCALE))}">`
    ];
}

function replaceOnce(text, pattern, replacement, what) {
    const matches = text.match(new RegExp(pattern.source, `${pattern.flags.replace('g', '')}g`)) || [];
    if (matches.length !== 1) throw new Error(`languagePages: expected exactly one ${what}, found ${matches.length}`);
    return text.replace(pattern, replacement);
}

const metaContent = (value) => escapeHtml(value).replace(/\$/g, '$$$$');

// `page` (the built index.html) as `locale`'s page: the root's own when
// `locale` is English, otherwise its language page.
// `guideLanguages` names the languages whose user guide the site has as pages
// (scripts/guidePages.mjs): the page links to its language's, and tells the
// app, which links to them too (ui/i18n/userGuide.js).
export function renderPage(page, locale, messages, { siteUrl = siteUrlOf(page), locales = LOCALES, guideLanguages = [] } = {}) {
    const code = locale.code;
    const root = code === SOURCE_LOCALE;
    const others = searchLocales(locales).filter((other) => other.code !== code);
    page = replaceOnce(page, /(<meta property="og:url" content=")[^"]*(">)/, `$1${metaContent(pageUrl(siteUrl, code))}$2`, 'og:url');
    // The link-preview card in the page's language, and its description (scripts/socialCards.mjs).
    page = replaceOnce(page, /(<meta property="og:image" content=")[^"]*(">)/, `$1${metaContent(siteUrl + socialCardFile(code))}$2`, 'og:image');
    page = replaceOnce(page, /(<meta property="og:image:alt" content=")[^"]*(">)/, `$1${metaContent(cardAlt(messages))}$2`, 'og:image:alt');
    page = replaceOnce(page, /(<meta property="og:site_name" content="ForkBuild">)/,
        ['$1', `<meta property="og:locale" content="${openGraphLocale(code)}">`,
            ...others.map((other) => `<meta property="og:locale:alternate" content="${openGraphLocale(other.code)}">`)].join('\n    '), 'og:site_name');
    page = replaceOnce(page, /(\n\s*<link rel="stylesheet")/,
        `\n    <!-- This page in every language ForkBuild ships (scripts/languagePages.mjs) -->\n    ${alternateLinks(siteUrl, code, locales).join('\n    ').replace(/\$/g, '$$$$')}$1`, 'stylesheet link');
    page = page.replace(INTRO, (whole, start, end) => start + renderIntro(messages, { code, links: true, guide: guideLanguages.includes(code), locales }) + end);
    if (guideLanguages.length > 0) {
        page = replaceOnce(page, /(\n\s*<link rel="stylesheet")/, `\n    <meta name="${GUIDE_META}" content="${guideLanguages.join(' ')}">$1`, 'stylesheet link');
    }
    if (root) return page;

    const text = pageText(messages);
    const dir = locale.dir && locale.dir !== 'ltr' ? ` dir="${locale.dir}"` : '';
    page = replaceOnce(page, /<html lang="[^"]*">/, `<html lang="${code}"${dir}>`, '<html lang>');
    // Every address in the page is the root's. The Content Security Policy
    // allows a base on this site only: it comes after the policy, so it is held to it.
    page = replaceOnce(page, /base-uri 'none'/, "base-uri 'self'", "base-uri 'none' in the Content Security Policy");
    page = replaceOnce(page, /(<meta http-equiv="Content-Security-Policy" content="[^"]*">)/,
        `$1\n    <!-- A language page (ui/i18n/languagePage.js): its addresses are the site's root's. -->\n    <base href="../">\n    <meta name="${LANGUAGE_PAGE_META}" content="${code}">`, 'Content Security Policy');
    page = replaceOnce(page, /<title>[^<]*<\/title>/, `<title>${escapeHtml(text.title)}</title>`.replace(/\$/g, '$$$$'), '<title>');
    page = replaceOnce(page, /(<meta name="description" content=")[^"]*(">)/, `$1${metaContent(text.description)}$2`, 'description');
    page = replaceOnce(page, /(<meta property="og:title" content=")[^"]*(">)/, `$1${metaContent(text.title)}$2`, 'og:title');
    page = replaceOnce(page, /(<meta property="og:description" content=")[^"]*(">)/, `$1${metaContent(text.lead)}$2`, 'og:description');
    return page;
}

// Every page, each with the same page in every other language: the app's
// pages, then `groups`, more pages that way (`[[{ code, path }]]`, a path
// relative to the root), such as the user guide's chapters. English is each
// group's default, where it has the page.
export function renderSitemap(siteUrl, locales = LOCALES, groups = []) {
    const home = searchLocales(locales).map((locale) => ({ code: locale.code, path: pagePath(locale.code) }));
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...[home, ...groups].flatMap((group) => {
            const english = group.find((page) => page.code === SOURCE_LOCALE);
            const alternates = [
                ...group.map((page) => `    <xhtml:link rel="alternate" hreflang="${page.code}" href="${escapeXml(siteUrl + page.path)}"/>`),
                ...(english ? [`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(siteUrl + english.path)}"/>`] : [])
            ];
            return group.flatMap((page) => [
                '  <url>',
                `    <loc>${escapeXml(siteUrl + page.path)}</loc>`,
                ...alternates,
                '  </url>'
            ]);
        }),
        '</urlset>',
        ''
    ].join('\n');
}

export function renderRobots(siteUrl) {
    return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}${SITEMAP_FILE}\n`;
}

// Every file to write, by its path in the site: the root's index.html, each
// language page, the sitemap and robots.txt.
// `guide` is what scripts/guidePages.mjs built, if anything: its languages
// are named on every page and its chapters listed in the sitemap.
export async function buildSearchPages(page, { locales = LOCALES, guide = { languages: [], groups: [] } } = {}) {
    const siteUrl = siteUrlOf(page);
    const files = new Map();
    for (const locale of searchLocales(locales)) {
        const messages = await locale.loadMessages();
        files.set(`${pagePath(locale.code)}index.html`, renderPage(page, locale, messages, { siteUrl, locales, guideLanguages: guide.languages }));
    }
    files.set(SITEMAP_FILE, renderSitemap(siteUrl, locales, guide.groups));
    files.set(ROBOTS_FILE, renderRobots(siteUrl));
    return files;
}
