// French localization quality gates: placeholders, terminology, guide/UI
// alignment, and accidental untranslated English sentences.
import { readFile } from 'node:fs/promises';
import EN from '../ui/i18n/messages/en.js';
import FR from '../ui/i18n/messages/fr.js';
import { assert } from './support/Assert.js';

const placeholders = (value) => [...value.matchAll(/\\{([A-Za-z][A-Za-z0-9_]*)\\}/g)].map((match) => match[1]);
const forms = (value) => typeof value === 'string' ? [value] : Object.values(value);
const placeholderSet = (value) => new Set(forms(value).flatMap(placeholders));
const sameSet = (a, b) => a.size === b.size && [...a].every((item) => b.has(item));

// P3: every French message keeps the complete source parameter contract.
// Plural forms may reorder or repeat parameters, but collectively must not
// lose one (and no form may introduce a parameter English does not provide).
for (const [key, source] of Object.entries(EN)) {
    const translated = FR[key];
    assert(translated !== undefined, `French has ${key}`);
    assert(typeof translated === typeof source, `French ${key} has the source message shape`);
    const allowed = placeholderSet(source);
    const used = placeholderSet(translated);
    assert(sameSet(used, allowed), `French ${key} preserves all source placeholders (expected ${[...allowed]}, got ${[...used]})`);
    for (const form of forms(translated)) {
        assert(placeholders(form).every((name) => allowed.has(name)), `French ${key} uses only declared placeholders`);
    }
}
console.log('✓ French placeholder parity');

// P2: social terms are deliberately distinct: a peer is a network contact,
// while a friend is a separate relationship; Following is the page concept,
// displayed as Abonnements in navigation.
assert(FR['app.nav.peers'] === 'Pairs', 'the peer navigation label is Pairs');
assert(FR['app.nav.following'] === 'Abonnements', 'the following navigation label is Abonnements');
assert(FR['app.nav.conversations'] === 'Conversations', 'the conversations label is stable');
assert(FR['peerConnections.peers'] === 'Pairs', 'the peer page uses the same term as navigation');
assert(FR['followingView.following'] === 'Abonnements', 'the following page uses the same term as navigation');
assert(FR['chatView.chatRequiresAMutualFriendship'].includes('amitié mutuelle'), 'friendship remains distinct from peer connectivity');
const guide = await readFile(new URL('../docs/user/fr/01-GettingStarted.md', import.meta.url), 'utf8');
assert(guide.includes('**Pairs**') && guide.includes('**Abonnements**') && guide.includes('**Conversations**'),
    'the French guide uses the same social navigation labels as the UI');
assert(guide.includes('chinois simplifié'), 'the French guide lists Simplified Chinese among available languages');
console.log('✓ French social terminology and guide/UI alignment');

// P3: detect an untranslated English sentence without flagging protocol names,
// acronyms, product names, or short labels. Only exact source/translation
// matches that read as a multi-word English sentence are considered leakage.
const englishFunctionWords = /\\b(?:the|and|you|your|to|with|for|from|is|are|can|will|this|that|when|what|how|not|have|has|of|on|in|it|its)\\b/i;
const leaked = [];
for (const [key, source] of Object.entries(EN)) {
    const sourceForms = forms(source);
    const translatedForms = forms(FR[key]);
    for (let index = 0; index < sourceForms.length; index += 1) {
        const english = sourceForms[index];
        if (english === translatedForms[index]
            && english.trim().split(/\\s+/).length >= 6
            && englishFunctionWords.test(english)) {
            leaked.push(key);
        }
    }
}
assert(leaked.length === 0, `no full English sentences leak into French (found: ${leaked.slice(0, 8).join(', ')})`);
console.log('✓ no obvious untranslated English sentences');
