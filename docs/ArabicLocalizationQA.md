# Arabic localization quality checks

This note records the follow-up checks for the Arabic UI translation. The source of truth for terminology remains the **Arabic** glossary in [Translating.md](Translating.md#arabic); the tests below protect selected high-visibility terms and repeated brick-action labels without forbidding normal Arabic inflection.

## Plural counts

Arabic `Intl.PluralRules` has six categories: `zero`, `one`, `two`, `few`, `many` and `other`. The history labels now provide an explicit `zero` form for each brick operation and for repeating copies. Zero uses a count-free negative construction with the plural noun (for example, «لم يتم وضع أي قطع»), rather than displaying «0 قطعة». One and two omit the numeral; three to ten use the plural; 11–99 use the `many` category and retain the singular noun; 100 and other values use `other`.

`tests/ArabicLocale.test.js` checks representative CLDR boundaries and each zero form. `tests/ArabicTerminology.test.js` guards the shared terms used for worlds, builds, the editor, peers, signed records, identities, remixing, passphrases and brick actions.

## RTL visual regression checklist

Run the app with Arabic selected (and use the right-to-left pseudo-locale for untranslated text/layout checks). Capture the same viewport sizes on every UI change that affects navigation, dialogs or the editor. Compare the screenshots with the previous revision; the checks below are intentional regression targets, not a claim that automated screenshot baselines currently exist.

- [ ] Desktop and narrow mobile: primary navigation, grouped navigation, overflow menu and language selector open from the right and do not clip.
- [ ] Dialogs and popovers: title, close control, action order, focus outline and scrollable body remain inside the viewport.
- [ ] Editor: toolbar groups, tooltips, context menus, selection controls and undo/redo labels follow the RTL reading order; controls tied to the 3D world axis remain physically oriented.
- [ ] Mixed-direction content: Arabic sentences containing Latin usernames, build IDs, hashtags, URLs and file extensions keep those runs in their natural order and do not pull punctuation across the sentence.
- [ ] Numbers and coordinates: Western digits, decimal separators, signed values and coordinate pairs remain readable in Arabic labels and in the 3D/canvas overlays.
- [ ] Long content: Arabic titles, descriptions, chat messages and error text wrap without horizontal page overflow; inputs follow the text direction.
- [ ] Touch controls: the joystick stays on the left and its action buttons stay on the right, regardless of the page direction.

The automated RTL checks in `tests/RightToLeft.test.js` cover logical CSS properties, page direction, mirrored inline glyphs, reading-order keys, `<bdi>` wrapping and direction isolation. The visual checklist supplements those source-level checks with a human browser review at desktop and mobile widths.
