// Reports exact English/Japanese message matches. The allowlist is keyed
// by message so a new untranslated phrase must be reviewed explicitly.
import ENGLISH from '../ui/i18n/messages/en.js';
import JAPANESE from '../ui/i18n/messages/ja.js';

export const INTENTIONAL_ENGLISH_KEYS = new Set([
    'sound.spatial', 'license.other', 'publicationLink.label.steem',
    'publicationLink.label.blurt', 'remixFamily.titleOnly', 'modelExport.glbShort',
    'modelExport.objShort', 'help.where', 'transformFeedback.degrees',
    'numericPanel.rotationShort', 'blueprintExchange.summary', 'storage.arweave',
    'storage.steem', 'storage.blurt', 'structureInfo.footprintValue',
    'worldView.id', 'worldLocationBrowser.coordinates', 'units.coordinates',
    'units.meters', 'units.metersSpaced', 'geographicPlace.summary',
    'compassIndicator.heading', 'publications.nonce', 'homeView.showcaseFallback',
    'publications.txid', 'publications.txid2', 'peerConnections.webrtc'
]);

function forms(value) {
    return typeof value === 'string' ? [value] : Object.values(value);
}

export function findUntranslatedJapaneseMessages(english = ENGLISH, japanese = JAPANESE) {
    return Object.keys(english).filter((key) => {
        if (INTENTIONAL_ENGLISH_KEYS.has(key)) return false;
        const source = forms(english[key]);
        const translated = forms(japanese[key] ?? '');
        return translated.some((value) => source.includes(value));
    }).map((key) => ({ key, english: english[key], japanese: japanese[key] }));
}

function main() {
    const candidates = findUntranslatedJapaneseMessages();
    for (const { key, japanese } of candidates) {
        console.error(`Untranslated Japanese message: ${key} = ${JSON.stringify(japanese)}`);
    }
    if (candidates.length) {
        console.error(`✗ ${candidates.length} exact English/Japanese message match(es) need review.`);
        process.exitCode = 1;
    } else {
        console.log(`✓ Japanese catalog has no unapproved exact English matches (${Object.keys(JAPANESE).length} keys checked).`);
    }
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
