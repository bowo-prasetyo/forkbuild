// Keeps the Arabic terms in the localization glossary recognizable in the UI.
// The checks are deliberately key-scoped: grammatical inflection is welcome,
// but core product concepts should not drift between unrelated synonyms.
import ARABIC_MESSAGES from '../ui/i18n/messages/ar.js';
import { assert } from './support/Assert.js';

const canonicalTerms = [
    ['World / worlds', 'app.nav.myWorlds', /عوالمي/],
    ['Builds', 'app.nav.myBuilds', /أبنيتي/],
    ['Editor', 'app.nav.editor', /ابنِ/],
    ['Peers', 'app.nav.peers', /النظراء/],
    ['Signed Records', 'app.nav.publications', /السجلات الموقّعة/],
    ['Identities', 'app.nav.myIdentities', /هوياتي/],
    ['Remix', 'document.forkOf', /إعادة مزج/],
    ['Passphrase', 'passphrase.choose', /عبارة المرور/]
];

for (const [term, key, expected] of canonicalTerms) {
    const value = ARABIC_MESSAGES[key];
    assert(typeof value === 'string' && expected.test(value),
        `Arabic glossary term "${term}" remains consistent in ${key} (got ${JSON.stringify(value)})`);
}

// Every history action on bricks uses the same Arabic noun, including every
// plural category. The count-free zero form uses the plural noun as Arabic
// grammar requires after zero.
const brickKeys = [
    'history.placeBricks', 'history.deleteBricks', 'history.moveBricks',
    'history.rotateBricks', 'history.recolorBricks', 'history.pasteBricks',
    'history.alignBricks', 'history.distributeBricks', 'history.groupBricks',
    'history.addToGroup', 'history.removeFromGroup', 'history.tiltBricks'
];
for (const key of brickKeys) {
    const forms = ARABIC_MESSAGES[key];
    for (const [category, value] of Object.entries(forms)) {
        assert(/قطع|قطعة/.test(value), `${key}.${category} uses the glossary's brick term`);
    }
}

console.log('✓ Arabic product terminology stays consistent with its glossary.');
