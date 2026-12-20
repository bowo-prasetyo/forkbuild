import { computed, inject, ref } from 'vue';
import { availableLocales, currentLocale, t } from '../i18n/i18n.js';
import { findLocale, negotiateLocale } from '../i18n/locales.js';
import { languagePageLocale, reloadApp } from '../i18n/languagePage.js';
import { flushLocalStorage } from '../../storage/LocalStorageProvider.js';
import { sortOptionsByLabel } from '../../utils/sortOptionsByLabel.js';

// Chooses the language ForkBuild shows on this device. Saving reloads the
// page rather than switching in place (see ui/i18n/i18n.js). Each language is
// listed by its own name, so it can be found whatever is showing now.
// "Match this browser" names the browser's language, not a language page's.
// On a language page (/ja/ …), the language showing is the page's, whatever
// is saved, so the page's is the one selected, and choosing another goes on
// to that language's page (ui/i18n/languagePage.js).
const AUTOMATIC = '';

export default {
    name: 'LanguageSettingsView',
    setup() {
        const languageSettingsStore = inject('languageSettingsStore', null);
        // Shown in `code` (null: the browser's): on a language page, that
        // language's page or the site's root (ui/i18n/languagePage.js).
        const reload = inject('reloadPage', (code) => reloadApp(code));
        const pageLocale = inject('languagePageLocale', languagePageLocale());
        // The choice is on disk before the page goes: storage reaches
        // IndexedDB in the background (storage/IndexedDbStorageBackend.js),
        // and a reload straight after saving could leave it behind.
        const flushStorage = inject('flushStorage', flushLocalStorage);

        const saved = languageSettingsStore ? languageSettingsStore.get().locale : null;
        const showing = findLocale(pageLocale) || findLocale(saved);
        const initial = showing ? showing.code : AUTOMATIC;
        const selected = ref(initial);
        const browserLocale = findLocale(negotiateLocale(null, navigator.languages));

        const languages = computed(() => sortOptionsByLabel(
            availableLocales().filter((locale) => !locale.pseudo).map((locale) => ({ value: locale.code, label: locale.name }))
        ));
        const translatorLocales = computed(() => availableLocales()
            .filter((locale) => locale.pseudo)
            .map((locale) => ({ value: locale.code, label: locale.name })));
        // What the pseudo-locale showing now does, when one is.
        const pseudoNote = computed(() => {
            const locale = currentLocale();
            if (!locale.pseudo) return null;
            return locale.dir === 'rtl' ? 'language.pseudoRtlNote' : 'language.pseudoNote';
        });
        const changed = computed(() => selected.value !== initial);

        async function save() {
            if (!languageSettingsStore) {
                return;
            }
            const code = selected.value === AUTOMATIC ? null : selected.value;
            languageSettingsStore.save({ locale: code });
            try {
                await flushStorage();
            } catch (error) {
                // Reloaded all the same: the choice is in this page's copy, and
                // storage that can't be written says so on its own.
                console.warn('[language] Could not store the choice before reloading.', error);
            }
            reload(code);
        }

        return {
            t, AUTOMATIC, selected, languages, translatorLocales, browserLocale, pseudoNote, changed, save,
            available: Boolean(languageSettingsStore),
            currentName: currentLocale().name
        };
    },
    template: `
        <section class="language-settings-view">
            <h1>{{ t('language.title') }}</h1>
            <p class="form-hint form-hint--neutral">{{ t('language.intro') }}</p>
            <p v-if="!available" class="form-hint">{{ t('language.unavailable') }}</p>
            <div v-else class="language-settings-form">
                <p class="form-hint form-hint--neutral">{{ t('language.current', { language: currentName }) }}</p>
                <label class="form-label" for="language-settings-select">{{ t('language.label') }}</label>
                <select id="language-settings-select" v-model="selected" class="form-select">
                    <option :value="AUTOMATIC">{{ t('language.automatic', { language: browserLocale.name }) }}</option>
                    <option v-for="option in languages" :key="option.value" :value="option.value">{{ option.label }}</option>
                    <optgroup :label="t('language.forTranslators')">
                        <option v-for="option in translatorLocales" :key="option.value" :value="option.value">{{ option.label }}</option>
                    </optgroup>
                </select>
                <p class="form-hint form-hint--neutral">{{ t('language.reloadNote') }}</p>
                <p v-if="pseudoNote" class="form-hint form-hint--neutral">{{ t(pseudoNote) }}</p>
                <button type="button" class="action-btn action-btn--primary" :disabled="!changed" @click="save">{{ t('language.save') }}</button>
                <p class="form-hint form-hint--neutral">{{ t('language.helpTranslate') }}</p>
            </div>
        </section>
    `
};
