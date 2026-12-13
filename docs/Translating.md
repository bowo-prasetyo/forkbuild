# Translating ForkBuild

ForkBuild can be shown in another language: every page's text is a message
(`ui/i18n/`), chosen on the **Language** page, with two pseudo-locales for
finding text and screens that aren't ready. It ships in English, Arabic, German, Spanish,
French, Bahasa Indonesia, Japanese, Korean, Brazilian Portuguese and Simplified
Chinese; the table below lists the few things that stay in the language they were written
in.

## Languages

| Language | Code | Messages |
|---|---|---|
| English (source) | `en` | `ui/i18n/messages/en.js` |
| العربية (Arabic) | `ar` | `ui/i18n/messages/ar.js`, complete, right to left (see "Arabic" below) |
| Deutsch (German) | `de` | `ui/i18n/messages/de.js`, complete (see "German" below) |
| Español (Spanish) | `es` | `ui/i18n/messages/es.js`, complete (see "Spanish" below) |
| Français (French) | `fr` | `ui/i18n/messages/fr.js`, complete (see "French" below) |
| Bahasa Indonesia | `id` | `ui/i18n/messages/id.js`, complete (see "Indonesian" below) |
| 日本語 (Japanese) | `ja` | `ui/i18n/messages/ja.js`, complete (see "Japanese" below) |
| 한국어 (Korean) | `ko` | `ui/i18n/messages/ko.js`, complete (see "Korean" below) |
| Português (Brasil) (Brazilian Portuguese) | `pt-BR` | `ui/i18n/messages/pt-BR.js`, complete (see "Brazilian Portuguese" below) |
| 中文（简体） (Simplified Chinese) | `zh` | `ui/i18n/messages/zh.js`, complete (see "Chinese" below) |

## What is ready

| Area | Status |
|---|---|
| Header, navigation, Language page, sound control | Translated |
| Editor: toolbar, sidebar, Build Library, dialogs, touch bar, feedback | Translated |
| Editor actions, license, placement, document status, presence labels, passphrase rules, opening a shared link | Translated |
| World View: panels, dialogs, prompts, the Explore sidebar, the map, the compass, feedback | Translated |
| Publications page, Repository, Recent Worlds, an author's page | Translated |
| Why a publication's check failed (the checker's technical detail) | English |
| Identity, Peers, Chat, Conversations, Following, Your Data, About, settings pages, the sign-in dialog, banners, notifications | Translated |
| Refusals from `application/` (sign in first, already friends, wrong passphrase …) | Translated (`UserFacingError`) |
| Resident speech in World View | Translated |
| Undo/redo and history labels | Translated (a label saved by an older version stays in its English) |
| A new World's title, a remix's "Remix of …" and a copy's "Copy of …" | In the language of whoever made it, saved like any title |
| User guide (`docs/user/`) | Partly: see "Translating the user guide" below |
| Developer documentation (the rest of `docs/`) | English only |

## How it works

- Every piece of text the app shows has a **key**, like `app.nav.home`. The
  English text for every key is in `ui/i18n/messages/en.js`, the source
  language every other one is checked against.
- Components call `t('app.nav.home')` from `ui/i18n/i18n.js` instead of
  writing the English text themselves.
- A translation is a file `ui/i18n/messages/<code>.js` that gives the same
  keys in another language. It ships only once it gives every key
  (`tests/I18n.test.js` checks): the app downloads just the chosen
  language's file, not English beside it, so a key left out would show as
  the key itself.
- The language is chosen on the **Language** page, or from the browser's
  languages when nothing is chosen (see `negotiateLocale()` in
  `ui/i18n/locales.js`). It is kept on the device only. Changing it reloads
  the page.
- The published site also has a page for each language, `de/`, `ja/` and
  so on, for search engines (docs/Deployment.md, "Search engines and
  languages"). Opened with nothing saved, it shows its own language before
  the browser's. Its title, description and link previews are the Home
  page's `homeView.heroTitle`, `homeView.heroLead` and
  `homeView.noAccountNeeded`, so those three are what a search result shows
  in your language: keep the title short (it follows "ForkBuild: ") and
  the lead to a sentence or two. The same two, with `homeView.tagline`, are
  the words on your language's link-preview card
  (`assets/social/forkbuild-card-<code>.png`), which
  `homeView.previewImageAlt` describes for people who can't see it. After
  changing any of them, draw the cards again with
  `node scripts/brand-icons.mjs` (`tests/SocialCards.test.js` says when),
  or ask in your pull request for someone to.

## Messages

A message is plain text, with `{name}` wherever a value goes:

```js
'language.current': 'Showing: {language}',
```

Keep every placeholder exactly as English has it; you can move it anywhere
in the sentence. Numbers passed in are formatted for the language
(`12,345.5` in English, `12.345,5` in German).

A message that depends on a count gives one text per plural form. The forms
are the ones your language uses, from `zero`, `one`, `two`, `few`, `many` and
`other` (see the [Unicode plural rules](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html)).
`other` is always required, and `=0`, `=1` and so on match an exact number
first:

```js
'editor.brickCount': { '=0': 'No bricks', one: '{count} brick', other: '{count} bricks' },
// Polish
'editor.brickCount': { one: '{count} klocek', few: '{count} klocki', many: '{count} klocków', other: '{count} klocka' },
// Indonesian has one form
'editor.brickCount': { other: '{count} balok' },
```

Translate whole sentences. Never build a sentence out of separately
translated pieces: word order and grammar differ between languages.

A Build Library item's `.words` message (`library.village.bridge.words`)
is not shown: it is the words, separated by commas, that a player might
search for the item by, beyond its name ("river, cross, stream"). Give the
words people would type in your language rather than translating the
English list, and for a language that joins endings or particles onto words,
the part that stays the same (Korean `건너`, not `건너다`). Short words that
names are made of and that say nothing about an item ("and", "with") go in
`buildLibrary.searchIgnoredWords`. See core/library/LibrarySearch.js for
how they are matched.

Help answers questions from your language's user guide. `help.ignoredWords`
lists the question words it should not search for ("how", "what"; for
Japanese and Korean, the pairs of letters such words are made of, like
`どう` or `떻게`), and `help.examples` four questions it offers to try, the
first the same as `help.placeholder`. Write the examples with the words
your guide itself uses (the French guide *bascule* a brick rather than
*incline* it), so they find their answer: tests/GuideHelp.test.js checks
that the first two find the sections on moving bricks and on undo.

What people write themselves is never translated: publication titles, names,
chat messages, and anything signed or published.

## Keeping translations in step

When an English message changes, its translations still say what the old
English said. `ui/i18n/translation-status.json` keeps track of that: it
holds a short hash of every English message, and for each language the
messages whose English has changed since they were translated.
`tests/MessageTranslations.test.js` (part of `npm run test:node`) fails
when an English message no longer matches its hash. After adding, changing
or removing English messages, run:

```
node scripts/check-message-translations.mjs --update
```

and commit `ui/i18n/translation-status.json`. A changed message is marked
out of date in every language whose translation of it you didn't change at
the same time (since that file was last committed), and a new message in
every language that doesn't have it yet. You don't need to read the
language to do this: an out-of-date translation still shows, and passes the
check, until a translator gets to it.

For a translator, the same command without `--update` lists the messages
that are out of date in each language, with their English now;
`git log -p -G"'<key>':" -- ui/i18n/messages/en.js` shows how one changed.
Bring the translation up to date, then mark it so:

```
node scripts/check-message-translations.mjs --stamp de app.nav.home
```

`--stamp de` with no keys marks every out-of-date German message as up to
date.

## Arabic

`ui/i18n/messages/ar.js` translates every key into Modern Standard Arabic,
for every Arabic browser (`ar`, `ar-SA`, `ar-EG` …), and is shown right to
left (see "Right to left" below). Buttons and labels are verbal nouns
("حفظ", "تصدير المخطط"); sentences speak to the player directly, in the
masculine singular, as Arabic software usually does; a resident talks the
same way. Titles are quoted with «», and the comma, semicolon and question
mark are Arabic (، ؛ ؟). Numbers use Western digits, as `Intl` formats
them for `ar` (12,000), so they match the digits in titles and coordinates.
Network and product names (ForkBuild, Arweave, Nostr, IPFS, Steem, Bitcoin,
Base, Kubo, WebRTC, STUN, TURN, JSON) and keys stay in Latin letters. The
words it uses for ForkBuild's own ideas:

| English | Arabic |
|---|---|
| World | عالم |
| brick | قطعة |
| build (a creation) / My builds | بناء / أبنيتي |
| Build (the Editor's tab) / Editor | ابنِ / المحرّر |
| structure / blueprint | هيكل / مخطط |
| My Structures / Build Library | هياكلي / مكتبة البناء |
| Publication / publish | منشور / نشر |
| Shared World (a World's signed record) | عالم مشترك |
| Signed Records / Signed Claim | السجلات الموقّعة / مطالبة موقّعة |
| distribute / announce / discover | توزيع / إعلان / اكتشاف |
| remix (fork) | إعادة مزج ("إعادة مزج {title}"); a copy is نسخة من |
| peer | نظير |
| identity / passphrase | هوية / عبارة المرور |
| landmark / region / resident | معلم / منطقة / ساكن |
| placement / snapshot / hash | موضع / لقطة / تجزئة |
| anchor / anchoring | مرساة / إرساء |
| relay / gateway | مرحّل / بوابة |
| undo / redo | تراجع / إعادة |
| Walk / Explore / Challenge | تجوّل / استكشاف / التحدي |
| avatar / Following | شخصية / المتابَعون |

Arabic has six plural forms: `zero`, `one`, `two`, `few`, `many` and
`other`. History messages use a count-free `zero` form (for example,
"لم يتم وضع أي قطع"); one and two are said without the number, three to ten
take the plural, and 11 to 99 (`many`) use the singular noun. `other` covers
100 and the remaining values. `tests/ArabicLocale.test.js` checks the zero
forms and the category boundaries. Compass points
are ش، شق، ق، جق، ج، جغ، غ، شغ, and a resident's `{where}` is a phrase
like "على بعد نحو 3.2 كم شمالًا".

Arrows along the line are turned round (see "Arrows" under "Right to
left"): "التالي ←", "→ العودة إلى العالم", "إعدادات الشبكة ← مزوّد
المحتوى". The word lists the searches use (`*.words`,
`plainCommand.words.*`, `help.ignoredWords`) are written without short
vowels and give the common ways a word is typed, with and without a hamza
(أحمر، احمر). The searches themselves read Arabic without its short vowels,
with ة as ه and ى as ي, and without the article: البيت, بالبيت and للبيت are
all بيت (`core/library/LibrarySearch.js`). Never write U+200E, U+200F or
other direction marks into a message: `tests/ArabicLocale.test.js` fails on
one, and the app keeps names and titles in their own direction itself.

## Indonesian

`ui/i18n/messages/id.js` translates every key. It uses the formal "Anda",
and keeps network and product names (ForkBuild, Arweave, Nostr, IPFS, Steem,
Bitcoin, Base, Kubo, WebRTC, STUN, TURN) and protocol words with no settled
Indonesian form (gateway, relay, endpoint, snapshot, hash, nonce, txid) as
they are. The words it uses for ForkBuild's own ideas:

| English | Indonesian |
|---|---|
| World | Dunia |
| brick (generic building component) | balok |
| build (physical construction) | bangunan |
| work / creation / contribution | karya |
| structure / blueprint | struktur / cetak biru |
| Publication / publish | Publikasi / terbitkan |
| Shared World (a World's signed record) | Dunia Bersama |
| Signed Claim | Klaim Bertanda Tangan |
| Remix (feature) | Remix; verb: me-remix; passive: di-remix; origin: Remix dari …; a copy: salinan |
| peer | rekan |
| identity / passphrase | identitas / frasa sandi |
| landmark / region / resident | penanda / wilayah / penghuni |
| placement / place | penempatan / tempatkan |
| anchor / anchoring | jangkar / penjangkaran |
| undo / redo | urungkan / ulangi |
| sign in / sign out | masuk / keluar |

Indonesian has one plural form, so plural messages give only `other`; the
undo labels also give `=1` ("Tempatkan Balok" rather than "Tempatkan 1
Balok"). Numbers and dates follow `id` (`3,2 km`). Compass points are U, TL,
T, TG, S, BD, B, BL.

## German

`ui/i18n/messages/de.js` translates every key. It uses the formal "Sie",
infinitives for buttons and menu entries ("Speichern", "Bauplan
exportieren"), „…“ for quoted titles, and keeps network and product names
(ForkBuild, Arweave, Nostr, IPFS, Steem, Bitcoin, Base, Kubo, WebRTC, STUN,
TURN) and the protocol words German uses as they are (Gateway, Relay,
Snapshot, Hash, Nonce, txid, Wallet, Peer); endpoint is Endpunkt. The words
it uses for ForkBuild's own ideas:

| English | German |
|---|---|
| World | Welt |
| brick | Stein |
| build (a creation) | Bauwerk |
| structure / blueprint | Struktur / Bauplan |
| Publication / publish | Veröffentlichung / veröffentlichen |
| Shared World (a World's signed record) | Geteilte Welt |
| Signed Claim | Signierter Anspruch |
| remix (fork) | Remix (remixen, „Remix von …“); a copy is Kopie |
| peer | Peer |
| identity / passphrase | Identität / Passphrase |
| landmark / region / resident | Wahrzeichen / Region / Bewohner |
| placement / place | Platzierung / platzieren |
| anchor / anchoring | Anker / Verankerung |
| undo / redo | Rückgängig / Wiederholen |
| sign in / sign out | anmelden / abmelden |

German has two plural forms, `one` and `other`; the undo labels say "Stein
platzieren" for one brick and "3 Steine platzieren" otherwise. Numbers
follow `de` (`3,2 km`, `1.200`). A resident's `{where}` comes after the
verb: "Ein Fahrrad steht etwa 3,2 km nördlich von hier." Compass points are
N, NO, O, SO, S, SW, W, NW.

## Spanish

`ui/i18n/messages/es.js` translates every key into neutral Latin American
Spanish, for every Spanish-speaking browser (`es-MX`, `es-419`, `es-ES` …).
It uses the formal "usted" (and "ustedes"), never "vos" or "vosotros", and
words understood across Latin America (computadora, agregar, ingresar,
billetera, auto). Buttons and menu entries are infinitives ("Guardar",
"Exportar plano"); quoted titles use “…”. It keeps network and product
names (ForkBuild, Arweave, Nostr, IPFS, Steem, Bitcoin, Base, Kubo, WebRTC,
STUN, TURN) and the protocol words Spanish-speaking developers use as they
are (Snapshot, gateway, relay, endpoint, backend, hash, nonce, txid, pinning).
Here, `backend` (plural `backends`) is retained as the established developer term for a storage implementation component; do not alternate it with a literal translation such as `motor` or `servidor`. The
words it uses for ForkBuild's own ideas:

| English | Spanish |
|---|---|
| World | Mundo |
| brick | bloque |
| build (a creation) | construcción |
| structure / blueprint | estructura / plano |
| Publication / publish | publicación / publicar |
| Shared World (a World's signed record) | Mundo compartido |
| Signed Claim | Declaración firmada |
| remix (fork) | remezclar, remezcla (“Remezcla de …”); a copy is copia |
| peer | par |
| identity / passphrase | identidad / frase de contraseña |
| landmark / region / resident | hito / región / habitante |
| placement / place | colocación / colocar (a Snapshot Placement on the Publications page is an "ubicación") |
| anchor / anchoring | anclaje / anclar |
| wallet | billetera |
| leaderboard / achievement | clasificación / logro |
| undo / redo | Deshacer / Rehacer |
| sign in / sign out | Iniciar sesión / Cerrar sesión |

Spanish has two plural forms here, `one` and `other`; the undo labels say
"Colocar bloque" for one brick and "Colocar 3 bloques" otherwise, after
"Deshacer: ". Numbers follow `es` (`3,2 km`, `12.000`, and `1200` with no
separator, as Spanish groups only from five digits). A resident's `{where}`
reads "a unos 3,2 km al norte". Keyboard keys are Mayús, Supr, RePág and
AvPág. Compass points are N, NE, E, SE, S, SO, O, NO.

## French

`ui/i18n/messages/fr.js` translates every key into French, for every
French-speaking browser (`fr`, `fr-FR`, `fr-CA`, `fr-BE`, `fr-CH` …). It
uses the formal "vous", infinitives for buttons and menu entries
("Enregistrer", "Exporter le plan"), « … » for quoted titles, and the
typographic apostrophe ’ throughout. Following French typography, a
no-break space (U+00A0) goes inside « » and before `:` and `%`, and a
narrow no-break space (U+202F) before `;`, `?` and `!`;
`tests/FrenchLocale.test.js` checks that no plain space is left there. It
keeps network and product names (ForkBuild, Arweave, Nostr, IPFS, Steem,
Bitcoin, Base, Kubo, WebRTC, STUN, TURN) and the protocol words French
developers use as they are (Snapshot, endpoint, backend, hash, nonce,
txid, gas); gateway and relay are passerelle and relais. The words it uses
for ForkBuild's own ideas:

| English | French |
|---|---|
| World | Monde |
| brick | brique |
| build (a creation) | construction |
| structure / blueprint | structure / plan |
| Publication / publish / unpublish | publication / publier / dépublier |
| Shared World (a World's signed record) | Monde partagé |
| Signed Claim | Déclaration signée |
| remix (fork) | remix, remixer (« Remix de … ») ; a copy is copie |
| peer | pair (terme de réseau ; désigne une personne avec laquelle l’application est connectée, pas nécessairement un ami) |
| following (the people whose work you follow) | personnes suivies ; le nom de la page et du menu est Abonnements |
| identity / passphrase | identité / phrase secrète |
| landmark / region / resident | point de repère / région / habitant |
| placement / place | placement / placer |
| anchor / anchoring | ancre / ancrage, ancrer |
| wallet | portefeuille |
| leaderboard / achievement / badge | classement / succès / badge |
| naming claim (a place name) | proposition de nom |
| authorship / lineage claim | revendication de paternité / de filiation |
| undo / redo | Annuler / Rétablir |
| sign in / sign out | Se connecter / Se déconnecter |

French has three plural forms here, `one`, `many` and `other`. `one` covers
0 and 1 ("0 brique sélectionnée"), and `many` is for round millions, which
take "de": "Déplacer 1 000 000 de briques". Only messages that count bricks
give `many`; elsewhere it falls back to `other`. The undo labels say
"Placer la brique" for one brick and "Placer 3 briques" otherwise, after
"Annuler : ". Numbers follow `fr` (`3,2 km`, `12 000` with a narrow
no-break space). A resident's `{where}` reads "à environ 3,2 km au nord".
Keyboard keys are Maj, Suppr, Échap, Espace, Pg préc and Pg suiv; WASD
stays WASD, since movement follows the letters typed, not their place on
the keyboard. Compass points are N, NE, E, SE, S, SO, O, NO.

## Brazilian Portuguese

`ui/i18n/messages/pt-BR.js` translates every key into Brazilian Portuguese,
and is chosen for every Portuguese-speaking browser (`pt-BR`, `pt-PT`, `pt`),
since it is the only Portuguese shipped. It addresses the reader as "você",
uses infinitives for buttons and menu entries ("Salvar", "Exportar planta"),
“…” for quoted titles, and keeps network and product names (ForkBuild,
Arweave, Nostr, IPFS, Steem, Bitcoin, Base, Kubo, WebRTC, STUN, TURN) and the
protocol words Brazilian developers use as they are (Snapshot, gateway,
relay, endpoint, backend, hash, nonce, txid, pinning). The words it uses for
ForkBuild's own ideas:

| English | Brazilian Portuguese |
|---|---|
| World | Mundo |
| brick | bloco |
| build (a creation) | construção |
| structure / blueprint | estrutura / planta |
| Publication / publish / unpublish | publicação / publicar / despublicar |
| Shared World (a World's signed record) | Mundo compartilhado |
| Signed Claim | Declaração assinada |
| remix (fork) | remixar, remix (“Remix de …”); a copy is cópia |
| peer | par |
| identity / passphrase | identidade / frase secreta |
| landmark / region / resident | marco / região / morador |
| placement / place | posicionamento / colocar (a brick), posicionar |
| anchor / anchoring | âncora / ancoragem, ancorar |
| wallet | carteira |
| leaderboard / achievement / badge | classificação / conquista / emblema |
| undo / redo | Desfazer / Refazer |
| sign in / sign out | Entrar / Sair |

Brazilian Portuguese has two plural forms here, `one` and `other`; the undo
labels say "Colocar bloco" for one brick and "Colocar 3 blocos" otherwise,
after "Desfazer: ". Numbers follow `pt-BR` (`3,2 km`, `1.200`, `12.000`). A
resident's `{where}` reads "a uns 3,2 km ao norte". Keyboard keys keep their
English names (Shift, Delete, PgUp, PgDn, Esc), except Espaço. Compass
points are N, NE, L, SE, S, SO, O, NO.

## Japanese

`ui/i18n/messages/ja.js` translates every key. It uses polite です/ます
sentences and plain noun phrases for buttons and labels, 「」 for quoted
titles, and Japanese punctuation. Keep network and product names (ForkBuild,
Arweave, Nostr, IPFS, Steem, Bitcoin, Base, Kubo, WebRTC, STUN, TURN) in Latin
letters. Protocol words use their usual katakana (ゲートウェイ, リレー,
エンドポイント, スナップショット, ハッシュ). Keep protocol field names
such as `Nonce` and `txid` in Latin letters when they identify fields in a
record; explanatory prose around them should still be Japanese.

Use this glossary consistently. Choose the contextual form shown rather than
translating the same English word mechanically:

| English concept | Preferred Japanese | Usage |
|---|---|---|
| World | ワールド | The navigable shared environment; not an individual creation |
| brick | ブロック | A building piece |
| build (a creation) | 作品 | A user's creation; use 作る / 建てる for the verb |
| structure / blueprint | 構造物 / ブループリント | A placed structure / a reusable plan |
| Publication / publish | 公開物 / 公開する | The published record / the action |
| Signed Records | 署名付き記録 | The records and their navigation label |
| Shared World | 共有ワールド | A World's signed record, not a separate physical world |
| Signed Claim | 署名済みクレーム | A signed assertion in the publication protocol |
| remix (fork) | リミックス (…のリミックス) | A derivative creation; a plain duplicate is コピー |
| copy (noun) | コピー | The editable duplicate made from a shared build |
| peer | ピア | A connected participant or peer connection |
| identity / passphrase | アイデンティティ / パスフレーズ | Keep distinct from an account or password |
| landmark / region / resident | ランドマーク / 地域 / 住人 | Place and world-view concepts |
| placement / place | 配置 / 配置する | The act / the verb |
| anchor / anchoring | アンカー / アンカリング | Blockchain or external-record anchoring |
| undo / redo | 元に戻す / やり直す | Editor history actions |
| sign in / sign out | サインイン / サインアウト | Identity actions |

### Japanese editorial rules

- Keep button and menu labels concise noun or verb phrases; use natural
  です/ます sentences for explanations, warnings, and error recovery.
- Prefer the glossary term even when another synonym would also be valid.
  In particular, do not interchange ワールド and 作品, or リミックス and
  コピー.
- Preserve every interpolation exactly, including spelling and case.
  Japanese may repeat a placeholder when the sentence needs it; it must not
  introduce a new placeholder. Test names and long user-provided titles too.
- Japanese has one plural category: use `other` and an appropriate counter
  (`{count}個のブロック`, `{count}件`, `{count}人`). Use an exact `=1`
  form only when natural (for example, "ブロックを配置").
- Another person's name takes さん where a sentence talks about them. Keep
  a place before what is there: a resident's `{where}` reads
  "北へ約3.2 km行ったところ". Compass points are 北, 北東, 東, 南東, 南,
  南西, 西, 北西.
- Translate user-facing examples and placeholders (for example,
  `japanese temple garden` becomes `日本庭園`). Leave brand names, protocol
  identifiers, file formats, units, and symbolic expressions untranslated
  only when they function as names or data—not as explanatory sentences.

The Japanese localization checks report exact English/Japanese message
matches. The report has an explicit allowlist for protocol names, placeholders,
units, file formats, and product names; a new exact English phrase is treated
as a translation gap. Run `npm run check:localization` when editing Japanese
messages.
## Korean

`ui/i18n/messages/ko.js` translates every key into Korean, for every
Korean browser (`ko`, `ko-KR`, `ko-KP`). It uses the polite 합니다/하세요
style for sentences and plain noun phrases for buttons and labels ("저장",
"설계도 내보내기"), with “” for quoted titles and ‘’ inside them; a
resident talks in the friendlier 해요 style. Network and product names
(ForkBuild, Arweave, Nostr, IPFS, Steem, Bitcoin, Base, Kubo, WebRTC, STUN,
TURN) stay in Latin letters, and protocol words use their usual loanwords
(게이트웨이, 릴레이, 엔드포인트, 스냅샷, 해시, 트랜잭션, 컨펌). The words it
uses for ForkBuild's own ideas:

| English | Korean |
|---|---|
| World | 월드 |
| brick | 블록 |
| build (a creation) | 작품 |
| structure / blueprint | 구조물 / 설계도 |
| My Structures / Build Library | 내 구조물 / 빌드 라이브러리 |
| Publication / publish | 게시물 / 게시 |
| Shared World (a World's signed record) | 공유 월드 |
| Signed Claim / claim | 서명 클레임 / 클레임 |
| distribute / announce / discover | 배포 / 공지 / 발견 |
| attribution / lineage | 저작자 표시 / 계보 |
| remix (fork) | 리믹스 (…의 리믹스); a copy is 사본 |
| peer | 피어 |
| identity / passphrase | 신원 / 암호 문구 |
| landmark / region / resident | 랜드마크 / 지역 / 주민 |
| placement / place | 배치 / 배치 |
| anchor / anchoring | 앵커 / 앵커링 |
| undo / redo | 실행 취소 / 다시 실행 |
| sign in / sign out | 로그인 / 로그아웃 |

Korean has one plural form, so plural messages give only `other`, with a
counter after the number (`블록 {count}개`, `{count}건`, `{count}명`); the
undo labels also give `=1` ("블록 배치" rather than "블록 1개 배치"). The verb
comes last, so an undo label reads "블록 12,000개 이동 실행 취소". Where a
placeholder is followed by a particle whose form depends on the word before
it, the message writes both forms, as Korean software usually does:
`{name}을(를)`, `{name}은(는)`, `{name}이(가)`, `{name}(으)로`,
`{name}와(과)`. Another person's name takes 님 where a sentence talks about
them ("{name} 님과 연결 중"). A place comes before what is there, so a
resident's `{where}` is a place phrase ("북쪽으로 약 3.2km 떨어진 곳") that the
sentence follows with 에. Compass points are 북, 북동, 동, 남동, 남, 남서, 서,
북서, and a direction before a distance takes 쪽 ("서쪽 40m").

## Chinese

`ui/i18n/messages/zh.js` translates every key into Simplified Chinese. It is
the only Chinese translation currently shipped, so Chinese regional and
script preferences (including `zh-CN`, `zh-SG`, `zh-TW`, `zh-HK` and `zh-Hant`)
resolve to `zh`. This also applies to a saved regional preference. It
uses plain, friendly mainland usage: sentences in a neutral 你 register and
short verb phrases for buttons ("保存", "导出蓝图"), with full-width
punctuation (，。：？！（）) and “” for quoted titles. A half-width space
separates Chinese from Latin letters and numbers ("放置 3 块积木",
"ForkBuild 能离线使用吗"). Network and product names (ForkBuild, Arweave,
Nostr, IPFS, Steem, Bitcoin, Base, Kubo, WebRTC, STUN, TURN) stay in Latin
letters, and protocol words use their usual Chinese terms (网关, 中继, 端点,
快照, 哈希, 交易, 确认). The words it uses for ForkBuild's own ideas:

| English | Chinese |
|---|---|
| World | 世界 |
| brick | 积木 |
| build (a creation) | 作品 |
| structure / blueprint | 结构 / 蓝图 |
| My Structures / Build Library | 我的结构 / 积木库 |
| publish | 发布 |
| Shared World (a World's signed record) | 共享世界 |
| Signed Claim | 签名声明（协议中的密码学签名声明） |
| Attribution Claim | 署名声明（关于作品作者身份或来源的声明） |
| Signed Records | 签名记录 |
| remix (fork) | 改编 (…的改编); a copy is 副本 |
| Place (geographical location) | 地点; use 位置 when referring to a position or coordinate |
| peer | 对等节点 |
| identity / passphrase | 身份 / 密码短语 |
| landmark / region / resident | 地标 / 区域 / 居民 |
| placement / place | 放置 / 地点（动作 / 地理位置或场所） |
| anchor / anchoring | 锚定 |
| undo / redo | 撤销 / 重做 |
| wallet / gateway / relay | 钱包 / 网关 / 中继 |

Chinese has one plural form, so plural messages give only `other`, with a
measure word after the number (`{count} 块积木`, `{count} 个`, `{count} 条`,
`{count} 人`); the undo labels also give `=1` ("放置积木" rather than "放置
1 块积木"). An undo label reads "撤销移动 12,000 块积木". A place comes
before what is there, so a resident's `{where}` is a place phrase
("北边约 3.2 公里处") that the sentence follows with 有. Compass points are
北, 东北, 东, 东南, 南, 西南, 西, 西北, and distances are written with
米 / 公里. Voice and palette word lists (`plainCommand.words.*`,
`worldVoice.words.*`, `buildLibrary.searchIgnoredWords`,
`help.ignoredWords`) are comma-separated with ASCII commas, as in every
language; Chinese is matched without spaces, so a list holds whole words and
the pairs of letters that question words are made of.

## Translating the user guide

The user guide in `docs/user/` is translated page by page. A translation
lives in `docs/user/<code>/` under the English page's file name
(`docs/user/ja/FAQ.md`); `docs/Privacy.md`, which is written for users too,
is translated there as well (`docs/user/ja/Privacy.md`). The rest of
`docs/` is for developers and stays in English.

On the published site each translated page is also a web page,
`<code>/guide/<chapter>/` (docs/Deployment.md, "Search engines and
languages"), whose title is its first heading and whose description in search
results is its first paragraph: keep that paragraph a sentence or two that
says what the page is for. A translation is matched to its English page by
its `translation-of` comment, so keep it; and links to sections must use the
anchors of the translated headings, as on GitHub (`tests/GuidePages.test.js`
fails on one that isn't there).

Translated so far, in Arabic, German, Spanish, French, Indonesian, Japanese, Korean,
Brazilian Portuguese and Simplified Chinese: every page of the
user guide, and `Privacy.md`.

Writing a translation:

- Use the app's own words for everything on screen. A bold label in the
  English (**Back Up to a File**) is the text of a button or heading; find
  it in `ui/i18n/messages/en.js` and use the same key's text from your
  language's file (`ar.js`: **النسخ الاحتياطي إلى ملف**, `de.js`: **In eine Datei sichern**, `es.js`:
  **Hacer copia de seguridad en un archivo**, `fr.js`:
  **Sauvegarder dans un fichier**, `id.js`:
  **Cadangkan ke File**, `ja.js`: **ファイルにバックアップ**, `ko.js`:
  **파일로 백업**, `pt-BR.js`:
  **Fazer backup em um arquivo**, `zh.js`: **备份到文件**). The word lists under "Arabic", "German",
  "Spanish", "French", "Indonesian", "Japanese", "Korean", "Brazilian Portuguese" and "Chinese" above
  apply here too.
- Text the app shows only in English (a publish error from `application/`,
  say) stays in English, with a translation beside it.
- Link to the translated page when there is one (`FAQ.md`), and to the
  English otherwise (`../02-TheEditor.md`), marked as English: "(بالإنجليزية)", "(Englisch)",
  "(en inglés)", "(en anglais)", "(bahasa Inggris)", "（英語）", "(영어)", "(em inglês)", "（英文）". An anchor into a translated page is made from its
  translated heading, the way GitHub makes it: `ControlsReference.md#タッチ画面`.
- Start the page with the line that names its English original. The hash
  is filled in by `--stamp`:
  ```
  <!-- translation-of: docs/user/FAQ.md source-hash: 0000000000000000 -->
  ```

Then run:

```
node scripts/check-doc-translations.mjs --stamp docs/user/ja/FAQ.md
```

That records which English the translation matches, and adds the line of
language links (`**English** · [Bahasa Indonesia](id/FAQ.md) · [日本語](ja/FAQ.md)`) to the
translation, its English page and the page's other translations.

**Keeping translations in step.** When an English page changes, every
translation of it is out of date. `tests/DocTranslations.test.js` (part of
`npm run test:node`) then fails until each one carries a banner telling
readers so and pointing to the English. After changing an English page,
run:

```
node scripts/check-doc-translations.mjs --update
```

and commit the banners it adds. You don't need to read the language to do
this. For a translator, the same command without `--update` lists the pages
that are out of date and the `git diff` that shows what changed in the
English. Bring the translation up to date, then `--stamp` it, which takes
the banner away. The check also fails on a link in a translation that
leads to a missing page or heading.

**Pictures.** Getting Started, The Editor and World View show pictures of
the main screens: Home, the Editor and World View at the challenge plaza.
Each language has its own, in `docs/user/img/<code>/`, taken in that
language by

```
node scripts/user-guide-screenshots.mjs ja
```

(every language without a code). A translation shows its own language's
pictures (`../img/ja/home.jpg`), and writes their alt text and caption in its
language. Take them again after a visible change to one of these screens.
`tests/UserGuideScreenshots.test.js` fails while a shipped language has no
pictures or a page names one that isn't there.

Adding a language to the user guide: add it to `LANGUAGES` in
`scripts/check-doc-translations.mjs`, with its out-of-date banner, create
its folder, and take its pictures.

## Voice building

Voice building hears a command with a small speech model, then reads what it
heard with the language's own words: the plain commands'
(`plainCommand.words.*`, `plainCommand.part.*`, `plainCommand.colour.*`),
World View's (`worldVoice.words.*`) and the Editor's action names. So the
words a speaker of the language would say have to be among them. A word
matches with up to two more letters, so add the forms a speaker uses with a
longer ending (Indonesian's "atapnya" beside "atap").

`scripts/voiceCommandPhrases.mjs` holds twenty-five things a player says, in
each language, and what each should do: sixteen commands, and nine that ask
for nothing, some naming a part, a colour, a place or the sound ("Where did I
put the windows?"), which must do nothing. Translate those to sound as near a
command as they can without asking for anything. `tests/VoicePhrases.test.js`
checks that each, typed, does what it should, so `npm run test:node --
VoicePhrases` tells you when a change to the words loses one, or makes words
that ask for nothing do something.

How well voice hears a language is measured with recordings of those
phrases:

1. Record each phrase in a quiet room and a noisy one, with the microphone
   you use, and save them as
   `voice-corpus/<code>/<you>-<room>/<phrase id>.webm` (or `.wav`, `.ogg`,
   `.mp3`, `.m4a`), the phrase ids being those in
   `scripts/voiceCommandPhrases.mjs`. The folder is ignored by Git: keep
   people's voices off the repository.
2. Run `node scripts/evaluate-voice-commands.mjs --language <code>`. It hears
   them as the app does and says, per speaker and phrase, what was right,
   what did nothing and what did something else, with what was heard.
3. Put its numbers, not the recordings, in the pull request.

`node scripts/synthesize-voice-corpus.mjs --piper <piper>` makes a synthetic
set in every language, for measuring a change before people record. A
synthetic voice is cleaner than a person, so its numbers are a floor.

## Adding a language

1. Copy `ui/i18n/messages/en.js` to `ui/i18n/messages/<code>.js`, where
   `<code>` is the language's BCP 47 code (`id`, `ja`, `pt-BR`), and
   translate the text, keeping the keys.
2. Add an entry to `LOCALES` in `ui/i18n/locales.js`, with the language's
   name in that language, its direction (`ltr`, or `rtl` for Arabic, Hebrew
   and others), and a loader:
   ```js
   Object.freeze({ code: 'id', name: 'Bahasa Indonesia', dir: 'ltr', loadMessages: async () => (await import('./messages/id.js')).default }),
   ```
3. Run `npm run test:node -- I18n`. `tests/I18n.test.js` checks that every
   key exists in English, that every placeholder matches English's, and that
   every plural message has an `other` form.
   Then run `node scripts/check-message-translations.mjs --update` to give
   the language its list of out-of-date messages in
   `ui/i18n/translation-status.json` (see "Keeping translations in step"
   above).
4. Translate at least the user guide's front page, `docs/user/<code>/README.md`
   (see "Translating the user guide" above): the About page links people to
   the guide in the language they chose. `tests/UserGuideLink.test.js` checks
   that every shipped language has one.
5. For voice building, add the language's Whisper name to
   `WHISPER_LANGUAGES` in `core/voice/Transcript.js`, its phrases to
   `scripts/voiceCommandPhrases.mjs` and its voices to
   `scripts/synthesize-voice-corpus.mjs` (see "Voice building" above).
6. Add the language's `og:locale` (`language_TERRITORY`, like `ja_JP`) to
   `OPEN_GRAPH_LOCALES` in `scripts/languagePages.mjs`. The build then gives
   it its own page, `<code>/`, linked from every other language's page and
   listed in the sitemap (`tests/LanguagePages.test.js` checks). Then run
   `node scripts/brand-icons.mjs` to draw its link-preview card, and commit
   the card and `assets/social/cards.json` (`tests/SocialCards.test.js`
   checks).
7. Choose the language on the **Language** page and look around the app.

A right-to-left language (Arabic, Hebrew, Persian, Urdu) needs nothing more
from the code: give it `dir: 'rtl'` and every page mirrors (see "Right to
left" below). Check its screens in the right-to-left pseudo-locale first,
and turn round the arrows in its messages (see "Arrows" there).

## Right to left

A language whose entry in `LOCALES` says `dir: 'rtl'` shows every page
mirrored: `<html dir="rtl">` (from `applyDocumentLanguage()` in
`ui/i18n/i18n.js`, and in the HTML of its language page and guide pages),
so text starts on the right, panels and buttons swap sides, and lists read
from the right.

- **Stylesheets** say start and end, never left and right:
  `margin-inline-start`, `padding-inline-end`, `inset-inline-start`,
  `border-inline-start`, `text-align: start`. A rule that must stay put
  whatever the language keeps `left` or `right` with a
  `/* physical: why */` comment on the same line: the compass (east is
  always right), the joystick, which follows the finger, and the touch pad,
  which keeps the joystick under the left thumb in every language.
  `tests/RightToLeft.test.js` fails on any other left or right. A sideways
  move multiplies by `var(--inline-sign)` (`1`, or `-1` right to left), and
  the glyphs a stylesheet draws come from `--forward-arrow` and
  `--closed-marker` (`css/main/direction.css`). Styles set from JavaScript
  follow the same rule (`insetInlineStart`, `marginInlineStart`).
- **Glyphs in a template** that point along the line, such as "▸" on a
  closed section, "→" between two states and "↶" for undo, go through
  `inlineGlyph()` (`ui/i18n/i18n.js`), which mirrors them right to left.
  A glyph for a way in the 3D world, such as steering left, stays as it is.
- **Arrow keys** in a list or grid go through `readingArrowKey()`, so Left
  steps forward on a mirrored page, as the tiles appear. Walking, steering
  and the camera are the 3D world's left and right, and don't change.
- **Pictures the app draws** (a build's picture, a video's strip and end
  card, a speech bubble) are told the direction by their caller
  (`currentLocale().dir`), and `renderer/canvasText.js` shapes each string
  in its own direction, so an English title on an Arabic picture still
  reads "My house!".
- **The 3D world** isn't mirrored: the map, the compass and the scene are
  the same for everyone.
- **Hashtags and ids** written left to right (`#market-20261207`) are wrapped
  in `<bdi>`, so a right-to-left page doesn't move their `#` to the end.

**The right-to-left pseudo-locale.** **Language → For translators →
Pseudo-locale, right to left** shows the app in English with every word
mirrored (`⟦no dnuoS⟧`), laid out right to left. A screen that doesn't
mirror isn't ready for Arabic; text that reads normally, left to right,
still bypasses `t()`.

**Arrows.** An arrow in a message points along the line of text: "Next →",
"← Back", "Network Settings → Content Provider". A right-to-left
translation turns it round: "→" becomes "←" and "←" becomes "→". "›",
like brackets and «», is mirrored by the browser itself, so it stays "›". The Align buttons' "← Left" and "Right →" are the exception:
they point along the 3D world's X axis, which isn't mirrored, so they stay.

**Text people write** (build titles, descriptions, names, places, comments,
chat) runs the way its own language does, whatever the app's language: an
English title ending in "!" keeps its "!" at the end on an Arabic page, and
an Arabic name reads from the right in the English app.

- **In a translated sentence.** A name or title filled into a message ("By
  {author}", "Remix of {title}") that runs the other way from the language
  is wrapped in two invisible marks, U+2068 … U+2069
  (`ui/i18n/Translator.js`), so it can't pull the words and punctuation
  around it out of order. Text in the same direction as the language gets
  no marks. Text that is saved or leaves the app uses `plainText()` instead
  of `t()` (`ui/i18n/i18n.js`), so it never carries them: a remix's or a
  copy's title, a video's title and description to paste elsewhere.
- **Shown on its own.** A title or a name in a template is wrapped in
  `<bdi>`: `<span class="world-item-title"><bdi>{{ w.title }}</bdi></span>`.
  It keeps its own direction and still lines up with the page.
  `tests/RightToLeft.test.js` checks every `{{ x.title }}`, `.author`,
  `.displayName` and the like.
- **Longer text and fields.** Text fields, descriptions, comments, chat and
  what people say in World View take their own direction paragraph by
  paragraph (`unicode-bidi: plaintext` in `css/main/direction.css`), as
  `dir="auto"` would. A new class that shows such text belongs in that
  list.

**The touch pad** keeps its joystick on the left and its buttons on the
right in every language, as in other games, rather than swapping sides with
the page (`direction: ltr` on `.touch-pad`). The Walk toggle over the
joystick and, on a touch screen, the sound control over the buttons stay
with them. Arabic is the first right-to-left language to ship.

## For developers: making text translatable

- Import `t` (and `formatNumber` or `formatDate` for numbers and dates) from
  `ui/i18n/i18n.js`, return it from `setup()` (or add it to `methods` in an
  Options API component), and use it in the template: `{{ t('sound.volume') }}`,
  `:aria-label="t('sound.volume')"`. `ui/components/SoundControl.js` is a
  small example.
- Add the English text to `ui/i18n/messages/en.js`, under the group for the
  screen it belongs to. Keys are dotted camelCase: `<area>.<name>`.
- Call `t()` when rendering, not when a module loads, so it reads the chosen
  language.
- `core/` and `application/` never call `t()` or write English for the
  screen; see the next section.
- Check your work in the pseudo-locale (**Language → For translators**). It
  shows every translated message accented, padded and bracketed:
  `⟦Šöüñð öñ ~~~⟧`. Plain English that is left shows text still written
  into a component. A cut-off bracket shows a layout too narrow for a longer
  translation. Check a new screen in the right-to-left pseudo-locale too,
  and write its styles with start and end (see "Right to left" above).

## For developers: text from `core/` and `application/`

Those layers can't import the UI, so they name their text instead of writing
it:

- **A message descriptor**, from `message(key, params)` in `core/app/Message.js`,
  is what a use case, label module or result returns wherever it used to
  return an English string: `message('passphrase.tooShort', { count: 8 })`.
  The UI shows it with `t(descriptor)`, or `displayText(value)` where a value
  may be either a descriptor or text that is already final (a title someone
  wrote). A descriptor that reaches the screen untranslated shows its key,
  which the pseudo-locale makes easy to spot.
- **A parameter can be a descriptor or a list.** A descriptor is translated
  first (`{ author: message('publicationLink.unknownAuthor') }`) and a list is
  joined the language's way ("a, b, c"). Use these rather than joining
  translated pieces yourself.
- **A `UserFacingError`** (`core/app/UserFacingError.js`) is an error meant for
  the person using the app: a refused action or an invalid input. It carries
  a descriptor, and its own `.message` stays the key plus a developer detail
  for logs. The UI shows any error with `errorText(error)`, which uses the
  descriptor when there is one. Programmer errors (a missing collaborator, a
  broken invariant) stay plain English `Error`s: nobody using the app reads
  them.
- **Text the 3D view draws** (a resident's speech bubble) can't be translated
  by the renderer, which never imports the UI. The code that makes it returns
  messages (`core/world/ResidentTalk.js`), and World View hands the session a
  translator (`setResidentSpeechTranslator(displayText)`) so the words are
  turned into text before the renderer gets them. Each sentence is one
  message with its parts as parameters (`{where}`, itself a message holding
  `{distance}`), so a language can reorder them.
- **A label saved with a command** (undo/redo, the history timeline) is
  written as `descriptionMessage: { key, params }`
  (`application/commands/HistoryDescription.js`), so it is translated when
  shown, on this device or a peer's. `description` is left out, so an
  older version falls back to its own label; a `description` an older
  version wrote is English text and is shown as written.
- **Titles the app gives a new document** (a new World, a fork, a copy) are
  saved with it, so they are written once, in the language of whoever made
  it, and read the same for everyone after: they are the document's title
  now, like one a person typed. `application/document/DocumentTitles.js`
  makes them; `ui/main.js` points it at the `document.*` messages at
  start-up.
- **Enum-to-label modules** (`application/document/LicenseLabels.js`,
  `application/avatar/AvatarPresenceLabels.js`) map each value to a key, with
  a message for anything unrecognized.
- **Text people write is never a message**: titles, names, a personal
  blueprint's name. Built-in content that has a stable id is translated by
  looking that id up (`ui/i18n/libraryText.js`: `core:slope_45` →
  `library.core.slope45`), falling back to the item's own name.
- **Editor actions** (`application/editor/EditorActionRegistry.js`) name
  everything after the action's id: `editorAction.<id>` is its label, and
  `.description`, `.done` (what it reports) and `.nothing` (when there was
  nothing to act on) follow it; `editorActionCategory.<category>`,
  `editorActionReason.<reason>` and `editorActionUnavailable.<capability>`
  cover the rest. A new action needs only its English messages.
- **Values core/ keeps as ids** (a compass direction such as `NE`, a region
  kind, a terrain zone, what a collaborator is doing) are translated where
  they reach the screen, by `ui/i18n/worldText.js` (`compassText`,
  `regionKindText`, `spatialActivityText`, `spatialContextDescription`). A
  value without a message is shown as it came, so a newer client's value
  still reads.
- **A sentence with a link or button inside it** is one message, with a
  `{placeholder}` where the element goes, rendered by
  `ui/i18n/I18nText.js`: `<I18nText keypath="…"><template #peer>…</template></I18nText>`.
  Never split the sentence into pieces around the element: other languages
  put it elsewhere.
- **Names of networks and products** (Arweave, Nostr, Steem, IPFS, Bitcoin,
  Base) are not messages.

`tests/I18nMessageKeys.test.js` runs these modules and checks that every
descriptor they produce has an English message.
