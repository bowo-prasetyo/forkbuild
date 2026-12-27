# ForkBuild Rendezvous Worker

A reference implementation of the rendezvous wire protocol
`peer/WebSocketRendezvousTransport.js` (in the main ForkBuild repo)
already documents, deployable on Cloudflare Workers + one Durable
Object. See `worker.js`'s own header comment for the full design
rationale — this file is just the "how do I actually get it running"
walkthrough.

Once deployed, you'll have a `wss://…` URL to add to
`peer/RendezvousConfig.js`'s `DEFAULT_RENDEZVOUS_URLS` back in the
main app, which is what actually turns on **Be Discoverable** / **Find
Someone** in ForkBuild's Peers panel.

## What it enforces

The server stores, for each identity, one short-lived entry saying where
it can be reached. It doesn't need accounts: an identity's id is a
`did:key`, which contains its public key, so the server checks every
change against the id itself.

- **Only an identity can change its own entry.** A PUBLISH must be signed
  by the identity it names, and a REMOVE must carry that identity's
  signature over withdrawing that one publication. The app signs both
  automatically while the identity is signed in and unlocked; a locked
  identity is told to unlock first.
- **Answers reach only the publisher.** Someone connecting to a
  publication leaves their WebRTC answer with POST_ANSWER, signed by their
  own identity; the publisher collects it with FETCH_ANSWER, signed by the
  publisher. With `watch: true`, that signed request also marks the
  publisher's connection, and the answer is pushed to that connection (and
  no other) as it arrives, so a waiting publisher need not poll and the
  Durable Object can hibernate. The first answer wins, and an answered
  publication is no longer returned by LOOKUP.
- **The public lobby lists only those who join it.** JOIN_LOBBY stores a
  card signed by the identity it names (lobby `public` or `world:<id>`, a
  display name of at most 40 characters, no address); LEAVE_LOBBY needs
  that identity's signature; LIST_LOBBY returns a random sample of at most
  50 current cards. LOOKUP still answers only for an exact identity.
- **No replays.** A publication older than the stored one is refused, so
  nobody can roll an identity back to an old endpoint, and a withdrawn
  publication cannot be published again.
- **Limits** (the `LIMITS` object in `worker.js`):

  | Limit | Value |
  | --- | --- |
  | Message size | 32 KB; a larger frame closes the connection |
  | Publication lifetime | at most 15 minutes (the app asks for 10) |
  | Client clock ahead of the server | at most 5 minutes |
  | Requests per connection | bursts of 120, then 2 per second |
  | Connections per IP address | 16 |
  | Identities stored at once | 100,000; set the `MAX_ENTRIES` variable to change it |
  | Lobby card lifetime | at most 15 minutes (the app asks for 10 and renews) |
  | Lobby cards stored at once, all lobbies together | 20,000; set the `MAX_LOBBY_CARDS` variable to change it |
  | Cards returned by one LIST_LOBBY | 50, sampled from up to 1,000 stored |

What it cannot do is prove that whoever publishes an identity answers at
the published endpoint. Peers still authenticate each other when they
connect, so a misbehaving server can hide an identity but not
impersonate one.

For a public deployment, also consider Cloudflare's own rate limiting
rules in front of the worker, and run more than one server:
`peer/RendezvousConfig.js` accepts several URLs, and the app publishes to
and looks up on all of them.

## Before you start: use the CLI, not the dashboard

Unlike a stateless worker (e.g. the p2pcf tutorial's worker, or a
plain TURN-credential proxy), this worker needs a **Durable Object**
binding to hold rendezvous state across connections — and as of early
2026, Cloudflare's dashboard has **no way to create a brand-new
Durable Object namespace at all**, on any plan (this is a confirmed,
current dashboard gap, not a free-tier restriction — see
[this Cloudflare Community thread](https://community.cloudflare.com/t/durable-objects-create-namespace-button-still-missing-on-paid-plan-2026/875596),
where even paid-plan users hit the exact same missing "Create
namespace" button). The dashboard's "Add binding → Durable Object"
form can only *select* a namespace that already exists — it can't make
the first one for you.

**So skip Option B below and go straight to Option A (Wrangler CLI)**
— it creates the namespace as part of a normal deploy, with no
dashboard step involved. Option B is kept here only in case Cloudflare
fixes this gap later.

## Option A — Wrangler CLI (recommended)

1. Install Wrangler (Cloudflare's CLI) if you don't have it:
   ```
   npm install -g wrangler
   ```
2. Log in — this opens a browser tab to authorize against the free
   account you just created:
   ```
   wrangler login
   ```
3. From this folder:
   ```
   cd server/rendezvous-worker
   wrangler deploy
   ```
   Wrangler reads `wrangler.toml`, uploads `worker.js`, creates the
   `RendezvousNode` Durable Object class, and binds it as
   `RENDEZVOUS_NODE` — all in one step, because `wrangler.toml`
   already declares all of that.
4. Wrangler prints the deployed URL, something like:
   ```
   https://forkbuild-rendezvous.<your-subdomain>.workers.dev
   ```
   (Edit `name = "forkbuild-rendezvous"` in `wrangler.toml` first if
   you want a different name in that URL — it's cosmetic only.)

## Option B — Dashboard only (currently blocked — see above)

**As of early 2026 this path dead-ends at step 3**: the dashboard can
bind to an existing Durable Object namespace but cannot create a new
one, so there is nothing to select. Left here for when Cloudflare
fixes that; use Option A until then.

1. **Workers & Pages → Create → Create Worker.** Give it any name, use
   the "Hello World" starter, deploy it (you'll overwrite the code
   next).
2. Open your new worker → **Edit code** (Quick Edit). Delete the
   starter code, paste in the full contents of `worker.js`, and
   deploy.
3. Go to your worker's **Settings → Bindings → Add → Durable Object**
   (Cloudflare's dashboard wording has shifted over time — if you see
   "Durable Object Namespace" instead, or a visual "Bindings" canvas
   rather than a plain form, it's the same thing; pick whichever one
   is offered).
   - **Variable name:** **exactly** `RENDEZVOUS_NODE` (worker.js reads
     `env.RENDEZVOUS_NODE` — a typo here means the worker responds
     with an explicit "binding not configured" error rather than
     silently misbehaving, so it'll be obvious if this doesn't match).
   - **Durable Object namespace:** create a new one (or select an
     existing empty one) and set its **Class name** to
     `RendezvousNode` — the class `worker.js` exports.
   - If the dashboard asks about a migration/new class, confirm it's
     a **new** class — this is the first time it's ever existed.
4. Save, and redeploy if prompted.
5. If step 3's binding UI isn't available on your account/plan, switch
   to Option A — the CLI path always works.

## Verify it's actually running

Visit your worker's URL (`https://…workers.dev`, no `wss://` yet) in
a regular browser tab. You should see:

```
ForkBuild rendezvous worker is running.
...
```

A WebSocket client (like `peer/WebSocketRendezvousTransport.js`) talks
to the **same URL**, just with the `wss://` scheme instead of
`https://`.

## Wire it into ForkBuild

Give me (or edit yourself) the deployed URL as a `wss://` URL, e.g.:

```js
// peer/RendezvousConfig.js
export const DEFAULT_RENDEZVOUS_URLS = [
    'wss://forkbuild-rendezvous.<your-subdomain>.workers.dev'
];
```

That's the only client-side change needed — `ui/main.js` already
wraps every URL in `DEFAULT_RENDEZVOUS_URLS` with a
`WebSocketRendezvousTransport` and a `RendezvousDiscoveryProvider`
automatically (see that file's own comments).

## Restrict which sites may use it

The `ALLOWED_ORIGINS` variable lists the web origins (comma-separated) whose
pages may open a rendezvous connection, ask for TURN credentials or relay a
Steem image upload; a
request from any other origin gets `403 Origin not allowed`. `/turn-stats`
and the plain status page skip the check. When the variable is unset or
empty, any origin may connect.

The `wrangler.toml` in this folder sets it to the GitHub Pages site,
`https://bowo-prasetyo.github.io`, so a deployment made with Wrangler
refuses every other origin, including `http://localhost` during
development. Before you deploy your own copy:

- **Wrangler:** edit `ALLOWED_ORIGINS` under `[vars]` in `wrangler.toml` to
  your own site's origin (add `http://localhost:8000` too if you test
  locally), or delete the line to allow any origin, then `wrangler deploy`.
- **Dashboard:** the dashboard does not read `wrangler.toml`, so nothing is
  restricted until you add it: your worker → **Settings → Variables → Add
  variable** → `ALLOWED_ORIGINS` = `https://your-forkbuild-site.example`.

An origin is scheme, host and port, with no path or trailing slash
(`https://bowo-prasetyo.github.io`, not `…github.io/forkbuild/`).

## Steem and Blurt image uploads

`POST /steem-image/<account>/<signature>` forwards a picture for a Steem
notice to the Steem image host, `https://steemitimages.com` (set the
`STEEM_IMAGE_HOST` variable to use another), and returns the host's answer
with CORS headers. The app uses it only when the browser can't reach the
host itself: since its deployment of 2026-09-29, steemitimages.com sends no
CORS headers, so browsers block uploads from every other site.

The body is the multipart form the app would have sent the host, forwarded
unchanged. The host checks that `<signature>` is `<account>`'s posting key
signing these exact image bytes, so the relay can neither change a picture
nor upload as anyone. It keeps no state and needs no Durable Object. It
accepts images up to 1 MB (`LIMITS.maxImageBytes`; the app's are
320×200 PNGs of a few tens of kilobytes) from `ALLOWED_ORIGINS` only, and
waits at most 30 seconds for the host.

Check it from ForkBuild's site with the image upload check on
`scripts/steem-threads/content-check.html`: when the browser can't reach
steemitimages.com, its Upload row reads "accepted, through the relay".

`POST /blurt-image/<account>/<signature>` does the same for a Blurt post's
picture, forwarding to the image host blurt.blog's front end uploads to,
`https://img-upload.blurt.blog` (set `BLURT_IMAGE_HOST` to use another),
for when the browser can't upload there itself. The same checks and limits apply; the host checks the
signature against the account's Blurt posting key.

## Link previews for shared builds

`GET /b/<payload>` is where the app's **Share…** and **Copy link** point for
a build small enough to travel inside the link (see `docs/Protocol.md`,
"Link-only shares", in the main repo). The app's own `#/s/<payload>` link
keeps the build in the address's fragment, which never reaches a server, so
a chat app or social site pasting it can show nothing. This route answers
with a page carrying Open Graph and Twitter card tags, then sends the
browser straight on to the app at `APP_URL#/s/<payload>` (a `refresh`
`<meta>`; the page runs no script).

- **Title and description** come from the build's Signed Claim only when its
  Ed25519 signature checks out (the same check as the rest of this worker)
  and the build matches the hash the claim signed. Anything else, including
  a damaged or older-format link, gets a plain "A shared build" preview
  with the site's card picture, and still goes on to the app, which says
  what is wrong.
- **The picture**, `GET /b/<payload>/preview.png`, is drawn here, without a
  browser: each brick as flat-shaded boxes, wedges or pyramids
  (`BRICK_SHAPES` in `buildPreview.js`, which mirrors the app's Core
  library), 600 × 315, as an indexed-color PNG of a few kilobytes. Drawing
  one takes a few milliseconds of CPU, and the picture is kept in
  Cloudflare's edge cache, since a payload is its build and never changes.
  A build of more than 4,000 bricks gets the site's card instead.
- **It keeps nothing**, and needs no Durable Object or origin check:
  crawlers and people open it from anywhere. Cloudflare's own request logs
  (the `[observability]` setting in `wrangler.toml`) can record the
  addresses requested, which include the build.
- **`APP_URL`** (a variable in `wrangler.toml`) is where people are sent;
  it defaults to `https://bowo-prasetyo.github.io/forkbuild/`. A copy of the
  app hosted elsewhere sets it to its own address, and points
  `FORKBUILD_LINK_PREVIEW_URL` in `core/app/ForkBuildAppLinks.js` at its own
  worker.

Check it by sharing a build from the app and opening the link, or by pasting
it into a link-preview debugger (for example Facebook's Sharing Debugger or
opengraph.xyz).

### Short links

`GET /n/<publication id>` is the short link the app shares for a build sent
to everyone (see `docs/Protocol.md`, "Short links", in the main repo). It
is about 90 characters however large the build is, so it fits in Discord
and Telegram, which refuse a `/b/` link of a few thousand characters. The
build itself was sent to the public Nostr relays as a build note, so this
route (`noteLink.js`) asks those relays for that build's notes, one REQ per
relay, each socket closed at EOSE or after 4 seconds, and tries the notes'
payloads newest first through exactly the checks above until one carries a
build its builder signed under that id. It then answers as `/b/` does, with
the same page and `/n/<id>/preview.png` picture, and sends people on to
`APP_URL#/n/<id>`, where the app reads the note itself.

- **Which relays:** `NOSTR_RELAYS`, a comma-separated list of `wss://`
  addresses in `wrangler.toml`, at most eight; without it, the app's own
  defaults (`relay.damus.io`, `nos.lol`, `relay.primal.net`).
- **Kept:** a found build's page and picture stay in Cloudflare's edge cache
  for a day (a Publication's build never changes), so the relays are asked
  once per edge location, not for every crawler. A short link whose note
  wasn't found gets the plain card, cached for a minute only, in case a
  relay was slow or the note is still on its way.
- **Nothing is stored**, as for `/b/`. The note's own Nostr signature isn't
  checked here: it proves only which device sent the note, and anyone can
  send one under any build's id. The builder's signature inside is what
  counts.

### oEmbed

`GET /oembed?url=<a /b/<payload> or /n/<publication id> link of this worker>` answers oEmbed
(https://oembed.com), so sites and editors that embed links themselves
(Notion, Ghost, WordPress plugins and others that discover oEmbed) show the
build itself, turning, rather than a card. The answer is `type: "rich"`, and
its `html` is an `<iframe>` of the app's `APP_URL` + `embed.html#<payload>`,
the same code the app's **Embed** copies, sized within `maxwidth` and
`maxheight` (640 × 480 at most, keeping 4:3). It has the build's title,
author and its `/preview.png` as a thumbnail. As above, only a build whose
signature and hash check out gets one; anything else, and a link to another
host, is 404, and `format=xml` is 501. The `/b/` page of a build that checks
out names its oEmbed with a `<link rel="alternate">` tag. Nothing is kept.

## A relay for ForkBuild's own events (`/relay`)

`wss://<worker>/relay` is a Nostr relay that keeps nothing (`relayProxy.js`):
it passes what the app sends on to the public relays (`NOSTR_RELAYS`, else
`relay.damus.io`, `nos.lol` and `relay.primal.net`) and answers as one relay
would. The app lists it as its fourth default relay
(`core/networks/NostrRelayConfiguration.js`'s `RELAY_PROXY_URL`), so a
player whose network blocks the public relays, but not this worker, still
sends builds to everyone and still sees everyone else's.

- **ForkBuild's only.** An event goes through only if it is a kind the app
  sends (1, 5, 7 and 30078) and carries a `t` or `d` tag starting with
  `forkbuild`; a query only if it asks for such tags, or for events by id.
  Everything else is refused as a relay refuses (`OK false` with
  `blocked: …`, or `CLOSED` then `EOSE`), without reaching any relay. So
  the worker can't be used as a general relay, or as a way around another
  relay's rules.
- **Answers:** `OK true` as soon as one public relay takes an event; each
  event of a query once, then `EOSE` when every relay has said `EOSE` or
  failed (6 seconds at most, within the app's own 8).
- **Limits** (`RELAY_PROXY_LIMITS` in `relayProxy.js`): frames up to 96 KB,
  16 subscriptions and bursts of 60 frames, then 4 a second, per
  connection; a query's `limit` is lowered to 500.
- **Origin:** like the rendezvous socket, only `ALLOWED_ORIGINS` may open it.
- **Nothing is stored.** It never connects to itself, even if `NOSTR_RELAYS`
  names it.
- **Plan:** it runs in the stateless Worker, not the Durable Object. On the
  free plan a Worker request has very little CPU time, and one connection is
  one request, so a player who reads many builds over one connection can hit
  that limit and be cut off. Their client then just counts this relay as
  failed, like any other relay. If the worker's logs show such errors, the
  Workers Paid plan lifts the limit.

### Reaching it from networks that block `workers.dev`

Some networks, mainland China's among them by many reports, block every
`*.workers.dev` address. There, the relay above can't help, and neither can
**Be Discoverable**, **Walk here with me**, **Build with me** or short links.
A domain of your own pointed at the worker usually gets through:

1. Buy a domain and add it to Cloudflare (**Websites → Add a domain**; the
   free plan is enough).
2. Open the worker → **Settings → Domains & Routes → Add → Custom domain**,
   and enter a name on it, for example `rendezvous.example.com`.
   Cloudflare makes its DNS record and certificate.
3. In the app, change the address in **one place each**:
   `peer/RendezvousConfig.js`'s `DEFAULT_RENDEZVOUS_URLS` and
   `core/networks/NostrRelayConfiguration.js`'s `RELAY_PROXY_URL` (the same
   address plus `/relay`; `tests/RelayProxyInterop.test.js` checks they
   agree), and the server's address in `docs/Privacy.md` and its
   translations.
4. Keep the `workers.dev` address working too: older copies of the app
   still use it.

Cloudflare promises nothing about reaching mainland China from its normal
network (its China Network needs an ICP licence), so check from there if
you can: open `https://rendezvous.example.com/` and look for "ForkBuild
rendezvous worker is running".

## Cost

Cloudflare Workers' free tier currently includes Durable Objects (on
the order of a few million requests/month), and WebSocket *messages*
are billed far more cheaply than plain requests — this worker also
uses Cloudflare's Hibernatable WebSockets API specifically to avoid
being charged for idle connection time. For a personal or small-group
ForkBuild deployment, this should stay within the free tier; check
Cloudflare's own current pricing page if you expect heavy traffic.

## Optional: TURN relay credentials

Some networks block direct peer connections; a TURN relay carries the
traffic instead. The app asks its rendezvous server for relay credentials
(`GET /turn-credentials`) when a peer connection starts. The worker creates
credentials that expire after an hour, answers each IP address at most 20
times an hour, and hands out at most `TURN_CREDENTIALS_PER_MONTH` a month
(10,000 when unset; this folder's `wrangler.toml` sets 1,000). Past it, the
app connects without a relay. The long-term key stays on the worker; browsers only see
the short-lived credential. Without a provider the endpoint answers 404 and
the app connects with STUN alone.

**Cloudflare Realtime TURN (recommended).** On the same Cloudflare account:

1. In the Cloudflare dashboard, open **Realtime → TURN Server** and create a
   TURN key. Copy its **Turn Token ID** and **API Token** (the token is shown
   once).
2. From this folder, store both as secrets:
   ```
   wrangler secret put CLOUDFLARE_TURN_KEY_ID      # the Turn Token ID
   wrangler secret put CLOUDFLARE_TURN_API_TOKEN   # the API Token
   ```
3. Open `https://<your-worker>/turn-credentials`: it should return
   `iceServers` and an `expiresAt` an hour away.

Cloudflare currently includes 1,000 GB of relay traffic a month, then
charges per GB; check its current pricing, and set a budget alert
(**Manage Account → Alerts**).

**Watching the allowance.** Open `https://<your-worker>/turn-stats` in a
browser to see this month's count, e.g.
`{"month":"2026-09","issued":37,"limit":1000,"provider":"cloudflare"}`
(counts only, so it is open to anyone). The worker logs a warning when 80%
of `TURN_CREDENTIALS_PER_MONTH` is used and on every request refused past
it; `wrangler.toml` turns on log retention, so they can be searched under
**Workers & Pages → forkbuild-rendezvous → Logs**. If the count is heading
past the allowance and the relay traffic (GB) under **Realtime → TURN
Server** is well within the free allowance, raise
`TURN_CREDENTIALS_PER_MONTH` and run `wrangler deploy`.

**Metered.** Creating credentials through Metered's API needs a paid or
trial plan. Set `METERED_DOMAIN = "yourapp.metered.live"` under `[vars]` in
`wrangler.toml` and store the account's Secret Key with
`wrangler secret put METERED_SECRET_KEY`. If both providers are configured,
Cloudflare is used.

If an older version of the app ever shipped your Metered API key or TURN
credential, delete that credential in the Metered dashboard: it was public.

## Upgrading an existing deployment

Redeploy with `wrangler deploy`. Entries stored by the previous version
keep working until they expire (at most minutes). Clients older than
this version of the app still publish signed entries, but their REMOVE
is unsigned and is refused; their entries simply expire instead.

**Deploy this version before the app that shares `/b/` links:** an older
worker answers such a link with its plain "is running" text instead of
sending people on to the build.

**Deploy this version before the app that lists `/relay` as a relay.** An
older worker takes `/relay` for a rendezvous connection and silently ignores
Nostr frames, so the app would wait out its whole timeout on that relay
every time: about 6 seconds longer for each publish and 8 for each search.

The answer mailbox, the public lobby and the Steem image relay need this
version of the worker. Against an older one, the app falls back to handing
the connection reply over by hand, the lobby says the server does not offer
one yet, and a Steem notice goes without its picture (the Distribute dialog
says why).

## If you ever need to change or remove it

- **Rotate/replace the deployment:** re-run `wrangler deploy` (or
  re-paste + redeploy via Quick Edit) — the Durable Object and its
  stored publications persist across a code redeploy, since neither
  changes the Durable Object's own identity.
- **Wipe all stored rendezvous state:** delete and recreate the
  Durable Object binding (Option B's binding UI, or
  `wrangler durable-objects` — see Wrangler's own docs) — not
  something you should normally need, since every publication expires
  on its own (see `worker.js`'s `SWEEP_INTERVAL_MS`).
- **Turn it off entirely:** delete the worker from the dashboard, and
  remove its URL from `DEFAULT_RENDEZVOUS_URLS` — ForkBuild degrades
  to exactly its out-of-the-box behavior (out-of-band invitations
  only), the same as before any of this was configured.
