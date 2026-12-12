// The languages the app ships, and how one is chosen.
//
// Each entry names a locale by its BCP 47 code, its name in its own language
// (so people can find theirs whatever is showing now), its text direction,
// and how to load its messages. Each locale's messages, English's too, are
// loaded only when it is chosen: a shipped translation has every English key
// (tests/I18n.test.js and each locale's own test), so it needs no English
// beside it.
//
// To add a language, add ui/i18n/messages/<code>.js and an entry here; see
// docs/Translating.md.
import { pseudoLocalizeMessages, pseudoMirror } from './pseudoLocalize.js';

export const SOURCE_LOCALE = 'en';
export const PSEUDO_LOCALE = 'en-XA';
export const PSEUDO_RTL_LOCALE = 'ar-XB';

export const LOCALES = Object.freeze([
    Object.freeze({ code: 'en', name: 'English', dir: 'ltr', loadMessages: loadSourceMessages }),
    Object.freeze({ code: 'ar', name: 'العربية', dir: 'rtl', loadMessages: async () => (await import('./messages/ar.js')).default }),
    Object.freeze({ code: 'de', name: 'Deutsch', dir: 'ltr', loadMessages: async () => (await import('./messages/de.js')).default }),
    Object.freeze({ code: 'es', name: 'Español', dir: 'ltr', loadMessages: async () => (await import('./messages/es.js')).default }),
    Object.freeze({ code: 'fr', name: 'Français', dir: 'ltr', loadMessages: async () => (await import('./messages/fr.js')).default }),
    Object.freeze({ code: 'id', name: 'Bahasa Indonesia', dir: 'ltr', loadMessages: async () => (await import('./messages/id.js')).default }),
    Object.freeze({ code: 'ja', name: '日本語', dir: 'ltr', loadMessages: async () => (await import('./messages/ja.js')).default }),
    Object.freeze({ code: 'ko', name: '한국어', dir: 'ltr', loadMessages: async () => (await import('./messages/ko.js')).default }),
    Object.freeze({ code: 'pt-BR', name: 'Português (Brasil)', dir: 'ltr', loadMessages: async () => (await import('./messages/pt-BR.js')).default }),
    Object.freeze({ code: 'zh', name: '中文（简体）', dir: 'ltr', loadMessages: async () => (await import('./messages/zh.js')).default }),
    // Never chosen automatically: only for checking the app is ready for
    // translation (see pseudoLocalize.js). Intl formats it as English.
    Object.freeze({
        code: PSEUDO_LOCALE, name: 'Pseudo-locale (⟦Ƥšéüðö⟧)', dir: 'ltr', intlLocale: 'en', pseudo: true,
        loadMessages: async () => pseudoLocalizeMessages(await loadSourceMessages())
    }),
    // The same, right to left: for checking that screens mirror as they
    // would for Arabic or Hebrew, without needing either translation.
    Object.freeze({
        code: PSEUDO_RTL_LOCALE, name: `Pseudo-locale, right to left (${pseudoMirror('Mirrored')})`, dir: 'rtl', intlLocale: 'en', pseudo: true,
        loadMessages: async () => pseudoLocalizeMessages(await loadSourceMessages(), pseudoMirror)
    })
]);

// English's messages, every key the app uses.
async function loadSourceMessages() {
    return (await import('./messages/en.js')).default;
}

export function findLocale(code) {
    if (typeof code !== 'string') {
        return null;
    }
    const lower = code.toLowerCase();
    return LOCALES.find((locale) => locale.code.toLowerCase() === lower) || null;
}

// The locale to show: the saved choice when the app ships it, otherwise the
// first of the browser's languages it ships (exactly, e.g. "pt-BR", or by
// language, e.g. "en-GB" → "en"), otherwise English.
export function negotiateLocale(preference, browserLanguages = []) {
    const chosen = findLocale(preference);
    if (chosen) {
        return chosen.code;
    }
    // Chinese currently ships Simplified Chinese only. Resolve a saved
    // regional or script-specific preference to zh rather than English.
    if (typeof preference === 'string' && /^zh(?:-|$)/i.test(preference)) {
        return 'zh';
    }
    const candidates = LOCALES.filter((locale) => !locale.pseudo);
    for (const language of browserLanguages || []) {
        if (typeof language !== 'string' || language === '') {
            continue;
        }
        const lower = language.toLowerCase();
        const exact = candidates.find((locale) => locale.code.toLowerCase() === lower);
        if (exact) {
            return exact.code;
        }
        const base = lower.split('-')[0];
        const sameLanguage = candidates.find((locale) => locale.code.toLowerCase().split('-')[0] === base);
        if (sameLanguage) {
            return sameLanguage.code;
        }
    }
    return SOURCE_LOCALE;
}
