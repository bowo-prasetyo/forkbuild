import { computed, inject, onBeforeUnmount, ref, watch } from 'vue';
import {
    ShareLinkKind, canUseShareSheet, copyEmbedCode, copyPublicationShareLink, describePublicationShare, prepareLinkOnlyShare, sharePublicationLink,
    shortShareUrl
} from '../../application/publication/PublicationShareLink.js';
import { embedCode } from '../../core/app/ForkBuildAppLinks.js';
import { challengeOfTags } from '../../core/challenge/BuildChallenge.js';
import { challengeThemeTitle } from './challenge/challengeText.js';
import BuildVideoDialog from './buildVideo/BuildVideoDialog.js';
import { currentLocale, displayText, t } from '../i18n/i18n.js';

const FEEDBACK = Object.freeze({
    shared: 'share.shared',
    copied: 'share.copied',
    cancelled: null,
    unavailable: 'share.copyByHand'
});

function feedbackText(outcome) {
    return FEEDBACK[outcome] ? t(FEEDBACK[outcome]) : '';
}

// Share, Copy link, Save picture and Make a video (BuildVideoDialog) for a
// Publication. Once it is distributed, the link names where its Signed Claim
// is stored, from its distribution record
// (publicationDistributionLifecycleStore, restored from this browser's
// storage when not yet in memory), which it follows, so the link changes as
// soon as a distribution stores the claim. Before that, given `publication`,
// a build sent to everyone as a build note (core/publication/BuildNote.js) gets a short
// link that names the note, and otherwise a build small enough is shared
// inside the link itself. A build that fits
// in a link can also be embedded: Embed shows the <iframe> code to paste into
// a blog post or web page (core/app/ForkBuildAppLinks.js, embedCode()).
export default {
    name: 'PublicationShareLink',
    components: { BuildVideoDialog },
    props: {
        publicationId: { type: String, default: null },
        title: { type: String, default: null },
        // The Publication itself, for a link-only share and a picture; without
        // it only a distributed Publication's link is offered.
        publication: { type: Object, default: null },
        // Right after Publish (ui/views/EditorView.js): Copy link up front, the
        // rest under More ways to share, so the moment reads as a celebration
        // rather than a form.
        compact: { type: Boolean, default: false }
    },
    // `shared` once a link is shared or copied.
    emits: ['shared'],
    setup(props, { emit }) {
        const lifecycleStore = inject('publicationDistributionLifecycleStore', null);
        const lifecycleRestorer = inject('publicationDistributionLifecycleRestorer', null);
        const contentStore = inject('publicationContentStore', null);
        const funnel = inject('funnelEventCounter', null);
        const findableBuildsStore = inject('findableBuildsStore', null);
        const lifecycle = ref(null);
        const linkOnly = ref(null);
        const feedback = ref('');
        const pictureState = ref('idle');
        const embedOpen = ref(false);
        const embedFeedback = ref('');
        const videoOpen = ref(false);
        let unsubscribe = null;

        function follow(publicationId) {
            unsubscribe?.();
            unsubscribe = null;
            feedback.value = '';
            if (!lifecycleStore || !publicationId) {
                lifecycle.value = null;
                return;
            }
            // Only catalogued Publications' records are restored at startup, so
            // a build published from the Editor is restored here.
            lifecycle.value = lifecycleStore.get(publicationId) ?? lifecycleRestorer?.restore(publicationId) ?? null;
            if (typeof lifecycleStore.subscribe === 'function') {
                unsubscribe = lifecycleStore.subscribe(publicationId, (_id, next) => { lifecycle.value = next; });
            }
        }
        watch(() => props.publicationId, follow, { immediate: true });
        onBeforeUnmount(() => unsubscribe?.());

        // Whether the build is known to be on the relays, followed, so the
        // short link appears as soon as the note right after Publish goes out.
        const findable = ref(false);
        function readFindable() {
            try {
                findable.value = Boolean(findableBuildsStore?.has(props.publicationId));
            } catch {
                findable.value = false;
            }
        }
        watch(() => props.publicationId, readFindable, { immediate: true });
        const unsubscribeFindable = typeof findableBuildsStore?.subscribe === 'function'
            ? findableBuildsStore.subscribe((publicationId) => { if (publicationId === props.publicationId) findable.value = true; })
            : null;
        onBeforeUnmount(() => unsubscribeFindable?.());

        let preparing = 0;
        async function prepare(publication) {
            const attempt = ++preparing;
            linkOnly.value = null;
            pictureState.value = 'idle';
            embedOpen.value = false;
            embedFeedback.value = '';
            videoOpen.value = false;
            if (!publication || !contentStore) return;
            const prepared = await prepareLinkOnlyShare({ publication, contentStore });
            if (attempt === preparing) linkOnly.value = prepared;
        }
        // Keyed on the claim, not the object: World View hands in a fresh
        // Publication for the same claim on every refresh (every few seconds),
        // and re-preparing then closed Make a video and Embed and blinked the
        // buttons away.
        const publicationClaim = computed(() => {
            const publication = props.publication;
            if (!publication) return null;
            return JSON.stringify(typeof publication.toJSON === 'function' ? publication.toJSON() : publication);
        });
        watch(publicationClaim, () => prepare(props.publication), { immediate: true });

        // The share functions and the share sheet take text, so the messages
        // are translated once here.
        // A challenge entry's share text names the challenge and its tag.
        const enteredChallenge = computed(() => {
            const snapshotText = linkOnly.value?.snapshotText;
            if (!snapshotText) return null;
            try {
                return challengeOfTags(JSON.parse(snapshotText)?.metadata?.tags);
            } catch {
                return null;
            }
        });
        const share = computed(() => {
            const shortUrl = shortShareUrl({ publicationId: props.publicationId, findable: findable.value });
            const described = describePublicationShare({ lifecycle: lifecycle.value, title: props.title, linkOnly: linkOnly.value, shortUrl });
            if (!described) return null;
            if (!described.available) return { ...described, reason: t(described.reason) };
            const title = displayText(described.title);
            const challenge = enteredChallenge.value;
            const text = challenge
                ? t('challenge.shareText', { title, theme: challengeThemeTitle(challenge), tag: challenge.tag })
                : t(described.text);
            return { ...described, title, text, hint: t(described.hint), note: displayText(described.note) };
        });
        const shareSheet = computed(() => canUseShareSheet(share.value));
        const canSavePicture = computed(() => Boolean(linkOnly.value?.snapshotText));
        const embed = computed(() => {
            const payload = linkOnly.value?.payload;
            if (!payload || !share.value?.available) return null;
            return embedCode({ payload, frameTitle: t('share.embedFrameTitle', { title: share.value.title }) });
        });

        function report(outcome) {
            feedback.value = feedbackText(outcome);
            if (outcome === 'shared' || outcome === 'copied') {
                funnel?.sharedLink();
                if (share.value?.kind === ShareLinkKind.SHORT) funnel?.sharedShortLink?.();
                emit('shared');
            }
        }
        async function shareNow() {
            report(await sharePublicationLink(share.value));
        }
        async function copy() {
            report(await copyPublicationShareLink(share.value));
        }

        function toggleEmbed() {
            embedOpen.value = !embedOpen.value;
            embedFeedback.value = '';
        }
        async function copyEmbed() {
            const outcome = await copyEmbedCode(embed.value);
            embedFeedback.value = outcome === 'copied' ? t('share.embedCopied') : t('share.embedCopyByHand');
            if (outcome === 'copied') funnel?.copiedEmbedCode();
        }

        async function savePicture() {
            const snapshotText = linkOnly.value?.snapshotText;
            if (!snapshotText || pictureState.value === 'drawing') return;
            pictureState.value = 'drawing';
            try {
                // Imported here, so Three.js loads only when a picture is asked for.
                const [{ renderBuildPicture }, { DocumentSerializer }, { CreateBrickRegistryUseCase }] = await Promise.all([
                    import('../../renderer/BuildPicture.js'),
                    import('../../serializer/DocumentSerializer.js'),
                    import('../../application/editor/CreateBrickRegistryUseCase.js')
                ]);
                const build = new DocumentSerializer().deserialize(JSON.parse(snapshotText));
                const title = share.value?.available ? share.value.title : (props.title || t('share.untitled'));
                const blob = await renderBuildPicture(build, {
                    registry: new CreateBrickRegistryUseCase().execute(),
                    title,
                    // Who built it travels with the picture, as with a video.
                    caption: build.metadata.author ? t('share.pictureCaptionBy', { author: build.metadata.author }) : t('share.pictureCaption'),
                    direction: currentLocale().dir
                });
                downloadBlob(blob, pictureFileName(title));
                pictureState.value = 'saved';
            } catch {
                pictureState.value = 'failed';
            }
        }

        // Make a video: the build as published, and the link that opens it
        // for the video's description.
        const videoSnapshotText = computed(() => linkOnly.value?.snapshotText ?? null);
        const videoBuildUrl = computed(() => (share.value?.available ? share.value.url : null));
        const videoTitle = computed(() => (share.value?.available ? share.value.title : (props.title || '')));

        return {
            t, share, shareSheet, feedback, shareNow, copy, canSavePicture, pictureState, savePicture,
            embed, embedOpen, embedFeedback, toggleEmbed, copyEmbed, videoOpen, videoSnapshotText, videoBuildUrl, videoTitle
        };
    },
    template: `
        <div v-if="share || canSavePicture" class="publication-share-link">
            <template v-if="share && share.available">
                <div class="publication-share-link-actions">
                    <button v-if="shareSheet" type="button" class="action-btn action-btn--primary" @click="shareNow">{{ t('share.share') }}</button>
                    <button type="button" :class="['action-btn', shareSheet ? 'action-btn--secondary' : 'action-btn--primary']" @click="copy">{{ t('share.copy') }}</button>
                    <template v-if="!compact">
                        <button v-if="canSavePicture" type="button" class="action-btn action-btn--secondary publication-share-link-picture" :disabled="pictureState === 'drawing'" @click="savePicture">{{ t('share.savePicture') }}</button>
                        <button v-if="canSavePicture" type="button" class="action-btn action-btn--secondary publication-share-link-video" @click="videoOpen = true">{{ t('share.makeVideo') }}</button>
                        <button v-if="embed" type="button" class="action-btn action-btn--secondary publication-share-link-embed" :aria-expanded="embedOpen ? 'true' : 'false'" @click="toggleEmbed">{{ t('share.embed') }}</button>
                    </template>
                    <span class="publication-share-link-feedback" role="status">{{ feedback }}</span>
                </div>
                <details v-if="compact" class="publication-share-more">
                    <summary>{{ t('share.moreWays') }}</summary>
                    <div class="publication-share-link-actions">
                        <button v-if="canSavePicture" type="button" class="action-btn action-btn--secondary publication-share-link-picture" :disabled="pictureState === 'drawing'" @click="savePicture">{{ t('share.savePicture') }}</button>
                        <button v-if="canSavePicture" type="button" class="action-btn action-btn--secondary publication-share-link-video" @click="videoOpen = true">{{ t('share.makeVideo') }}</button>
                        <button v-if="embed" type="button" class="action-btn action-btn--secondary publication-share-link-embed" :aria-expanded="embedOpen ? 'true' : 'false'" @click="toggleEmbed">{{ t('share.embed') }}</button>
                    </div>
                    <input class="publication-share-link-url" readonly :value="share.url" :aria-label="t('share.linkLabel')" @focus="$event.target.select()">
                    <p class="form-hint form-hint--neutral">
                        {{ share.hint }}
                        <template v-if="share.note">{{ ' ' + share.note }}</template>
                    </p>
                </details>
                <template v-else>
                    <input class="publication-share-link-url" readonly :value="share.url" :aria-label="t('share.linkLabel')" @focus="$event.target.select()">
                    <p class="form-hint form-hint--neutral">
                        {{ share.hint }}
                        <template v-if="share.note">{{ ' ' + share.note }}</template>
                    </p>
                </template>
                <div v-if="embed && embedOpen" class="publication-share-embed">
                    <textarea class="publication-share-embed-code" readonly rows="3" :value="embed" :aria-label="t('share.embedLabel')" @focus="$event.target.select()"></textarea>
                    <div class="publication-share-link-actions">
                        <button type="button" class="action-btn action-btn--primary publication-share-embed-copy" @click="copyEmbed">{{ t('share.embedCopy') }}</button>
                        <span class="publication-share-link-feedback" role="status">{{ embedFeedback }}</span>
                    </div>
                    <p class="form-hint form-hint--neutral">{{ t('share.embedHint') }}</p>
                </div>
            </template>
            <template v-else>
                <div v-if="canSavePicture" class="publication-share-link-actions">
                    <button type="button" class="action-btn action-btn--secondary publication-share-link-picture" :disabled="pictureState === 'drawing'" @click="savePicture">{{ t('share.savePicture') }}</button>
                    <button type="button" class="action-btn action-btn--secondary publication-share-link-video" @click="videoOpen = true">{{ t('share.makeVideo') }}</button>
                </div>
                <p v-if="share" class="form-hint form-hint--neutral">{{ share.reason }}</p>
            </template>
            <p v-if="pictureState === 'drawing'" class="form-hint form-hint--neutral" role="status">{{ t('share.pictureDrawing') }}</p>
            <p v-else-if="pictureState === 'failed'" class="form-hint" role="alert">{{ t('share.pictureFailed') }}</p>
            <Teleport to="body">
                <BuildVideoDialog
                    v-if="videoOpen && videoSnapshotText"
                    :snapshot-text="videoSnapshotText"
                    :title="videoTitle"
                    :build-url="videoBuildUrl"
                    :document-id="publication?.documentId ?? null"
                    @close="videoOpen = false"
                />
            </Teleport>
        </div>
    `
};

function pictureFileName(title) {
    const slug = String(title || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return `forkbuild-${slug || 'build'}.png`;
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    // The download has started by the time this runs; revoking sooner can cancel it in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}
