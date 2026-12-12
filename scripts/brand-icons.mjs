// Draws the app's PNG icons (assets/icons/) and the link-preview cards
// (assets/social/, one for each language: scripts/socialCards.mjs) from the
// logo, in a real browser, with no network. The logo is
// assets/icons/logo-mark.svg, a little house and a remix of it behind;
// favicon.svg is its small version, one brick, and is drawn by hand rather
// than here. A card's picture is Home's own turning village, taken from this
// checkout, and its words are Home's, in the card's language.
//
//   node scripts/brand-icons.mjs
//
// Needs Chromium as the tests do (`npx playwright-core install chromium`, or
// set CHROMIUM_PATH), and fonts for every language's letters (Japanese,
// Korean and Chinese among them). Run it again after changing the logo,
// Home's showcase, or a language's Home heading, lead or tagline
// (tests/SocialCards.test.js says when), and commit the pictures it writes
// and assets/social/cards.json.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { searchLocales } from './languagePages.mjs';
import { CARDS_MANIFEST, CARD_HEIGHT, CARD_WIDTH, cardText, cardTextHash, socialCardFile } from './socialCards.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME_TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
// --paper, --ink and --accent-ink in css/main/theme.css.
const PAPER = '#f6efe2';
const INK = '#2e261c';
const ACCENT_INK = '#2b6e45';

function serve(dir) {
    const server = createServer(async (request, response) => {
        let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        if (path.endsWith('/')) path += 'index.html';
        const file = normalize(join(dir, path));
        if (!file.startsWith(dir)) return response.writeHead(403).end();
        try {
            const body = await readFile(file);
            response.writeHead(200, { 'Content-Type': MIME_TYPES[extname(file)] || 'application/octet-stream' });
            response.end(body);
        } catch {
            response.writeHead(404).end();
        }
    });
    return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const dataUrl = (type, bytes) => `data:${type};base64,${Buffer.from(bytes).toString('base64')}`;
const mark = dataUrl('image/svg+xml', readFileSync(join(root, 'assets/icons/logo-mark.svg')));

// The logo on paper, square to the edge: the device rounds or masks it.
// `width` is the logo's share of the side. A maskable icon keeps it inside
// the middle circle every mask leaves (80% across), so it is smaller.
const ICONS = [
    { file: 'assets/icons/icon-192.png', size: 192, width: 0.78 },
    { file: 'assets/icons/icon-512.png', size: 512, width: 0.78 },
    { file: 'assets/icons/apple-touch-icon.png', size: 180, width: 0.74 },
    { file: 'assets/icons/icon-maskable-512.png', size: 512, width: 0.6 }
];

function iconPage({ width }) {
    return `<!doctype html><html><body style="margin:0;height:100vh;display:grid;place-items:center;background:${PAPER}">
        <img src="${mark}" style="width:${width * 100}vw"></body></html>`;
}

const escapeHtml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Home's words in `code`'s language, beside its village: its heading, its
// lead and its tagline. The words shrink, a step at a time, until they fit
// (fitWords()), so a longer translation still shows whole. A right-to-left
// language's card is mirrored: its words on the right, read from there.
function cardPage(showcase, code, text, dir = 'ltr') {
    return `<!doctype html><html lang="${code}" dir="${dir}"><head><style>
        body { margin: 0; width: ${CARD_WIDTH}px; height: ${CARD_HEIGHT}px; display: flex; align-items: center; gap: 56px;
               padding: 0 64px; box-sizing: border-box; background: ${PAPER}; color: ${INK};
               font-family: Inter, system-ui, sans-serif; }
        .words { flex: 1; max-height: 540px; overflow: hidden; }
        .brand { display: flex; align-items: center; gap: 16px; font-size: 34px; font-weight: 700; letter-spacing: 0.01em; }
        .brand img { height: 52px; }
        h1 { margin: 34px 0 18px; font-size: 54px; line-height: 1.12; letter-spacing: -0.01em; word-break: auto-phrase; text-wrap: balance; }
        p { margin: 0; font-size: 23px; line-height: 1.45; color: #5f5040; word-break: auto-phrase; }
        .line { margin-top: 26px; font-size: 22px; font-weight: 700; color: ${ACCENT_INK}; }
        [dir="rtl"] h1, [dir="rtl"] .brand { letter-spacing: 0; }
        .village { width: 540px; height: 405px; border-radius: 16px; object-fit: cover;
                   box-shadow: 0 12px 40px rgba(74, 52, 24, 0.2); }
    </style></head><body>
        <div class="words">
            <div class="brand"><img src="${mark}" alt="">ForkBuild</div>
            <h1>${escapeHtml(text.title)}</h1>
            <p>${escapeHtml(text.lead)}</p>
            <div class="line">${escapeHtml(text.line)}</div>
        </div>
        <img class="village" src="${showcase}" alt="">
    </body></html>`;
}

// Shrinks the heading and the lead together until the words fit the card.
function fitWords() {
    const words = document.querySelector('.words');
    const heading = words.querySelector('h1');
    const lead = words.querySelector('p');
    let scale = 1;
    while (words.scrollHeight > words.clientHeight && scale > 0.6) {
        scale -= 0.04;
        heading.style.fontSize = `${54 * scale}px`;
        lead.style.fontSize = `${23 * Math.max(scale, 0.8)}px`;
    }
    return { scale, fits: words.scrollHeight <= words.clientHeight };
}

const server = await serve(root);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
    for (const icon of ICONS) {
        const page = await browser.newPage({ viewport: { width: icon.size, height: icon.size } });
        await page.setContent(iconPage(icon));
        await page.screenshot({ path: join(root, icon.file) });
        console.log(`✓ ${icon.file}`);
        await page.close();
    }

    // Home's village at twice the size, so it stays sharp on the card. A
    // fresh context: no saved documents, the village a first visit sees.
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const home = await context.newPage();
    await home.goto(base + '#/');
    await home.waitForSelector('.home-showcase canvas', { timeout: 60_000 });
    await home.waitForTimeout(2500);
    // The village alone: Home's "Start building" chip over it is in one
    // language, and the card is drawn in all of them.
    await home.evaluate(() => { for (const chip of document.querySelectorAll('.home-showcase-start')) chip.style.display = 'none'; });
    const showcase = dataUrl('image/png', await home.locator('.home-showcase').screenshot());
    await context.close();

    const manifest = {};
    const card = await browser.newPage({ viewport: { width: CARD_WIDTH, height: CARD_HEIGHT } });
    for (const locale of searchLocales()) {
        const messages = await locale.loadMessages();
        await card.setContent(cardPage(showcase, locale.code, cardText(messages), locale.dir));
        await card.evaluate(() => document.fonts.ready);
        const fit = await card.evaluate(fitWords);
        if (!fit.fits) throw new Error(`${locale.code}: the card's words don't fit, even at ${Math.round(fit.scale * 100)}%; shorten them`);
        const file = socialCardFile(locale.code);
        await card.screenshot({ path: join(root, file) });
        manifest[locale.code] = { file, text: cardTextHash(messages) };
        console.log(`✓ ${file}${fit.scale < 1 ? ` (words at ${Math.round(fit.scale * 100)}%)` : ''}`);
    }
    writeFileSync(join(root, CARDS_MANIFEST), `${JSON.stringify(manifest, null, 4)}\n`);
    console.log(`✓ ${CARDS_MANIFEST}`);
} finally {
    await browser.close();
    server.close();
}
