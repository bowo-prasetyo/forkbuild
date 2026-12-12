// Text drawn into a 2D canvas, the right way round for the language it is in:
// a canvas knows nothing of the page's <html dir>, so the callers here say
// which edge each line hangs from, and each string is shaped in its own
// direction (an English title stays "My house!", an Arabic one reads from
// the right), as dir="auto" would on the page.

import { textDirection } from '../core/app/TextDirection.js';

export { textDirection };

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
