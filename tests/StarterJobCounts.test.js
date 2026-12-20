import { Brick } from '../core/building/Brick.js';
import { Position } from '../core/document/Position.js';
import { FunnelEvent, VISITOR_COUNT_SITE_ORIGIN } from '../core/app/VisitorCount.js';
import { STARTER_JOBS, StarterCardStage, StarterJobId, starterCardStage, starterJobProgress, unfinishedStructure } from '../core/challenge/StarterJob.js';
import { CreateBrickRegistryUseCase } from '../application/editor/CreateBrickRegistryUseCase.js';
import { CreateStructureRegistryUseCase } from '../application/editor/CreateStructureRegistryUseCase.js';
import { FunnelEventCounter } from '../application/settings/FunnelEventCounter.js';
import { VisitorCountSettingsStore } from '../application/settings/VisitorCountSettingsStore.js';
import { InMemoryStorageProvider } from './support/InMemoryStorageProvider.js';
import { assert } from './support/Assert.js';

// Try it now's job, counted step by step as the Editor sees it
// (ui/views/EditorView.js passes each change of the job's progress and its
// card's stage to FunnelEventCounter#noteStarterJob): each step the first
// time it is done, then the card offering Publish, each once a page load.

const registry = new CreateBrickRegistryUseCase().execute();
const house = new CreateStructureRegistryUseCase().execute().get('village:house');
const job = STARTER_JOBS[StarterJobId.ROOF];
const startBricks = unfinishedStructure(job, house).bricks;
const definitionOf = (id) => registry.get(id);

function counter(enabled = true) {
    const store = new VisitorCountSettingsStore({ storageProvider: new InMemoryStorageProvider() });
    store.setEnabled(enabled);
    const sent = [];
    const instance = new FunnelEventCounter({ settingsStore: store, origin: VISITOR_COUNT_SITE_ORIGIN, random: () => 0.5, sendHit: (url) => sent.push(url.match(/p=%2Fe%2F([a-z-]+)/)[1]) });
    return { instance, sent };
}

const brick = (definitionId, x = 0, z = 0) => new Brick({ definitionId, position: new Position(x, 3, z) });
const ROOF = brick('core:roof_hip_6x6');
const CHIMNEY = brick('core:chimney');
const STONES = [0, 1, 2, 3].map((i) => brick('core:plate_1x1', -0.5, -4.5 - i));
const BUSHES = [0, 1, 2, 3].map((i) => brick('core:bush', 4 + i, 4));

// What the Editor hands the counter after an edit: the job's progress over
// the open build's bricks, and the card's stage from it.
function note(instance, added) {
    const progress = starterJobProgress(job, [...startBricks, ...added], definitionOf, startBricks);
    instance.noteStarterJob(progress, starterCardStage({ job, jobDone: progress.done }));
    return progress;
}

// The House arriving, then the steps in turn: each counted as it is done.
{
    const { instance, sent } = counter();
    note(instance, []);
    assert(sent.length === 0, 'the House arriving with its job to do counts nothing');
    note(instance, [ROOF]);
    assert(sent.join() === 'job-roof', `the roof on: /e/job-roof (${sent})`);
    note(instance, [ROOF, CHIMNEY, STONES[0], STONES[1]]);
    assert(sent.join() === 'job-roof,job-chimney', `the chimney: /e/job-chimney, and half a path counts nothing yet (${sent})`);
    note(instance, [ROOF, CHIMNEY, ...STONES]);
    assert(sent.at(-1) === 'job-path', 'all four stones: /e/job-path');
    const done = note(instance, [ROOF, CHIMNEY, ...STONES, ...BUSHES]);
    assert(done.done && sent.join() === 'job-roof,job-chimney,job-path,job-garden,job-publish-card',
        `the garden: /e/job-garden, and the card offering Publish (${sent})`);
    console.log('✓ each step counted as it is done, then the card offering Publish');

    // An undo takes the garden back, a redo finishes it again: nothing more.
    note(instance, [ROOF, CHIMNEY, ...STONES, ...BUSHES.slice(0, 3)]);
    note(instance, [ROOF, CHIMNEY, ...STONES, ...BUSHES]);
    assert(sent.length === 5, 'undo and redo count nothing more on the same page');
    console.log('✓ once a page load, however often a step is undone and redone');
}

// Steps done out of turn are each counted when done.
{
    const { instance, sent } = counter();
    note(instance, [...BUSHES]);
    assert(sent.join() === 'job-garden', `a garden planted before the roof is counted as the garden (${sent})`);
    console.log('✓ a step done out of turn counts as that step');
}

// Another ready-made build: no job, and the card offering Publish after a first brick.
{
    const { instance, sent } = counter();
    instance.noteStarterJob(null, starterCardStage({ job: null, placedCount: 0 }));
    assert(sent.length === 0, 'no job and no brick yet: nothing');
    instance.noteStarterJob(null, starterCardStage({ job: null, placedCount: 1 }));
    assert(sent.join() === 'job-publish-card' && starterCardStage({ job: null, placedCount: 1 }) === StarterCardStage.PUBLISH,
        `a first brick in a castle brings the card offering Publish (${sent})`);
    console.log('✓ the card offering Publish, after another ready-made build\'s first brick');
}

// Never counted when the visitor count is off, and nothing names the build.
{
    const { instance, sent } = counter(false);
    note(instance, [ROOF, CHIMNEY, ...STONES, ...BUSHES]);
    assert(sent.length === 0, 'not when the visitor count is turned off');
    const paths = Object.values(FunnelEvent).filter((event) => event.startsWith('job-'));
    assert(paths.join() === 'job-roof,job-chimney,job-path,job-garden,job-publish-card,job-card-hidden', `six fixed paths (${paths})`);
    console.log('✓ off when the count is off, and only fixed paths');
}
