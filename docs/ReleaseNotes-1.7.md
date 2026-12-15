# ForkBuild 1.7 release notes

*Released 2026-12-15 as version 1.7.0.* For 1.6, see
[ReleaseNotes-1.6.md](ReleaseNotes-1.6.md).

1.7 is about who can find ForkBuild, and who comes back to it. It speaks
two more languages, **Simplified Chinese** and **Arabic**, the first read
right to left, so it now speaks ten. Search engines can find it in each of
them: every language has its own page, its own link-preview card, and the
user guide as web pages. Home has two ways back into building: the turning
village opens a house to finish, and a device with a saved build is
welcomed back to it. And importing a build file no longer takes the file's
word for who made it.

The import change closes two ways to pass someone else's build off as your
own or as freely remixable (see "Fixes"). Nothing in it can be used to reach
your device or your identity, and no build already on a device is changed.
`PROTOCOL_VERSION` is unchanged, peers exchange the same messages as in 1.6,
and the weekly challenge's themes are the same as 1.6.1's.

## New

### Ten languages, and found in each of them

- **Simplified Chinese** (中文（简体）): every message, the whole user guide,
  voice building and search. A browser set to any Chinese, Traditional and
  regional variants included, gets it.
- **Arabic** (العربية): every message and the whole user guide, in Modern
  Standard Arabic, **right to left**. Search reads Arabic as people type it
  (short vowels, the forms of alef and the article are folded), and voice
  building is told to hear Arabic.
- **Right to left everywhere.** Every page mirrors for a right-to-left
  language, so Hebrew, Persian or Urdu can be added as translations alone.
  The touch joystick stays under the left thumb, the compass doesn't flip,
  and names, titles, chat and comments keep their own direction inside an
  Arabic sentence. Translators can check a layout under **Language → For
  translators → right to left**.
- **A page for every language.** The published site has a page for each
  translation (`de/`, `ja/`, `zh/` …) with its title, description and
  link preview in that language, linked to the others for search engines,
  and a sitemap that lists them all. Opening one starts ForkBuild in its
  language, unless you chose another.
- **The user guide on the web.** Every chapter is now a page of the site in
  every language, with its pictures, found by search engines, and the app's
  guide links open it in your language.
- **A link-preview card in every language.** A link to ForkBuild pasted into
  a chat shows the Home page's words in the language of the page it points
  to.

### Home

- **The village is the way in.** The turning village on Home opens the same
  house to finish as **Try it now**, with a **▶ Start building** label that
  shows on a phone too.
- **Welcome back.** When this device has a saved build, Home opens with
  **Keep building "‹your build›"**, saying when you last changed it. Until
  you have published a build it asks you to publish it, so others can walk
  inside; it offers **Join this week's challenge** until you've entered it,
  and **My Builds** once you have a name.
- Home's footer links to **Instruments**, the page of all of Bowo Prasetyo's
  apps, in your language where it has one.

## Changed

- **Voice building hears better outside English.** In German, French,
  Indonesian, Japanese, Korean and Portuguese, the speech model is told the
  words the Editor and World View expect. It now leaves alone what it isn't
  sure it heard, and a transcript that says the same thing three times
  running. On the recordings voice is tested with, commands done right went
  from 39.5% to 47.7%, with nothing done that had to be undone.
- **My Builds** speaks to you on your own page ("Your builds"), not about
  you.
- Every translation had a pass for consistent words and for every
  placeholder filled in exactly once; Spanish, German and Indonesian most of
  all.

## Fixes

- **A build file can't change who made it.** Import used to trust an
  unsealed file. Deleting the maker's seal from an *All Rights Reserved*
  build and writing *CC0* in its place made it import as a credited remix,
  and adding your own name under **Built with** made it import as your own.
  Now:
  - someone else's unsealed build that claims to allow remixes is refused,
    and the Editor says why;
  - **Built with** makes a build yours only under the maker's valid seal;
  - a build that opens as yours without a valid seal of the identity it
    names carries a mark, **unverified origin**, shown on its build panel.
    The mark goes with every copy and every publication of it, and taking it
    out of a file breaks the seal, so it can't be edited off.

  Builds already on a device are unchanged. Importing the same unsealed
  bundle twice no longer saves its builds again as copies.
- **Open** on a challenge entry opens it in the Editor (it did nothing).
- **A week's own entries** are always listed on its challenge page and in
  its plaza, and a remix-week entry keeps the week's tag.
- **Join on a remix week** brings last week's entries into view.
- **A build moved in World View** is drawn at its new spot at once, not
  after a reload.
- **Choosing a language** is saved before the page reloads in it, so the
  old language no longer comes back.

## Privacy

Also new, all under the visitor count's own rules and its off switch (see
[Privacy.md](Privacy.md), "Visitor count"):

- `/e/publish-start`: **Publish** pressed, before anything is asked, at most
  once each time ForkBuild is opened.
- `/e/keep-building`: **Keep building** pressed on Home's **Welcome back**,
  at most once each time ForkBuild is opened.
- Six more launch links are counted as `/r/<channel>`: `bilibili`, `zhihu`,
  `qiita`, `note`, `x` and `facebook`. Any other `?ref=` is still ignored.
- A build that opened as yours without a valid seal keeps its **unverified
  origin** mark in its own metadata. Like its title, the mark goes with
  every copy and is published with the build.

Welcome back reads only this device's own records and stores nothing new.
The language pages and guide pages contact nothing ForkBuild didn't already.

## Upgrading from 1.6.1

- Nothing to do for your data: 1.7 opens everything 1.6.1 saved.
- **A language page you open** sets the app's language for that visit. A
  language you chose under **Language** still wins.
- Peers on 1.6 and 1.7 build and walk together as before.

## Known limitations

The limitations listed for 1.6 still apply. Also:

- **Right to left is checked by tests, not yet by screenshots.** The page
  direction, mirrored glyphs and isolated names are tested; a look at
  each screen in Arabic at desktop and phone sizes is a checklist in
  [ArabicLocalizationQA.md](ArabicLocalizationQA.md), not yet a picture
  compared on every change.
- **Voice building stays experimental:** about half of commands done right
  on synthetic voices outside English, and still not tried with people's own
  voices. Chinese and Arabic are new to it.
