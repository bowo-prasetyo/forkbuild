import { noteRelaysOf } from './noteLink.js';

// A Nostr relay for ForkBuild's own events only (GET /relay, a WebSocket):
// it keeps nothing and passes what it is given on to the public relays the
// app already uses (noteLink.js's noteRelaysOf(): NOSTR_RELAYS, else the
// app's defaults), then answers as one relay would. It exists for players
// who can't reach those relays themselves, from a network that blocks them,
// but can reach this worker: the app lists it beside the public relays
// (the main repository's core/networks/NostrRelayConfiguration.js), so a
// build sent to everyone reaches the same relays either way, and what
// others sent can be read back the same way.
//
// Speaks just what the app's own client sends (NIP-01):
//
//   ["EVENT", event]            -> ["OK", id, true|false, message]
//       passed to every upstream relay; true as soon as one takes it,
//       false when none does before RELAY_PROXY_LIMITS.okTimeoutMs.
//   ["REQ", subscriptionId, filter, ...]
//                               -> ["EVENT", subscriptionId, event]..., ["EOSE", subscriptionId]
//       asked of every upstream relay; each event once, then EOSE when every
//       relay has said EOSE (or failed), or after eoseTimeoutMs. Events that
//       arrive later are passed on until CLOSE.
//   ["CLOSE", subscriptionId]
//
// ForkBuild's only. An event is passed on only if it is one of the kinds the
// app sends (FORKBUILD_KINDS) and carries a `t` or `d` tag starting with
// "forkbuild"; a filter only if it asks for such tags or for events by id,
// within the kinds the app sends. Anything else is refused as a relay
// refuses: ["OK", id, false, "blocked: …"] for an event, ["CLOSED", …] then
// ["EOSE", …] for a subscription (the app's client stops at EOSE). So the
// worker can't be used as a general relay or a way round anyone's relay
// rules: it only carries what the app itself already sends to the public
// relays. A signature isn't checked here; the upstream relays check it, and
// an event no relay takes is answered false.
//
// Like the rest of this folder, it imports nothing from the app.

export const RELAY_PROXY_PATH = '/relay';
export const FORKBUILD_TAG_PREFIX = 'forkbuild';
// The kinds the app publishes and asks for: text notes (announcements,
// comments), deletions and reactions (hearts), and build notes.
export const FORKBUILD_KINDS = Object.freeze([1, 5, 7, 30078]);

export const RELAY_PROXY_LIMITS = Object.freeze({
    // A build note's content is at most 48,000 characters of payload plus its
    // JSON (noteLink.js); the rest of an event is small.
    maxFrameBytes: 96 * 1024,
    maxSubscriptions: 16,
    maxFiltersPerRequest: 4,
    maxTagValues: 64,
    maxIds: 100,
    maxLimit: 500,
    maxTags: 128,
    // Each subscription remembers the events it has passed on, to pass each
    // only once; past this many it stops remembering.
    maxSeenPerSubscription: 2000,
    eoseTimeoutMs: 6000,
    // Below the app's own 6-second wait for OK
    // (nostr/NostrInjectedProviderPublisher.js), so the app hears the answer.
    okTimeoutMs: 5000,
    connectTimeoutMs: 5000,
    // Frames per connection: bursts of 60, then 4 a second.
    burst: 60,
    perSecond: 4
});

const KINDS = new Set(FORKBUILD_KINDS);
const HEX_64 = /^[0-9a-f]{64}$/;
const HEX_128 = /^[0-9a-f]{128}$/;
const FILTER_KEYS = new Set(['kinds', '#t', '#d', 'ids', 'limit', 'since', 'until']);
const SUBSCRIPTION_ID = /^[\x21-\x7e]{1,64}$/;

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isForkBuildTagValue(value) {
    return typeof value === 'string' && value.startsWith(FORKBUILD_TAG_PREFIX) && value.length <= 512;
}

// True for a signed-looking event the app sends: a ForkBuild kind, a `t` or
// `d` tag starting with "forkbuild", and every field in its NIP-01 shape.
export function isForkBuildEvent(event) {
    if (!isPlainObject(event)) return false;
    if (!KINDS.has(event.kind)) return false;
    if (!HEX_64.test(event.id ?? '') || !HEX_64.test(event.pubkey ?? '') || !HEX_128.test(event.sig ?? '')) return false;
    if (!Number.isInteger(event.created_at) || event.created_at < 0) return false;
    if (typeof event.content !== 'string') return false;
    if (!Array.isArray(event.tags) || event.tags.length > RELAY_PROXY_LIMITS.maxTags) return false;
    let marked = false;
    for (const tag of event.tags) {
        if (!Array.isArray(tag) || tag.length === 0 || !tag.every((part) => typeof part === 'string')) return false;
        if ((tag[0] === 't' || tag[0] === 'd') && isForkBuildTagValue(tag[1])) marked = true;
    }
    return marked;
}

// The filter to pass on, or null when it isn't one the app sends: it must ask
// for ForkBuild `t` or `d` tags, or for events by id; kinds, when given, must
// be ForkBuild kinds; a limit above maxLimit is lowered to it.
export function forkBuildFilterOf(filter) {
    if (!isPlainObject(filter)) return null;
    const keys = Object.keys(filter);
    if (keys.length === 0 || !keys.every((key) => FILTER_KEYS.has(key))) return null;
    for (const tagKey of ['#t', '#d']) {
        if (filter[tagKey] === undefined) continue;
        const values = filter[tagKey];
        if (!Array.isArray(values) || values.length === 0 || values.length > RELAY_PROXY_LIMITS.maxTagValues
            || !values.every(isForkBuildTagValue)) return null;
    }
    if (filter.ids !== undefined) {
        const ids = filter.ids;
        if (!Array.isArray(ids) || ids.length === 0 || ids.length > RELAY_PROXY_LIMITS.maxIds
            || !ids.every((id) => typeof id === 'string' && HEX_64.test(id))) return null;
    }
    if (filter['#t'] === undefined && filter['#d'] === undefined && filter.ids === undefined) return null;
    if (filter.kinds !== undefined) {
        if (!Array.isArray(filter.kinds) || filter.kinds.length === 0 || !filter.kinds.every((kind) => KINDS.has(kind))) return null;
    }
    for (const timeKey of ['since', 'until']) {
        if (filter[timeKey] !== undefined && (!Number.isInteger(filter[timeKey]) || filter[timeKey] < 0)) return null;
    }
    const out = { ...filter };
    if (out.limit !== undefined) {
        if (!Number.isInteger(out.limit) || out.limit < 0) return null;
        out.limit = Math.min(out.limit, RELAY_PROXY_LIMITS.maxLimit);
    } else {
        out.limit = RELAY_PROXY_LIMITS.maxLimit;
    }
    return out;
}

// The upstream relays: noteRelaysOf(env), without this worker itself (a
// NOSTR_RELAYS naming it would otherwise send everything round in a loop).
export function upstreamRelaysOf(env, ownHost = '') {
    return noteRelaysOf(env).filter((relayUrl) => {
        try {
            return new URL(relayUrl).host !== ownHost;
        } catch {
            return false;
        }
    });
}

// One client connection. `send(text)` writes to the client; `close(code,
// reason)` ends it; `openUpstream(relayUrl)` resolves to a socket with
// send(), close() and addEventListener('message'|'close'|'error'), or null
// when the relay can't be reached. Upstream sockets are opened on the first
// frame that needs them and closed with the client's. Timers and the clock
// are injected for tests.
export class RelayProxySession {
    // The timer defaults are wrapped: Cloudflare's runtime refuses setTimeout
    // and clearTimeout called on any other object (`this._setTimer(...)`), with
    // "Illegal invocation".
    constructor({
        upstreamUrls, openUpstream, send, close, now = () => Date.now(),
        setTimer = (fn, ms) => setTimeout(fn, ms), clearTimer = (id) => clearTimeout(id)
    }) {
        this._upstreamUrls = [...upstreamUrls];
        this._openUpstream = openUpstream;
        this._send = send;
        this._close = close;
        this._now = now;
        this._setTimer = setTimer;
        this._clearTimer = clearTimer;
        this._upstreams = new Map();
        this._subscriptions = new Map();
        this._pendingEvents = new Map();
        this._tokens = RELAY_PROXY_LIMITS.burst;
        this._refilledAt = now();
        this._closed = false;
    }

    // One frame from the client.
    receive(data) {
        if (this._closed) return;
        if (typeof data !== 'string') {
            this._notice('binary frames are not understood');
            return;
        }
        if (data.length > RELAY_PROXY_LIMITS.maxFrameBytes) {
            this.closeAll();
            this._close(1009, 'frame too large');
            return;
        }
        let frame;
        try {
            frame = JSON.parse(data);
        } catch {
            this._notice('invalid: not JSON');
            return;
        }
        if (!Array.isArray(frame) || typeof frame[0] !== 'string') {
            this._notice('invalid: not a relay message');
            return;
        }
        const limited = !this._takeToken();
        if (frame[0] === 'EVENT') this._onEvent(frame[1], limited);
        else if (frame[0] === 'REQ') this._onRequest(frame[1], frame.slice(2), limited);
        else if (frame[0] === 'CLOSE') this._onClose(frame[1]);
        else this._notice(`unsupported: ${String(frame[0]).slice(0, 16)}`);
    }

    // The client went away: every upstream socket and timer goes with it.
    closeAll() {
        if (this._closed) return;
        this._closed = true;
        for (const subscription of this._subscriptions.values()) this._clearTimer(subscription.timer);
        for (const pending of this._pendingEvents.values()) this._clearTimer(pending.timer);
        this._subscriptions.clear();
        this._pendingEvents.clear();
        for (const upstream of this._upstreams.values()) {
            upstream.ready.then((socket) => {
                try {
                    socket?.close(1000, 'client left');
                } catch {
                    // Already gone.
                }
            });
        }
    }

    _takeToken() {
        const now = this._now();
        const refill = ((now - this._refilledAt) / 1000) * RELAY_PROXY_LIMITS.perSecond;
        this._tokens = Math.min(RELAY_PROXY_LIMITS.burst, this._tokens + refill);
        this._refilledAt = now;
        if (this._tokens < 1) return false;
        this._tokens -= 1;
        return true;
    }

    _write(frame) {
        if (this._closed) return;
        try {
            this._send(JSON.stringify(frame));
        } catch {
            // The client is gone; its close event tidies up.
        }
    }

    _notice(message) {
        this._write(['NOTICE', message]);
    }

    _onEvent(event, limited) {
        const id = isPlainObject(event) && typeof event.id === 'string' ? event.id.slice(0, 64) : '';
        if (limited) return this._write(['OK', id, false, 'rate-limited: slow down']);
        if (!isForkBuildEvent(event)) return this._write(['OK', id, false, 'blocked: this relay carries ForkBuild events only']);
        if (this._upstreamUrls.length === 0) return this._write(['OK', id, false, 'error: no relay to pass it to']);
        if (this._pendingEvents.has(id)) return;
        const pending = { waiting: new Set(this._upstreamUrls), answered: false, timer: null };
        pending.timer = this._setTimer(() => this._finishEvent(id, false, 'error: no relay answered in time'), RELAY_PROXY_LIMITS.okTimeoutMs);
        this._pendingEvents.set(id, pending);
        const text = JSON.stringify(['EVENT', event]);
        for (const relayUrl of this._upstreamUrls) {
            this._withUpstream(relayUrl, (socket) => socket.send(text), () => this._eventAnswer(relayUrl, id, false));
        }
    }

    _eventAnswer(relayUrl, id, accepted, message = '') {
        const pending = this._pendingEvents.get(id);
        if (!pending) return;
        pending.waiting.delete(relayUrl);
        if (accepted) return this._finishEvent(id, true, '');
        if (pending.waiting.size === 0) this._finishEvent(id, false, message || 'error: no relay took it');
    }

    _finishEvent(id, accepted, message) {
        const pending = this._pendingEvents.get(id);
        if (!pending) return;
        this._pendingEvents.delete(id);
        this._clearTimer(pending.timer);
        this._write(['OK', id, accepted, message]);
    }

    _refuseRequest(subscriptionId, message) {
        this._write(['CLOSED', subscriptionId, message]);
        this._write(['EOSE', subscriptionId]);
    }

    _onRequest(subscriptionId, filters, limited) {
        if (typeof subscriptionId !== 'string' || !SUBSCRIPTION_ID.test(subscriptionId)) {
            return this._notice('invalid: subscription id');
        }
        if (limited) return this._refuseRequest(subscriptionId, 'rate-limited: slow down');
        if (filters.length === 0 || filters.length > RELAY_PROXY_LIMITS.maxFiltersPerRequest) {
            return this._refuseRequest(subscriptionId, 'blocked: this relay carries ForkBuild queries only');
        }
        const passed = filters.map(forkBuildFilterOf);
        if (passed.some((filter) => filter === null)) {
            return this._refuseRequest(subscriptionId, 'blocked: this relay carries ForkBuild queries only');
        }
        if (this._subscriptions.has(subscriptionId)) this._onClose(subscriptionId);
        if (this._subscriptions.size >= RELAY_PROXY_LIMITS.maxSubscriptions) {
            return this._refuseRequest(subscriptionId, 'blocked: too many subscriptions');
        }
        if (this._upstreamUrls.length === 0) return this._refuseRequest(subscriptionId, 'error: no relay to ask');
        const subscription = { waiting: new Set(this._upstreamUrls), seen: new Set(), eoseSent: false, timer: null };
        subscription.timer = this._setTimer(() => this._sendEose(subscriptionId), RELAY_PROXY_LIMITS.eoseTimeoutMs);
        this._subscriptions.set(subscriptionId, subscription);
        const text = JSON.stringify(['REQ', subscriptionId, ...passed]);
        for (const relayUrl of this._upstreamUrls) {
            this._withUpstream(relayUrl, (socket) => socket.send(text), () => this._relayDone(relayUrl, subscriptionId));
        }
    }

    _onClose(subscriptionId) {
        const subscription = this._subscriptions.get(subscriptionId);
        if (!subscription) return;
        this._subscriptions.delete(subscriptionId);
        this._clearTimer(subscription.timer);
        const text = JSON.stringify(['CLOSE', subscriptionId]);
        for (const upstream of this._upstreams.values()) {
            upstream.ready.then((socket) => {
                if (!socket || upstream.dead) return;
                try {
                    socket.send(text);
                } catch {
                    // Gone; nothing to close.
                }
            });
        }
    }

    _relayDone(relayUrl, subscriptionId) {
        const subscription = this._subscriptions.get(subscriptionId);
        if (!subscription) return;
        subscription.waiting.delete(relayUrl);
        if (subscription.waiting.size === 0) this._sendEose(subscriptionId);
    }

    _sendEose(subscriptionId) {
        const subscription = this._subscriptions.get(subscriptionId);
        if (!subscription || subscription.eoseSent) return;
        subscription.eoseSent = true;
        this._clearTimer(subscription.timer);
        this._write(['EOSE', subscriptionId]);
    }

    // Runs `use(socket)` once the relay's socket is open, or `failed()` when it
    // can't be reached or has gone.
    _withUpstream(relayUrl, use, failed) {
        let upstream = this._upstreams.get(relayUrl);
        if (!upstream) {
            upstream = { dead: false, ready: null };
            upstream.ready = this._connect(relayUrl, upstream);
            this._upstreams.set(relayUrl, upstream);
        }
        upstream.ready.then((socket) => {
            if (this._closed) return;
            if (!socket || upstream.dead) return failed();
            try {
                use(socket);
            } catch {
                failed();
            }
        });
    }

    async _connect(relayUrl, upstream) {
        let socket = null;
        try {
            socket = await this._openUpstream(relayUrl);
        } catch {
            socket = null;
        }
        if (!socket) {
            upstream.dead = true;
            return null;
        }
        if (this._closed) {
            try {
                socket.close(1000, 'client left');
            } catch {
                // Already gone.
            }
            return null;
        }
        socket.addEventListener('message', (message) => this._fromUpstream(relayUrl, message.data));
        const gone = () => this._upstreamGone(relayUrl, upstream);
        socket.addEventListener('close', gone);
        socket.addEventListener('error', gone);
        return socket;
    }

    _upstreamGone(relayUrl, upstream) {
        if (upstream.dead) return;
        upstream.dead = true;
        for (const subscriptionId of [...this._subscriptions.keys()]) this._relayDone(relayUrl, subscriptionId);
        for (const id of [...this._pendingEvents.keys()]) this._eventAnswer(relayUrl, id, false);
    }

    _fromUpstream(relayUrl, data) {
        if (this._closed || typeof data !== 'string') return;
        let frame;
        try {
            frame = JSON.parse(data);
        } catch {
            return;
        }
        if (!Array.isArray(frame)) return;
        const [type, key] = frame;
        if (type === 'EVENT') {
            const subscription = this._subscriptions.get(key);
            const event = frame[2];
            if (!subscription || !isPlainObject(event) || typeof event.id !== 'string') return;
            if (subscription.seen.has(event.id)) return;
            if (subscription.seen.size < RELAY_PROXY_LIMITS.maxSeenPerSubscription) subscription.seen.add(event.id);
            this._write(['EVENT', key, event]);
        } else if (type === 'EOSE' || type === 'CLOSED') {
            this._relayDone(relayUrl, key);
        } else if (type === 'OK') {
            this._eventAnswer(relayUrl, key, frame[2] === true, typeof frame[3] === 'string' ? frame[3] : '');
        }
    }
}

// Opens a client WebSocket to a relay from the worker (fetch() with an
// Upgrade header, as noteLink.js does), or null when it doesn't answer as one
// within connectTimeoutMs.
export async function openRelaySocket(relayUrl, { fetchImpl = fetch, timeoutMs = RELAY_PROXY_LIMITS.connectTimeoutMs } = {}) {
    let timer;
    const timeout = new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
    });
    try {
        const response = await Promise.race([
            fetchImpl(relayUrl.replace(/^ws/, 'http'), { headers: { Upgrade: 'websocket' } }),
            timeout
        ]);
        const socket = response?.webSocket;
        if (!socket) return null;
        socket.accept();
        return socket;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

// GET /relay with a WebSocket upgrade. The caller (worker.js) has checked the
// origin already. `WebSocketPairImpl` and `openUpstream` are injected for tests.
export function handleRelayProxy(request, env, {
    WebSocketPairImpl = globalThis.WebSocketPair,
    openUpstream = (relayUrl) => openRelaySocket(relayUrl)
} = {}) {
    if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('ForkBuild relay: connect with a WebSocket.\n', { status: 426, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
    const pair = new WebSocketPairImpl();
    const client = pair[0];
    const server = pair[1];
    server.accept();
    const session = new RelayProxySession({
        upstreamUrls: upstreamRelaysOf(env, new URL(request.url).host),
        openUpstream,
        send: (text) => server.send(text),
        close: (code, reason) => {
            try {
                server.close(code, reason);
            } catch {
                // Already closed.
            }
        }
    });
    // An error here would otherwise end the whole connection with 1006 and
    // nothing said; the client is told instead, and the worker's log says why.
    server.addEventListener('message', (message) => {
        try {
            session.receive(message.data);
        } catch (error) {
            console.error('relay:', String((error && error.stack) || error));
            try {
                server.send(JSON.stringify(['NOTICE', 'error: the relay failed on that message']));
            } catch {
                // The client is gone.
            }
        }
    });
    // A client's close is answered with one, so its socket ends at once
    // rather than at its own timeout.
    server.addEventListener('close', (event) => {
        session.closeAll();
        try {
            server.close(event?.code === 1005 || !event?.code ? 1000 : event.code, 'bye');
        } catch {
            // Already closed.
        }
    });
    server.addEventListener('error', () => session.closeAll());
    return new Response(null, { status: 101, webSocket: client });
}
