import { Translator } from '../ui/i18n/Translator.js';
import { pseudoLocalize, pseudoLocalizeMessages } from '../ui/i18n/pseudoLocalize.js';
import { LOCALES, PSEUDO_LOCALE, SOURCE_LOCALE, findLocale, negotiateLocale } from '../ui/i18n/locales.js';
import SOURCE_MESSAGES from '../ui/i18n/messages/en.js';
import { applyDocumentLanguage, currentLocale, formatDate, formatNumber, setAppLocale, t } from '../ui/i18n/i18n.js';
import { DEFAULT_LANGUAGE_SETTINGS, normalizeLanguageSettings } from '../core/app/LanguageSettings.js';
import { LanguageSettingsStore } from '../application/settings/LanguageSettingsStore.js';
import LanguageSettingsView from '../ui/views/LanguageSettingsView.js';
import { StorageProvider } from '../storage/StorageProvider.js';
import { mountComponent } from './support/MinimalVueCompositionApiShim.js';
import { InMemoryStorageProvider } from './support/InMemoryStorageProvider.js';
import { assert } from './support/Assert.js';

const PLACEHOLDER = /\{([A-Za-z0-9_]+)\}/g;

function placeholders(text) {
    return [...text.matchAll(PLACEHOLDER)].map((match) => match[1]).sort();
}

function placeholderCounts(texts) {
    const counts = new Map();
    for (const text of texts) {
        const current = new Map();
        for (const name of placeholders(text)) current.set(name, (current.get(name) || 0) + 1);
        for (const [name, count] of current) counts.set(name, Math.max(counts.get(name) || 0, count));
    }
    return counts;
}

// Messages: plain text, parameters, and numbers formatted for the locale.
{
    const translator = new Translator({
        locale: 'en',
        messages: { greeting: 'Hello, {name}', total: 'Total: {amount}', partial: '{a} and {b}' }
    });
    assert(translator.translate('greeting', { name: 'Ada' }) === 'Hello, Ada', 'a parameter is filled in');
    assert(translator.translate('total', { amount: 12345.5 }) === 'Total: 12,345.5', 'a number is formatted for the locale');
    assert(translator.translate('partial', { a: 'x' }) === 'x and {b}', 'a missing parameter stays visible');
    assert(translator.translate('greeting') === 'Hello, {name}', 'no parameters leaves every placeholder');

    const german = new Translator({ locale: 'de', messages: { total: 'Summe: {amount}' } });
    assert(german.translate('total', { amount: 12345.5 }) === 'Summe: 12.345,5', 'German groups and separates decimals its own way');
    console.log('✓ messages fill in parameters and format numbers for the locale');
}

// Plurals follow Intl.PluralRules for the locale, with exact matches first.
{
    const bricks = { '=0': 'No bricks', one: '{count} brick', other: '{count} bricks' };
    const english = new Translator({ locale: 'en', messages: { bricks } });
    assert(english.translate('bricks', { count: 0 }) === 'No bricks', 'an exact match wins');
    assert(english.translate('bricks', { count: 1 }) === '1 brick', 'one');
    assert(english.translate('bricks', { count: 2000 }) === '2,000 bricks', 'other, with the count formatted');
    assert(english.translate('bricks') === '{count} bricks', 'no count falls back to other');

    // Polish has distinct few and many forms; Indonesian has only other.
    const polish = new Translator({
        locale: 'pl',
        messages: { bricks: { one: '{count} klocek', few: '{count} klocki', many: '{count} klocków', other: '{count} klocka' } }
    });
    assert(polish.translate('bricks', { count: 1 }) === '1 klocek', 'Polish one');
    assert(polish.translate('bricks', { count: 3 }) === '3 klocki', 'Polish few');
    assert(polish.translate('bricks', { count: 5 }) === '5 klocków', 'Polish many');
    const indonesian = new Translator({ locale: 'id', messages: { bricks: { other: '{count} balok' } } });
    assert(indonesian.translate('bricks', { count: 1 }) === '1 balok', 'a locale with one form uses other');
    console.log('✓ plurals use the locale\'s own categories');
}

// A missing message falls back to English, then to the key, and is reported once.
{
    const missing = [];
    const translator = new Translator({
        locale: 'id',
        messages: { save: 'Simpan' },
        fallbackMessages: { save: 'Save', cancel: 'Cancel' },
        onMissing: (key, locale) => missing.push(`${locale}:${key}`)
    });
    assert(translator.translate('save') === 'Simpan', 'a translated message is used');
    assert(translator.translate('cancel') === 'Cancel', 'an untranslated message shows in English');
    assert(translator.translate('nowhere') === 'nowhere', 'an unknown key shows as itself');
    translator.translate('cancel');
    assert(JSON.stringify(missing) === JSON.stringify(['id:cancel', 'id:nowhere']), `each gap is reported once (got ${JSON.stringify(missing)})`);
    console.log('✓ missing messages fall back to English and are reported once');
}

// Dates are formatted for the locale.
{
    const moment = Date.UTC(2026, 8, 29, 12, 0, 0);
    const options = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
    assert(new Translator({ locale: 'en', messages: {} }).formatDate(moment, options) === 'September 29, 2026', 'English date');
    assert(new Translator({ locale: 'id', messages: {} }).formatDate(new Date(moment), options) === '29 September 2026', 'Indonesian date');
    console.log('✓ dates are formatted for the locale');
}

// The pseudo-locale changes every letter, keeps placeholders, and is longer.
{
    const text = pseudoLocalize('Sound on for {name}');
    assert(text.startsWith('⟦') && text.endsWith('⟧'), 'bracketed');
    assert(!/[A-Za-z]/.test(text.replace('{name}', '')), `no plain letter remains outside placeholders (got ${text})`);
    assert(text.includes('{name}'), 'the placeholder is kept');
    assert(text.length > 'Sound on for {name}'.length * 1.2, 'about 30% longer');
    assert(pseudoLocalize('🔔') === '⟦🔔⟧', 'nothing to pad without letters');

    const messages = pseudoLocalizeMessages({ a: 'Save', b: { one: '{count} brick', other: '{count} bricks' } });
    assert(messages.b.one.includes('{count}') && messages.b.other.startsWith('⟦'), 'plural forms are pseudo-localized too');
    console.log('✓ the pseudo-locale accents, pads and brackets text, keeping placeholders');
}

// A key written twice in a messages file keeps only its last value, silently,
// so the file's text is checked rather than the object it builds.
{
    const { readFile } = await import('node:fs/promises');
    const source = await readFile(new URL('../ui/i18n/messages/en.js', import.meta.url), 'utf8');
    const seen = new Set();
    const repeated = [];
    for (const [, key] of source.matchAll(/^ {4}'([^']+)':/gm)) {
        if (seen.has(key)) repeated.push(key);
        seen.add(key);
    }
    assert(repeated.length === 0, `no English key is defined twice (repeated: ${repeated.join(', ')})`);
    console.log('✓ no English key is defined twice');
}

// Every shipped locale has exactly English's keys, placeholders and plural
// shapes, so no translation can drop or rename a parameter, and no key: the
// app loads only the chosen locale's messages, with no English beside them.
{
    for (const [key, message] of Object.entries(SOURCE_MESSAGES)) {
        assert(/^[a-z][A-Za-z0-9]*(\.[a-z][A-Za-z0-9]*)+$/.test(key), `"${key}" is a dotted camelCase key`);
        if (typeof message !== 'string') {
            assert(typeof message.other === 'string', `"${key}" has an other form`);
        }
    }
    const englishKeys = Object.keys(SOURCE_MESSAGES).sort();
    for (const locale of LOCALES) {
        const messages = await locale.loadMessages();
        const keys = Object.keys(messages).sort();
        const extra = keys.filter((key) => !(key in SOURCE_MESSAGES));
        assert(extra.length === 0, `${locale.code} has no keys English lacks (extra: ${extra.join(', ')})`);
        const missing = englishKeys.filter((key) => !(key in messages));
        assert(missing.length === 0, `${locale.code} has every English key (missing: ${missing.slice(0, 5).join(', ')})`);
        for (const key of keys) {
            const source = SOURCE_MESSAGES[key];
            const translated = messages[key];
            assert(typeof translated === typeof source, `${locale.code} "${key}" has English's shape`);
            const sourceTexts = typeof source === 'string' ? [source] : Object.values(source);
            const translatedTexts = typeof translated === 'string' ? [translated] : Object.values(translated);
            // A plural form may leave the count out ("No bricks"), so each
            // form may use fewer of English's placeholders, never others.
            const allowed = placeholderCounts(sourceTexts);
            for (const text of translatedTexts) {
                const used = placeholderCounts([text]);
                assert([...used.keys()].every((name) => allowed.has(name)), 'Translation uses only source placeholders');
                for (const [name, count] of used) {
                    assert(count <= allowed.get(name), `${locale.code} \"${key}\" repeats {${name}} ${count} times; English allows at most ${allowed.get(name)}`);
                }
                if (typeof translated === 'string') {
                    assert([...allowed.keys()].every((name) => used.get(name) === allowed.get(name)), 'Translation preserves every placeholder occurrence');
                }
            }
            if (typeof translated !== 'string') {
                assert(typeof translated.other === 'string', `${locale.code} "${key}" has an other form`);
            }
        }
        assert(locale.dir === 'ltr' || locale.dir === 'rtl', `${locale.code} names its direction`);
    }
    console.log(`✓ every locale (${LOCALES.map((locale) => locale.code).join(', ')}) matches English's keys and placeholders`);
}

// Choosing the locale: the saved choice, else the browser's languages, else English.
{
    assert(negotiateLocale('en', ['fr']) === 'en', 'a shipped saved choice wins');
    assert(negotiateLocale(PSEUDO_LOCALE, ['en']) === PSEUDO_LOCALE, 'the pseudo-locale can be chosen');
    assert(negotiateLocale('xx', ['en-GB']) === 'en', 'an unshipped saved choice falls back to the browser');
    assert(negotiateLocale(null, ['en-GB', 'fr']) === 'en', 'a regional variant matches its language');
    assert(negotiateLocale(null, ['zh-CN']) === 'zh', 'Simplified Chinese regional preference');
    assert(negotiateLocale(null, ['zh-SG']) === 'zh', 'Singapore Chinese falls back to shipped Simplified Chinese');
    assert(negotiateLocale(null, ['zh-TW']) === 'zh', 'Traditional Chinese region falls back to the shipped Simplified translation');
    assert(negotiateLocale(null, ['zh-HK']) === 'zh', 'Hong Kong Chinese falls back to the shipped Simplified translation');
    assert(negotiateLocale(null, ['zh-Hant']) === 'zh', 'Traditional Chinese script preference falls back explicitly');
    assert(negotiateLocale('zh-TW', []) === 'zh', 'a saved regional Chinese preference resolves without browser languages');
    assert(negotiateLocale('zh-Hant', []) === 'zh', 'a saved Chinese script preference resolves without browser languages');
    assert(negotiateLocale(null, ['th', 'sv']) === SOURCE_LOCALE, 'no shipped match shows English');
    assert(negotiateLocale(null, ['th', 'de-CH']) === 'de', 'the first shipped language in the list wins');
    assert(negotiateLocale(null, undefined) === SOURCE_LOCALE, 'no browser languages shows English');
    assert(negotiateLocale(null, ['EN-xa']) === 'en', 'the pseudo-locale is never chosen from the browser');
    assert(findLocale('EN').code === 'en' && findLocale('zz') === null && findLocale(7) === null, 'codes match case-insensitively');
    console.log('✓ the locale is chosen from the saved setting, then the browser, then English');
}

// The saved setting is read leniently and kept on this device.
{
    assert(DEFAULT_LANGUAGE_SETTINGS.locale === null, 'by default the browser decides');
    for (const bad of [null, 'en', 42, [], { locale: 7 }, { locale: '<script>' }, { locale: 'english' }]) {
        assert(normalizeLanguageSettings(bad).locale === null, `${JSON.stringify(bad)} reads as the default`);
    }
    assert(normalizeLanguageSettings({ locale: 'pt-BR' }).locale === 'pt-BR', 'a locale code is kept');
    assert(Object.isFrozen(normalizeLanguageSettings({})), 'settings are immutable');

    const storage = new InMemoryStorageProvider();
    const store = new LanguageSettingsStore({ storageProvider: storage });
    assert(store.get().locale === null, 'nothing stored follows the browser');
    store.save({ locale: 'en-XA' });
    assert(new LanguageSettingsStore({ storageProvider: storage }).get().locale === 'en-XA', 'a new store reads the saved choice');
    store.save({ locale: null });
    assert(store.get().locale === null, 'following the browser again is saved');
    storage.save('language-settings', 'garbage');
    assert(store.get().locale === null, 'a damaged entry follows the browser');

    class ThrowingStorage extends StorageProvider {
        load() { throw new Error('unreadable'); }
    }
    assert(new LanguageSettingsStore({ storageProvider: new ThrowingStorage() }).get().locale === null, 'unreadable storage follows the browser');
    let refused = false;
    try {
        new LanguageSettingsStore({ storageProvider: {} });
    } catch {
        refused = true;
    }
    assert(refused, 'a StorageProvider is required');
    console.log('✓ the language setting is read leniently and kept on this device');
}

// The Language page saves the choice, waits for it to be on disk, and only
// then reloads.
{
    const storage = new InMemoryStorageProvider();
    const languageSettingsStore = new LanguageSettingsStore({ storageProvider: storage });
    let reloads = 0;
    const order = [];
    const flushStorage = async () => { order.push(`flush ${languageSettingsStore.get().locale}`); };
    const view = mountComponent(LanguageSettingsView, { languageSettingsStore, flushStorage, languagePageLocale: null, reloadPage: (code) => { reloads += 1; order.push(`reload ${code}`); } });
    assert(view.available, 'the page works with a store');
    assert(view.selected.value === view.AUTOMATIC, 'with nothing saved, the browser decides');
    assert(!view.changed.value, 'nothing to save yet');
    assert(view.languages.value.some((option) => option.value === 'en' && option.label === 'English'), 'English is listed by its own name');
    assert(!view.languages.value.some((option) => option.value === PSEUDO_LOCALE), 'the pseudo-locale is listed apart');
    assert(view.translatorLocales.value.some((option) => option.value === PSEUDO_LOCALE), '…under For translators');

    view.selected.value = PSEUDO_LOCALE;
    assert(view.changed.value, 'a different choice can be saved');
    await view.save();
    assert(languageSettingsStore.get().locale === PSEUDO_LOCALE && reloads === 1, 'saving stores the choice and reloads');
    assert(JSON.stringify(order) === JSON.stringify([`flush ${PSEUDO_LOCALE}`, `reload ${PSEUDO_LOCALE}`]), `the choice is flushed to disk before the reload (${order})`);

    const failing = async () => { throw new Error('disk full'); };
    let reloadedIn;
    const reopened = mountComponent(LanguageSettingsView, { languageSettingsStore, flushStorage: failing, languagePageLocale: null, reloadPage: (code) => { reloads += 1; reloadedIn = code; } });
    assert(reopened.selected.value === PSEUDO_LOCALE, 'the page shows the saved choice');
    reopened.selected.value = reopened.AUTOMATIC;
    const warn = console.warn;
    console.warn = () => {};
    try {
        await reopened.save();
    } finally {
        console.warn = warn;
    }
    assert(languageSettingsStore.get().locale === null && reloads === 2 && reloadedIn === null, 'choosing the browser again clears the saved choice, and a failed flush still reloads');

    // On a language page, the page's language is showing whatever is saved,
    // so it is the one selected; choosing another passes it on, for the
    // reload to open that language's page.
    languageSettingsStore.save({ locale: 'ja' });
    const onIndonesianPage = mountComponent(LanguageSettingsView, { languageSettingsStore, flushStorage, languagePageLocale: 'id', reloadPage: (code) => { reloads += 1; reloadedIn = code; } });
    assert(onIndonesianPage.selected.value === 'id' && !onIndonesianPage.changed.value, 'on a language page, its language is selected, whatever is saved');
    onIndonesianPage.selected.value = 'ja';
    assert(onIndonesianPage.changed.value, 'the saved language can be chosen again from another language\'s page');
    await onIndonesianPage.save();
    assert(languageSettingsStore.get().locale === 'ja' && reloads === 3 && reloadedIn === 'ja', 'choosing a language on a language page saves it and reloads in it');

    const withoutStore = mountComponent(LanguageSettingsView, { flushStorage, reloadPage: () => { reloads += 1; } });
    await withoutStore.save();
    assert(!withoutStore.available && reloads === 3, 'without a store the page saves nothing and never reloads');
    console.log('✓ the Language page saves the choice, flushes it to disk, then reloads');
}

// The app-wide translator: English, which the test runner sets before every
// test as the app does before it draws anything; it switches, and the page is told.
{
    assert(currentLocale().code === SOURCE_LOCALE, 'English before any locale is set');
    assert(t('app.nav.home') === 'Home', 'English text');

    const unknown = await setAppLocale('xx');
    assert(unknown.code === SOURCE_LOCALE, 'an unknown locale leaves English in place');

    await setAppLocale(PSEUDO_LOCALE);
    assert(currentLocale().code === PSEUDO_LOCALE, 'the pseudo-locale is set');
    assert(t('app.nav.home') === pseudoLocalize('Home'), 'text comes from the pseudo-locale');
    assert(t('language.current', { language: 'English' }).includes('English'), 'parameters still fill in');
    assert(formatNumber(1234.5) === '1,234.5', 'numbers are formatted as English for the pseudo-locale');
    assert(formatDate(Date.UTC(2026, 0, 2), { month: 'short', timeZone: 'UTC' }) === 'Jan', 'dates too');

    const doc = { documentElement: { lang: '', dir: '' } };
    applyDocumentLanguage(doc);
    assert(doc.documentElement.lang === 'en' && doc.documentElement.dir === 'ltr', 'the page is marked as English, left to right');

    await setAppLocale(SOURCE_LOCALE);
    assert(t('app.nav.home') === 'Home', 'back to English');
    console.log('✓ the app-wide translator switches locale and marks the page');
}

// The compass's place reading names every water feature, the sea included.
{
    const { spatialContextDescription } = await import('../ui/i18n/worldText.js');
    assert(spatialContextDescription({ terrainZone: 'WATER', hydrologyFeature: 'SEA' }) === 'Water · sea', 'the sea is named');
    assert(spatialContextDescription({ terrainZone: 'WATER', hydrologyFeature: 'LAKE' }) === 'Water · lake', 'a lake is named');
    assert(spatialContextDescription({ terrainZone: 'GRASSLAND', hydrologyFeature: 'RIVER' }) === 'Grassland · river', 'a river is named');
    assert(spatialContextDescription({ terrainZone: 'ROCK', hydrologyFeature: 'NONE' }) === 'Rock', 'no water feature adds nothing');
    console.log('✓ the place reading names the sea, lakes and rivers');
}
