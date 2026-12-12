# ForkBuild User Documentation

<!-- languages -->
**English** · [العربية](ar/README.md) · [Deutsch](de/README.md) · [Español](es/README.md) · [Français](fr/README.md) · [Bahasa Indonesia](id/README.md) · [日本語](ja/README.md) · [한국어](ko/README.md) · [Português (Brasil)](pt-BR/README.md) · [中文（简体）](zh/README.md)
<!-- /languages -->

How-to guides for using ForkBuild in the browser. New here? Start with
**[Getting Started](01-GettingStarted.md)**: five minutes from opening the
app to walking inside your first build.

## I want to…

| I want to… | Read |
|---|---|
| Build my first thing | [Getting Started](01-GettingStarted.md#placing-your-first-brick) |
| Learn the building tools | [The Editor](02-TheEditor.md) |
| Share a build with a friend | [Sharing a link](04-PublishingAndForking.md#sharing-a-link) |
| Let everyone find my build | [Who can find it?](04-PublishingAndForking.md#who-can-find-it) |
| Remix someone else's build | [Remixing: make it your own](04-PublishingAndForking.md#remixing-make-it-your-own) |
| Build together with a friend, live | [Build with me](02-TheEditor.md#build-with-me-building-together-live) |
| Walk around with friends | [Walk here with me](03-WorldView.md#walk-here-with-me--bringing-friends-into-this-world) |
| Change how my avatar looks | [Avatars & Presence](06-AvatarsAndPresence.md#customizing-your-avatar) |
| Back up my work, or move it to another device | [Your Data](13-YourData.md) |
| Look up a key or mouse control | [Controls Reference](ControlsReference.md) |
| Fix something that isn't working | [FAQ](FAQ.md) |

Everything here describes the product as it works today; engine internals
live in [docs/Architecture.md](../Architecture.md) and the rest of the
top-level [docs/](..) folder.

## Play (read in order)

Everything you need to build, share, remix and walk around with friends.

1. **[Getting Started](01-GettingStarted.md)** — open the app, find your
   way around the menu, place your first brick, and choose a name only
   when you publish.
2. **[The Editor](02-TheEditor.md)** — the building toolkit: tools,
   selection, transforms, brick colors, groups, the Build Library's
   structures and your own blueprints, structure instances, and a
   build's title/description/license.
3. **[World View](03-WorldView.md)** — the shared 3D world every
   published build lives in: walking and flying around, finding and
   looking at things, **Build here**, **Walk here with me**, residents,
   and **Edit a Copy** to take something into the Editor. Its network
   tools have their own page, under Advanced below.
4. **[Publishing & Remixing](04-PublishingAndForking.md)** —
   publishing and sharing a link, choosing where your builds go,
   licenses, remixing, Explore and its ready-made builds, the
   weekly challenge and its plaza, and family trees. For everything a
   build can be sent to, see [Distributing Your Work](Distribution.md).
5. **[Avatars & Presence](06-AvatarsAndPresence.md)** — customizing your
   avatar, who can see you, walking, camera perspectives, vehicles,
   animals, and your inventory.
6. **[Your Data](13-YourData.md)** — backing up everything this browser
   holds to one encrypted file and restoring it, the smaller exports, and
   where this device recorded distributing your records.

## Advanced

The machinery underneath: your identity in detail, direct connections to
other people, the networks a build can be sent to, and the experimental
tools. You don't need any of it to play.

- **[World View: Advanced Tools](WorldViewAdvancedTools.md)** — what
  **Show advanced tools** adds: inspecting bricks, placements and why
  anyone's build can be placed, World Encounters, discovered place names,
  claimed builds, and sending your own build out from **My Shared World**.
- **[Your Name & Identity](05-IdentityAndLogin.md)** — your name and the
  cryptographic identity behind it, the vault (locking/unlocking), backing
  it up with export/import, and managing identities from **My Identities**.
- **[Peer Connections & Friends](07-PeerConnectionsAndFriends.md)** —
  connecting directly to other people, remembering, friending, following,
  blocking, automatic reconnection, and your own TURN relay.
- **[Chat & Conversations](08-ChatAndConversations.md)** — direct,
  friends-only messaging, offline delivery, read receipts, and voice
  calls.
- **[Signed Records & External Evidence](09-PublicationsAndEvidence.md)** —
  the technical, optional layer: signed authorship and place-name claims,
  the Signed Records page, commentary, and what your device holds (Local
  Snapshot). Parts of the page are *experimental*, and marked so.
- **[Network Settings](10-NetworkSettings.md)** — gateways, relays,
  storage and announcement providers, and peer-connection servers.
  What each network needs is summed up in
  [Distributing Your Work](Distribution.md#what-each-network-needs).
- **[Evidence & Storage](11-EvidenceAndStorage.md)** — storing content on
  IPFS or Arweave, snapshot placements, anchoring on Arweave, and,
  *experimental*, other external evidence, the Bitcoin and Base wallet
  pipelines, remote IPFS pinning, Steem and Blurt.
  [Distributing Your Work](Distribution.md) shows how these fit together.
- **[Archive & Achievements](12-ArchiveAndAchievements.md)** —
  *experimental*. The observation archive, record references and
  achievements.

## Reference

- **[Distributing Your Work](Distribution.md)** — everything you can
  put on decentralized networks (your Worlds, authorship and place-name
  claims, comments, anchors), the three roles a network plays (Content,
  Announcement / Discovery, Proof / Anchoring), what each network needs,
  and links to the guides with the details.
- **[FAQ](FAQ.md)** — short answers to the questions people most often
  run into: sharing, licenses, lost passphrases, moving to another
  device, walking your avatar, and reconnecting with friends.
- **[Controls Reference](ControlsReference.md)** — every mouse and
  keyboard interaction in the Editor and World View, in one lookup
  table. If this page and the in-app Command Palette (`Ctrl/Cmd+K`)
  ever disagree, the Palette is right and this page has a bug — please
  report it.
- **[Interactive Transform Gizmo](InteractiveTransformGizmo.md)** — how
  to move and rotate your selection by dragging directly in the
  viewport: handles, the pivot, snapping, committing, cancelling,
  undo, and how groups behave.

## Where you build, where you explore

The Editor is the one place ForkBuild ever builds; World View is a
read-only exploration surface:

- **Editor** (**Build** in the menu) — your private workspace. Place
  bricks from the Build Library, select them, and move or turn them with
  the keyboard or the gizmo. Save, open and publish builds from the
  toolbar.
- **World View** (**Walk** in the menu, or **Explore** on any build) — the
  shared world. Walk or fly between published builds, search for and
  explore what's around you, walk your avatar across buildings and
  terrain, and use **Edit a Copy** to open whatever you found in the
  Editor, ready to build on.

Whatever you do in the Editor, every change is one undoable step, and
`Ctrl/Cmd+Z` takes it back.

## Collaboration and exploration

ForkBuild gives you embodied collaboration and world discovery:

- **Walk and navigate** — use WASD keys to walk your avatar across
  buildings and terrain, jump, climb, and explore vertical spaces.
- **Build together** — **Build with me** in the Editor makes a link that
  opens your build in a friend's Editor, so you build it together, live,
  each seeing the other's bricks appear and where they're pointing (see
  [The Editor](02-TheEditor.md#build-with-me-building-together-live)). In
  World View, see other builders' avatars and what they're working on,
  then use **Edit a Copy** to take something you found into the Editor
  and build on it yourself.
- **Discover the world** — use the compass with contextual location
  markers to find nearby structures and terrain features like forests,
  rivers, and grasslands.
- **Follow collaborators** — lock your camera to follow someone's
  avatar as they move through the world.

Everything you see is derived from the world's deterministic seed —
terrain, ecology, and hydrology are computed identically for everyone,
creating a coherent shared place without storing extra data.

## Reusable structures and blueprints

Beyond individual bricks, the Editor's Build Library lets you build with
whole structures at once — twenty-two ready-made ones spanning five
categories, plus anything you save yourself:

- **Place** a structure straight into what you're building, or **remix**
  one into a brand-new build of its own.
- **Save your own** builds as reusable structures in **My Structures**,
  your personal blueprint library.
- **Export and import** a blueprint as a portable file to share it with
  someone else, or carry it to another device.

See [The Editor](02-TheEditor.md#structures-composing-remixing-and-your-personal-library)
for the full walkthrough.
