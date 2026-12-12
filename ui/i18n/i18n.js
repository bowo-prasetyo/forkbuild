// The app's one translator. Components import t() (and the formatters) from
// here and expose it to their template. It has no messages until
// setAppLocale() loads a locale's, so every entry point sets one first:
// ui/start.js and ui/embed/embedBoot.js before anything is drawn, and the
// tests (tests/support/NodePreload.mjs, tests/run-browser.mjs) English before
// each test file, which is what component tests that mount a component on
// their own see.
//
// ui/start.js sets the locale before the app's modules are imported, so text
// is in the chosen language from the first render. The locale is not
// switched while the app runs: changing it saves the choice and reloads the
// page (see ui/views/LanguageSettingsView.js), so no text computed earlier is
// left in the old language.
import { Translator } from './Translator.js';
import { isMessage } from '../../core/app/Message.js';
import { isUserFacingError } from '../../core/app/UserFacingError.js';
import { LOCALES, SOURCE_LOCALE, findLocale } from './locales.js';

function reportMissing(key, locale) {
    console.warn(`[i18n] "${key}" has no ${locale} message.`);
}

let translator = new Translator({ locale: SOURCE_LOCALE, messages: {}, onMissing: reportMissing });

// `t('app.nav.home')`, `t('language.current', { language })`, or a message
// descriptor from core/ or application/ (core/app/Message.js): `t(message)`.
// A name or title filled in that runs the other way from the language is
// isolated with invisible marks (ui/i18n/Translator.js), so it can't scramble
// the sentence around it on screen.
export function t(keyOrMessage, params) {
    if (isMessage(keyOrMessage)) {
        return translator.translate(keyOrMessage.key, keyOrMessage.params);
    }
    return translator.translate(keyOrMessage, params);
}

// t() without those marks, for text that is saved or leaves the app: a
// remix's title, a video's description to paste elsewhere. Elsewhere the
// marks would be stray invisible characters.
export function plainText(keyOrMessage, params) {
    if (isMessage(keyOrMessage)) {
        return translator.translate(keyOrMessage.key, keyOrMessage.params, { isolate: false });
    }
    return translator.translate(keyOrMessage, params, { isolate: false });
}

// For a value that may be a descriptor or text that is already final (a
// title someone wrote, or text not yet moved to messages): descriptors are
// translated, strings shown as they are, and nothing stays nothing.
export function displayText(value) {
    if (isMessage(value)) {
        return t(value);
    }
    return value === null || value === undefined ? value : String(value);
}

// displayText() for text that is saved or leaves the app (see plainText()).
export function plainDisplayText(value) {
    return isMessage(value) ? plainText(value) : displayText(value);
}

// What to tell a person about `error`: its message in their language when it
// is a UserFacingError, otherwise its own text, or `fallback` when it has none.
export function errorText(error, fallback = '') {
    if (isUserFacingError(error)) {
        return t(error.userMessage);
    }
    return (error && error.message) || (typeof error === 'string' ? error : fallback);
}

// Whether a message exists, for text looked up by an id that only some items
// have messages for (see ui/i18n/libraryText.js).
export function hasMessage(key) {
    return translator.has(key);
}

export function formatNumber(value, options) {
    return translator.formatNumber(value, options);
}

export function formatDate(value, options) {
    return translator.formatDate(value, options);
}

// The Intl locale the app formats with (a pseudo-locale formats as English).
export function intlLocale() {
    return translator.intlLocale;
}

export function currentLocale() {
    return findLocale(translator.locale);
}

export function availableLocales() {
    return LOCALES;
}

// Loads `code`'s messages and makes it the app's locale. An unknown code
// changes nothing; a translation whose messages fail to load is replaced by
// English, and when English fails to load too, so does this (the app's
// modules did not download: ui/loadRecovery.js takes it from there).
export async function setAppLocale(code) {
    const locale = findLocale(code);
    if (!locale) {
        return currentLocale();
    }
    try {
        await useLocale(locale);
    } catch (error) {
        if (locale.code === SOURCE_LOCALE) throw error;
        console.warn(`[i18n] Could not load ${locale.code}; showing English.`, error);
        await useLocale(findLocale(SOURCE_LOCALE));
    }
    return currentLocale();
}

// Starts downloading `code`'s messages without waiting for them, for a
// locale setAppLocale() is likely to be asked for soon: it then reuses this
// download. A failure here is left for setAppLocale() to meet.
export function preloadLocale(code) {
    const locale = findLocale(code);
    if (locale) locale.loadMessages().catch(() => {});
}

async function useLocale(locale) {
    const messages = await locale.loadMessages();
    translator = new Translator({ locale: locale.code, intlLocale: locale.intlLocale || locale.code, direction: locale.dir, messages, onMissing: reportMissing });
}

// Tells the browser (and screen readers, spell checkers and CSS) which
// language and direction the page is in.
export function applyDocumentLanguage(doc) {
    const locale = currentLocale();
    doc.documentElement.lang = locale.intlLocale || locale.code;
    doc.documentElement.dir = locale.dir;
}

// Whether the language showing now is written right to left (Arabic,
// Hebrew), so the page is mirrored (<html dir="rtl">).
export function isRightToLeft() {
    return currentLocale().dir === 'rtl';
}

// Glyphs that point along the line of text, and the one each becomes on a
// mirrored page: "▸" marks a closed section, "→" leads on, "↶" is undo.
const MIRRORED_GLYPHS = Object.freeze({ '▸': '◂', '◂': '▸', '→': '←', '←': '→', '›': '‹', '‹': '›', '↶': '↷', '↷': '↶' });

// `glyph`, pointing the way the language reads: as it is left to right,
// mirrored right to left. For a glyph a template draws itself; stylesheets
// use --closed-marker and --forward-arrow (css/main/direction.css), and a
// message's own arrows are its translator's (docs/Translating.md). A glyph
// for a way in the 3D world, like steering left, stays as it is.
export function inlineGlyph(glyph) {
    return isRightToLeft() ? MIRRORED_GLYPHS[glyph] || glyph : glyph;
}

// The arrow key that means `key` in reading order: on a mirrored page Left
// steps forward and Right back, so lists and grids drawn right to left move
// the way they look. Up, Down and every other key stay as they are.
export function readingArrowKey(key, rightToLeft = isRightToLeft()) {
    if (!rightToLeft) return key;
    if (key === 'ArrowLeft') return 'ArrowRight';
    if (key === 'ArrowRight') return 'ArrowLeft';
    return key;
}
