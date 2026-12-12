# Frequently Asked Questions

<!-- languages -->
**English** · [العربية](ar/FAQ.md) · [Deutsch](de/FAQ.md) · [Español](es/FAQ.md) · [Français](fr/FAQ.md) · [Bahasa Indonesia](id/FAQ.md) · [日本語](ja/FAQ.md) · [한국어](ko/FAQ.md) · [Português (Brasil)](pt-BR/FAQ.md) · [中文（简体）](zh/FAQ.md)
<!-- /languages -->

Short answers to the questions people most often run into, each linking to
the guide that explains it in full.

## Getting around

### Where did the Editor, the Repository and Login go?

They were renamed in the menu. **Build** opens the Editor, **Explore** is
what used to be the Repository, and **Choose a name** (or your name, once
you have one) replaces Login. **Walk** opens the World at this week's
challenge plaza. See
[Finding your way around](01-GettingStarted.md#finding-your-way-around).

### I can't find My Avatar, Peers or Network Settings

They're under **More** in the top bar (on a phone, under **Menu**):
**You** has My Builds, My Avatar, My Identities and Your Data; **People** has Peers,
Following and Conversations; **Advanced** has Signed Records and Network
Settings. Clicking your name in the top-right corner also opens My Avatar,
My Identities and Your Data.

## Publishing and sharing

### I published my build, but my friend can't find it in Explore

Unless you left **Everyone can find it** ticked when you first published
(see [Who can find it?](04-PublishingAndForking.md#who-can-find-it)), publishing
only stores the build on your own device and lists it in *your* Explore.
To get it to your friend:

- **Send the link.** Publish shows **Copy link** (and **Share…** where your
  device can share); the build travels inside the link, so your friend can
  open it on any device. See
  [Sharing a link](04-PublishingAndForking.md#sharing-a-link).
- **Let everyone find it.** Click **Let everyone find it** in the notice
  after Publish, and it appears in everyone's Explore, the challenge and
  the World.
- **Share with Peers**, under your build in Explore, offers it to
  the people you're connected to. A Friend's or Known Peer's device adds it
  by itself; anyone else sees it under **Shared with you** and clicks
  **Retrieve**. You need to be connected at the same time for it to arrive.
- **Distribute** uploads it to Arweave or IPFS (or, experimentally,
  Steem or Blurt) and announces it, so people can find it without being
  connected to you.

See [Publishing & Remixing](04-PublishingAndForking.md#sharing-with-connected-peers).

### How do I make my work available to everyone?

Leave **Everyone can find it** ticked when you first publish (see
[Who can find it?](04-PublishingAndForking.md#who-can-find-it)), or click
**Let everyone find it** after publishing. Each build you publish is then
sent to everyone and appears in **Explore**, the weekly challenge and the
World, with nothing to install.

To also keep a copy on a decentralized storage network, distribute it:
store it on Arweave or IPFS (or, experimentally, Steem or Blurt) and
announce it on Nostr or Arweave (or Steem or Blurt). That needs a signing
browser extension for the networks you pick, such as Wander for Arweave or
nos2x for Nostr. [Distributing Your Work](Distribution.md) lists everything
you can distribute, where it can go and what each network needs.

### Why can't anyone remix my build?

A new build has no license, and an unlicensed build can't be remixed.
Open **Build Properties** (the **✎** beside the build title in the
Editor), choose a license that allows remixing (any CC license except
CC BY-ND), and publish again. The setting is part of what gets published,
so builds you already published keep the license they had. See
[Choosing a license](04-PublishingAndForking.md#choosing-a-license).

### Publish failed. What do the messages mean?

- **a title is required before publishing** — give the build a title in
  **Build Properties**.
- **cannot publish an empty world** — place at least one brick first.
- **Your name "…" is locked** — your name locked itself; click **Unlock**
  beside the message (or next to your name in the top bar) and publish again.

### Do I need a name to publish?

Yes, in practice. Publish's sheet suggests one, which you can keep or
type over, and needs no account. **Publish without a name**, under
**Advanced** on that sheet, publishes with no name, but the result has no
author and no signature, so it gets no
link, and you can't share it with peers or send it to everyone later. See
[Choosing a name](01-GettingStarted.md#choosing-a-name).

### Can I unpublish something?

Yes: open the World in World View, then in **My Shared World** choose
**More ▾ → Unpublish…**. That removes it from your Explore. It can't
recall copies other people already received or anything you distributed to
Arweave, IPFS, Nostr, Steem or Blurt. This device does remember what you
unpublished, so Explore's search of the networks won't list those
copies again here; other devices and other people can still find them.

### Someone placed my build in their World. Did they move mine?

No. A placement only says where *their* World shows your build; yours
stays where you put it, and the build keeps your name and history. If you
don't want this, choose **Only I may place it** under **Who can place it in
the World** before you publish. See
[Why can I place other people's builds?](WorldViewAdvancedTools.md#why-can-i-place-other-peoples-builds).

### Can I give my build to someone else?

Not as its maker. A build's maker is the identity that signed it, and
nobody can change that signature, so your build will always show you as
its maker. That is what keeps everyone's credit honest when builds are
remixed.

What someone else can do, if the build's license allows remixes, is make
their own copy with **Edit a Copy** or **Remix**. Their copy is theirs to
change, publish and place, and it shows it came from yours (see
[Remixing: make it your own](04-PublishingAndForking.md#remixing-make-it-your-own)).
If you'd rather theirs be the one people find, you can remove yours from
your World and unpublish it, though copies already sent out stay (see
[Can I unpublish something?](#can-i-unpublish-something)).

The same goes for a file you exported: they can import it as their own copy
when its license allows remixes, and you can export a copy with a more open
license than the one you published (see
[Saving, publishing, starting over](02-TheEditor.md#saving-publishing-starting-over)).

**Declare Successor**, under **My Identities**, doesn't hand a build over:
it retires your whole identity in favor of another of your own.

### Why are two builds sitting in the same spot?

A placement doesn't claim land, and there's no central server to say who
got a spot first, so two placements can name the same point. You're warned
before you move one of yours onto an occupied spot. See
[Why can two builds sit in the same spot?](WorldViewAdvancedTools.md#why-can-two-builds-sit-in-the-same-spot).

## Identity and your data

### I forgot my passphrase. Can it be reset?

No. The passphrase is the only way to decrypt that identity's key, and
there's no server holding a copy. If you exported the identity, you still
need the passphrase you chose for the export. Otherwise create a new
identity. See [Your Name & Identity](05-IdentityAndLogin.md).

### Why does my identity keep locking itself?

A protected identity locks **15 minutes after you unlock it**, even if you
are busy using the app, and every time you reload the page. Building and
saving keep working while it's locked; publishing, being discoverable and
joining a lobby need you to unlock it again.

### How do I move my work to another computer or browser?

Nothing syncs by itself. To copy everything, click **Show a code** on
**Your Data**, under **Copy to another device**, and scan the code with the
other device (or open its link there) while both are online. Or back it up
there and restore the file on the other device (see
[Your Data](13-YourData.md)).
To move one kind of thing:

- **Builds**: **Export** in the Editor toolbar, or **Export All
  Builds** at the bottom of **Recent**, then **Import** on the other
  device.
- **Your own structures**: **Export Blueprint** from a card's **⋮** menu,
  or **Export All** beside **My Structures**, then **Import Blueprint**.
- **Identities**: **Export** on **My Identities**, then **Import Identity**.

Chat history, friends and settings move only with a full backup.

### Will clearing my browser data delete my work?

Yes. Builds, identities, friends and chat history all live in this
browser's storage for this site, and clearing it deletes them for good.
Back them up first with **Your Data → Back Up to a File**, and keep the
file and its passphrase safe; **Restore** on the same page brings everything
back. ForkBuild reminds you when the last backup is old, and in Chrome or
Edge on a computer it can back up automatically every day to a folder your
cloud storage syncs. See [Your Data](13-YourData.md) and [Privacy](../Privacy.md).

### Can I rename or delete an identity?

No. Identities are meant to last. To stop using one, declare a successor or
revoke it on **My Identities**.

### I revoked my identity, so why can I still use it?

That's expected. Revoking stops the identity from signing anything new,
including what it needs to connect to other people, but you can still
choose it on this device. That way you can still look at it or export it.
It shows **Revoked** on **My Identities**, and it can never be un-revoked.
Create a new identity to keep working. See
[What revoking does — and doesn't](05-IdentityAndLogin.md#what-revoking-does--and-doesnt).

### Why won't an older copy of ForkBuild open my exported build?

Builds are now saved in a newer, more compact format. ForkBuild 1.0.0
and older can't read it, so update the other copy first. Files exported by
older versions still open here.

## World View and your avatar

### WASD doesn't move my avatar

Walking is on when World View opens, with or without a name: someone
with no name yet walks as a guest, seen only on their own screen. If the
keys don't move your avatar:

1. In World View's **Avatar settings**, check that **Control My Avatar
   (WASD, Shift, Space)** is ticked.
2. Click the 3D view, so the keys aren't going into a text field.

On a touch screen, tap **Walk** above the joystick instead. See
[Walking your avatar](06-AvatarsAndPresence.md#walking-your-avatar).

### Who can see my avatar?

By default, anyone you're connected to: both **Presence Visibility** and
**Profile Visibility** start on **Public**. Change them on **My Avatar**;
**Hidden** makes you invisible. See
[Who can see you](06-AvatarsAndPresence.md#who-can-see-you-two-independent-settings).

### The browser tab closed while I was driving a vehicle

**Ctrl** is the brake and **W** accelerates, and on Windows and Linux most
browsers close the tab on **Ctrl+W**. Let go of **W** before you brake.

### Can I change anything in World View?

Only annotations: landmarks, region names and animal decorations. Building
happens in the Editor; use **Edit a Copy** to take what you're looking at
there. See [World View](03-WorldView.md#edit-a-copy--taking-something-into-the-editor).

## Peers, friends and chat

### I'm running ForkBuild myself and can't find anyone

The default rendezvous server only answers the hosted site, so a copy
served from your own address (including `localhost`) can't use it. Connect
with an invitation (**Peers → Connect with someone new → Invite**), or add a
rendezvous server of your own under **Network Settings → Rendezvous
Servers**. See [Peer Connections & Friends](07-PeerConnectionsAndFriends.md).

### My friend doesn't reconnect automatically

Automatic reconnection only covers people you've **Remembered** (Known
Peers), and only finds them while they're **Be Discoverable**. A Friend you
haven't Remembered shows a **Reconnect** button instead. Choose **Remember**
in their **⋯** menu, and have both of you click **Be Discoverable**.

### My message still says "Queued"

Messages wait on your device, not on a server, so they're delivered only
while ForkBuild is open on both sides and you're connected. A message not
delivered within 7 days is dropped and marked **Undelivered — expired**.
See [Chat & Conversations](08-ChatAndConversations.md#sending-while-someones-offline).

### Why can't I chat with someone I'm connected to?

Chat and voice calls are for friends only. Click **Add Friend** on their
row in **Peers**; once they accept, a **Chat** button appears.

### I changed a Network Setting but nothing is different

Network settings (servers, relays, gateways) are read when the app starts.
Reload the page after saving. See [Network Settings](10-NetworkSettings.md).

## Devices and browsers

### Does ForkBuild work on a phone or tablet?

Yes. Both views have touch controls, and on a narrow screen the menu and
side panels fold away. See [Touch screens](ControlsReference.md#touch-screens).

### Does ForkBuild work offline? Can I install it?

Yes, on the hosted site. After your first visit ForkBuild opens with no
connection, and **Install ForkBuild** on the Home screen adds it to your
device as an app. Building, saving and your saved and ready-made builds
work offline; finding builds and people, distributing and chat need a
connection. See [Installing ForkBuild](01-GettingStarted.md#installing-forkbuild).

### Can I 3D-print my build, or open it in Blender?

Yes. **File → 3D model** in the Editor's toolbar downloads it as an STL for 3D
printing (in millimetres, standing on the bed) or as a colored glTF or OBJ
for Blender and other programs. See
[Downloading a 3D model](02-TheEditor.md#downloading-a-3d-model).

### Do I need a crypto wallet?

No. Building, saving, publishing, sharing a link, sending a build to
everyone, remixing, peers and chat need none. A wallet or signing extension
is only needed if you choose to distribute a build to a storage network
yourself (Arweave needs an Arweave wallet such as Wander; Nostr needs a
signing extension such as nos2x), and for the experimental anchoring
features in [Evidence & Storage](11-EvidenceAndStorage.md).

### Can I sell my build, or make it an NFT?

ForkBuild has no shop, no prices and no NFTs, and it doesn't help with
selling builds or recommend anywhere to do it, in the game or outside it.
Anything agreed outside ForkBuild is between you and the other person, and
the game knows nothing of it: it doesn't change who made the build, who
can copy it or who can place it.

Your build is always yours to take with you: you can export it as a file
or download it as a 3D model (see
[Saving, publishing, starting over](02-TheEditor.md#saving-publishing-starting-over)
and [Downloading a 3D model](02-TheEditor.md#downloading-a-3d-model)).

Inside ForkBuild, what other people may do with a published build is
decided by its license (see
[Choosing a license](04-PublishingAndForking.md#choosing-a-license)) and by
**Who can place it in the World** (see
[Choosing who can place it](04-PublishingAndForking.md#choosing-who-can-place-it)).
Every copy of ForkBuild honors them, but neither is a lock, and copies
already sent out can't be recalled (see
[Can I unpublish something?](#can-i-unpublish-something)).

If your build is a remix, it carries its original's license, so that
license's terms still apply: a CC BY-NC build, for instance, may not be
used commercially.
