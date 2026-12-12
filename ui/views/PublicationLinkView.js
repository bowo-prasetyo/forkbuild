import { computed, defineAsyncComponent, inject, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { OpenPublicationLinkOutcome } from '../../application/publication/OpenPublicationLink.js';
import { describePublicationClaimLocator, isNoteLinkPublicationId, publicationClaimLocatorFromViewPath } from '../../core/app/ForkBuildAppLinks.js';
import { decodePublicationLinkPayload } from '../../application/publication/sharing/PublicationLinkPayload.js';
import { readSharedBuildBricks, readSharedBuildDocument } from '../../application/publication/sharing/ReadSharedBuild.js';
import { BUILD_MODEL_FORMATS } from '../../core/building/BuildModelFormats.js';
import { CreateDiscoveryUseCase } from '../../application/discovery/CreateDiscoveryUseCase.js';
import { describeLicense } from '../../application/document/LicenseLabels.js';
import { countRemixes, describeRemixSource } from '../../core/publication/RemixLineage.js';
import { remixFamily } from '../../core/publication/RemixFamily.js';
import { License } from '../../core/document/License.js';
import { EditorEntryContext, EditorEntryReason, editorEntryContextToQuery } from '../../core/document/EditorEntryContext.js';
import { remixCountText, remixedFromText } from '../components/remix/remixText.js';
import RemixFamilyTree from '../components/remix/RemixFamilyTree.js';
import { familyChangesText } from '../components/remix/familyChangesText.js';
import SimilarEarlierBuilds from '../components/remix/SimilarEarlierBuilds.js';
import { builtWithNames, builderRoute } from '../components/remix/builtWithText.js';
import BuiltWithNames from '../components/remix/BuiltWithNames.js';
import I18nText from '../i18n/I18nText.js';
import { normalizeBuiltWith } from '../../core/catalog/BuiltWith.js';
import { exploreRouteFor } from '../components/publicationCatalog/useRepositoryNetworkDiscovery.js';
import { useBuilderData } from '../composables/useBuilderData.js';
import { LocalStorageProvider } from '../../storage/LocalStorageProvider.js';
import { displayText, errorText, t } from '../i18n/i18n.js';
import { buildDescriptionText, remixChangesText } from '../i18n/buildDescriptionText.js';

// The turning build needs Three.js, which the first load leaves out, so it
// loads once the build is known.
const BuildTurntable = defineAsyncComponent(() => import('../components/featured/BuildTurntable.js'));

const NETWORK_NAMES = Object.freeze({ steem: 'Steem', blurt: 'Blurt', arweave: 'Arweave', ipfs: 'IPFS' });
// Worth trying again: the network or search couldn't be reached, the build
// wasn't found yet, or (off Steem and Blurt) the claim may not have arrived yet.
const RETRY_OUTCOMES = new Set([OpenPublicationLinkOutcome.UNREACHABLE, OpenPublicationLinkOutcome.BUILD_NOT_FOUND]);
// A short link whose build note no relay answered with (yet).
const NOTE_NOT_FOUND = 'note-not-found';

// Where a link to a Publication lands: `#/view/steem/<author>/<permlink>` or
// `#/view/blurt/<author>/<permlink>` (the "see it in 3D" link on a Steem or
// Blurt post), `#/view/ar/<id>` or
// `#/view/ipfs/<cid>` (links shared with Share) name its Signed Claim;
// `#/s/<payload>` (a link-only share) carries the claim and the build;
// `#/n/<publicationId>` (a short link) names a build sent to everyone, whose
// build note (core/publication/BuildNote.js) is read from the Nostr relays and opened as
// a link-only share is.
// `openPublicationLink` (ui/main.js) reads and verifies it, fetches and
// checks its build, and admits it as World discovery does; this view then
// shows the build, or says why it can't.
//
// The build is shown on its own, turning, with who made it, what it was
// remixed from and how many remixes of it this device has found
// (core/publication/RemixLineage.js), and one main action: Edit a Copy, which needs no
// account and opens it in the Editor as the visitor's own. Walking around it
// in World View is the second. A build whose license allows no copies says
// so, and offers only the walk. Your own build offers no copy of itself:
// Keep building opens it in the Editor when it is saved on this device, and
// elsewhere the page says where it can be changed. Under its family tree,
// builds by other people published before it that look a lot like it, found
// after it opens (SimilarEarlierBuilds).
export default {
    name: 'PublicationLinkView',
    components: { BuildTurntable, RemixFamilyTree, SimilarEarlierBuilds, BuiltWithNames, I18nText },
    setup() {
        const route = useRoute();
        const router = useRouter();
        const openLink = inject('openPublicationLink', null);
        const buildNoteDiscovery = inject('buildNoteDiscovery', null);
        const funnel = inject('funnelEventCounter', null);
        const contentStore = inject('publicationContentStore', null);
        const networkPublicationLocatorStore = inject('networkPublicationLocatorStore', null);
        const similarBuildFinder = inject('similarBuildFinder', null);
        const buildDescriber = inject('buildDescriber', null);
        const builderData = useBuilderData();
        const storage = new LocalStorageProvider();
        const { discoveryProvider } = new CreateDiscoveryUseCase().execute({
            decentralizedDiscoveryProvider: inject('decentralizedPublicationDiscoveryProvider', null)
        });
        const state = ref('loading');
        const message = ref('');
        const publication = ref(null);
        // The build as opened: what the arrival screen shows.
        const arrived = ref(null);
        const similarEarlier = ref([]);
        // What the build is made of, for a screen reader, and what a remix
        // changed from the build it remixes; worked out after it opens.
        const buildDescription = ref('');
        const remixChanges = ref(null);
        // What each remix in the family tree changed.
        const familyChanges = ref(new Map());
        const payload = typeof route.params.payload === 'string' ? route.params.payload : null;
        // A short link's id is the Publication's (its note's `d` tag).
        const notePublicationId = typeof route.params.noteId === 'string' && isNoteLinkPublicationId(route.params.noteId)
            ? route.params.noteId
            : null;
        const locator = payload || notePublicationId ? null : publicationClaimLocatorFromViewPath(route.path);
        const where = describePublicationClaimLocator(locator);
        const label = where ? t(where.label) : t(payload || notePublicationId ? 'publicationLink.label.link' : 'publicationLink.thisLink');
        const network = where ? NETWORK_NAMES[where.network] : null;

        // Lookups never stop the build from showing; a failed one shows less.
        function lookUp(read, fallback) {
            try {
                return read();
            } catch {
                return fallback;
            }
        }

        function describeArrival(opened) {
            const license = opened.license instanceof License ? opened.license : new License(opened.license || {});
            const remixSource = opened.parentDocumentId
                ? describeRemixSource(opened, lookUp(() => discoveryProvider.findByDocumentId(opened.parentDocumentId), []))
                : null;
            return Object.freeze({
                publication: opened,
                documentId: opened.documentId,
                title: typeof opened.title === 'string' && opened.title.trim() ? opened.title.trim() : t('publicationLink.untitled'),
                author: typeof opened.author === 'string' && opened.author.trim() ? opened.author.trim() : null,
                // Friends who built it with its author (core/catalog/BuiltWith.js).
                builtWith: builtWithNames(opened.builtWith),
                builtWithList: normalizeBuiltWith(opened.builtWith),
                // The author's page, by the identity that signed it.
                authorRoute: builderRoute(opened.publisherIdentity?.id, typeof opened.author === 'string' ? opened.author.trim() || null : null),
                licenseLabel: displayText(describeLicense(license.id)),
                remixAllowed: license.forkAllowed,
                // Signed by you (the "you" of your builder page), and whether
                // the build itself is saved here to keep building.
                yours: lookUp(() => builderData.isOwnIdentity(opened.publisherIdentity?.id), false),
                savedHere: lookUp(() => storage.exists(opened.documentId), false),
                remixedFrom: remixedFromText(remixSource),
                remixSourceTitle: remixSource?.title || '',
                remixes: remixCountText(lookUp(() => countRemixes(discoveryProvider.findByParentId(opened.documentId), opened.documentId), 0)),
                // The whole family, back to the original and down through its remixes.
                family: lookUp(() => remixFamily(opened, {
                    findByDocumentId: (documentId) => discoveryProvider.findByDocumentId(documentId),
                    findByParentId: (documentId) => discoveryProvider.findByParentId(documentId)
                }), null),
                bricks: null
            });
        }

        async function open() {
            state.value = 'loading';
            message.value = '';
            if (!openLink) {
                state.value = 'failed';
                message.value = t('publicationLink.unavailable');
                return;
            }
            let result;
            try {
                if (payload) {
                    const linkOnly = await decodePublicationLinkPayload(payload);
                    result = linkOnly
                        ? await openLink({ linkOnly })
                        : { outcome: OpenPublicationLinkOutcome.INVALID_LINK, message: t('publicationLink.damaged'), publication: null };
                } else if (route.params.noteId !== undefined) {
                    result = await openNoteLink();
                } else {
                    result = await openLink({ locator });
                }
            } catch (error) {
                result = { outcome: 'failed', message: errorText(error), publication: null };
            }
            if (result.outcome === OpenPublicationLinkOutcome.OPENED) {
                funnel?.openedSharedLink(result.documentId);
                const arrival = describeArrival(result.publication);
                const bricks = await readSharedBuildBricks({ publication: result.publication, contentStore });
                arrived.value = Object.freeze({ ...arrival, bricks });
                state.value = 'arrived';
                findSimilarEarlier(result.publication);
                describe(result.publication, bricks);
                return;
            }
            publication.value = result.publication
                ? { title: result.publication.title, author: result.publication.author }
                : null;
            message.value = typeof result.message === 'string' ? result.message : t(result.message);
            // A link-only share reads nothing from a network, so trying again can't help.
            const retry = !payload && (RETRY_OUTCOMES.has(result.outcome) || result.outcome === NOTE_NOT_FOUND
                || (result.outcome === OpenPublicationLinkOutcome.CLAIM_UNAVAILABLE && !['steem', 'blurt'].includes(where?.network)));
            state.value = retry ? 'retry' : 'failed';
        }

        // A short link: the notes the relays hold for it, newest first, each
        // opened as a link-only share until one checks out (anyone can send a
        // note under any build's id, so the newest isn't trusted for being
        // newest).
        async function openNoteLink() {
            if (!notePublicationId) {
                return { outcome: OpenPublicationLinkOutcome.INVALID_LINK, message: t('publicationLink.damaged'), publication: null };
            }
            const candidates = buildNoteDiscovery ? await buildNoteDiscovery.findLinkOnly(notePublicationId) : [];
            let last = null;
            for (const linkOnly of candidates) {
                const opened = await openLink({ linkOnly });
                if (opened.outcome === OpenPublicationLinkOutcome.OPENED) return opened;
                last = opened;
            }
            return last || { outcome: NOTE_NOT_FOUND, message: t('publicationLink.noteNotFound'), publication: null };
        }

        // Shown when found; a failed look shows nothing.
        async function findSimilarEarlier(opened) {
            similarEarlier.value = [];
            if (!similarBuildFinder) return;
            let found = [];
            try {
                found = await similarBuildFinder.findEarlier(opened);
            } catch {
                found = [];
            }
            if (arrived.value?.publication?.id === opened.id) similarEarlier.value = found;
        }

        // Shown when worked out; a failed one says nothing.
        async function describe(opened, bricks) {
            buildDescription.value = '';
            remixChanges.value = null;
            familyChanges.value = new Map();
            if (arrived.value?.family) {
                familyChangesText(buildDescriber, [arrived.value.family], { contentStore }).then((texts) => {
                    if (arrived.value?.publication?.id === opened.id) familyChanges.value = texts;
                });
            }
            if (!buildDescriber || !Array.isArray(bricks)) return;
            try {
                const facts = await buildDescriber.describe(bricks);
                if (arrived.value?.publication?.id === opened.id) buildDescription.value = buildDescriptionText(facts);
                if (!opened.parentDocumentId) return;
                const changes = await buildDescriber.remixChangesOf(opened, bricks, {
                    parentPublications: lookUp(() => discoveryProvider.findByDocumentId(opened.parentDocumentId), []),
                    contentStore
                });
                if (arrived.value?.publication?.id === opened.id) remixChanges.value = remixChangesText(changes);
            } catch {
                // The page stands without them.
            }
        }

        // The bricks the turntable draws: the build's own, read when it opened.
        const buildBricks = () => arrived.value?.bricks ?? [];
        const showTurntable = computed(() => Array.isArray(arrived.value?.bricks) && arrived.value.bricks.length > 0);

        // Edit a Copy: the same fork World View's Edit a Copy makes, with this
        // build's World to go back to.
        function editCopy() {
            const build = arrived.value;
            if (!build || !build.remixAllowed || build.yours) return;
            const entryContext = new EditorEntryContext({
                sourceDocumentId: build.documentId,
                title: build.title,
                reason: EditorEntryReason.SHARED_LINK_EDIT_COPY,
                returnWorldId: build.documentId,
                returnWorldTitle: build.title
            });
            router.push({
                path: '/editor',
                query: { fork: build.documentId, publication: build.publication.id, ...editorEntryContextToQuery(entryContext) }
            });
        }

        // The page's one main button, when it has one besides the walk.
        const mainAction = computed(() => {
            const build = arrived.value;
            if (!build) return null;
            if (build.yours) return build.savedHere ? 'keep-building' : null;
            return build.remixAllowed ? 'edit-copy' : null;
        });

        // Your own build, opened where you left it, as the Repository's Open does.
        function keepBuilding() {
            const build = arrived.value;
            if (build?.yours && build.savedHere) router.push({ path: '/editor', query: { load: build.documentId } });
        }

        // Download it as a 3D model (core/building/BuildModelFormats.js), offered when
        // its license allows copies. Three.js and the brick library load on
        // the first click.
        const modelMessage = ref('');
        async function downloadModel(format) {
            const build = arrived.value;
            if (!build || !build.remixAllowed) return;
            modelMessage.value = '';
            try {
                const [{ downloadBuildModel }, { featuredLibrary }, { CreatePersistenceUseCase }] = await Promise.all([
                    import('../components/modelExport/downloadBuildModel.js'),
                    import('../components/featured/featuredLibrary.js'),
                    import('../../application/document/CreatePersistenceUseCase.js')
                ]);
                const document = await readSharedBuildDocument({ publication: build.publication, contentStore });
                if (!document) {
                    modelMessage.value = t('modelExport.unavailable');
                    return;
                }
                const { structureDocumentResolver } = new CreatePersistenceUseCase().execute();
                const { fileName, missingPlacements } = downloadBuildModel({
                    format,
                    world: document.world,
                    resolveWorld: (documentId) => structureDocumentResolver.resolve(documentId),
                    registry: featuredLibrary().brickRegistry,
                    metadata: { title: build.title, author: build.author || '', license: build.licenseLabel, remixedFrom: build.remixSourceTitle }
                });
                modelMessage.value = missingPlacements
                    ? t('modelExport.downloadedMissing', { file: fileName, count: missingPlacements })
                    : t('modelExport.downloaded', { file: fileName });
            } catch (error) {
                modelMessage.value = errorText(error);
            }
        }

        // A family member opens where the Repository would open it; this
        // build itself, and a member with no Publication here, aren't links.
        function familyRoute(member) {
            if (!member?.publication || member.documentId === arrived.value?.documentId) return null;
            return exploreRouteFor(member.publication, networkPublicationLocatorStore);
        }

        function similarRoute(publication) {
            return publication ? exploreRouteFor(publication, networkPublicationLocatorStore) : null;
        }

        function walkAround() {
            if (arrived.value) router.push({ path: `/world/${arrived.value.documentId}` });
        }

        onMounted(open);

        return {
            t, state, message, publication, arrived, label, network, open, buildBricks, showTurntable, editCopy, keepBuilding, mainAction, walkAround,
            downloadModel, modelMessage, modelFormats: BUILD_MODEL_FORMATS, familyRoute, similarEarlier, similarRoute, buildDescription, remixChanges, familyChanges
        };
    },
    template: `
        <section v-if="state === 'arrived' && arrived" class="shared-build-view">
            <div class="shared-build-inner">
                <div class="shared-build-stage">
                    <BuildTurntable v-if="showTurntable" :bricks="buildBricks" :label="t('publicationLink.turntableLabel', { title: arrived.title })" :description="buildDescription" />
                    <img v-else class="build-turntable-fallback" src="favicon.svg" :alt="t('publicationLink.turntableLabel', { title: arrived.title })">
                </div>
                <div class="shared-build-info">
                    <p class="shared-build-kicker">{{ t('publicationLink.title') }}</p>
                    <h1 class="shared-build-title"><bdi>{{ arrived.title }}</bdi></h1>
                    <p v-if="arrived.author && arrived.authorRoute" class="shared-build-author">
                        <I18nText keypath="publicationLink.by"><template #author><router-link :to="arrived.authorRoute" class="shared-build-author-link"><bdi>{{ arrived.author }}</bdi></router-link></template></I18nText>
                    </p>
                    <p v-else class="shared-build-author">{{ arrived.author ? t('publicationLink.by', { author: arrived.author }) : t('publicationLink.byUnknown') }}</p>
                    <p v-if="arrived.builtWith" class="shared-build-built-with">
                        <I18nText keypath="builtWith.line"><template #names><BuiltWithNames :list="arrived.builtWithList" /></template></I18nText>
                    </p>
                    <ul v-if="arrived.remixedFrom || arrived.remixes" class="shared-build-lineage">
                        <li v-if="arrived.remixedFrom" class="shared-build-remixed-from">{{ arrived.remixedFrom }}</li>
                        <li v-if="arrived.remixedFrom && remixChanges" class="shared-build-remix-changes">{{ remixChanges }}</li>
                        <li v-if="arrived.remixes" class="shared-build-remix-count">{{ arrived.remixes }}</li>
                    </ul>
                    <div class="shared-build-actions">
                        <button v-if="mainAction === 'keep-building'" type="button" class="cta-button shared-build-keep-building" @click="keepBuilding">{{ t('publicationLink.keepBuilding') }}</button>
                        <button v-else-if="mainAction === 'edit-copy'" type="button" class="cta-button shared-build-edit-copy" @click="editCopy">{{ t('publicationLink.editCopy') }}</button>
                        <button type="button" :class="mainAction ? 'shared-build-walk' : 'cta-button shared-build-walk'" @click="walkAround">{{ t('publicationLink.walkAround') }}</button>
                    </div>
                    <p v-if="arrived.yours" class="shared-build-hint">{{ t(arrived.savedHere ? 'publicationLink.yoursHint' : 'publicationLink.yoursElsewhere') }}</p>
                    <p v-else-if="arrived.remixAllowed" class="shared-build-hint">{{ t('publicationLink.editCopyHint') }}</p>
                    <p v-else class="shared-build-hint">{{ t('publicationLink.noRemix') }}</p>
                    <p class="shared-build-license">{{ t('publicationLink.license', { license: arrived.licenseLabel }) }}</p>
                    <RemixFamilyTree :family="arrived.family" :route-for="familyRoute" :changes="familyChanges" heading="h2" />
                    <SimilarEarlierBuilds :matches="similarEarlier" :route-for="similarRoute" heading="h2" />
                    <p v-if="arrived.remixAllowed" class="shared-build-model">
                        {{ t('modelExport.sharedLead') }}
                        <template v-for="(format, index) in modelFormats" :key="format">
                            <template v-if="index"> · </template>
                            <button type="button" class="shared-build-model-link" :data-format="format" @click="downloadModel(format)">{{ t('modelExport.' + format + 'Short') }}</button>
                        </template>
                    </p>
                    <p v-if="modelMessage" class="shared-build-model-message" role="status">{{ modelMessage }}</p>
                    <p class="shared-build-about">
                        {{ t('publicationLink.newHere') }}
                        <router-link to="/">{{ t('publicationLink.whatIsForkBuild') }}</router-link>
                    </p>
                </div>
            </div>
        </section>
        <section v-else class="publication-link-view">
            <h1>{{ t('publicationLink.title') }}</h1>
            <p v-if="state === 'loading'" role="status">
                {{ network ? t('publicationLink.loadingFrom', { label, network }) : t('publicationLink.loading', { label }) }}
            </p>
            <template v-else>
                <p v-if="publication" class="form-hint form-hint--neutral">
                    {{ publication.author ? t('publicationLink.titleBy', { title: publication.title, author: publication.author }) : t('publicationLink.titleOnly', { title: publication.title }) }}
                </p>
                <p class="publication-link-message" role="alert">{{ message }}</p>
                <div class="publication-link-actions">
                    <button v-if="state === 'retry'" class="action-btn" @click="open">{{ t('publicationLink.tryAgain') }}</button>
                    <router-link class="action-btn action-btn--secondary" to="/">{{ t('publicationLink.home') }}</router-link>
                </div>
            </template>
            <p class="form-hint form-hint--neutral">
                {{ t('publicationLink.explanation') }}
            </p>
        </section>
    `
};
