import ENGLISH from '../ui/i18n/messages/en.js';
import JAPANESE from '../ui/i18n/messages/ja.js';
import { findUntranslatedJapaneseMessages, INTENTIONAL_ENGLISH_KEYS } from '../scripts/check-japanese-localization.mjs';
import { assert } from './support/Assert.js';

{
    const candidates = findUntranslatedJapaneseMessages();
    assert(candidates.length === 0, `no unapproved English strings remain in Japanese (found: ${candidates.map(({ key }) => key).join(', ')})`);
    assert(INTENTIONAL_ENGLISH_KEYS.has('publications.nonce') && INTENTIONAL_ENGLISH_KEYS.has('publications.txid'),
        'protocol field names are explicitly allowlisted');
    assert(!INTENTIONAL_ENGLISH_KEYS.has('metadataEditor.tagsPlaceholder'),
        'user-facing example placeholders are never allowlisted');
}

{
    const text = Object.values(JAPANESE).flatMap((value) => typeof value === 'string' ? [value] : Object.values(value)).join('\n');
    for (const term of ['ワールド', 'ブロック', '作品', 'リミックス', 'ピア', 'アイデンティティ', 'パスフレーズ', 'アンカー', '元に戻す']) {
        assert(text.includes(term), `Japanese catalog uses glossary term ${term}`);
    }
    assert(Object.keys(JAPANESE).length === Object.keys(ENGLISH).length, 'Japanese catalog remains complete');
}

console.log('✓ Japanese localization quality checks passed.');
