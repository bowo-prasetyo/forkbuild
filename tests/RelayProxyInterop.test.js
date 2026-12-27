import { RELAY_PROXY_LIMITS, RelayProxySession } from '../server/rendezvous-worker/relayProxy.js';
import { createAppNostrSigner, generateNostrSecretKey, verifyNostrEvent } from '../nostr/AppNostrSigner.js';
import { createNostrInjectedProviderPublisher } from '../nostr/NostrInjectedProviderPublisher.js';
import { createNostrRelayQueryClient } from '../nostr/NostrRelayQueryClient.js';
import { buildNoteTemplate, buildNoteFilter, buildNoteFilterForPublication, buildNotesForPublication } from '../core/publication/BuildNote.js';
import { DEFAULT_NOSTR_RELAY_URLS, RELAY_PROXY_URL } from '../core/networks/NostrRelayConfiguration.js';
import { DEFAULT_RENDEZVOUS_URLS } from '../peer/RendezvousConfig.js';
import { assert } from './support/Assert.js';

// The worker's relay for ForkBuild's own events (server/rendezvous-worker/
// relayProxy.js), spoken to by the app's own Nostr code: the build-note
// carrier key and publisher (ui/main/composeBuildNotes.js) and the relay query
// client every discovery uses. Behind it stand two in-memory relays that
// check signatures and answer filters as a public relay does.

function memoryRelay() {
    const stored = [];
    const matches = (event, filter) => (!filter.kinds || filter.kinds.includes(event.kind))
        && (!filter.ids || filter.ids.includes(event.id))
        && ['t', 'd'].every((name) => !filter[`#${name}`] || event.tags.some((tag) => tag[0] === name && filter[`#${name}`].includes(tag[1])));
    return {
        stored,
        open() {
            const listeners = { message: [], close: [], error: [] };
            const reply = (frame) => queueMicrotask(() => listeners.message.forEach((fn) => fn({ data: JSON.stringify(frame) })));
            return {
                addEventListener: (type, fn) => listeners[type].push(fn),
                close() {},
                send(text) {
                    const [type, ...rest] = JSON.parse(text);
                    if (type === 'EVENT') {
                        const [event] = rest;
                        const valid = verifyNostrEvent(event);
                        if (valid && !stored.some((e) => e.id === event.id)) stored.push(event);
                        reply(['OK', event.id, valid, valid ? '' : 'invalid: bad signature']);
                    } else if (type === 'REQ') {
                        const [subscriptionId, ...filters] = rest;
                        for (const event of stored) if (filters.some((filter) => matches(event, filter))) reply(['EVENT', subscriptionId, event]);
                        reply(['EOSE', subscriptionId]);
                    }
                }
            };
        }
    };
}

// A browser WebSocket whose far end is a RelayProxySession, as the worker
// would run it.
function webSocketToProxy(relays) {
    return class ProxySocket {
        constructor(url) {
            this.url = url;
            this.readyState = 0;
            this._session = new RelayProxySession({
                upstreamUrls: Object.keys(relays),
                openUpstream: async (relayUrl) => relays[relayUrl].open(),
                send: (text) => queueMicrotask(() => this.onmessage?.({ data: text })),
                close: () => this.onclose?.({})
            });
            queueMicrotask(() => {
                this.readyState = 1;
                this.onopen?.();
            });
        }

        send(text) {
            this._session.receive(text);
        }

        close() {
            this.readyState = 3;
            this._session.closeAll();
        }
    };
}

const relays = { 'wss://one.example': memoryRelay(), 'wss://two.example': memoryRelay() };
const ProxySocket = webSocketToProxy(relays);

// A build note sent through the worker reaches both relays, and is read back
// through it as the app reads build notes.
{
    const publish = createNostrInjectedProviderPublisher({
        injectedProvider: createAppNostrSigner({ secretKey: generateNostrSecretKey() }),
        webSocketImpl: ProxySocket
    });
    const template = buildNoteTemplate({ publicationId: 'pub-1', payload: 'payload-one', tags: ['house'] });
    const result = await publish(RELAY_PROXY_URL, template);
    assert(result.published === true, `the worker took the app's build note (${JSON.stringify(result)})`);
    assert(relays['wss://one.example'].stored.length === 1 && relays['wss://two.example'].stored.length === 1, 'and both relays have it');

    const query = createNostrRelayQueryClient({ webSocketImpl: ProxySocket, timeoutMs: 2000 });
    const forBuild = await query(RELAY_PROXY_URL, buildNoteFilterForPublication('pub-1'));
    assert(forBuild.length === 1, `read back once, not once per relay (${forBuild.length})`);
    assert(buildNotesForPublication(forBuild, 'pub-1').length === 1, 'and it reads as the build\'s note');
    const everyone = await query(RELAY_PROXY_URL, buildNoteFilter());
    assert(everyone.length === 1, 'found with every build note too');
    console.log('✓ a build note goes through the worker to every relay, and comes back once');
}

// What the app doesn't send is refused, and the app's client still finishes.
{
    const query = createNostrRelayQueryClient({ webSocketImpl: ProxySocket, timeoutMs: 2000 });
    const other = await query(RELAY_PROXY_URL, { kinds: [1], limit: 20 });
    assert(Array.isArray(other) && other.length === 0, 'a query for every text note ends empty, without waiting for the timeout');
    const publish = createNostrInjectedProviderPublisher({
        injectedProvider: createAppNostrSigner({ secretKey: generateNostrSecretKey() }),
        webSocketImpl: ProxySocket
    });
    const refused = await publish(RELAY_PROXY_URL, { kind: 1, tags: [['t', 'nostr']], content: 'hello' });
    assert(refused.published === false && /^blocked:/.test(refused.reason), `a note that isn't ForkBuild's is refused (${JSON.stringify(refused)})`);
    assert(relays['wss://one.example'].stored.length === 1, 'and never reached a relay');
    console.log('✓ anything the app doesn\'t send is refused, and the app\'s client still finishes');
}

// The app lists the worker's relay beside the public ones, at the rendezvous
// server's own address.
{
    assert(RELAY_PROXY_URL === `${DEFAULT_RENDEZVOUS_URLS[0]}/relay`, `the relay is the rendezvous server's /relay (${RELAY_PROXY_URL})`);
    assert(DEFAULT_NOSTR_RELAY_URLS.includes(RELAY_PROXY_URL) && DEFAULT_NOSTR_RELAY_URLS.length === 4, 'listed with the three public relays');
    assert(RELAY_PROXY_LIMITS.okTimeoutMs < createNostrInjectedProviderPublisher.DEFAULT_TIMEOUT_MS
        && RELAY_PROXY_LIMITS.eoseTimeoutMs < createNostrRelayQueryClient.DEFAULT_TIMEOUT_MS,
    'the worker answers before the app stops waiting, even when a relay behind it is slow');
    console.log('✓ the app lists the worker\'s relay beside the public relays');
}
