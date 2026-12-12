// Text drawn into a 2D canvas, the right way round for the language it is in:
// a canvas knows nothing of the page's <html dir>, so the callers here say
// which edge each line hangs from, and each string is shaped in its own
// direction (an English title stays "My house!", an Arabic one reads from
// the right), as dir="auto" would on the page.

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

// Which edge, 'left' or 'right', a line's start hangs from on a page read in
// `direction`, and which edge its end does.
export function startEdge(direction) {
    return direction === 'rtl' ? 'right' : 'left';
}

export function endEdge(direction) {
    return direction === 'rtl' ? 'left' : 'right';
}

// `text` drawn with its `edge` ('left', 'right' or 'center') at x, shaped in
// its own direction (`fallback` when it has no letters).
export function drawText(context, text, x, y, edge, fallback = 'ltr') {
    context.direction = textDirection(text, fallback);
    context.textAlign = edge;
    context.fillText(text, x, y);
}
