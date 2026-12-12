// The user guide (docs/user/) as web pages on the published site, one for
// each chapter in each language, for people who search for help in their own
// language and for the app's own links to it (ui/i18n/userGuide.js). See
// docs/Deployment.md, "Search engines and languages". scripts/build.mjs calls
// buildGuidePages() and writes what it returns.
//
// - guide/ is the English guide's contents (docs/user/README.md), and
//   guide/<chapter>/ each chapter: guide/getting-started/ from
//   01-GettingStarted.md, guide/faq/ from FAQ.md (guideSlug()). The privacy
//   notice, docs/Privacy.md, is guide/privacy/, as its translations are part
//   of each translated guide. A translation is at <code>/guide/…, under the
//   same name as the English file it is a translation of (its
//   "translation-of" comment), so every language's page of a chapter is
//   found from any other's.
// - Each page is plain HTML and the guide's own stylesheet, with no script at
//   all; its Content Security Policy allows none. Its head has its language,
//   the chapter's heading as the title, its first paragraph as the
//   description, a canonical link to itself and an alternate link (hreflang)
//   to the chapter in every language that has it, English as the default.
// - Links between chapters go to their pages, in the same language; links to
//   the guide's pictures go to docs/user/img/, which the site publishes for
//   them; links to anything else in the repository (the developer
//   documentation) go to it on GitHub. Headings carry the anchors GitHub
//   gives them, so a link to a section works on either.
// - The Markdown is GitHub's (tables, autolinks), rendered by marked. The
//   guide has no HTML of its own, and any that appears is shown as text, not
//   used: these pages run nothing from the repository's prose.
//
// The words around the chapter (the link back to the contents, to the app)
// are the app's messages (ui/i18n/messages/).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { LOCALES, SOURCE_LOCALE } from '../ui/i18n/locales.js';
import { GUIDE_META, REPOSITORY_URL, guidePagePath } from '../ui/i18n/userGuide.js';
import { guideChapterFiles, guideSections, headingSlug } from '../core/help/GuideSearch.js';
import { openGraphLocale, pagePath, searchLocales } from './languagePages.mjs';
import { CARD_HEIGHT, CARD_WIDTH, cardAlt, socialCardFile } from './socialCards.mjs';

export { GUIDE_META };

const ENGLISH_GUIDE = 'docs/user';
const ENGLISH_PRIVACY = 'docs/Privacy.md';
export const GUIDE_IMAGES = 'docs/user/img/';
const DESCRIPTION_LENGTH = 160;
const WIDE = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\u3000-\\u303f\\uff00-\\uffef';
const WIDE_SPACE = new RegExp(`([${WIDE}]) (?=[${WIDE}])`, 'gu');
const WIDE_BREAK = new RegExp(`([${WIDE}])\\n(?=[${WIDE}])`, 'gu');

// Where a language's guide is, in the repository.
export function guideDirectory(code) {
    return code === SOURCE_LOCALE ? ENGLISH_GUIDE : `${ENGLISH_GUIDE}/${code}`;
}

// The English file a translated chapter is a translation of, from its first
// line's comment, or null.
export function translationOf(markdown) {
    return String(markdown).match(/<!--\s*translation-of:\s*(\S+)/)?.[1] || null;
}

function escapeHtml(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// From one page of the site to another (both relative to the root, a page's
// ending in '/'), as a relative address, so the pages work wherever the site is.
export function relativeUrl(fromPage, to) {
    const depth = fromPage.split('/').filter(Boolean).length;
    return '../'.repeat(depth) + to || './';
}

// The guide's pages: for each language with a guide, each of its chapters,
// `{ code, file (the repository's path), key (the English file's), path (the
// page, relative to the root), markdown }`. `read(file)` reads a file of the
// repository and `files` lists them all (git's tracked files).
export function guideSources({ files, read, locales = LOCALES }) {
    const pages = [];
    for (const locale of searchLocales(locales)) {
        const directory = guideDirectory(locale.code);
        const own = files.filter((file) => path.posix.dirname(file) === directory && file.endsWith('.md'));
        if (locale.code === SOURCE_LOCALE && files.includes(ENGLISH_PRIVACY)) own.push(ENGLISH_PRIVACY);
        if (!own.includes(`${directory}/README.md`)) continue;
        for (const file of own) {
            const markdown = read(file);
            const key = locale.code === SOURCE_LOCALE ? file : translationOf(markdown);
            if (!key) throw new Error(`${file}: a translated chapter needs its <!-- translation-of: … --> comment`);
            pages.push({ code: locale.code, file, key, path: guidePagePath(locale.code, path.posix.basename(key)), markdown });
        }
    }
    return pages;
}

// A chapter's heading, without its number ("01 — Getting Started" → "Getting Started").
function headingOf(markdown, file) {
    const heading = guideSections(markdown, file)[0]?.heading || '';
    return heading.replace(/^\d+\s*[—–-]\s*/, '').trim();
}

// The first paragraph a reader sees, cut to about a search result's length.
export function descriptionOf(markdown, file) {
    const paragraph = guideSections(markdown, file).flatMap((section) => section.paragraphs).find((text) => text && !text.startsWith('•')) || '';
    // A line break between two Japanese or Chinese letters is no space.
    const text = paragraph.replace(/\s+/g, ' ').replace(WIDE_SPACE, '$1').trim();
    if (text.length <= DESCRIPTION_LENGTH) return text;
    const cut = text.slice(0, DESCRIPTION_LENGTH - 1);
    const space = cut.lastIndexOf(' ');
    return `${(space > DESCRIPTION_LENGTH / 2 ? cut.slice(0, space) : cut).replace(/[\s,.;:—–-]+$/, '')}…`;
}

// The Markdown a page shows: without its comments and the language links at
// its top, which the page gives itself. Taken out until none is left, so that
// taking one out can't join the pieces around it into another ("<!<!-- -->--");
// an unclosed one is left to the renderer, which shows HTML only as text.
export function withoutComments(markdown) {
    let text = String(markdown);
    for (let previous = null; previous !== text;) {
        previous = text;
        text = text
            .replace(/<!--\s*languages\s*-->[\s\S]*?<!--\s*\/languages\s*-->/g, '')
            .replace(/<!--[\s\S]*?-->/g, '');
    }
    return text;
}

// A chapter's Markdown as HTML for `page`, its links resolved as the header
// above says. `pagesByFile` maps a repository path to its page's path.
export function renderChapter(page, pagesByFile) {
    const anchors = new Map();
    const resolve = (href) => {
        if (!href || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('#') || href.startsWith('//')) return href;
        const hashAt = href.indexOf('#');
        const target = hashAt === -1 ? href : href.slice(0, hashAt);
        const hash = hashAt === -1 ? '' : href.slice(hashAt);
        const file = path.posix.normalize(path.posix.join(path.posix.dirname(page.file), decodeURI(target))).replace(/\/$/, '');
        if (pagesByFile.has(file)) return relativeUrl(page.path, pagesByFile.get(file)) + hash;
        if (file.startsWith(GUIDE_IMAGES)) return relativeUrl(page.path, encodeURI(file));
        return `${REPOSITORY_URL}/${encodeURI(file)}${hash}`;
    };
    const marked = new Marked({ gfm: true });
    marked.use({
        // A line break in Japanese or Chinese prose is no space: browsers
        // don't all leave it out, so it is taken out here.
        walkTokens(token) {
            if (token.type === 'text' && typeof token.text === 'string') token.text = token.text.replace(WIDE_BREAK, '$1');
        }
    });
    marked.use({
        renderer: {
            heading(token) {
                const slug = headingSlug(token.text);
                const seen = anchors.get(slug) || 0;
                anchors.set(slug, seen + 1);
                const id = seen === 0 ? slug : `${slug}-${seen}`;
                return `<h${token.depth} id="${escapeHtml(id)}">${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`;
            },
            link(token) {
                const href = resolve(token.href);
                const external = /^https?:/i.test(href);
                const title = token.title ? ` title="${escapeHtml(token.title)}"` : '';
                return `<a href="${escapeHtml(href)}"${title}${external ? ' rel="noopener"' : ''}>${this.parser.parseInline(token.tokens)}</a>`;
            },
            image(token) {
                const title = token.title ? ` title="${escapeHtml(token.title)}"` : '';
                return `<img src="${escapeHtml(resolve(token.href))}" alt="${escapeHtml(token.text)}"${title} loading="lazy">`;
            },
            // The guide's prose is never run as HTML: a tag in it shows as text.
            html(token) {
                return /^\s*<!--/.test(token.text) ? '' : escapeHtml(token.text);
            }
        }
    });
    return marked.parse(withoutComments(page.markdown));
}

// One page of the guide, as a complete HTML document.
function renderGuidePage(page, { siteUrl, stylesheet, messages, locale, contents, alternates, previous, next, names, pagesByFile }) {
    const heading = headingOf(page.markdown, page.file);
    const guideTitle = contents ? headingOf(contents.markdown, contents.file) : heading;
    const isContents = page === contents;
    const title = isContents ? guideTitle : `${heading} · ${guideTitle}`;
    const description = descriptionOf(page.markdown, page.file);
    const url = siteUrl + page.path;
    const to = (target) => relativeUrl(page.path, target);
    const appHome = to(pagePath(page.code));
    const english = alternates.find((alternate) => alternate.code === SOURCE_LOCALE);
    const head = [
        '<!DOCTYPE html>',
        `<html lang="${page.code}"${locale.dir && locale.dir !== 'ltr' ? ` dir="${locale.dir}"` : ''}>`,
        '<head>',
        '    <meta charset="UTF-8">',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        '    <!-- A page of the user guide (scripts/guidePages.mjs): its own stylesheet, its pictures, and nothing to run. -->',
        "    <meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'\">",
        `    <title>${escapeHtml(title)}</title>`,
        `    <meta name="description" content="${escapeHtml(description)}">`,
        '    <meta name="theme-color" content="#f6efe2" media="(prefers-color-scheme: light)">',
        '    <meta name="theme-color" content="#1c1712" media="(prefers-color-scheme: dark)">',
        `    <link rel="canonical" href="${escapeHtml(url)}">`,
        ...alternates.map((alternate) => `    <link rel="alternate" hreflang="${alternate.code}" href="${escapeHtml(siteUrl + alternate.path)}">`),
        ...(english ? [`    <link rel="alternate" hreflang="x-default" href="${escapeHtml(siteUrl + english.path)}">`] : []),
        '    <meta property="og:type" content="article">',
        '    <meta property="og:site_name" content="ForkBuild">',
        `    <meta property="og:locale" content="${openGraphLocale(page.code)}">`,
        `    <meta property="og:title" content="${escapeHtml(title)}">`,
        `    <meta property="og:description" content="${escapeHtml(description)}">`,
        `    <meta property="og:url" content="${escapeHtml(url)}">`,
        `    <meta property="og:image" content="${escapeHtml(siteUrl + socialCardFile(page.code))}">`,
        `    <meta property="og:image:width" content="${CARD_WIDTH}">`,
        `    <meta property="og:image:height" content="${CARD_HEIGHT}">`,
        `    <meta property="og:image:alt" content="${escapeHtml(cardAlt(messages))}">`,
        '    <meta name="twitter:card" content="summary_large_image">',
        `    <link rel="stylesheet" href="${escapeHtml(to(stylesheet))}">`,
        `    <link rel="icon" type="image/svg+xml" href="${escapeHtml(to('favicon.svg'))}">`,
        '</head>'
    ];
    const languageLinks = alternates.map((alternate) => (alternate.code === page.code
        ? `<a href="${escapeHtml(to(alternate.path))}" hreflang="${alternate.code}" lang="${alternate.code}" aria-current="page">${escapeHtml(names.get(alternate.code))}</a>`
        : `<a href="${escapeHtml(to(alternate.path))}" hreflang="${alternate.code}" lang="${alternate.code}">${escapeHtml(names.get(alternate.code))}</a>`));
    const pager = [
        previous ? `<a class="guide-previous" href="${escapeHtml(to(previous.path))}" rel="prev"><span aria-hidden="true">←</span> ${escapeHtml(headingOf(previous.markdown, previous.file))}</a>` : '',
        next ? `<a class="guide-next" href="${escapeHtml(to(next.path))}" rel="next">${escapeHtml(headingOf(next.markdown, next.file))} <span aria-hidden="true">→</span></a>` : ''
    ].filter(Boolean);
    const body = [
        '<body>',
        '    <header class="guide-header">',
        `        <a class="guide-brand" href="${escapeHtml(appHome)}"><img src="${escapeHtml(to('assets/icons/logo-mark.svg'))}" alt="" width="28" height="28"> ForkBuild</a>`,
        contents && !isContents ? `        <a class="guide-contents" href="${escapeHtml(to(contents.path))}">${escapeHtml(messages['homeView.userGuide'])}</a>` : '',
        `        <a class="guide-open" href="${escapeHtml(appHome)}">${escapeHtml(messages['homeView.startFromScratch'])}</a>`,
        '    </header>',
        alternates.length > 1 ? `    <nav class="guide-languages" aria-label="${escapeHtml(messages['app.nav.language'])}">${languageLinks.join(' · ')}</nav>` : '',
        '    <main class="guide-main">',
        '        <article class="guide-article">',
        renderChapter(page, pagesByFile).trim(),
        '        </article>',
        pager.length ? `        <nav class="guide-pager">${pager.join('\n            ')}</nav>` : '',
        '    </main>',
        '    <footer class="guide-footer">',
        `        <a href="${escapeHtml(appHome)}">ForkBuild</a>`,
        contents && !isContents ? ` · <a href="${escapeHtml(to(contents.path))}">${escapeHtml(messages['homeView.userGuide'])}</a>` : '',
        `        · <a href="${escapeHtml(`${REPOSITORY_URL}/${encodeURI(page.file)}`)}" rel="noopener">GitHub</a>`,
        '    </footer>',
        '</body>',
        '</html>',
        ''
    ];
    return [...head, ...body].filter((line) => line !== '').join('\n');
}

// Every page of the guide, by its file in the site ('ja/guide/faq/index.html'),
// and `groups`: each chapter's pages in every language, for the sitemap
// (`[{ code, path }]`, English first where it has the chapter). `languages`
// lists the codes whose guide the site has (for <meta name="forkbuild-guide">).
export async function buildGuidePages({ files, read = (file) => readFileSync(file, 'utf8'), siteUrl, stylesheet, locales = LOCALES }) {
    const sources = guideSources({ files, read, locales });
    const names = new Map(searchLocales(locales).map((locale) => [locale.code, locale.name]));
    // Every page by its file, so a link to any chapter, in any language, goes to its page.
    const pagesByFile = new Map(sources.map((page) => [page.file, page.path]));
    const byKey = new Map();
    for (const page of sources) {
        if (!byKey.has(page.key)) byKey.set(page.key, []);
        byKey.get(page.key).push(page);
    }
    const out = new Map();
    const languages = [];
    for (const locale of searchLocales(locales)) {
        const pages = sources.filter((page) => page.code === locale.code);
        if (pages.length === 0) continue;
        languages.push(locale.code);
        const messages = await locale.loadMessages();
        const contents = pages.find((page) => path.posix.basename(page.file) === 'README.md');
        // The reading order: the contents, then its numbered chapters in
        // order (01-GettingStarted.md, 02-TheEditor.md …), then the rest as
        // the contents lists them. Pages it doesn't list have none.
        const number = (page) => Number(path.posix.basename(page.key).match(/^(\d+)-/)?.[1] ?? Infinity);
        const listed = guideChapterFiles(contents.markdown)
            .map((file) => pages.find((page) => page.file === path.posix.join(path.posix.dirname(contents.file), file)))
            .filter(Boolean)
            .map((page, index) => ({ page, index }))
            .sort((a, b) => (number(a.page) - number(b.page)) || (a.index - b.index))
            .map(({ page }) => page);
        const order = [contents, ...listed];
        for (const page of pages) {
            const alternates = byKey.get(page.key);
            const at = order.indexOf(page);
            const html = renderGuidePage(page, {
                siteUrl, stylesheet, messages, locale, contents, alternates, names, pagesByFile,
                previous: at > 0 ? order[at - 1] : null,
                next: at !== -1 && at < order.length - 1 ? order[at + 1] : null
            });
            out.set(`${page.path}index.html`, html);
        }
    }
    const groups = [...byKey.values()].map((pages) => pages.map(({ code, path: pagePathOf }) => ({ code, path: pagePathOf })));
    return { files: out, groups, languages };
}
