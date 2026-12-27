// @environment browser
import { createApp, h, nextTick } from 'vue';
import { useBuildNoteSend } from '../ui/views/editorView/useBuildNoteSend.js';
import { Findability } from '../application/settings/FindabilityStore.js';
import { BuildNoteSendOutcome } from '../application/buildNotes/PublishBuildNoteUseCase.js';
import { assert } from './support/Assert.js';

// What a publish tells the visitor counter about sending the build to
// everyone (ui/views/editorView/useBuildNoteSend.js), rendered by real Vue:
// sent, kept to its link, or meant for everyone and taken by no relay
// (/e/publish-find-failed), each once per build.

async function mount({ findability = Findability.EVERYONE, outcomes = [] } = {}) {
    const counted = [];
    const queue = [...outcomes];
    let api = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp({ setup() { api = useBuildNoteSend(); return () => h('div'); } });
    app.provide('findabilityStore', { get: () => findability, set() {} });
    app.provide('publishBuildNoteUseCase', { execute: async () => ({ outcome: queue.shift() ?? BuildNoteSendOutcome.FAILED }) });
    app.provide('funnelEventCounter', {
        publishedFound: () => counted.push('publish-found'),
        publishedLinkOnly: () => counted.push('publish-link-only'),
        publishedFindFailed: () => counted.push('publish-find-failed')
    });
    app.mount(host);
    const settle = async () => { for (let i = 0; i < 5; i++) { await Promise.resolve(); await nextTick(); } };
    return { api, counted, settle, unmount: () => { app.unmount(); host.remove(); } };
}

const build = (id) => ({ id, documentId: `doc-${id}` });

// Taken by no relay: counted once for the build, however often it is tried again.
{
    const { api, counted, settle, unmount } = await mount({ outcomes: [BuildNoteSendOutcome.FAILED, BuildNoteSendOutcome.FAILED] });
    api.onPublishedForNotes(build('a'));
    await settle();
    assert(api.noteStatus.value === 'failed' && counted.join() === 'publish-find-failed', `a send no relay took is counted (${counted})`);
    api.retryNote();
    await settle();
    assert(counted.join() === 'publish-find-failed', `trying again and failing again counts nothing more (${counted})`);
    unmount();
    console.log('✓ a build no relay took is counted once');
}

// A retry that gets through counts as found too; the next build is counted on its own.
{
    const { api, counted, settle, unmount } = await mount({ outcomes: [BuildNoteSendOutcome.FAILED, BuildNoteSendOutcome.SENT, BuildNoteSendOutcome.FAILED] });
    api.onPublishedForNotes(build('a'));
    await settle();
    api.retryNote();
    await settle();
    assert(api.noteStatus.value === 'sent' && counted.join() === 'publish-find-failed,publish-found', `failed, then found on a retry (${counted})`);
    api.onPublishedForNotes(build('b'));
    await settle();
    assert(counted.join() === 'publish-find-failed,publish-found,publish-find-failed', `another build that fails is counted for itself (${counted})`);
    unmount();
    console.log('✓ a retry that gets through is found, and each build is counted on its own');
}

// Sent, too large, unsigned, and kept to its link: not counted as failed.
{
    for (const [outcome, expected] of [[BuildNoteSendOutcome.SENT, 'publish-found'], [BuildNoteSendOutcome.TOO_LARGE, ''], [BuildNoteSendOutcome.UNSIGNED, '']]) {
        const { api, counted, settle, unmount } = await mount({ outcomes: [outcome] });
        api.onPublishedForNotes(build('a'));
        await settle();
        assert(counted.join() === expected, `${outcome}: ${expected || 'nothing'} (${counted})`);
        unmount();
    }
    const link = await mount({ findability: Findability.LINK });
    link.api.onPublishedForNotes(build('a'));
    await link.settle();
    assert(link.counted.join() === 'publish-link-only', `kept to its link: publish-link-only (${link.counted})`);
    link.unmount();
    console.log('✓ sent, too large, unsigned and kept to its link are not counted as failed');
}
