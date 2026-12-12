// Arabic (ui/i18n/messages/ar.js): complete, chosen from any Arabic browser,
// written right to left, and read with Arabic's six plural forms (one and
// two said without the number, as Arabic does), Western digits, Arabic
// punctuation and quotation marks, and arrows that point the way it reads.
import { LOCALES, findLocale, negotiateLocale } from '../ui/i18n/locales.js';
import SOURCE_MESSAGES from '../ui/i18n/messages/en.js';
import { Translator } from '../ui/i18n/Translator.js';
import { message } from '../core/app/Message.js';
import { wordsOf } from '../core/library/LibrarySearch.js';
import { assert } from './support/Assert.js';

const FSI = '⁨';
const PDI = '⁩';

const locale = findLocale('ar');
assert(locale && locale.name === 'العربية' && locale.dir === 'rtl' && !locale.pseudo, '1. Arabic is shipped, named in Arabic, right to left');
const ar = await locale.loadMessages();
const missing = Object.keys(SOURCE_MESSAGES).filter((key) => !(key in ar));
assert(missing.length === 0, `2. Every English key is translated (missing: ${missing.slice(0, 5).join(', ')})`);
assert(['ar', 'ar-SA', 'ar-EG', 'ar-MA', 'ar-AE'].every((language) => negotiateLocale(null, [language]) === 'ar'), '3. Any Arabic browser gets Arabic');
assert(LOCALES.filter((entry) => !entry.pseudo).map((entry) => entry.code).includes('ar'), '4. It is offered on the Language page');

const translator = new Translator({ locale: 'ar', messages: ar, fallbackMessages: SOURCE_MESSAGES });
const say = (key, params) => translator.translate(key, params);
assert(say('app.nav.home') === 'الرئيسية', '5. Plain text');
const placed = [0, 1, 2, 3, 10, 11, 100].map((count) => say('history.placeBricks', { count }));
assert(placed.join(' | ') === 'لم يتم وضع أي قطع | وضع قطعة | وضع قطعتين | وضع 3 قطع | وضع 10 قطع | وضع 11 قطعة | وضع 100 قطعة',
    `6. Zero has its own form; one and two omit the number, three to ten take the plural, and 11+ use the singular (${placed.join(' | ')})`);
const zeroForms = {
    'history.placeBricks': 'لم يتم وضع أي قطع',
    'history.deleteBricks': 'لم يتم حذف أي قطع',
    'history.moveBricks': 'لم يتم نقل أي قطع',
    'history.rotateBricks': 'لم يتم تدوير أي قطع',
    'history.recolorBricks': 'لم تتم إعادة تلوين أي قطع',
    'history.pasteBricks': 'لم يتم لصق أي قطع',
    'history.alignBricks': 'لم تتم محاذاة أي قطع',
    'history.distributeBricks': 'لم يتم توزيع أي قطع',
    'history.groupBricks': 'لم يتم تجميع أي قطع',
    'history.addToGroup': 'لم تتم إضافة أي قطع إلى المجموعة',
    'history.removeFromGroup': 'لم تتم إزالة أي قطع من المجموعة',
    'history.repeatCopies': 'لم يتم تكرار أي نسخ',
    'history.tiltBricks': 'لم تتم إمالة أي قطع'
};
for (const [key, expected] of Object.entries(zeroForms)) {
    assert(say(key, { count: 0 }) === expected, `zero has a natural, count-free Arabic form for ${key}`);
}
assert(new Intl.PluralRules('ar').select(0) === 'zero' && new Intl.PluralRules('ar').select(11) === 'many',
    'Arabic zero and many are distinct CLDR categories');
assert(say('history.undo', { action: message('history.moveBricks', { count: 12000 }) }) === 'التراجع عن نقل 12,000 قطعة',
    '7. Undo labels, with Western digits and grouping');
assert(say('resident.buildBy', { title: 'قلعة الصفصاف', author: 'ana', where: message('resident.where.north', { distance: message('resident.distance.kilometers', { kilometers: 3.2 }) }) })
    === `هناك بناء اسمه «${FSI}قلعة الصفصاف${PDI}» من صنع ana، على بعد نحو 3.2 كم شمالًا.`,
    '8. A resident speaks Arabic, with Arabic quotation marks and comma, a title kept in its own direction');
assert(say('document.forkOf', { title: 'قرية الصفصاف' }) === `إعادة مزج ${FSI}قرية الصفصاف${PDI}`, '9. A fork\'s title');
assert(say('compass.n') === 'ش' && say('compass.se') === 'جق' && say('compass.w') === 'غ', '10. Compass points');
assert(say('toolbar.backToWorld').startsWith('→') && say('publicationPagination.next').endsWith('←'),
    '11. Arrows along the line point the way Arabic reads: back is to the right, next to the left');

const strings = Object.values(ar).flatMap((value) => (typeof value === 'string' ? [value] : Object.values(value)));
const asciiQuote = strings.filter((text) => /"|[؀-ۿA-Za-z]'|'[؀-ۿA-Za-z]/.test(text));
assert(asciiQuote.length === 0, `12. Quotes are typographic, not " or ' (found: ${asciiQuote.slice(0, 3).join(' | ')})`);
const marks = strings.filter((text) => /[‎‏‪-‮⁦-⁩]/.test(text));
assert(marks.length === 0, `13. No direction marks are written into the messages: the app isolates values itself (found: ${marks.slice(0, 3).join(' | ')})`);
const latinComma = strings.filter((text) => /[؀-ۿ], [؀-ۿ]/.test(text));
assert(latinComma.length === 0, `14. Commas between Arabic words are Arabic (found: ${latinComma.slice(0, 3).join(' | ')})`);

// Searching Arabic: short vowels, how an alef or a final ة or ى is written,
// and the article in front of a word don't stop a word being found.
assert(wordsOf('القِطَعُ بالأسقف للبيت والنوافذ').join() === 'قطع,أسقف,بيت,نوافذ', '15. Search reads a word without its marks or its article');
assert(wordsOf('قطعة على ألوان').join() === wordsOf('قطعه علي ألوان').join() && wordsOf('ألوان').join() === 'ألوان',
    '16. Search reads ة as ه and ى as ي, and keeps a word that only begins like the article');

console.log('✅ All Arabic locale tests passed.');
