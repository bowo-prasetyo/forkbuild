// The numbers each pillar aims for (docs/Pillars.md, "Measuring it"), read
// from the visitor counter's totals (core/app/VisitorCount.js, FunnelEvent): a
// target is met, missed, or not yet known while too few have been counted to
// say. The gate on new networks (docs/Pillars.md, "Networks: readers and
// writers") opens only when the building targets are both met.
//
// Pure: `counts` is { '/e/<event>': total } for one stretch of time (a week,
// as docs/launch/README.md reads them), and the same counts always give the
// same answer. scripts/launch-scorecard.mjs prints it.
import { FunnelEvent } from './VisitorCount.js';

const path = (event) => `/e/${event}`;

// The brick ranges, smallest first, with the lowest count each starts at.
export const BRICK_RANGES = Object.freeze([
    Object.freeze({ lowest: 0, path: path(FunnelEvent.PUBLISH_BRICKS_0) }),
    Object.freeze({ lowest: 1, path: path(FunnelEvent.PUBLISH_BRICKS_1) }),
    Object.freeze({ lowest: 10, path: path(FunnelEvent.PUBLISH_BRICKS_10) }),
    Object.freeze({ lowest: 50, path: path(FunnelEvent.PUBLISH_BRICKS_50) }),
    Object.freeze({ lowest: 200, path: path(FunnelEvent.PUBLISH_BRICKS_200) })
]);

// The same ranges for the bricks a build's builder placed or changed, its
// ready-made bricks left out (core/building/PlacedBricks.js).
export const PLACED_RANGES = Object.freeze([
    Object.freeze({ lowest: 0, path: path(FunnelEvent.PUBLISH_PLACED_0) }),
    Object.freeze({ lowest: 1, path: path(FunnelEvent.PUBLISH_PLACED_1) }),
    Object.freeze({ lowest: 10, path: path(FunnelEvent.PUBLISH_PLACED_10) }),
    Object.freeze({ lowest: 50, path: path(FunnelEvent.PUBLISH_PLACED_50) }),
    Object.freeze({ lowest: 200, path: path(FunnelEvent.PUBLISH_PLACED_200) })
]);

export const TARGET_STATUS = Object.freeze({
    MET: 'met',
    MISSED: 'missed',
    TOO_FEW: 'too-few'
});

// Each target: which pillar it answers for, what it measures (a ratio of two
// totals, or the median build's brick range), the value to reach, and the
// fewest the denominator must hold before the answer means anything.
export const LAUNCH_TARGETS = Object.freeze([
    Object.freeze({
        id: 'median-placed',
        pillar: 'building',
        question: 'Does the median published build hold 10 bricks its builder placed, not only ready-made ones?',
        kind: 'median-range',
        ranges: 'placed',
        target: 10,
        minimum: 50
    }),
    Object.freeze({
        id: 'median-build',
        pillar: 'building',
        question: 'Is the median published build a real build, not a first try (ready-made bricks included)?',
        kind: 'median-range',
        ranges: 'bricks',
        target: 10,
        minimum: 50
    }),
    Object.freeze({
        id: 'second-build',
        pillar: 'building',
        question: 'Do builders come back and publish a second build?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.SECOND_BUILD)],
        denominator: BRICK_RANGES.map((range) => range.path),
        target: 0.2,
        minimum: 50
    }),
    Object.freeze({
        id: 'opened-per-link',
        pillar: 'family',
        question: 'Is each shared link opened by someone, on average?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.OPENED_SHARED_LINK)],
        denominator: [path(FunnelEvent.SHARE_LINK)],
        target: 1,
        minimum: 20
    }),
    Object.freeze({
        id: 'copied-from-link',
        pillar: 'family',
        question: 'Do people who open a link make their own copy?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.REMIX_FROM_LINK)],
        denominator: [path(FunnelEvent.OPENED_SHARED_LINK)],
        target: 0.1,
        minimum: 50
    }),
    Object.freeze({
        id: 'remixes-published',
        pillar: 'family',
        question: 'Are published builds remixes of someone else\'s?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.REMIX_PUBLISHED)],
        denominator: BRICK_RANGES.map((range) => range.path),
        target: 0.15,
        minimum: 50
    }),
    Object.freeze({
        id: 'walk-joined',
        pillar: 'world',
        question: 'Does a "Walk here with me" link bring a friend?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.WALK_JOINED)],
        denominator: [path(FunnelEvent.WALK_LINK)],
        target: 0.5,
        minimum: 20
    }),
    Object.freeze({
        id: 'build-joined',
        pillar: 'world',
        question: 'Does a "Build with me" link bring a friend to build?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.BUILD_JOINED)],
        denominator: [path(FunnelEvent.BUILD_LINK)],
        target: 0.5,
        minimum: 20
    }),
    Object.freeze({
        id: 'published-together',
        pillar: 'world',
        question: 'Do builds made together get published, crediting everyone?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.PUBLISH_TOGETHER)],
        denominator: [path(FunnelEvent.BUILD_JOINED)],
        target: 0.3,
        minimum: 20
    }),
    Object.freeze({
        id: 'plaza-visits',
        pillar: 'world',
        question: 'Do challenge entrants walk the plaza to see each other\'s builds?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.PLAZA_VISIT)],
        denominator: [path(FunnelEvent.CHALLENGE_JOIN)],
        target: 0.25,
        minimum: 20
    }),
    Object.freeze({
        id: 'neighbours',
        pillar: 'world',
        question: 'Does World View show a visitor someone else\'s build, not just the ready-made village?',
        kind: 'ratio',
        numerator: [path(FunnelEvent.WORLD_NEIGHBOUR)],
        denominator: [path(FunnelEvent.WORLD_VISIT)],
        target: 0.5,
        minimum: 50
    })
]);

// The daily visit count's own path (core/app/VisitorCount.js): one hit a day per
// browser that opened ForkBuild.
export const DAILY_VISIT_PATH = '/';

// The side systems the owner kept (docs/Pillars.md, "The side systems"),
// watched rather than aimed at: how many visits use each, out of World View
// visits for the ones in World View and out of daily visits for the rest.
// Once enough visits are counted, one used by fewer than `reevaluateBelow`
// of them is flagged for the owner to look at again.
export const SIDE_SYSTEM_STATUS = Object.freeze({
    USED: 'used',
    RARELY_USED: 'rarely-used',
    TOO_FEW: 'too-few'
});

const worldVisits = [path(FunnelEvent.WORLD_VISIT)];
const dailyVisits = [DAILY_VISIT_PATH];
export const SIDE_SYSTEMS = Object.freeze([
    Object.freeze({ id: 'swimming', question: 'Do visitors swim?', numerator: [path(FunnelEvent.SWAM)], denominator: worldVisits, minimum: 50, reevaluateBelow: 0.02 }),
    Object.freeze({ id: 'catching', question: 'Do visitors catch animals?', numerator: [path(FunnelEvent.ANIMAL_CAUGHT)], denominator: worldVisits, minimum: 50, reevaluateBelow: 0.02 }),
    Object.freeze({ id: 'decorating', question: 'Do visitors decorate a build with an animal?', numerator: [path(FunnelEvent.ANIMAL_DECORATED)], denominator: worldVisits, minimum: 50, reevaluateBelow: 0.02 }),
    Object.freeze({ id: 'inventory', question: 'Do visitors carry things (an animal, a stored vehicle)?', numerator: [path(FunnelEvent.INVENTORY_USED)], denominator: worldVisits, minimum: 50, reevaluateBelow: 0.02 }),
    Object.freeze({ id: 'chat', question: 'Do visitors send chat messages?', numerator: [path(FunnelEvent.CHAT_SENT)], denominator: dailyVisits, minimum: 100, reevaluateBelow: 0.02 }),
    Object.freeze({ id: 'voice', question: 'Do visitors make or answer voice calls?', numerator: [path(FunnelEvent.VOICE_CALL)], denominator: dailyVisits, minimum: 100, reevaluateBelow: 0.02 }),
    Object.freeze({ id: 'lobby', question: 'Do visitors join a public lobby?', numerator: [path(FunnelEvent.LOBBY_JOINED)], denominator: dailyVisits, minimum: 100, reevaluateBelow: 0.02 })
]);

// One side system against `counts`: { id, question, value, sample, minimum,
// reevaluateBelow, status }, `value` the share of visits that used it.
export function evaluateSideSystem(system, counts) {
    const sample = total(counts, system.denominator);
    const value = sample > 0 ? total(counts, system.numerator) / sample : null;
    const status = sample < system.minimum || value === null
        ? SIDE_SYSTEM_STATUS.TOO_FEW
        : (value < system.reevaluateBelow ? SIDE_SYSTEM_STATUS.RARELY_USED : SIDE_SYSTEM_STATUS.USED);
    return Object.freeze({
        id: system.id,
        question: system.question,
        value,
        sample,
        minimum: system.minimum,
        reevaluateBelow: system.reevaluateBelow,
        status
    });
}

export function evaluateSideSystems(counts) {
    return SIDE_SYSTEMS.map((system) => evaluateSideSystem(system, counts));
}

// The first steps between arriving and publishing (core/app/VisitorCount.js,
// EDITOR_OPEN, STARTER_OPEN, EDITOR_EDIT, the JOB_ steps, PUBLISH_START),
// watched rather than aimed at, in
// the order a newcomer takes them: each step's total, and its share of the
// daily visits, says where visitors stop. The three Editor steps are counted
// once a page load and the daily count once a day, so a share can pass 100%
// when visitors come back the same day; the last step, the builds published
// for the first time, is the brick ranges' total.
export const FIRST_STEPS = Object.freeze([
    Object.freeze({ id: 'editor', question: 'Do visitors open the Editor?', paths: Object.freeze([path(FunnelEvent.EDITOR_OPEN)]) }),
    Object.freeze({ id: 'ready-made', question: 'Do they open a ready-made build from Home or a challenge?', paths: Object.freeze([path(FunnelEvent.STARTER_OPEN)]) }),
    Object.freeze({ id: 'edit', question: 'Do they make an edit?', paths: Object.freeze([path(FunnelEvent.EDITOR_EDIT)]) }),
    // Try it now's job, step by step, then the card offering Publish.
    Object.freeze({ id: 'job-roof', question: 'Do they put the House\'s roof on?', paths: Object.freeze([path(FunnelEvent.JOB_ROOF)]) }),
    Object.freeze({ id: 'job-chimney', question: 'Do they add the chimney?', paths: Object.freeze([path(FunnelEvent.JOB_CHIMNEY)]) }),
    Object.freeze({ id: 'job-path', question: 'Do they lay the path?', paths: Object.freeze([path(FunnelEvent.JOB_PATH)]) }),
    Object.freeze({ id: 'job-garden', question: 'Do they plant the garden?', paths: Object.freeze([path(FunnelEvent.JOB_GARDEN)]) }),
    Object.freeze({ id: 'publish-card', question: 'Do they reach the card that offers Publish?', paths: Object.freeze([path(FunnelEvent.JOB_PUBLISH_CARD)]) }),
    Object.freeze({ id: 'publish-start', question: 'Do they press Publish?', paths: Object.freeze([path(FunnelEvent.PUBLISH_START)]) }),
    Object.freeze({ id: 'publish', question: 'Do they publish a build?', paths: Object.freeze(BRICK_RANGES.map((range) => range.path)) })
]);

// Each first step against `counts`: { id, question, count, visits, share },
// `share` null when no daily visits were counted.
export function evaluateFirstSteps(counts) {
    const visits = total(counts, [DAILY_VISIT_PATH]);
    return FIRST_STEPS.map((step) => {
        const count = total(counts, step.paths);
        return Object.freeze({ id: step.id, question: step.question, count, visits, share: visits > 0 ? count / visits : null });
    });
}

// The targets that must all be met before a new network or chain joins: the
// bricks builders placed themselves, so a ready-made build published
// untouched never opens it.
export const NETWORK_GATE_TARGETS = Object.freeze(['median-placed', 'second-build']);

function total(counts, paths) {
    return paths.reduce((sum, key) => {
        const value = Number(counts && counts[key]);
        return sum + (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
    }, 0);
}

// The lowest brick count of the range holding the median published build,
// and how many builds were published; the median is null with none.
export function medianBrickRange(counts) {
    return medianRange(counts, BRICK_RANGES);
}

// The same, for the bricks builders placed themselves.
export function medianPlacedRange(counts) {
    return medianRange(counts, PLACED_RANGES);
}

function medianRange(counts, ranges) {
    const totals = ranges.map((range) => total(counts, [range.path]));
    const builds = totals.reduce((sum, value) => sum + value, 0);
    if (builds === 0) return { median: null, builds };
    // The middle build in size order (the lower middle for an even count).
    const middle = Math.ceil(builds / 2);
    let seen = 0;
    for (let index = 0; index < ranges.length; index += 1) {
        seen += totals[index];
        if (seen >= middle) return { median: ranges[index].lowest, builds };
    }
    return { median: ranges[ranges.length - 1].lowest, builds };
}

// One target against `counts`: { id, pillar, question, value, target,
// sample, minimum, status }. `value` is the ratio, or the median range's
// lowest brick count; `sample` is the denominator (builds, links, joins).
export function evaluateTarget(target, counts) {
    let value;
    let sample;
    if (target.kind === 'median-range') {
        const { median, builds } = target.ranges === 'placed' ? medianPlacedRange(counts) : medianBrickRange(counts);
        value = median;
        sample = builds;
    } else {
        sample = total(counts, target.denominator);
        value = sample > 0 ? total(counts, target.numerator) / sample : null;
    }
    const status = sample < target.minimum || value === null
        ? TARGET_STATUS.TOO_FEW
        : (value >= target.target ? TARGET_STATUS.MET : TARGET_STATUS.MISSED);
    return Object.freeze({
        id: target.id,
        pillar: target.pillar,
        question: target.question,
        kind: target.kind,
        value,
        target: target.target,
        sample,
        minimum: target.minimum,
        status
    });
}

// Every target, and the gate: { results, gate } where gate is 'open' (every
// gate target met), 'closed' (one missed) or 'unknown' (one not yet known).
export function evaluateLaunchTargets(counts) {
    const results = LAUNCH_TARGETS.map((target) => evaluateTarget(target, counts));
    const gating = results.filter((result) => NETWORK_GATE_TARGETS.includes(result.id));
    const gate = gating.some((result) => result.status === TARGET_STATUS.MISSED)
        ? 'closed'
        : (gating.every((result) => result.status === TARGET_STATUS.MET) ? 'open' : 'unknown');
    return { results, gate };
}

// Counts from the forms a person is likely to have: a JSON object of
// { path: total }; GoatCounter's CSV export, one row per hit with a "Path"
// column (counted per path); or plain lines of "path total" or "path,total".
// Only funnel paths (/e/...) and the daily visit count (/) are kept.
export function parseCounts(text) {
    const source = String(text || '').trim();
    const counts = {};
    const add = (key, amount) => {
        const name = String(key || '').trim().replace(/^"|"$/g, '');
        if ((!name.startsWith('/e/') && name !== DAILY_VISIT_PATH) || !Number.isFinite(amount) || amount < 0) return;
        counts[name] = (counts[name] || 0) + amount;
    };
    if (!source) return counts;
    if (source.startsWith('{')) {
        const parsed = JSON.parse(source);
        for (const [key, value] of Object.entries(parsed)) add(key, Number(value));
        return counts;
    }
    const lines = source.split(/\r?\n/).filter((line) => line.trim());
    const header = lines[0].split(',').map((cell) => cell.trim().replace(/^"|"$/g, '').toLowerCase());
    const pathColumn = header.indexOf('path');
    if (pathColumn >= 0) {
        for (const line of lines.slice(1)) add(splitCsv(line)[pathColumn], 1);
        return counts;
    }
    for (const line of lines) {
        const [key, value] = line.trim().split(/[\s,]+/);
        add(key, Number(value));
    }
    return counts;
}

// One CSV line's cells, honouring quotes.
function splitCsv(line) {
    const cells = [];
    let cell = '';
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
        const char = line[index];
        if (char === '"') {
            if (quoted && line[index + 1] === '"') {
                cell += '"';
                index += 1;
            } else {
                quoted = !quoted;
            }
        } else if (char === ',' && !quoted) {
            cells.push(cell);
            cell = '';
        } else {
            cell += char;
        }
    }
    cells.push(cell);
    return cells;
}
