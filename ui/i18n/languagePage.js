// The published site's language pages: /de/, /ja/ and so on, one for each
// shipped translation, so that search engines find ForkBuild in every
// language it speaks (scripts/languagePages.mjs builds them; see
// docs/Deployment.md, "Search engines and languages"). Each is the app's own
// page with its title, description and link previews in that language, a
// <base href="../"> so that every address in it is the site's root, and a
// tag naming its language, which this module reads.
//
// The page's language is a suggestion, not a setting: it is used when this
// device has no saved choice, before the browser's languages, so a visitor
// arriving from a search in Japanese sees Japanese, and so does a search
// engine, which has neither. A saved choice still wins, and saving one on a
// language page goes on to the site's root, so "Match this browser" means
// what it says. Links the app makes for other people (Walk together, Build
// with me, pairing a device) point at the root, not at the language page, so
// the person opening one sees their own language, as before.
//
// The unbundled repository has no language pages: there, none of this
// changes anything.

export const LANGUAGE_PAGE_META = 'forkbuild-language-page';

// The locale code the page is the language page of, or null.
export function languagePageLocale(doc = globalThis.document) {
    const content = doc?.querySelector?.(`meta[name="${LANGUAGE_PAGE_META}"]`)?.getAttribute('content');
    return typeof content === 'string' && content ? content : null;
}

// The languages to try, in order, when nothing is saved: the page's own,
// then the browser's.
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

// Shows the app again after its language was changed: the same page, or, on
// a language page, the root with the same route.
export function reloadApp(location = globalThis.location, doc = globalThis.document) {
    if (languagePageLocale(doc)) {
        location.assign(appAddress(location, doc));
    } else {
        location.reload();
    }
}
