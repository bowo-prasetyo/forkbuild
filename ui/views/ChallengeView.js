import { computed, defineAsyncComponent, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { challengeAt, challengeById, isChallengeOpen, isRemixChallenge, previousChallenge } from '../../core/challenge/BuildChallenge.js';
import { countRemixes, describeRemixSource } from '../../core/publication/RemixLineage.js';
import { familyTreesOf } from '../../core/publication/RemixFamily.js';
import { CreateChallengeEntriesUseCase } from '../../application/challenge/CreateChallengeEntriesUseCase.js';
import PublicationCard from '../components/PublicationCard.js';
import RemixFamilyTree from '../components/remix/RemixFamilyTree.js';
import { familyChangesText } from '../components/remix/familyChangesText.js';
import { exploreRouteFor } from '../components/publicationCatalog/useRepositoryNetworkDiscovery.js';
import {
    challengeDatesText, challengeJoinRoute, challengeRemixRoute, challengeThemeBrief, challengeSeasonHint, challengeThemeTitle, challengeThemeTwist, challengeTimeText
} from '../components/challenge/challengeText.js';
import { t } from '../i18n/i18n.js';

const FeaturedBuilds = defineAsyncComponent(() => import('../components/featured/FeaturedBuilds.js'));
const CollectionFamilies = defineAsyncComponent(() => import('../components/featured/CollectionFamilies.js'));

// A week's build challenge (core/challenge/BuildChallenge.js): this week's at
// /challenge, an earlier one at /challenge/<its Monday>. How to enter, Join
// while it runs, the entries (published builds carrying the week's tag,
// this device's own and those found on Nostr and Arweave when the page
// opens), Walk the plaza once there are some (core/challenge/ChallengePlaza.js), and
// built-in builds to start from. A remix week lists the week before's
// entries instead, each one Remix this away from an entry of its own.
export default {
    name: 'ChallengeView',
    components: { PublicationCard, FeaturedBuilds, RemixFamilyTree, CollectionFamilies },
    setup() {
        const route = useRoute();
        const router = useRouter();
        const entryLog = inject('challengeEntryLog', null);
        const entryDiscovery = inject('challengeEntryDiscovery', null);
        const networkPublicationLocatorStore = inject('networkPublicationLocatorStore', null);
        const buildDescriber = inject('buildDescriber', null);
        const contentStore = inject('publicationContentStore', null);
        const { discoveryProvider, listEntries, whenTagsLoaded } = new CreateChallengeEntriesUseCase().execute({
            decentralizedDiscoveryProvider: inject('decentralizedPublicationDiscoveryProvider', null),
            entryLog
        });

        // Both routes show this page, so moving from one week to another
        // reuses it: everything below follows the route's week, by its id.
        // /challenge and this week's /challenge/<id> are the same week (Join
        // on a remix week moves from one to the other), and a new fragment is
        // no new week, so neither starts the page over.
        const now = Date.now();
        const current = challengeAt(now);
        const challengeId = computed(() => (route.params.id ? String(route.params.id) : current?.id ?? null));
        const challenge = computed(() => (challengeId.value ? challengeById(challengeId.value) : null));
        const view = computed(() => {
            const shown = challenge.value;
            if (!shown) return null;
            const previous = previousChallenge(shown);
            return {
                open: isChallengeOpen(shown, now),
                remix: isRemixChallenge(shown),
                title: challengeThemeTitle(shown),
                brief: challengeThemeBrief(shown),
                twist: challengeThemeTwist(shown),
                seasonHint: challengeSeasonHint(shown, now),
                dates: challengeDatesText(shown),
                time: challengeTimeText(shown, now),
                joinRoute: challengeJoinRoute(shown),
                previousRoute: { path: `/challenge/${previous.id}` },
                previousTitle: challengeThemeTitle(previous),
                isCurrent: shown.id === current.id
            };
        });

        const entries = ref([]);
        // A remix week: the week before's entries, to start from.
        const remixFrom = ref([]);
        const remixCounts = ref({});
        const remixSources = ref({});
        const families = ref([]);
        // What each remix in the families changed, worked out after they show.
        const familyChanges = ref(new Map());
        let familyChangesFor = 0;
        function refresh() {
            if (!challenge.value) return;
            const items = listEntries(challenge.value.tag);
            const counts = {};
            const sources = {};
            for (const publication of items) {
                counts[publication.documentId] = countRemixes(discoveryProvider.findByParentId(publication.documentId), publication.documentId);
                if (publication.parentDocumentId) {
                    sources[publication.documentId] = describeRemixSource(publication, discoveryProvider.findByDocumentId(publication.parentDocumentId));
                }
            }
            entries.value = items;
            remixFrom.value = isRemixChallenge(challenge.value) ? listEntries(previousChallenge(challenge.value).tag) : [];
            remixCounts.value = counts;
            remixSources.value = sources;
            families.value = familyTreesOf(items, {
                findByDocumentId: (documentId) => discoveryProvider.findByDocumentId(documentId),
                findByParentId: (documentId) => discoveryProvider.findByParentId(documentId)
            });
            // Entries whose snapshots were still on disk join once read.
            const loading = whenTagsLoaded();
            if (loading) {
                const shown = challenge.value;
                loading.then(() => { if (!unmounted && challenge.value === shown) refresh(); });
            }
            const asked = ++familyChangesFor;
            familyChangesText(buildDescriber, families.value, { contentStore }).then((texts) => {
                if (asked === familyChangesFor) familyChanges.value = texts;
            });
        }
        // A family member opens as the entries do.
        function familyRoute(member) {
            return member?.publication ? exploreRouteFor(member.publication, networkPublicationLocatorStore) : null;
        }

        // null | { searching: true } | { searching: false, found, pending }
        const networkSearch = ref(null);
        let unmounted = false;
        onBeforeUnmount(() => { unmounted = true; });
        async function searchNetworks() {
            const shown = challenge.value;
            if (!shown || !entryDiscovery || networkSearch.value?.searching) return;
            networkSearch.value = { searching: true };
            let result = await entryDiscovery.run(shown.tag);
            // A remix week also looks for the entries it starts from.
            if (isRemixChallenge(shown) && !unmounted && challenge.value === shown) {
                const earlier = await entryDiscovery.run(previousChallenge(shown).tag);
                result = { found: result.found + earlier.found, pending: result.pending + earlier.pending };
            }
            if (unmounted || challenge.value !== shown) {
                if (!unmounted) networkSearch.value = null;
                return;
            }
            networkSearch.value = { searching: false, found: result.found, pending: result.pending };
            if (result.found > 0) refresh();
        }
        const networkSearchText = computed(() => {
            const state = networkSearch.value;
            if (!state) return '';
            if (state.searching) return t('challenge.network.searching');
            const found = state.found > 0 ? t('challenge.network.found', { count: state.found }) : t('challenge.network.nothingNew');
            return state.pending > 0 ? `${found} ${t('publicationCatalog.network.pending', { count: state.pending })}` : found;
        });

        watch(challenge, () => {
            entries.value = [];
            networkSearch.value = null;
            refresh();
            searchNetworks();
        }, { immediate: true });

        // A link to a part of the page (Join on a remix week goes to
        // #challenge-remix-from): the router leaves the fragment alone, and
        // this page scrolls on its own (.challenge-view), not the window, so
        // the page brings that part into view itself and moves focus there.
        // Join clicked while already there is no navigation at all, so it
        // asks again.
        function revealFragment() {
            const id = route.hash ? decodeURIComponent(route.hash.slice(1)) : '';
            if (!id) return;
            nextTick(() => {
                const target = document.getElementById(id);
                if (!target) return;
                if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
                const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            });
        }
        onMounted(revealFragment);
        watch(() => route.fullPath, revealFragment);

        return {
            t,
            challenge,
            view,
            revealFragment,
            entries, remixFrom, remixCounts, remixSources, families, familyChanges, familyRoute,
            remixPublication: (pub) => router.push(challengeRemixRoute(challenge.value, pub)),
            networkSearch, networkSearchText, searchNetworks,
            openPublication: (pub) => router.push({ path: '/editor', query: { load: pub.documentId } }),
            forkPublication: (pub) => router.push({ path: '/editor', query: { fork: pub.documentId, publication: pub.id } }),
            explorePublication: (pub) => router.push(exploreRouteFor(pub, networkPublicationLocatorStore)),
            viewAuthor: (author) => { if (author) router.push({ path: `/author/${encodeURIComponent(author)}` }); }
        };
    },
    template: `
        <section class="challenge-view">
            <div v-if="!challenge" class="challenge-inner">
                <h1>{{ t('challenge.pageTitle') }}</h1>
                <p class="empty-state">{{ t('challenge.notFound') }}</p>
                <router-link to="/challenge" class="cta-button">{{ t('challenge.current') }}</router-link>
            </div>
            <div v-else class="challenge-inner">
                <header class="challenge-header">
                    <p class="challenge-kicker">
                        <span aria-hidden="true">🏆</span> {{ view.isCurrent ? t('challenge.weekly') : t('challenge.pageTitle') }}
                        <span class="challenge-card-time">{{ view.time }}</span>
                    </p>
                    <h1 class="challenge-title"><bdi>{{ view.title }}</bdi></h1>
                    <p class="challenge-dates">{{ view.dates }}</p>
                    <p class="challenge-brief">{{ view.brief }}</p>
                    <p v-if="view.twist" class="challenge-twist"><strong>{{ t('challenge.twistLabel') }}</strong> {{ view.twist }}</p>
                    <p v-if="view.seasonHint" class="form-hint form-hint--neutral challenge-season-hint">{{ view.seasonHint }}</p>
                    <p class="challenge-card-tag"><bdi>#{{ challenge.tag }}</bdi></p>
                    <div class="challenge-card-actions">
                        <router-link v-if="view.open" :to="view.joinRoute" class="cta-button challenge-join" @click="revealFragment">{{ t('challenge.join') }}</router-link>
                        <router-link v-if="entries.length" :to="{ path: '/plaza/' + challenge.id }" class="home-cta-secondary challenge-plaza-link">{{ t('challenge.walkPlaza') }}</router-link>
                        <router-link v-if="!view.isCurrent" to="/challenge" class="home-cta-secondary challenge-current-link">{{ t('challenge.current') }}</router-link>
                        <router-link v-if="view.previousRoute" :to="view.previousRoute" class="home-cta-secondary challenge-previous-link">{{ t('challenge.previous', { theme: view.previousTitle }) }}</router-link>
                    </div>
                </header>

                <section v-if="view.open" class="challenge-section" aria-labelledby="challenge-how-title">
                    <h2 id="challenge-how-title">{{ t('challenge.howTitle') }}</h2>
                    <ol class="challenge-steps">
                        <li v-if="view.remix">{{ t('challenge.howRemix', { tag: challenge.tag }) }}</li>
                        <li v-else>{{ t('challenge.howJoin', { tag: challenge.tag }) }}</li>
                        <li>{{ t('challenge.howBuild', { tag: challenge.tag }) }}</li>
                        <li>{{ t('challenge.howPublish') }}</li>
                    </ol>
                </section>

                <section v-if="view.remix && view.open" id="challenge-remix-from" class="challenge-section challenge-remix-from" aria-labelledby="challenge-remix-title">
                    <h2 id="challenge-remix-title">{{ t('challenge.remixFromTitle', { theme: view.previousTitle }) }}</h2>
                    <p class="home-section-lead">{{ t('challenge.remixFromLead') }}</p>
                    <ul v-if="remixFrom.length" class="publication-list challenge-remix-entries">
                        <PublicationCard
                            v-for="pub in remixFrom"
                            :key="'from-' + pub.id"
                            :publication="pub"
                            @open="openPublication"
                            @fork="remixPublication"
                            @explore="explorePublication"
                            @view-author="viewAuthor"
                        />
                    </ul>
                    <template v-else>
                        <p class="empty-state challenge-remix-none">{{ t('challenge.remixFromNone') }}</p>
                        <CollectionFamilies heading="h3" />
                    </template>
                </section>

                <section class="challenge-section" aria-labelledby="challenge-entries-title">
                    <h2 id="challenge-entries-title">
                        {{ t('challenge.entriesTitle') }}
                        <span class="challenge-entry-count">{{ t('challenge.entriesCount', { count: entries.length }) }}</span>
                    </h2>
                    <p v-if="networkSearch" class="publication-catalog-network" role="status">
                        <span>{{ networkSearchText }}</span>
                        <button
                            v-if="!networkSearch.searching"
                            type="button"
                            class="publication-catalog-network-again"
                            @click="searchNetworks"
                        >{{ t('publicationCatalog.network.searchAgain') }}</button>
                    </p>
                    <p v-if="entries.length === 0" class="empty-state challenge-no-entries">{{ view.open ? t('challenge.noEntries') : t('challenge.noEntriesEnded') }}</p>
                    <ul v-else class="publication-list challenge-entries">
                        <PublicationCard
                            v-for="pub in entries"
                            :key="pub.id"
                            :publication="pub"
                            :remix-source="remixSources[pub.documentId] || null"
                            :remix-count="remixCounts[pub.documentId] || 0"
                            @open="openPublication"
                            @fork="forkPublication"
                            @explore="explorePublication"
                            @view-author="viewAuthor"
                        />
                    </ul>
                </section>

                <section v-if="families.length" class="challenge-section challenge-families" aria-labelledby="challenge-families-title">
                    <h2 id="challenge-families-title">{{ t('challenge.familiesTitle') }}</h2>
                    <p class="home-section-lead">{{ t('challenge.familiesLead') }}</p>
                    <RemixFamilyTree v-for="family in families" :key="family.build.documentId" :family="family" :route-for="familyRoute" :changes="familyChanges" />
                </section>
                <!-- Before a week has any remixes of its own, the app's example families. -->
                <section v-else-if="entries.length === 0 && !view.remix" class="challenge-section challenge-families challenge-example-families">
                    <CollectionFamilies heading="h2" />
                </section>

                <section v-if="view.open && !view.remix" class="challenge-section" aria-labelledby="challenge-ideas-title">
                    <h2 id="challenge-ideas-title">{{ t('challenge.ideasTitle') }}</h2>
                    <p class="home-section-lead">{{ t('challenge.ideasLead') }}</p>
                    <FeaturedBuilds :key="challenge.id" layout="row" :ids="challenge.ideaStructureIds" :challenge-id="challenge.id" />
                </section>
            </div>
        </section>
    `
};
