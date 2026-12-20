// The published site's language pages: /de/, /ja/ and so on, one for each
// shipped translation, so that search engines find ForkBuild in every
// language it speaks (scripts/languagePages.mjs builds them; see
// docs/Deployment.md, "Search engines and languages"). Each is the app's own
// page with its title, description and link previews in that language, a
// <base href="../"> so that every address in it is the site's root, and a
// tag naming its language, which this module reads.
//
// A language page's address names its language, so the page shows that
// language whatever this device has saved: /id/ is Indonesian for everyone,
// a visitor, a search engine and someone who last chose Japanese, and its
// address, its canonical link and the language on screen always agree. The
// saved choice is for the site's root, the page for no language in
// particular (hreflang x-default), and the browser's languages after it.
// Choosing a language on a language page saves it and goes on to that
// language's page, with the same route; choosing English, a pseudo-locale or
// "Match this browser", which have no page, goes on to the root, where the
// saved choice applies. Links the app makes for other people (Walk together,
// Build with me, pairing a device) point at the root, not at the language
// page, so the person opening one sees their own language.
//
// The unbundled repository has no language pages: there, none of this
// changes anything.

import { SOURCE_LOCALE, findLocale } from './locales.js';

export const LANGUAGE_PAGE_META = 'forkbuild-language-page';

// The locale code the page is the language page of, or null.
export function languagePageLocale(doc = globalThis.document) {
    const content = doc?.querySelector?.(`meta[name="${LANGUAGE_PAGE_META}"]`)?.getAttribute('content');
    return typeof content === 'string' && content ? content : null;
}

// The preference the app starts with: the language page's language, which
// its address names, over the choice saved on this device; elsewhere, the
// saved choice.
export function startPreference(saved, doc = globalThis.document) {
    return languagePageLocale(doc) || saved;
}

// The languages to try, in order, when there is no preference the app ships:
// the page's own, then the browser's.
export function suggestedLanguages(browserLanguages = [], doc = globalThis.document) {
    const page = languagePageLocale(doc);
    return page ? [page, ...(browserLanguages || [])] : [...(browserLanguages || [])];
}

// The app's address for links other people open: on a language page, the
// site's root (the page's base) with the same route; elsewhere, the address
// as it is.
export function appAddress(location = globalThis.location, doc = globalThis.document) {
    if (!languagePageLocale(doc)) return location.href;
    return new URL(location.hash || '', doc.baseURI).href;
}

// The address of `code`'s language page with the current route, from a
// language page: its folder under the site's root, or the root itself for a
// language with no page (English, a pseudo-locale, or null: the browser's).
export function languagePageAddress(code, location = globalThis.location, doc = globalThis.document) {
    const locale = findLocale(code);
    const folder = locale && !locale.pseudo && locale.code !== SOURCE_LOCALE ? `${locale.code}/` : '';
    return new URL(`${folder}${location.hash || ''}`, doc.baseURI).href;
}

// Shows the app again after its language was changed to `code` (null: the
// browser's): elsewhere, the same page; on a language page, the chosen
// language's page, or the root, with the same route.
export function reloadApp(code = null, location = globalThis.location, doc = globalThis.document) {
    if (languagePageLocale(doc)) {
        location.assign(languagePageAddress(code, location, doc));
    } else {
        location.reload();
    }
}
