// Where the user guide for a locale lives. Each shipped translation has its
// own copy under docs/user/<code>/ (see docs/Translating.md); English, and
// the pseudo-locale (which reads as English), use docs/user/ itself.
//
// On the published site the guide is also a set of web pages, one for each
// chapter in each language (scripts/guidePages.mjs): guide/getting-started/,
// ja/guide/getting-started/ and so on. The site's pages name the languages
// whose guide it has with a <meta name="forkbuild-guide"> tag; for those, the
// links below open the site's own page. Elsewhere (the unbundled repository,
// tests), and for a language without it, they open the guide on GitHub.
import { SOURCE_LOCALE, findLocale } from './locales.js';

export const REPOSITORY_URL = 'https://github.com/bowo-prasetyo/forkbuild/blob/main';
export const GUIDE_META = 'forkbuild-guide';

// A chapter's page name, from its file: '01-GettingStarted.md' →
// 'getting-started', 'FAQ.md' → 'faq', 'README.md' (the contents) → ''.
// The same in every language, from the English file a translation is of.
export function guideSlug(file) {
    const name = String(file).split('/').pop().replace(/\.md$/i, '');
    if (name === 'README') return '';
    return name.replace(/^\d+-/, '')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .toLowerCase();
}

// A chapter's page in a language, relative to the site's root:
// 'guide/faq/', 'ja/guide/faq/', 'ja/guide/' for the contents.
export function guidePagePath(code, file) {
    const slug = guideSlug(file);
    return `${code === SOURCE_LOCALE ? '' : `${code}/`}guide/${slug ? `${slug}/` : ''}`;
}

// The site's page for `file` in `code`'s guide, when this is the published
// site and it has that guide; otherwise null.
function sitePageUrl(code, file, anchor, doc = globalThis.document) {
    const locale = findLocale(code);
    const guideCode = !locale || locale.pseudo ? SOURCE_LOCALE : locale.code;
    const content = doc?.querySelector?.(`meta[name="${GUIDE_META}"]`)?.getAttribute('content');
    if (typeof content !== 'string' || !content.split(/\s+/).includes(guideCode)) return null;
    return new URL(`${guidePagePath(guideCode, file)}${anchor ? `#${anchor}` : ''}`, doc.baseURI).href;
}

export function userGuidePath(code) {
    const locale = findLocale(code);
    if (!locale || locale.pseudo || locale.code === SOURCE_LOCALE) {
        return 'docs/user/README.md';
    }
    return `docs/user/${locale.code}/README.md`;
}

// The folder of a locale's guide, as this site serves it (Help reads it).
export function userGuideDirectory(code) {
    return userGuidePath(code).replace(/\/README\.md$/, '');
}

// A section of a locale's guide on GitHub, by its chapter file and anchor.
export function userGuideSectionUrl(code, file, anchor, doc = globalThis.document) {
    return sitePageUrl(code, file, anchor, doc)
        || `${REPOSITORY_URL}/${userGuideDirectory(code)}/${file}${anchor ? `#${anchor}` : ''}`;
}

export function userGuideUrl(code, doc = globalThis.document) {
    return sitePageUrl(code, 'README.md', null, doc) || `${REPOSITORY_URL}/${userGuidePath(code)}`;
}

// docs/Privacy.md, or its translation for a locale that has one.
export function privacyPageUrl(code, doc = globalThis.document) {
    const site = sitePageUrl(code, 'Privacy.md', null, doc);
    if (site) return site;
    const locale = findLocale(code);
    if (!locale || locale.pseudo || locale.code === SOURCE_LOCALE) {
        return `${REPOSITORY_URL}/docs/Privacy.md`;
    }
    return `${REPOSITORY_URL}/docs/user/${locale.code}/Privacy.md`;
}
