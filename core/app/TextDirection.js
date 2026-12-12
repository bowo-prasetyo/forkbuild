// Which way a piece of text runs, from its letters: Arabic, Hebrew and the
// other right-to-left scripts, or everything else. Used where text people
// wrote meets text in the app's language (ui/i18n/Translator.js) and where
// text is drawn into a canvas (renderer/canvasText.js).

// Scripts written right to left.
const RIGHT_TO_LEFT_SCRIPT = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}\p{Script=Adlam}]/u;
// Marks that start a run in a direction: RLE, RLO, RLI and LRE, LRO, LRI.
const RIGHT_TO_LEFT_MARK = /[\u202B\u202E\u2067]/;
const LEFT_TO_RIGHT_MARK = /[\u202A\u202D\u2066]/;
const LETTER = /\p{L}/u;

// 'rtl' or 'ltr': the direction of `text`'s first letter (or of a mark
// before it that sets one), else `fallback`, for text with no letters at all.
export function textDirection(text, fallback = 'ltr') {
    for (const character of String(text ?? '')) {
        if (RIGHT_TO_LEFT_MARK.test(character)) return 'rtl';
        if (LEFT_TO_RIGHT_MARK.test(character)) return 'ltr';
        if (LETTER.test(character)) return RIGHT_TO_LEFT_SCRIPT.test(character) ? 'rtl' : 'ltr';
    }
    return fallback;
}

// Whether `text` holds a letter that runs against `direction` ('ltr' or
// 'rtl'), or a mark that sets a direction: text that, set inside a sentence
// running `direction`, could pull the words and punctuation around it out
// of order unless it is isolated.
export function runsAgainst(text, direction) {
    for (const character of String(text ?? '')) {
        if (RIGHT_TO_LEFT_MARK.test(character) || LEFT_TO_RIGHT_MARK.test(character)) return true;
        if (!LETTER.test(character)) continue;
        if (RIGHT_TO_LEFT_SCRIPT.test(character) !== (direction === 'rtl')) return true;
    }
    return false;
}
