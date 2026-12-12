// The link-preview cards: the picture a pasted link to ForkBuild shows, one
// for each language it ships (docs/Deployment.md, "Link previews and
// installing"). scripts/brand-icons.mjs draws them, in a real browser, and
// they are committed; the pages that show them name them here:
// index.html and each language page (scripts/languagePages.mjs), and the
// user guide's pages (scripts/guidePages.mjs).
//
// A card says what the Home page says, in its language: the heading
// (homeView.heroTitle), the lead (homeView.heroLead) and the line under the
// logo's name (homeView.tagline), beside Home's village. English's is
// assets/social/forkbuild-card.png, which other places point at too (the
// rendezvous worker's previews of shared builds fall back to it); every
// other language's is forkbuild-card-<code>.png.
//
// assets/social/cards.json records the words each card was drawn with, by a
// short hash: tests/SocialCards.test.js fails when a language's messages
// say something else, so a changed heading or lead is drawn again
// (`node scripts/brand-icons.mjs`) rather than left on an old card.
import { createHash } from 'node:crypto';
import { SOURCE_LOCALE } from '../ui/i18n/locales.js';

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;
export const CARDS_MANIFEST = 'assets/social/cards.json';

export function socialCardFile(code) {
    return code === SOURCE_LOCALE ? 'assets/social/forkbuild-card.png' : `assets/social/forkbuild-card-${code}.png`;
}

// The words on a language's card.
export function cardText(messages) {
    const text = { title: messages['homeView.heroTitle'], lead: messages['homeView.heroLead'], line: messages['homeView.tagline'] };
    for (const [part, value] of Object.entries(text)) {
        if (typeof value !== 'string' || value === '') throw new Error(`socialCards: no ${part} message`);
    }
    return text;
}

// The card's description for people who can't see it, in its language.
export function cardAlt(messages) {
    const alt = messages['homeView.previewImageAlt'];
    if (typeof alt !== 'string' || !alt.includes('{title}')) throw new Error('socialCards: no homeView.previewImageAlt message with {title}');
    return alt.replace('{title}', cardText(messages).title);
}

// What cards.json records for a card: a short hash of its words.
export function cardTextHash(messages) {
    return createHash('sha256').update(JSON.stringify(cardText(messages))).digest('hex').slice(0, 16);
}
