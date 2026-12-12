// @environment browser
import { createApp, nextTick } from 'vue';
import WorldCard from '../ui/components/WorldCard.js';
import { PSEUDO_RTL_LOCALE } from '../ui/i18n/locales.js';
import { applyDocumentLanguage, setAppLocale } from '../ui/i18n/i18n.js';
import { assert } from './support/Assert.js';

// Text people write, on a right-to-left page (docs/Translating.md, "Right to
// left"), with the shipped CSS in a real browser: a title, a field and a
// description each run the way their own language does, and the touch pad
// keeps the joystick on the left.

await new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/css/main.css';
    link.onload = resolve;
    link.onerror = () => reject(new Error('css/main.css failed to load'));
    document.head.appendChild(link);
});

await setAppLocale(PSEUDO_RTL_LOCALE);
applyDocumentLanguage(document);

// Where a character of `node`'s text is drawn: its left edge on screen.
function leftOf(node, character) {
    const text = node.nodeType === Node.TEXT_NODE ? node : [...node.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.textContent.includes(character));
    const range = document.createRange();
    const at = text.textContent.indexOf(character);
    range.setStart(text, at);
    range.setEnd(text, at + 1);
    return range.getBoundingClientRect().left;
}

try {
    assert(document.documentElement.dir === 'rtl', 'the page is right to left');

    // 1. An English title ending in "!" keeps its "!" at the end, on the right.
    {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const app = createApp(WorldCard, { world: { documentId: 'w1', title: 'My house!', author: 'Sam', structureCount: 1 } });
        app.mount(host);
        await nextTick();
        const title = host.querySelector('h3 bdi');
        assert(title && title.textContent === 'My house!', 'the card shows the title in a <bdi>');
        assert(leftOf(title, '!') > leftOf(title, 'e'), `"My house!" reads left to right, the "!" last (${leftOf(title, '!')} vs ${leftOf(title, 'e')})`);
        app.unmount();
        host.remove();
        console.log('✓ 1. An English title keeps its "!" at the end on a right-to-left page');
    }

    // 2. A field takes the direction of what is typed into it.
    {
        const field = document.createElement('input');
        field.style.width = '300px';
        document.body.appendChild(field);
        field.value = 'My house!';
        assert(getComputedStyle(field).unicodeBidi === 'plaintext', 'a field takes its direction from its text');
        field.remove();
        const area = document.createElement('textarea');
        area.className = 'form-textarea';
        document.body.appendChild(area);
        assert(getComputedStyle(area).unicodeBidi === 'plaintext', 'so does a text area, paragraph by paragraph');
        area.remove();
        console.log('✓ 2. Fields take the direction of what is typed in them');
    }

    // 3. A description paragraph in English runs left to right, its "!" last.
    {
        const block = document.createElement('div');
        block.className = 'formatted-description';
        block.style.width = '400px';
        const paragraph = document.createElement('p');
        paragraph.textContent = 'Built in a day!';
        block.appendChild(paragraph);
        document.body.appendChild(block);
        assert(leftOf(paragraph, '!') > leftOf(paragraph, 'B'), 'an English paragraph reads left to right on a right-to-left page');
        block.remove();
        console.log('✓ 3. A description paragraph takes its own direction');
    }

    // 4. The touch pad is laid out left to right in every language.
    {
        const pad = document.createElement('div');
        pad.className = 'touch-pad';
        pad.style.position = 'fixed';
        pad.style.width = '600px';
        pad.innerHTML = '<div class="touch-pad-joystick"></div><div class="touch-pad-buttons"><button class="touch-pad-btn">x</button></div>';
        document.body.appendChild(pad);
        const stick = pad.querySelector('.touch-pad-joystick').getBoundingClientRect();
        const button = pad.querySelector('.touch-pad-btn').getBoundingClientRect();
        assert(stick.left < button.left, `the joystick stays on the left of the buttons (${stick.left} vs ${button.left})`);
        pad.remove();
        console.log('✓ 4. The touch pad keeps its joystick on the left');
    }
} finally {
    await setAppLocale('en');
    applyDocumentLanguage(document);
}
