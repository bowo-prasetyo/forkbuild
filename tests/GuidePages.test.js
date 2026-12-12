import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCE_LOCALE, findLocale } from '../ui/i18n/locales.js';
import { GUIDE_META, guidePagePath, guideSlug, privacyPageUrl, userGuideSectionUrl, userGuideUrl } from '../ui/i18n/userGuide.js';
import { buildGuidePages, descriptionOf, guideSources, relativeUrl, renderChapter, translationOf, withoutComments } from '../scripts/guidePages.mjs';
import { buildSearchPages, searchLocales } from '../scripts/languagePages.mjs';
import { assert } from './support/Assert.js';

// The user guide as the published site's pages (scripts/guidePages.mjs), and
// the app's links to them (ui/i18n/userGuide.js). tests/run-bundle.mjs opens
// some of them in Chromium.

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const SITE = 'https://bowo-prasetyo.github.io/forkbuild/';
const STYLESHEET = 'bundle/guide-TEST.css';

// A chapter's page name is the same in every language, from its English file.
{
    const cases = {
        '01-GettingStarted.md': 'getting-started', '02-TheEditor.md': 'the-editor', '13-YourData.md': 'your-data', 'FAQ.md': 'faq',
        'ControlsReference.md': 'controls-reference', 'WorldViewAdvancedTools.md': 'world-view-advanced-tools', 'Privacy.md': 'privacy', 'README.md': ''
    };
    for (const [file, slug] of Object.entries(cases)) assert(guideSlug(file) === slug, `${file} is ${slug || 'the contents'} (${guideSlug(file)})`);
    assert(guidePagePath('en', 'FAQ.md') === 'guide/faq/' && guidePagePath('ja', 'FAQ.md') === 'ja/guide/faq/' && guidePagePath('pt-BR', 'README.md') === 'pt-BR/guide/',
        'English\'s guide is at guide/, a translation\'s under its folder');
    assert(relativeUrl('ja/guide/faq/', 'ja/guide/') === '../../../ja/guide/' && relativeUrl('guide/', '') === '../' && relativeUrl('', '') === './', 'pages link to each other by relative addresses');
    console.log('✓ each chapter has one page name in every language');
}

// The app links to the site's pages where the site has them, and to GitHub
// otherwise: in the repository, in tests, and for a language the site lacks.
{
    const site = (languages, baseURI = SITE) => ({ baseURI, querySelector: (selector) => (selector === `meta[name="${GUIDE_META}"]` ? { getAttribute: () => languages } : null) });
    const published = site('en de ja');
    assert(userGuideUrl('ja', published) === `${SITE}ja/guide/` && userGuideUrl('en', published) === `${SITE}guide/`, 'the guide link opens the site\'s guide in the app\'s language');
    assert(userGuideUrl('en-XA', published) === `${SITE}guide/`, 'the pseudo-locale opens the English guide');
    assert(userGuideSectionUrl('de', '02-TheEditor.md', 'groups', published) === `${SITE}de/guide/the-editor/#groups`, 'a Help answer opens its section on the site');
    assert(privacyPageUrl('ja', published) === `${SITE}ja/guide/privacy/` && privacyPageUrl('en', published) === `${SITE}guide/privacy/`, 'the privacy notice opens on the site');
    assert(userGuideUrl('ko', published) === 'https://github.com/bowo-prasetyo/forkbuild/blob/main/docs/user/ko/README.md', 'a language the site has no guide for links to GitHub');
    assert(userGuideUrl('ja', { baseURI: SITE, querySelector: () => null }) === 'https://github.com/bowo-prasetyo/forkbuild/blob/main/docs/user/ja/README.md'
        && userGuideSectionUrl('ja', 'FAQ.md', 'x', null).startsWith('https://github.com/') && privacyPageUrl('en', null) === 'https://github.com/bowo-prasetyo/forkbuild/blob/main/docs/Privacy.md',
    'with no such tag, as in the repository and in tests, the links go to GitHub');
    assert(userGuideUrl('ja', site('ja', 'https://example.org/copy/')) === 'https://example.org/copy/ja/guide/', 'the address is this site\'s, wherever it is hosted');
    console.log('✓ the app\'s guide links open the site\'s pages where it has them, and GitHub elsewhere');
}

// Every shipped language's guide is found, each translated chapter under the
// page name of the English file it translates, which exists.
const sources = guideSources({ files, read });
{
    const english = sources.filter((page) => page.code === SOURCE_LOCALE);
    assert(english.some((page) => page.file === 'docs/Privacy.md') && english.some((page) => page.file === 'docs/user/README.md'), 'English\'s guide has its contents and the privacy notice');
    for (const locale of searchLocales()) {
        const pages = sources.filter((page) => page.code === locale.code);
        assert(pages.some((page) => page.path === guidePagePath(locale.code, 'README.md')), `${locale.code} has its guide's contents page`);
        for (const page of pages) {
            assert(english.some((source) => source.key === page.key), `${page.file} translates ${page.key}, an English page of the guide`);
        }
        const paths = pages.map((page) => page.path);
        assert(new Set(paths).size === paths.length, `${locale.code}'s pages each have their own address`);
    }
    assert(translationOf('<!-- translation-of: docs/user/FAQ.md source-hash: 1 -->\n# x') === 'docs/user/FAQ.md' && translationOf('# x') === null, 'a translation names its English file');
    console.log(`✓ ${sources.length} pages of the guide in ${searchLocales().length} languages, each translation under its English page's name`);
}

// The guide's prose is never run: HTML in it shows as text.
{
    const page = { code: 'en', file: 'docs/user/Test.md', path: 'guide/test/', markdown: '# T\n\nHi <script>alert(1)</script> <img src=x onerror=alert(1)>\n\n<div onclick="x()">block</div>\n\n<!-- a comment -->\n' };
    const html = renderChapter(page, new Map());
    assert(!/<script|<img|<div|onerror=|onclick=/i.test(html.replace(/&lt;[^]*?&gt;/g, '')) && html.includes('&lt;script&gt;') && !html.includes('a comment'),
        `HTML in the guide is shown as text, comments left out:\n${html}`);
    assert(!withoutComments('a <!<!-- x -->-- y --> b <!-- <!-- z --> --> c').includes('<!--'), 'taking comments out leaves none, even ones made of the pieces around another');
    const nested = renderChapter({ ...page, markdown: '# T\n\nx <!<!-- -->-- <script>alert(1)</script> --> <!-- unclosed <img src=x onerror=alert(1)>' }, new Map());
    assert(!/<script|<img/i.test(nested), `comments built to hide HTML leave none of it working:\n${nested}`);
    const links = renderChapter({ ...page, markdown: '# T\n\n## Same\n\n## Same\n\n[a](FAQ.md#x) [b](../Architecture.md) [c](https://example.org) ![d](img/en/home.jpg) [e](#same-1)' },
        new Map([['docs/user/FAQ.md', 'guide/faq/']]));
    assert(links.includes('id="same"') && links.includes('id="same-1"'), 'a repeated heading\'s anchor gets -1, as on GitHub');
    assert(links.includes('href="../../guide/faq/#x"') && links.includes('href="https://github.com/bowo-prasetyo/forkbuild/blob/main/docs/Architecture.md"')
        && links.includes('href="https://example.org" rel="noopener"') && links.includes('src="../../docs/user/img/en/home.jpg"') && links.includes('href="#same-1"'),
    `links go to the chapter's page, GitHub, the web, the picture and the section:\n${links}`);
    console.log('✓ the guide\'s HTML is shown as text, and its links are resolved');
}

// The built pages: no script, their language, a canonical link, the same
// alternates as their other languages' pages, and every link and picture
// found: a page of the site, one of the guide's pictures, or a section there is.
const guide = await buildGuidePages({ files, read, siteUrl: SITE, stylesheet: STYLESHEET });
{
    assert(guide.files.size === sources.length, `a page for each chapter in each language (${guide.files.size})`);
    assert(JSON.stringify(guide.languages) === JSON.stringify(searchLocales().map((locale) => locale.code)), `every shipped language's guide is published (${guide.languages})`);
    const sitePages = new Set(['', ...searchLocales().filter((l) => l.code !== SOURCE_LOCALE).map((l) => `${l.code}/`), ...[...guide.files.keys()].map((file) => file.replace(/index\.html$/, ''))]);
    const assets = new Set([...files, STYLESHEET]);
    const problems = [];
    for (const [file, html] of guide.files) {
        const pagePath = file.replace(/index\.html$/, '');
        const code = html.match(/<html lang="([^"]+)"/)[1];
        assert(pagePath.startsWith(code === SOURCE_LOCALE ? 'guide/' : `${code}/guide/`), `${file} is in its language (${code})`);
        assert(!/<script/i.test(html) && html.includes("script-src 'none'"), `${file} has no script, and allows none`);
        assert(html.includes(`<link rel="canonical" href="${SITE}${pagePath}">`), `${file} links to itself as canonical`);
        assert(/<title>[^<]+<\/title>/.test(html) && /<meta name="description" content="[^"]+">/.test(html), `${file} has a title and a description`);
        const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => `${m[1]} ${m[2]}`);
        assert(alternates.includes(`${code} ${SITE}${pagePath}`), `${file} lists itself among its languages`);
        for (const alternate of alternates.filter((line) => !line.startsWith('x-default'))) {
            const other = guide.files.get(`${alternate.split(' ')[1].slice(SITE.length)}index.html`);
            const theirs = other && [...other.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => `${m[1]} ${m[2]}`);
            assert(theirs && JSON.stringify(theirs) === JSON.stringify(alternates), `${file} and ${alternate} list the same languages`);
        }
        for (const [, attribute, url] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
            if (/^(https?:|mailto:)/.test(url)) continue;
            const [target, hash] = url.split('#');
            const resolved = target === '' ? pagePath : path.posix.normalize(path.posix.join(pagePath, target)).replace(/^\.\/?$/, '');
            const asPage = resolved === '' || resolved.endsWith('/') ? resolved : `${resolved}/`;
            if (sitePages.has(asPage)) {
                if (hash) {
                    const targetHtml = guide.files.get(`${asPage}index.html`);
                    const id = decodeURIComponent(hash).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
                    if (targetHtml && !targetHtml.includes(`id="${id}"`)) problems.push(`${file}: no section #${decodeURIComponent(hash)} in ${asPage}`);
                }
            } else if (!assets.has(decodeURI(resolved))) {
                problems.push(`${file}: ${url} is not on the site`);
            }
        }
    }
    assert(problems.length === 0, `every link and picture on the guide's pages is found:\n  ${problems.slice(0, 30).join('\n  ')}`);
    console.log(`✓ ${guide.files.size} pages: no script, in their language, canonical, the same alternates in every language, and every link and picture found`);
}

// The pages around the chapter: the language links, the reading order, the
// way back to the contents and the app.
{
    const page = guide.files.get('ja/guide/the-editor/index.html');
    const messages = await findLocale('ja').loadMessages();
    assert(page.includes(`<a class="guide-contents" href="../../../ja/guide/">${messages['homeView.userGuide']}</a>`) && page.includes('class="guide-brand" href="../../../ja/"'),
        'a chapter links to its guide\'s contents and to the app in its language');
    assert(page.includes('rel="prev"') && page.includes('href="../../../ja/guide/getting-started/" rel="prev"') && page.includes('href="../../../ja/guide/world-view/" rel="next"'),
        'a chapter links to the one before and after it, in the contents\' order');
    assert(page.includes('aria-current="page">日本語</a>') && page.includes('href="../../../guide/the-editor/" hreflang="en" lang="en">English</a>'), 'and to itself in every other language');
    assert(page.includes('<img src="../../../docs/user/img/ja/editor.jpg"'), 'the chapter shows its language\'s picture');
    assert(!guide.files.get('guide/index.html').includes('rel="prev"'), 'the contents comes first');
    const description = guide.files.get('ja/guide/getting-started/index.html').match(/<meta name="description" content="([^"]+)">/)[1];
    assert(description.startsWith('ようこそ！') && !/[ぁ-ん] [ぁ-ん「」]/.test(description), `a Japanese description has no space where its lines broke (${description})`);
    assert(guide.files.get('ja/guide/getting-started/index.html').includes('「何か作れた」までを') && guide.files.get('guide/getting-started/index.html').includes('\n'),
        'a line break between Japanese letters is no space in the page; English\'s stay as they are');
    assert(descriptionOf('# A\n\n' + 'word '.repeat(60), 'x.md').endsWith('…') && descriptionOf('# A\n\n' + 'word '.repeat(60), 'x.md').length <= 160, 'a long first paragraph is cut to a search result\'s length');
    console.log('✓ each page links to its other languages, the chapters either side, its contents and the app');
}

// Every app page names the guide's languages and links to its own, and the
// sitemap lists the guide's pages with their alternates.
{
    const html = read('index.html');
    const site = await buildSearchPages(html, { guide });
    const ja = site.get('ja/index.html');
    assert(ja.includes(`<meta name="${GUIDE_META}" content="${guide.languages.join(' ')}">`) && site.get('index.html').includes(`<meta name="${GUIDE_META}"`), 'every app page names the guide\'s languages');
    const messages = await findLocale('ja').loadMessages();
    assert(ja.includes(`<p class="boot-intro-guide"><a href="./ja/guide/">${messages['homeView.userGuide']}</a></p>`), 'the Japanese page\'s intro links to its guide');
    const plain = await buildSearchPages(html);
    assert(!plain.get('index.html').includes(GUIDE_META) && !plain.get('index.html').includes('boot-intro-guide'), 'without a guide, no tag and no link');
    const sitemap = site.get('sitemap.xml');
    for (const file of guide.files.keys()) {
        assert(sitemap.includes(`<loc>${SITE}${file.replace(/index\.html$/, '')}</loc>`), `the sitemap lists ${file}`);
    }
    const editorEntry = sitemap.split('<url>').find((entry) => entry.includes(`<loc>${SITE}ko/guide/the-editor/</loc>`));
    assert(editorEntry.includes(`hreflang="en" href="${SITE}guide/the-editor/"`) && editorEntry.includes(`hreflang="x-default" href="${SITE}guide/the-editor/"`),
        'a chapter\'s entry names its other languages, English as the default');
    assert(sitemap.split('<url>').length - 1 === guide.files.size + searchLocales().length, 'the sitemap lists the app\'s pages and the guide\'s, each once');
    console.log('✓ app pages name the guide\'s languages and link to it; the sitemap lists every guide page with its languages');
}
