# 05 — Your Name & Identity

<!-- languages -->
**English** · [العربية](ar/05-IdentityAndLogin.md) · [Deutsch](de/05-IdentityAndLogin.md) · [Español](es/05-IdentityAndLogin.md) · [Français](fr/05-IdentityAndLogin.md) · [Bahasa Indonesia](id/05-IdentityAndLogin.md) · [日本語](ja/05-IdentityAndLogin.md) · [한국어](ko/05-IdentityAndLogin.md) · [Português (Brasil)](pt-BR/05-IdentityAndLogin.md) · [中文（简体）](zh/05-IdentityAndLogin.md)
<!-- /languages -->

> **Advanced.** You don't need this chapter to build, share, remix or walk
> around with friends: the [Play chapters](README.md#play-read-in-order) cover that. Read on
> when you want to know what runs underneath.

ForkBuild has no passwords and no accounts. **Behind your name is an
identity: a cryptographic key pair stored in this browser** — the same key
that signs everything you publish, message, or move. This guide covers
choosing a name, protecting it with a passphrase, and backing it up.

## Creating an identity

With no name yet, click **Choose a name** in the top bar: type a name and
click **Continue as …**, and an identity with that name is made, without a
passphrase until you add one. To protect it straight away, click **Protect
it with a passphrase now** instead.

With a name, click it in the top bar, then **Switch name**. The dialog lists
every identity this device already holds — click one to use it — or makes a
new one:

1. Type a **name**. This is what other people see; you can have several
   identities with different names.
2. Type a **passphrase** (at least 8 characters), then type it again to
   confirm it.
3. Click **Use this name**.

This creates a **protected** identity (shown with a 🔒): the key is encrypted
at rest and only decrypted, in memory, after you enter the passphrase.

You can leave the passphrase blank, but only by ticking **Create without a
passphrase**. That creates an **unprotected** identity: the key is stored
unencrypted in this browser, ready to use without ever asking you for
anything, and anything that can read this site's storage can sign as you.
You can protect it later from **My Identities**.

> There is no password reset. For a protected identity, the passphrase *is*
> the only way to decrypt the key — if you lose it, that identity is gone,
> even to ForkBuild itself. Choose one you can keep.

## The vault: locked vs. no name

A protected identity's decrypted key lives in something called its **vault**.
The vault can be **locked** or **unlocked**, and that's a genuinely different
question from which name you're using:

- **Using a name, unlocked** — everything works normally.
- **Using a name, locked** (🔒 next to your name in the top-right) — you're
  still yourself: you can still browse, build and save, and you still see your
  own hearts, follows and notifications. Anything that needs a fresh signature
  (giving a heart, commenting, following, publishing, being discoverable,
  joining a lobby) says **Your name "…" is locked** and offers an **Unlock**
  button right there, which opens the same passphrase prompt as clicking your
  name, then **Unlock**. Then try again.
- **No name** — after **Switch name → Go on without a name** you're a
  guest; **Choose a name** in the top bar picks or unlocks an identity
  again.

A vault locks automatically **15 minutes after you unlock it**, whether or
not you're still using the app (it isn't an inactivity timer), or whenever
you click **Lock** yourself on **My Identities**. Reloading the page
always leaves protected identities locked — the decrypted key is never
written to disk, only ever held in memory — even though the app still
remembers which name you were using.

## Managing identities — the My Identities page

Open **More → My Identities** (or click your name in the top bar) to see every identity this device
holds, with its own lock state, independent of which one you're currently
using. From here you can:

- **Create** a new identity (same as the name dialog).
- **Protect with Passphrase** — shown on an unprotected identity (marked
  ⚠ Unprotected). It encrypts the existing key; the identity itself doesn't
  change, and it's locked until you unlock it.
- **Lock / Unlock** any identity individually.
- **Change passphrase** — replaces the passphrase of a protected identity
  (only protected identities offer it). The identity itself — its ID,
  public key, and every signature it has made — never changes.
- **Export** — back it up.
- **Import** — restore or copy one from a backup file.
- **Declare Successor** / **Revoke** — mark an identity as retired in favor of
  another (paste the successor's `did:key:z…` ID), or revoke it outright,
  permanently, with **Revoke Identity**. Declaring a successor doesn't
  revoke anything by itself — revoke separately when the switch should take
  effect. For a locked,
  protected identity both ask for its passphrase, and signing with it
  unlocks it, exactly as unlocking it yourself would.

Only one of these forms (Unlock, Export, Change Passphrase, Declare
Successor, Revoke) is open at a time, on one identity card. Opening
another, pressing **Cancel**, or finishing the action closes it and clears
every field in it, so a passphrase you typed never lingers on the page.
Browser password managers are told not to autofill this page's fields.

There's no rename or delete — identities are meant to persist; if you want
to stop using one, revoke it instead.

### What revoking does — and doesn't

Revoking stops an identity from signing anything new, including the proof
it needs to start a new connection with another person. It does **not** stop
you using it, and you can still choose it afterwards — its card on **My
Identities** just shows **Revoked**. That's on purpose, so you
can still open it to look at it or **Export** it one last time. To keep
working, create a new identity and use that one instead.

Revoking is permanent, on this device and on any device you restore its
backup to. Connections that were already open when you revoked aren't cut;
the next time they reconnect, the revoked identity can't prove itself.
Declare a successor *before* revoking if you want people to know which
identity replaces it — afterwards the revoked one can no longer sign that.

## Backing up an identity (export & import)

Your identity only exists on this device unless you back it up. **Export**
produces a downloadable file containing your encrypted private key:

- Exporting always asks for the identity's passphrase, even if it's
  currently unlocked.
- If the identity is unprotected, export asks you to choose a passphrase (at
  least 8 characters) on the spot, just to protect the copy in the file.

**Import** brings an exported identity onto a different device or browser:

1. Click **Import Identity**, then choose the exported file (or paste its
   JSON into the box below). ForkBuild shows a safe preview first — name,
   ID, algorithm, and whether you already have it — without decrypting
   anything.
2. Enter the export's passphrase to actually import it.

An imported identity always lands **locked**, and ForkBuild doesn't switch
to it by itself — unlock it from My Identities or the name dialog like any
other protected identity.

The file also carries the identity's signed lifecycle records: its
revocation, the successor it declared, and the devices it authorized or
stopped authorizing. Importing restores them, so a revoked identity comes
back revoked rather than active. Importing a newer file for an identity you
already have adds any of these records the device lacks, and changes
nothing else.

To back up every identity at once, along with everything else, use
[Your Data](13-YourData.md).

Files exported by earlier versions of ForkBuild still import. Files exported
now use a newer format that earlier versions can't read, so update ForkBuild
on the other device first.

## Keys from earlier versions

Protected identities created before this version used a weaker encryption
format. They still unlock with the same passphrase, and the first time you
unlock one (or export it), ForkBuild re-encrypts it in the current format.
Nothing about the identity itself changes.

> Keep both the exported file *and* its passphrase safe. Either one alone is
> useless — and losing both means that identity, and everything only it
> could sign, is unrecoverable.

## Wrong passphrase

Five wrong attempts (unlocking, exporting, or changing a passphrase — they
share one count per identity) trigger a 30-second cooldown; the error message
counts down remaining attempts, then remaining lockout time. The count resets
on reload.

## What's next?

Now that you have a name, set up how you appear to others in
**[Avatars & Presence](06-AvatarsAndPresence.md)**, or find people to build
with in **[Peer Connections & Friends](07-PeerConnectionsAndFriends.md)**.
