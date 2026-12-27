import worker from './worker.js';
import {
    FORKBUILD_KINDS, RELAY_PROXY_LIMITS, RelayProxySession, forkBuildFilterOf, handleRelayProxy, isForkBuildEvent, upstreamRelaysOf
} from './relayProxy.js';

// The relay for ForkBuild's own events (relayProxy.js), against fake upstream
// relays, a fake clock and fake timers. tests/RelayProxyInterop.test.js (main
// repository) runs the app's own Nostr client against it.

function assert(condition, message) {
    if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
}

const hex = (char, length) => char.repeat(length);
function event(overrides = {}) {
    return {
        id: hex('a', 64), pubkey: hex('b', 64), sig: hex('c', 128), created_at: 1_700_000_000,
        kind: 30078, tags: [['d', 'forkbuild-build:abc'], ['t', 'forkbuild-build']], content: '{"v":1,"payload":"x"}',
        ...overrides
    };
}

function fakeTimers() {
    let now = 0;
    let nextId = 1;
    const timers = new Map();
    return {
        now: () => now,
        setTimer: (fn, ms) => {
            const id = nextId++;
            timers.set(id, { fn, at: now + ms });
            return id;
        },
        clearTimer: (id) => timers.delete(id),
        advance(ms) {
            now += ms;
            for (const [id, timer] of [...timers]) {
                if (timer.at <= now) {
                    timers.delete(id);
                    timer.fn();
                }
            }
        }
    };
}

function fakeUpstream(url) {
    const listeners = { message: [], close: [], error: [] };
    return {
        url,
        sent: [],
        closed: false,
        send(text) { this.sent.push(JSON.parse(text)); },
        close() { this.closed = true; },
        addEventListener(type, fn) { listeners[type].push(fn); },
        emit(frame) { for (const fn of listeners.message) fn({ data: JSON.stringify(frame) }); },
        drop() { for (const fn of listeners.close) fn({}); }
    };
}

const flush = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve();
};

function session({ urls = ['wss://one.example', 'wss://two.example'], unreachable = [] } = {}) {
    const timers = fakeTimers();
    const upstreams = new Map();
    const opened = [];
    const out = [];
    let closedWith = null;
    const proxy = new RelayProxySession({
        upstreamUrls: urls,
        openUpstream: async (url) => {
            opened.push(url);
            if (unreachable.includes(url)) return null;
            const socket = fakeUpstream(url);
            upstreams.set(url, socket);
            return socket;
        },
        send: (text) => out.push(JSON.parse(text)),
        close: (code, reason) => { closedWith = { code, reason }; },
        now: timers.now,
        setTimer: timers.setTimer,
        clearTimer: timers.clearTimer
    });
    return { proxy, timers, upstreams, opened, out, closed: () => closedWith, send: (frame) => proxy.receive(JSON.stringify(frame)) };
}

// What counts as ForkBuild's.
{
    assert(isForkBuildEvent(event()), 'a build note');
    assert(isForkBuildEvent(event({ kind: 1, tags: [['t', 'forkbuild-commentary'], ['t', 'forkbuild-commentary:pub1']] })), 'a comment');
    assert(isForkBuildEvent(event({ kind: 7, tags: [['t', 'forkbuild-heart:pub1'], ['e', hex('d', 64)]] })), 'a heart');
    assert(isForkBuildEvent(event({ kind: 5, tags: [['e', hex('d', 64)], ['t', 'forkbuild-heart:pub1']] })), 'a deletion');
    assert(!isForkBuildEvent(event({ kind: 0 })), 'not a profile');
    assert(!isForkBuildEvent(event({ kind: 1, tags: [['t', 'bitcoin']] })), 'not an event without a ForkBuild tag');
    assert(!isForkBuildEvent(event({ tags: [['p', 'forkbuild-build']] })), 'only t and d tags mark it');
    assert(!isForkBuildEvent(event({ id: 'xyz' })) && !isForkBuildEvent(event({ sig: hex('c', 12) })), 'NIP-01 shape');
    assert(!isForkBuildEvent(event({ tags: [['t', 'forkbuild', 5]] })), 'tags of strings only');
    assert(!isForkBuildEvent(event({ tags: Array.from({ length: RELAY_PROXY_LIMITS.maxTags + 1 }, () => ['t', 'forkbuild']) })), 'a bounded number of tags');
    assert(FORKBUILD_KINDS.join() === '1,5,7,30078', 'the kinds the app sends');

    const note = forkBuildFilterOf({ kinds: [30078], '#d': ['forkbuild-build:abc'], limit: 10 });
    assert(note && note.limit === 10 && note['#d'][0] === 'forkbuild-build:abc', 'a build note query passes as it is');
    assert(forkBuildFilterOf({ '#t': ['forkbuild-publication'] }).limit === RELAY_PROXY_LIMITS.maxLimit, 'a query without a limit gets the largest');
    assert(forkBuildFilterOf({ kinds: [1], '#t': ['forkbuild'], limit: 100_000 }).limit === RELAY_PROXY_LIMITS.maxLimit, 'a larger limit is lowered');
    assert(forkBuildFilterOf({ ids: [hex('e', 64)] }) !== null, 'events by id');
    assert(forkBuildFilterOf({ kinds: [7, 5], '#t': ['forkbuild-heart:pub1'] }) !== null, 'hearts and their deletions');
    assert(forkBuildFilterOf({ kinds: [1] }) === null, 'not every text note');
    assert(forkBuildFilterOf({ '#t': ['bitcoin'] }) === null && forkBuildFilterOf({ '#t': ['forkbuild', 'bitcoin'] }) === null, 'ForkBuild tags only');
    assert(forkBuildFilterOf({ authors: [hex('b', 64)], '#t': ['forkbuild'] }) === null, 'no other keys');
    assert(forkBuildFilterOf({ kinds: [0], '#t': ['forkbuild'] }) === null, 'ForkBuild kinds only');
    assert(forkBuildFilterOf({ ids: ['nope'] }) === null && forkBuildFilterOf({}) === null && forkBuildFilterOf([]) === null, 'shapes');
    console.log('✓ only ForkBuild events and queries are carried');
}

// An event: OK true as soon as one relay takes it.
{
    const t = session();
    t.send(['EVENT', event()]);
    await flush();
    assert(t.upstreams.size === 2 && [...t.upstreams.values()].every((u) => u.sent[0][0] === 'EVENT' && u.sent[0][1].id === hex('a', 64)), 'passed to every relay');
    t.upstreams.get('wss://one.example').emit(['OK', hex('a', 64), false, 'blocked: pow']);
    assert(t.out.length === 0, 'one refusal is not the answer yet');
    t.upstreams.get('wss://two.example').emit(['OK', hex('a', 64), true, '']);
    assert(JSON.stringify(t.out) === JSON.stringify([['OK', hex('a', 64), true, '']]), `taken (${JSON.stringify(t.out)})`);
    t.timers.advance(RELAY_PROXY_LIMITS.okTimeoutMs);
    assert(t.out.length === 1, 'answered once');
    console.log('✓ an event is taken when one relay takes it');
}

// No relay takes it: refused with the last reason; unreachable relays count as no.
{
    const t = session({ unreachable: ['wss://two.example'] });
    t.send(['EVENT', event()]);
    await flush();
    t.upstreams.get('wss://one.example').emit(['OK', hex('a', 64), false, 'invalid: bad signature']);
    assert(JSON.stringify(t.out) === JSON.stringify([['OK', hex('a', 64), false, 'invalid: bad signature']]), `refused (${JSON.stringify(t.out)})`);

    const slow = session();
    slow.send(['EVENT', event()]);
    await flush();
    slow.timers.advance(RELAY_PROXY_LIMITS.okTimeoutMs);
    assert(slow.out[0][0] === 'OK' && slow.out[0][2] === false && /in time/.test(slow.out[0][3]), 'no answer in time is a no');

    const gone = session();
    gone.send(['EVENT', event()]);
    await flush();
    gone.upstreams.get('wss://one.example').drop();
    gone.upstreams.get('wss://two.example').drop();
    assert(gone.out.length === 1 && gone.out[0][2] === false, 'relays that close are a no');
    console.log('✓ an event no relay takes is refused');
}

// Anything that isn't ForkBuild's never reaches a relay.
{
    const t = session();
    t.send(['EVENT', event({ kind: 0, tags: [] })]);
    t.send(['REQ', 'sub1', { kinds: [1], limit: 10 }]);
    t.send(['REQ', 'sub2', { '#t': ['forkbuild'] }, { authors: [hex('b', 64)] }]);
    await flush();
    assert(t.opened.length === 0, 'no relay was even opened');
    assert(t.out[0][0] === 'OK' && t.out[0][2] === false && /^blocked:/.test(t.out[0][3]), 'the event refused');
    assert(JSON.stringify(t.out.slice(1).map((f) => f.slice(0, 2))) === JSON.stringify([['CLOSED', 'sub1'], ['EOSE', 'sub1'], ['CLOSED', 'sub2'], ['EOSE', 'sub2']]),
        `each query closed, then ended so the app's client stops waiting (${JSON.stringify(t.out)})`);
    console.log('✓ other events and queries are refused without reaching a relay');
}

// A query: each event once, EOSE when every relay is done, later events until CLOSE.
{
    const t = session({ urls: ['wss://one.example', 'wss://two.example', 'wss://three.example'], unreachable: ['wss://three.example'] });
    t.send(['REQ', 'q', { kinds: [30078], '#t': ['forkbuild-build'], limit: 999 }]);
    await flush();
    const one = t.upstreams.get('wss://one.example');
    const two = t.upstreams.get('wss://two.example');
    assert(one.sent[0][0] === 'REQ' && one.sent[0][1] === 'q' && one.sent[0][2].limit === RELAY_PROXY_LIMITS.maxLimit, 'asked with the limit lowered');
    one.emit(['EVENT', 'q', event({ id: hex('1', 64) })]);
    two.emit(['EVENT', 'q', event({ id: hex('1', 64) })]);
    two.emit(['EVENT', 'q', event({ id: hex('2', 64) })]);
    one.emit(['EOSE', 'q']);
    assert(t.out.filter((f) => f[0] === 'EOSE').length === 0, 'not ended while a relay is still answering');
    two.emit(['EOSE', 'q']);
    assert(JSON.stringify(t.out.map((f) => (f[0] === 'EVENT' ? f[2].id[0] : f[0]))) === JSON.stringify(['1', '2', 'EOSE']), `each event once, then EOSE (${JSON.stringify(t.out.map((f) => f[0]))})`);
    one.emit(['EVENT', 'q', event({ id: hex('3', 64) })]);
    assert(t.out.at(-1)[2].id === hex('3', 64), 'a later event is passed on');
    t.send(['CLOSE', 'q']);
    await flush();
    assert(one.sent.at(-1)[0] === 'CLOSE' && two.sent.at(-1)[0] === 'CLOSE', 'CLOSE passed on');
    one.emit(['EVENT', 'q', event({ id: hex('4', 64) })]);
    assert(t.out.at(-1)[2].id === hex('3', 64), 'nothing after CLOSE');
    console.log('✓ a query gets each event once, then EOSE, then live events until CLOSE');
}

// A relay that never says EOSE: ended after eoseTimeoutMs.
{
    const t = session();
    t.send(['REQ', 'q', { '#d': ['forkbuild-build:abc'] }]);
    await flush();
    t.upstreams.get('wss://one.example').emit(['EOSE', 'q']);
    t.timers.advance(RELAY_PROXY_LIMITS.eoseTimeoutMs);
    assert(JSON.stringify(t.out) === JSON.stringify([['EOSE', 'q']]), 'ended on time');
    console.log('✓ a slow relay can\'t hold a query open');
}

// Limits: frame size, rate, subscriptions; the client leaving closes the relays.
{
    const big = session();
    big.proxy.receive('x'.repeat(RELAY_PROXY_LIMITS.maxFrameBytes + 1));
    assert(big.closed()?.code === 1009, 'a frame too large closes the connection');

    const busy = session();
    for (let i = 0; i < RELAY_PROXY_LIMITS.burst; i++) busy.send(['CLOSE', `s${i}`]);
    busy.send(['EVENT', event()]);
    assert(busy.out.at(-1)[0] === 'OK' && /^rate-limited:/.test(busy.out.at(-1)[3]), 'past the burst, refused');
    busy.timers.advance(1000);
    busy.send(['EVENT', event()]);
    await flush();
    assert(busy.upstreams.size === 2, 'and accepted again once the rate allows');

    const many = session();
    for (let i = 0; i <= RELAY_PROXY_LIMITS.maxSubscriptions; i++) many.send(['REQ', `s${i}`, { '#t': ['forkbuild'] }]);
    assert(many.out.at(-2)[0] === 'CLOSED' && /too many/.test(many.out.at(-2)[2]), 'a bounded number of subscriptions');

    const left = session();
    left.send(['REQ', 'q', { '#t': ['forkbuild'] }]);
    await flush();
    left.proxy.closeAll();
    await flush();
    assert([...left.upstreams.values()].every((u) => u.closed), 'the relays are closed with the client');
    left.timers.advance(RELAY_PROXY_LIMITS.eoseTimeoutMs);
    assert(left.out.length === 0, 'and nothing more is written');

    const odd = session();
    odd.proxy.receive('not json');
    odd.send(['AUTH', 'x']);
    odd.send(['REQ', 5, { '#t': ['forkbuild'] }]);
    assert(odd.out.every((f) => f[0] === 'NOTICE') && odd.out.length === 3 && odd.opened.length === 0, 'anything else gets a NOTICE');
    console.log('✓ frame size, rate and subscriptions are bounded, and the relays close with the client');
}

// Cloudflare's runtime refuses setTimeout and clearTimeout called on any other
// object ("Illegal invocation"), which once ended every connection with 1006
// at its first query. Node allows it, so the check is made here.
{
    const original = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
    const strict = (fn) => function (...args) {
        if (this !== undefined && this !== globalThis) throw new TypeError('Illegal invocation: function called with incorrect `this` reference');
        return fn(...args);
    };
    globalThis.setTimeout = strict(original.setTimeout);
    globalThis.clearTimeout = strict(original.clearTimeout);
    try {
        const out = [];
        const proxy = new RelayProxySession({ upstreamUrls: ['wss://one.example'], openUpstream: async () => null, send: (text) => out.push(JSON.parse(text)), close() {} });
        proxy.receive(JSON.stringify(['REQ', 'q', { '#t': ['forkbuild'] }]));
        proxy.receive(JSON.stringify(['EVENT', event()]));
        await flush();
        assert(out.some((f) => f[0] === 'EOSE') && out.some((f) => f[0] === 'OK'), `answered with the runtime's own timers (${JSON.stringify(out)})`);
        proxy.closeAll();
    } finally {
        globalThis.setTimeout = original.setTimeout;
        globalThis.clearTimeout = original.clearTimeout;
    }
    console.log('✓ the timers work under Cloudflare\'s rules for setTimeout');
}

// The upstream relays, and the route itself.
{
    assert(upstreamRelaysOf({}).join() === 'wss://relay.damus.io,wss://nos.lol,wss://relay.primal.net', 'the app\'s public relays by default');
    assert(upstreamRelaysOf({ NOSTR_RELAYS: 'wss://relay.example,wss://me.example/relay' }, 'me.example').join() === 'wss://relay.example', 'never itself');

    const refused = await worker.fetch(new Request('https://me.example/relay', { headers: { Upgrade: 'websocket', Origin: 'https://elsewhere.example' } }),
        { ALLOWED_ORIGINS: 'https://bowo-prasetyo.github.io' });
    assert(refused.status === 403, 'another origin is refused');

    const plain = handleRelayProxy(new Request('https://me.example/relay'), {});
    assert(plain.status === 426, 'a plain GET is asked for a WebSocket');

    // Status 101 can't be built in Node; the handler's Response is checked by its fields.
    const listeners = {};
    const server = { accepted: false, sent: [], closedWith: null, accept() { this.accepted = true; }, send(text) { this.sent.push(JSON.parse(text)); }, close(code) { this.closedWith = code; }, addEventListener(type, fn) { listeners[type] = fn; } };
    const client = { side: 'client' };
    const OriginalResponse = globalThis.Response;
    globalThis.Response = class extends OriginalResponse {
        constructor(body, init = {}) {
            super(body, init.status === 101 ? { status: 200 } : init);
            this.upgradeStatus = init.status;
            this.webSocket = init.webSocket;
        }
    };
    try {
        const opened = [];
        const response = handleRelayProxy(new Request('https://me.example/relay', { headers: { Upgrade: 'websocket' } }), {}, {
            WebSocketPairImpl: function Pair() { return [client, server]; },
            openUpstream: async (url) => { opened.push(url); return null; }
        });
        assert(response.upgradeStatus === 101 && response.webSocket === client && server.accepted, 'the client end is handed back, the server end accepted');
        listeners.message({ data: JSON.stringify(['REQ', 'q', { '#t': ['forkbuild'] }]) });
        await flush();
        assert(opened.length === 3 && server.sent.at(-1)[0] === 'EOSE', `the relays asked, and unreachable ones end the query (${JSON.stringify(server.sent)})`);
        listeners.close({ code: 1005 });
        assert(server.closedWith === 1000, 'a client\'s close is answered with one');
    } finally {
        globalThis.Response = OriginalResponse;
    }
    console.log('✓ the route checks the origin, upgrades, and asks the public relays but never itself');
}

console.log('\n✅ All ForkBuild relay proxy tests passed.');
