import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import BuildLibraryPreview from './BuildLibraryPreview.js';
import StructureLibraryCard from './StructureLibraryCard.js';
import VillagePaletteSwatches from './VillagePaletteSwatches.js';
import { sortStructures, STRUCTURE_SORT_OPTIONS } from '../../core/building/sortStructures.js';
import { toCssHex, fromCssHex } from '../../core/building/ColorHex.js';
import { sortOptionsByLabel } from '../../utils/sortOptionsByLabel.js';
import { normalizeQuery, searchLibrary, textMatches } from '../../core/library/LibrarySearch.js';
import { libraryCategoryName, libraryItemDescription, libraryItemName, libraryItemWords, librarySearchIgnoredWords } from '../i18n/libraryText.js';
import { formatNumber, readingArrowKey, t } from '../i18n/i18n.js';
import { brickSizeLabel } from '../../core/building/BrickSize.js';

// Exported (not just module-local) so tests/BuildLibraryUX.test.js can
// exercise the actual matching rule directly. matches() is search's first
// rule on its own: the text typed, inside an item's text. What the panel
// shows comes from core/library/LibrarySearch.js's searchLibrary(), which
// falls back to finding an item's own words in what was typed when that
// rule finds nothing.
export function normalize(query) {
    return normalizeQuery(query);
}

export function matches(query, ...fields) {
    return textMatches(query, fields);
}

// 0.6.4 — Blueprint Discovery, Search & Library Organization. Pure,
// headlessly-testable helper (same convention as matches()/normalize()
// above) that builds the "All (27) / Architecture (8) / ..." category
// filter options from whatever category groups are CURRENTLY VISIBLE —
// i.e. after search and the Built-in/My Structures tab already
// narrowed things down, but before the category filter itself is
// applied — so the option list and every count describe what search
// actually turned up, never a stale, library-wide total. Accepts any
// number of [{ category, structures }] group arrays (built-in, then
// personal) and preserves first-seen order across all of them, the
// same "first category to appear wins its position" rule
// core/building/groupStructuresByCategory.js already established for a single
// source, extended here to a vocabulary spanning two.
export function buildCategoryOptions(...groupsLists) {
    const order = [];
    const counts = new Map();
    for (const groups of groupsLists) {
        for (const group of groups) {
            if (!counts.has(group.category)) {
                counts.set(group.category, 0);
                order.push(group.category);
            }
            counts.set(group.category, counts.get(group.category) + group.structures.length);
        }
    }
    const options = order.map((category) => ({ category, count: counts.get(category) }));
    const total = options.reduce((sum, option) => sum + option.count, 0);
    return { total, options };
}

// The brick registry's own categories give most bricks a heading to
// themselves, so the palette shows them in a few broader sections
// instead. Display only: BrickDefinition.category is left alone. The
// section names here are ids; brickSectionName() shows them.
const BRICK_SECTIONS = ['Basic', 'Structure', 'Roofs & Stairs', 'Openings', 'Details', 'Nature'];
const BRICK_SECTION_BY_CATEGORY = {
    primitive: 'Basic',
    structural: 'Basic',
    wall: 'Structure',
    floor: 'Structure',
    column: 'Structure',
    beam: 'Structure',
    roof: 'Roofs & Stairs',
    stairs: 'Roofs & Stairs',
    arch: 'Openings',
    window: 'Openings',
    door: 'Openings',
    decorative: 'Details',
    nature: 'Nature'
};
const OPENING_TAGS = new Set(['window', 'door', 'opening']);

const BRICK_SECTION_KEYS = {
    Basic: 'buildLibrary.section.basic',
    Structure: 'buildLibrary.section.structure',
    'Roofs & Stairs': 'buildLibrary.section.roofsAndStairs',
    Openings: 'buildLibrary.section.openings',
    Details: 'buildLibrary.section.details',
    Nature: 'buildLibrary.section.nature'
};

// A section's heading; a category without a section of its own is named as
// a library category.
function brickSectionName(section) {
    return BRICK_SECTION_KEYS[section] ? t(BRICK_SECTION_KEYS[section]) : libraryCategoryName(section);
}

function brickSectionFor(definition) {
    if ((definition.tags || []).some((tag) => OPENING_TAGS.has(tag))) {
        return 'Openings';
    }
    return BRICK_SECTION_BY_CATEGORY[definition.category] || definition.category;
}

// What search looks in for a brick and a structure (rule 1), and the
// words it counts (rule 2); see core/library/LibrarySearch.js.
export const BRICK_SEARCH = {
    text: (definition) => [libraryItemName(definition), definition.name, definition.category, brickSectionFor(definition), definition.tags.join(' '), ...libraryItemWords(definition)],
    words: (definition) => [libraryItemName(definition), definition.name, ...definition.tags, ...libraryItemWords(definition)]
};
export const STRUCTURE_SEARCH = {
    text: (structure) => [libraryItemName(structure), structure.name, structure.category, structure.tags.join(' '), libraryItemDescription(structure), structure.description, ...libraryItemWords(structure)],
    words: (structure) => [libraryItemName(structure), structure.name, ...structure.tags, ...libraryItemWords(structure)]
};

// The ids of the items `query` finds among `items`, which may hold the same
// item more than once (a structure both pinned and recent).
export function foundIds(query, items, rules, ignoredWords) {
    const unique = [...new Map(items.map((item) => [item.id, item])).values()];
    return new Set(searchLibrary(query, unique, { ...rules, ignoredWords }).map((item) => item.id));
}

// Keyboard moves in the brick grid: which tile `key` goes to from `id`, the
// tiles being `groups` of ids, each section a grid `columns` wide. Left and
// Right step along every tile in order (`key` is in reading order: a
// right-to-left page swaps them first, with readingArrowKey()); Up and Down
// keep the column, crossing into the section above or below; Home and End go
// to the first and last.
// Null for any other key; `id` itself where there is nowhere to go.
export function gridNeighbor(groups, id, key, columns = 2) {
    const sections = groups.filter((ids) => ids.length > 0);
    const flat = sections.flat();
    const at = flat.indexOf(id);
    if (at < 0) return flat[0] ?? null;
    if (key === 'Home') return flat[0];
    if (key === 'End') return flat[flat.length - 1];
    if (key === 'ArrowLeft') return flat[Math.max(0, at - 1)];
    if (key === 'ArrowRight') return flat[Math.min(flat.length - 1, at + 1)];
    if (key !== 'ArrowUp' && key !== 'ArrowDown') return null;
    const g = sections.findIndex((ids) => ids.includes(id));
    const ids = sections[g];
    const i = ids.indexOf(id);
    const column = i % columns;
    if (key === 'ArrowDown') {
        if (i + columns < ids.length) return ids[i + columns];
        // A last row shorter than this column: its last tile.
        if (Math.floor(i / columns) < Math.floor((ids.length - 1) / columns)) return ids[ids.length - 1];
        const next = sections[g + 1];
        return next ? next[Math.min(column, next.length - 1)] : id;
    }
    if (i - columns >= 0) return ids[i - columns];
    const previous = sections[g - 1];
    if (!previous) return id;
    const lastRow = Math.floor((previous.length - 1) / columns) * columns;
    return previous[Math.min(lastRow + column, previous.length - 1)];
}

// Regroups [{ category, definitions }] into display sections, known
// sections first in BRICK_SECTIONS order, then any unmapped category in
// the order it first appears. Keeps registry order within a section.
export function groupBricksForDisplay(groups) {
    const bySection = new Map();
    for (const group of groups) {
        for (const definition of group.definitions) {
            const section = brickSectionFor(definition);
            if (!bySection.has(section)) {
                bySection.set(section, []);
            }
            bySection.get(section).push(definition);
        }
    }
    const known = BRICK_SECTIONS.filter((section) => bySection.has(section));
    const others = [...bySection.keys()].filter((section) => !BRICK_SECTIONS.includes(section));
    return [...known, ...others].map((category) => ({ category, definitions: bySection.get(category) }));
}

// 0.2.84 — Building Library & Palette UX. Replaces the Editor sidebar's
// two previously-unrelated panels (ui/components/Sidebar.js wrapping
// BrickPalette, and ui/components/StructureLibraryPanel.js) with one
// "Build Library": a Bricks/Structures tab switcher over the exact same
// underlying data those two panels already rendered, plus what a
// vocabulary of 15 bricks across 12 categories and 6 structures across
// 4 categories newly needs to stay browsable — category grouping for
// BOTH (StructureRegistry#groupByCategory() is new in 0.2.84 for
// exactly this; BrickRegistry's own has existed since 0.2.80), a
// same-tab text search, and a small rendered preview per entry (via
// application/editor/LibraryPreviewService.js, reusing the exact mesh
// pipeline every brick/structure already renders with — never a
// second, hand-drawn icon set).
//
// 0.4.5 — Unified Build Placement. Bricks and Structures are both
// buildable items; their difference is content size, not placement
// interaction — see docs/Principles.md, "Buildable Things Share One
// Placement Experience." Clicking a structure entry ANYWHERE on its
// card now does exactly what clicking a brick entry already did: it
// emits 'place-structure' and the Editor enters a Place lifecycle
// (preview, transform, validate, commit) — no separate "Copy Into
// Document" button to find first. Fork As New Document is a real,
// deliberately different operation (a content operation, not a
// placement one — see "Copying Composes A Blueprint; Forking Creates
// One (0.4.0)") and stays available, just moved into a small secondary
// "⋮" menu alongside Rename/Remove (personal structures only) so it
// never competes with Place for the primary click target. Nothing
// downstream of the click changes: 'place-structure' still reaches
// EditorSession.beginStructureComposition() → StructureCompositionTool
// → CopyStructureIntoDocumentUseCase, the exact path 0.4.0/0.4.1 already
// built — this milestone renames and rearranges the UI boundary only,
// per docs/Principles.md's own "healthy separation" between user intent
// and mutation semantics.
//
// 0.4.3 — Personal Blueprint Library. `personalStructureGroups` renders
// as its own "My Structures" section below the built-in groups above —
// same [{ category, structures }] shape, same
// filteredStructureGroups-style search, same BuildLibraryPreview, same
// Place/Fork actions (a personal Structure composes and forks through
// the exact same EditorSession methods a built-in one does — nothing
// about where a Structure is stored changes what can be done with it).
// The only NEW actions live here: Rename (emits
// 'rename-personal-structure') and Remove (emits
// 'remove-personal-structure'), since only the user's own library
// content can be renamed or deleted — Village stays read-only, exactly
// as it always has. Both live in the same secondary "⋮" menu as Fork.
//
// 0.4.6 — Blueprint Sharing & Exchange. "My Structures" is no longer
// device-bound: a personal Structure's "⋮" menu gains Export Blueprint
// (emits 'export-personal-structure', same one-Structure-in shape as
// Fork/Rename/Remove), and the section's own header gains an Import
// Blueprint button — a library-level action, not a per-card one, so it
// lives beside the "My Structures" title instead of inside any single
// card's menu. What crosses the emit boundary here is deliberately raw
// file TEXT, not a parsed/validated package or a Structure — this panel
// finds and asks for things, same as every other emit in this file; it
// is application/blueprint/BlueprintImportValidator.js and
// application/blueprint/ImportBlueprintUseCase.js (via
// application/editor/EditorSession.js#importBlueprint(), called from
// ui/views/EditorView.js) that actually parse, validate, and construct.
//
// 0.6.3 — Blueprint Authoring & Versioning UX. Every card's "⋮" menu
// gains an "Info" entry (opens ui/components/StructureInfoPanel.js,
// read-only, both built-in and personal). A built-in card's menu also
// gains "Fork to My Structures" (application/editor/ForkStructureToLibraryUseCase.js
// — a Structure fork, never a Document fork; see that class's own
// header on the distinction from Fork As New Document above) and
// "Export Blueprint" (application/blueprint/ExportBlueprintUseCase.js is generic
// over any Structure, so a built-in one can leave the device as a
// portable file exactly like a personal one already could). Nothing
// about a personal Structure's own menu changes.
//
// 0.6.4 — Blueprint Discovery, Search & Library Organization. What was
// still missing wasn't another editing primitive — it was that a
// library of dozens of blueprints has no way to stay browsable by
// anything other than scrolling. This milestone makes the existing
// metadata (name, category, description) actually work for the user:
//
//   - Search (matches(), unchanged) now also checks `description`, not
//     only name/category/tags.
//   - A Built-in / My Structures / All source tab — three ordinary
//     local `ref`s, never a duplicated copy of either library's data
//     (see docs/Principles.md, "Sorting Is Presentation, Never
//     Identity (0.6.4)").
//   - A category filter dropdown, its options and counts DERIVED from
//     whatever search+source already narrowed down to
//     (buildCategoryOptions(), above) — `category` stays an ordinary
//     string on Structure itself; no hard-coded taxonomy is added
//     anywhere in core/.
//   - A sort dropdown (core/building/sortStructures.js) — presentation-only
//     ordering, applied within each rendered category group; a
//     Structure's id/serialized form never changes based on how the
//     library happens to be sorted right now.
//   - A "Recent" section, resolved by the caller (ui/views/EditorView.js)
//     from application/editor/LibraryUsageHistoryStore.js's own local usage
//     history — never a field on Structure, never part of a blueprint
//     export.
//
// The three previously-triplicated card templates (built-in group,
// personal group, and now Recent) are one component,
// ui/components/StructureLibraryCard.js, parameterized by `source` —
// extracted here rather than a fourth copy-pasted block.
export default {
    name: 'BuildLibraryPanel',
    components: { BuildLibraryPreview, StructureLibraryCard, VillagePaletteSwatches },
    props: {
        paletteUseCase: {
            type: Object,
            required: true
        },
        // Bricks are selected: the Selection card has the colours that paint
        // them, so the colour for new bricks steps aside rather than sit
        // there looking like the same control (finding P1-2 of
        // docs/reviews/EditorUsability-2026-10-29.md).
        selectionActive: {
            type: Boolean,
            default: false
        },
        // Ordered [{ category, structures }] — see
        // core/building/StructureRegistry.js#groupByCategory(). Read once by the
        // caller (a registry's contents never change at runtime, the
        // same reasoning BrickPalette's own `groups` already applied),
        // so this panel takes the already-grouped result rather than a
        // registry it would have to import core/ to group itself.
        structureGroups: {
            type: Array,
            required: true
        },
        // Same shape as structureGroups, sourced from
        // application/editor/LocalStructureLibraryStore.js#groupByCategory()
        // instead of the built-in StructureRegistry — unlike
        // structureGroups, this DOES change at runtime (saving, renaming,
        // or removing a personal Structure), so the caller re-supplies a
        // fresh array after every such change rather than this panel
        // ever mutating or caching it.
        personalStructureGroups: {
            type: Array,
            default: () => []
        },
        previewService: {
            type: Object,
            default: null
        },
        // 0.6.4 — the brick registry, needed only for the 'footprint'/
        // 'height' sort keys (core/building/sortStructures.js delegates to
        // core/world/SpatialBounds.js#fromBricks(), same as
        // ui/components/StructureInfoPanel.js already does). Optional —
        // sorting degrades gracefully (a 1x1x1-per-brick estimate)
        // without one; see sortStructures()'s own header.
        registry: {
            type: Object,
            default: null
        },
        // 0.6.4 — { [structureId]: savedAt } for personal Structures
        // only (application/editor/LocalStructureLibraryStore.js#getSavedAtById()),
        // consulted solely by the 'recent' sort key. A built-in
        // Structure never appears in this map — see
        // core/building/sortStructures.js's own header on why that's correct.
        personalSavedAtById: {
            type: Object,
            default: () => ({})
        },
        // 0.6.4 — [{ structure, source }], most-recently-used first,
        // already resolved against BOTH libraries by the caller (which
        // already knows how to tell a built-in Structure from a
        // personal one — see ui/views/EditorView.js#inspectStructure()).
        // This panel never reaches into
        // application/editor/LibraryUsageHistoryStore.js itself, and never
        // decides what counts as "used" — see that store's own header.
        recentStructures: {
            type: Array,
            default: () => []
        },
        // Ready-made structures to keep at the top of Structures, under
        // `pinnedTitle`: the week's ideas when a build joins the challenge
        // from an empty plot (ui/views/EditorView.js). Pinning them opens the
        // Structures tab.
        pinnedStructures: {
            type: Array,
            default: () => []
        },
        pinnedTitle: {
            type: String,
            default: ''
        },
        // The name of the structure just removed from My Structures while Undo
        // is offered; '' when nothing is.
        removedStructureName: {
            type: String,
            default: ''
        },
        // { definitionId: '3' }: the number key that chooses each recent
        // brick (core/building/BrickSlots.js), shown on its tile.
        brickKeys: {
            type: Object,
            default: () => ({})
        }
    },
    emits: [
        'place', 'fork', 'place-structure', 'rename-personal-structure', 'remove-personal-structure', 'undo-remove-personal-structure',
        // 0.4.6 — Blueprint Sharing & Exchange. 'export-personal-structure'
        // mirrors 'fork'/'rename-personal-structure'/'remove-personal-structure'
        // exactly — one Structure in, no return value expected, the caller
        // (ui/views/EditorView.js) owns turning it into an actual download.
        // 'import-blueprint' is different in kind: it isn't per-item, so it
        // carries the raw file text read here rather than a Structure — the
        // caller owns parsing/validating/persisting it, same "this panel
        // finds and asks for things, it never decides what they mean" rule
        // this file's own header states.
        'export-personal-structure', 'import-blueprint', 'export-all-personal-structures',
        // 0.6.3 — Blueprint Authoring & Versioning UX. 'inspect-structure'
        // (any card's "⋮" menu, both built-in and personal — see
        // ui/components/StructureInfoPanel.js) and 'fork-to-library' (a
        // BUILT-IN card only — "Village Hall" -> a brand-new, independent
        // personal Structure, never a Document; see
        // application/editor/ForkStructureToLibraryUseCase.js's own header on how
        // this differs from 'fork'/"Fork As New Document" above) both
        // carry exactly one Structure, same shape as every other per-item
        // emit in this file.
        'inspect-structure', 'fork-to-library'
    ],
    setup(props, { emit }) {
        // Width × depth × height, in grid units (core/building/BrickSize.js).
        const brickSize = (definition) => brickSizeLabel(definition, (value) => formatNumber(value, { maximumFractionDigits: 2 }));
        const activeTab = ref('bricks');
        const query = ref('');
        // 0.4.5 — Unified Build Placement. Which structure's secondary
        // "⋮" menu (Fork, Rename, Remove) is currently open — at most
        // one at a time, closed by picking any action, switching tabs,
        // or clicking anywhere else in the panel.
        const openMenuId = ref(null);

        // 0.6.4 — Blueprint Discovery, Search & Library Organization.
        // Three ordinary local refs — never a duplicated copy of either
        // library's own data (see this file's own 0.6.4 header).
        const sourceFilter = ref('all'); // 'all' | 'built-in' | 'personal'
        const categoryFilter = ref('all');
        const sortKey = ref('name');
        const sortOptions = STRUCTURE_SORT_OPTIONS;

        const brickGroups = ref(props.paletteUseCase.getGroupedDefinitions());
        const selectedDefinitionId = ref(props.paletteUseCase.getSelectedDefinitionId());
        // Choose Your Brick Color — the color chosen for the NEXT
        // placements of the active brick type (null = "use its own
        // default"). Mirrors selectedDefinitionId's own "ref synced from
        // PaletteUseCase, refreshed on ACTIVE_BRICK_CHANGED" shape.
        const activeColor = ref(props.paletteUseCase.getActiveColor());
        let unsubscribe = null;
        let unsubscribeColor = null;

        const selectedDefinition = computed(() => {
            for (const group of brickGroups.value) {
                const found = group.definitions.find((definition) => definition.id === selectedDefinitionId.value);
                if (found) {
                    return found;
                }
            }
            return null;
        });

        const activeColorCss = computed(() => toCssHex(
            activeColor.value !== null
                ? activeColor.value
                : (selectedDefinition.value ? selectedDefinition.value.color : 0x4caf7d)
        ));

        function chooseColor(color) {
            props.paletteUseCase.setActiveColor(color);
            activeColor.value = color;
        }

        function onColorChange(event) {
            chooseColor(fromCssHex(event.target.value));
        }

        // The language doesn't change while the app runs (ui/i18n/i18n.js).
        const ignoredWords = librarySearchIgnoredWords();

        const foundBrickIds = computed(() => foundIds(
            query.value, brickGroups.value.flatMap((group) => group.definitions), BRICK_SEARCH, ignoredWords));

        const filteredBrickGroups = computed(() => {
            const found = foundBrickIds.value;
            return groupBricksForDisplay(brickGroups.value)
                .map((group) => ({
                    category: group.category,
                    definitions: group.definitions.filter((definition) => found.has(definition.id))
                }))
                .filter((group) => group.definitions.length > 0);
        });

        // 0.6.4 — search-only pass (now also checking `description`),
        // independent of the source tab and category filter below. This
        // is exactly what buildCategoryOptions() counts, so picking one
        // category from the dropdown never changes any OTHER category's
        // own displayed count.
        //
        // Every list on the Structures tab is searched together, so when
        // search falls back to counting words (core/library/LibrarySearch.js)
        // the best matches are the best across all of them.
        const foundStructureIds = computed(() => foundIds(query.value, [
            ...props.structureGroups.flatMap((group) => group.structures),
            ...(props.personalStructureGroups || []).flatMap((group) => group.structures),
            ...(props.recentStructures || []).map(({ structure }) => structure),
            ...(props.pinnedStructures || [])
        ], STRUCTURE_SEARCH, ignoredWords));

        const searchedStructureGroups = computed(() => {
            const found = foundStructureIds.value;
            return props.structureGroups
                .map((group) => ({
                    category: group.category,
                    structures: group.structures.filter((structure) => found.has(structure.id))
                }))
                .filter((group) => group.structures.length > 0);
        });

        // 0.4.3 — Personal Blueprint Library. Same filtering rule as
        // searchedStructureGroups above, applied to the caller's own
        // personalStructureGroups prop instead — one shared query box,
        // one shared search, for both the built-in and personal halves of
        // the Structures tab.
        const searchedPersonalStructureGroups = computed(() => {
            const found = foundStructureIds.value;
            return (props.personalStructureGroups || [])
                .map((group) => ({
                    category: group.category,
                    structures: group.structures.filter((structure) => found.has(structure.id))
                }))
                .filter((group) => group.structures.length > 0);
        });

        // 0.6.4 — the Built-in/My Structures/All tabs decide which of
        // the two searched lists above even reach the category filter
        // and card rendering below; picking 'personal' empties the
        // built-in contribution entirely (and vice versa) rather than
        // rendering an empty section.
        const sourceFilteredBuiltIn = computed(() =>
            sourceFilter.value === 'personal' ? [] : searchedStructureGroups.value);
        const sourceFilteredPersonal = computed(() =>
            sourceFilter.value === 'built-in' ? [] : searchedPersonalStructureGroups.value);

        // The category filter lists categories alphabetically, after "All" —
        // display order only; the groups below keep their registry order.
        const categoryOptions = computed(() => {
            const { total, options } = buildCategoryOptions(sourceFilteredBuiltIn.value, sourceFilteredPersonal.value);
            return { total, options: sortOptionsByLabel(options, (option) => libraryCategoryName(option.category)) };
        });

        // 0.6.4 — narrows to the selected category (if any), then sorts
        // WITHIN each remaining group — sorting never merges categories
        // into one flat list, it only reorders inside the grouping that
        // already existed.
        function applyCategoryAndSort(groups) {
            const narrowed = categoryFilter.value === 'all'
                ? groups
                : groups.filter((group) => group.category === categoryFilter.value);
            return narrowed.map((group) => ({
                category: group.category,
                structures: sortStructures(group.structures, sortKey.value, {
                    registry: props.registry,
                    savedAtById: props.personalSavedAtById
                })
            }));
        }

        const filteredStructureGroups = computed(() => applyCategoryAndSort(sourceFilteredBuiltIn.value));
        const filteredPersonalStructureGroups = computed(() => applyCategoryAndSort(sourceFilteredPersonal.value));

        // 0.6.4 — "Recent" is filtered by the same search query as
        // everything else on this tab, but deliberately NOT by the
        // source tab or category filter: it answers "what did I just
        // use," not "what does the current browse filter show" — an
        // already-short list flickering in and out as someone browses
        // categories would defeat its own purpose.
        const filteredRecentStructures = computed(() => {
            const found = foundStructureIds.value;
            return (props.recentStructures || []).filter(({ structure }) => found.has(structure.id));
        });

        const filteredPinnedStructures = computed(() => {
            const found = foundStructureIds.value;
            return (props.pinnedStructures || []).filter((structure) => found.has(structure.id));
        });
        watch(() => props.pinnedStructures, (pinned) => {
            if (pinned && pinned.length > 0) activeTab.value = 'structures';
        }, { immediate: true });

        function setTab(tab) {
            activeTab.value = tab;
            query.value = '';
            openMenuId.value = null;
            sourceFilter.value = 'all';
            categoryFilter.value = 'all';
            sortKey.value = 'name';
        }

        function setSourceFilter(source) {
            sourceFilter.value = source;
            categoryFilter.value = 'all';
        }

        function selectBrick(definitionId) {
            props.paletteUseCase.selectDefinition(definitionId);
            emit('place', definitionId);
        }

        // 0.4.5 — Unified Build Placement. The structure card's PRIMARY
        // action — clicking anywhere on it, exactly like clicking a
        // brick — enters Place. Never called for a click that landed
        // inside the secondary menu (the menu's own wrapper stops that
        // click from bubbling here — see ui/components/StructureLibraryCard.js).
        function placeStructure(structure) {
            emit('place-structure', structure);
        }

        function toggleMenu(structureId) {
            openMenuId.value = openMenuId.value === structureId ? null : structureId;
        }

        function closeMenu() {
            openMenuId.value = null;
        }

        function forkStructure(structure) {
            emit('fork', structure);
            closeMenu();
        }

        // 0.4.3 — Personal Blueprint Library. Rename/Remove only ever
        // apply to a personal Structure — the built-in Village entries
        // never render these buttons at all (see
        // ui/components/StructureLibraryCard.js), so there's no separate
        // "is this one editable" check needed here.
        function renamePersonalStructure(structure) {
            emit('rename-personal-structure', structure);
            closeMenu();
        }

        function removePersonalStructure(structure) {
            emit('remove-personal-structure', structure);
            closeMenu();
        }

        // 0.4.6 — Blueprint Sharing & Exchange. Export only ever applies
        // to a personal Structure — same reasoning as Rename/Remove
        // above (a built-in Village entry never renders this button at
        // all — see ui/components/StructureLibraryCard.js), so there's
        // no separate "is this one exportable" check needed here either.
        function exportPersonalStructure(structure) {
            emit('export-personal-structure', structure);
            closeMenu();
        }

        // 0.6.3 — Blueprint Authoring & Versioning UX. Opens
        // ui/components/StructureInfoPanel.js for `structure` — a
        // built-in or a personal one, the panel itself is read-only
        // either way (see its own header). The caller decides which
        // library it came from; this panel doesn't need to know.
        function inspectStructure(structure) {
            emit('inspect-structure', structure);
            closeMenu();
        }

        // 0.6.3 — Blueprint Authoring & Versioning UX. Built-in cards
        // only (see ui/components/StructureLibraryCard.js) — "Village
        // Hall" becomes an independent entry in My Structures, with no
        // Document involved. See application/editor/ForkStructureToLibraryUseCase.js's
        // own header on how this differs from Fork As New Document.
        function forkToLibrary(structure) {
            emit('fork-to-library', structure);
            closeMenu();
        }

        // Import is a library-level action, not a per-structure one, so
        // it lives beside "My Structures" own title rather than inside
        // any one card's menu — clicking it just opens the OS file
        // picker via the hidden input below, exactly the same
        // <input type="file"> + FileReader shape
        // ui/views/IdentityManagementView.js's own portable-identity
        // import already established one domain over.
        const importFileInput = ref(null);
        function triggerImportBlueprint() {
            if (importFileInput.value) {
                importFileInput.value.click();
            }
        }
        function onImportBlueprintFileChosen(event) {
            const file = event.target.files && event.target.files[0];
            event.target.value = ''; // allow re-choosing the same file later
            if (!file) {
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                emit('import-blueprint', String(reader.result || ''));
            };
            reader.readAsText(file);
        }

        onMounted(() => {
            unsubscribe = props.paletteUseCase.onActiveBrickChanged((definitionId) => {
                selectedDefinitionId.value = definitionId;
                // A different brick type was selected — its own default
                // color applies until the user picks one again, exactly
                // like ActiveBrickState's own reset (see its header).
                activeColor.value = null;
            });
            // A colour chosen elsewhere (Alt-click picking a brick from the
            // build, a starter job) shows here too.
            unsubscribeColor = props.paletteUseCase.onActiveColorChanged?.((color) => {
                activeColor.value = color;
            }) ?? null;
            // 0.4.5 — any click that reaches window (i.e. wasn't stopped
            // by the menu's own wrapper — see the template) closes an
            // open secondary menu, the same "click outside closes it"
            // convention CommandPalette's own dropdowns use.
            window.addEventListener('click', closeMenu);
        });

        onBeforeUnmount(() => {
            if (unsubscribe) {
                unsubscribe();
            }
            if (unsubscribeColor) {
                unsubscribeColor();
            }
            window.removeEventListener('click', closeMenu);
        });

        // Keyboard (finding P1-7 of docs/reviews/EditorPlacementUX-2026-10-27.md):
        // each tile is a button, and one tile per tab is the Tab stop, the arrow
        // keys moving between them (a roving tabindex), so Tab doesn't walk
        // through every brick. The Tab stop is the tile last focused, else the
        // chosen brick, else the first one shown.
        const root = ref(null);
        // A removed card takes the focus with it; Undo takes it up, so the
        // keyboard can put the structure back at once.
        const undoButton = ref(null);
        watch(() => props.removedStructureName, (name) => {
            if (!name) return;
            const active = document.activeElement;
            if ((!active || active === document.body) && undoButton.value) undoButton.value.focus();
        }, { flush: 'post' });
        const brickFocusId = ref(null);
        const visibleBrickIds = computed(() => filteredBrickGroups.value.map((group) => group.definitions.map((definition) => definition.id)));
        const brickTabStopId = computed(() => {
            const shown = visibleBrickIds.value.flat();
            if (shown.includes(brickFocusId.value)) return brickFocusId.value;
            if (shown.includes(selectedDefinitionId.value)) return selectedDefinitionId.value;
            return shown[0] ?? null;
        });
        function focusTile(selector) {
            const tile = root.value ? root.value.querySelector(selector) : null;
            if (tile) tile.focus();
        }
        function focusBrick(id) {
            brickFocusId.value = id;
            focusTile(`[data-brick-id="${CSS.escape(id)}"]`);
        }
        function onBrickKeydown(event, id) {
            const target = gridNeighbor(visibleBrickIds.value, id, readingArrowKey(event.key));
            if (target === null) return;
            event.preventDefault();
            focusBrick(target);
        }

        // Structure cards, in the order they are shown, by the key each card
        // is told (a structure can show both pinned or recent and in its group).
        const structureFocusKey = ref(null);
        const visibleStructureKeys = computed(() => [
            ...filteredPinnedStructures.value.map((structure) => 'pinned-' + structure.id),
            ...filteredRecentStructures.value.map(({ structure }) => 'recent-' + structure.id),
            ...filteredStructureGroups.value.flatMap((group) => group.structures.map((structure) => structure.id)),
            ...(sourceFilter.value === 'built-in' ? [] : filteredPersonalStructureGroups.value.flatMap((group) => group.structures.map((structure) => structure.id)))
        ]);
        const structureTabStopKey = computed(() => {
            const shown = visibleStructureKeys.value;
            return shown.includes(structureFocusKey.value) ? structureFocusKey.value : (shown[0] ?? null);
        });
        function focusStructure(key) {
            structureFocusKey.value = key;
            focusTile(`[data-structure-key="${CSS.escape(key)}"]`);
        }
        function onStructureNavigate(key, direction) {
            const shown = visibleStructureKeys.value;
            const at = shown.indexOf(key);
            if (at < 0 || shown.length === 0) return;
            const next = {
                ArrowUp: shown[Math.max(0, at - 1)],
                ArrowDown: shown[Math.min(shown.length - 1, at + 1)],
                Home: shown[0],
                End: shown[shown.length - 1]
            }[direction];
            if (next) focusStructure(next);
        }

        // Down from the search box goes to the first tile it found.
        function focusFirstResult() {
            if (activeTab.value === 'bricks') {
                const first = visibleBrickIds.value.flat()[0];
                if (first) focusBrick(first);
            } else {
                const first = visibleStructureKeys.value[0];
                if (first) focusStructure(first);
            }
        }

        const hasPersonalStructures = computed(() => (props.personalStructureGroups || []).some((group) => group.structures.length > 0));

        return {
            t, libraryItemName, libraryItemDescription, libraryCategoryName, brickSectionName, brickSize,
            root, brickFocusId, brickTabStopId, onBrickKeydown, structureFocusKey, structureTabStopKey, onStructureNavigate, focusFirstResult,
            hasPersonalStructures,
            activeTab,
            filteredPinnedStructures,
            query,
            selectedDefinitionId,
            activeColor,
            activeColorCss,
            onColorChange,
            chooseColor,
            openMenuId,
            sourceFilter,
            categoryFilter,
            sortKey,
            sortOptions,
            categoryOptions,
            filteredBrickGroups,
            filteredStructureGroups,
            filteredPersonalStructureGroups,
            filteredRecentStructures,
            setTab,
            setSourceFilter,
            selectBrick,
            placeStructure,
            toggleMenu,
            forkStructure,
            renamePersonalStructure,
            removePersonalStructure,
            exportPersonalStructure,
            inspectStructure,
            forkToLibrary,
            importFileInput,
            undoButton,
            triggerImportBlueprint,
            onImportBlueprintFileChosen
        };
    },
    template: `
        <div ref="root" class="build-library">
            <h3 class="palette-title">{{ t('buildLibrary.title') }}</h3>
            <!-- Tabs and search stay pinned at the top of the sidebar while the list scrolls. -->
            <div class="build-library-head">
                <div class="build-library-tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="activeTab === 'bricks'"
                        :class="['build-library-tab', { 'build-library-tab--active': activeTab === 'bricks' }]"
                        @click="setTab('bricks')"
                    >
                        {{ t('buildLibrary.bricks') }}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="activeTab === 'structures'"
                        :class="['build-library-tab', { 'build-library-tab--active': activeTab === 'structures' }]"
                        @click="setTab('structures')"
                    >
                        {{ t('buildLibrary.structures') }}
                    </button>
                </div>
                <input
                    v-model="query"
                    type="text"
                    class="build-library-search"
                    @keydown.down.prevent="focusFirstResult"
                    :placeholder="t(activeTab === 'bricks' ? 'buildLibrary.searchBricks' : 'buildLibrary.searchStructures')"
                    :aria-label="t(activeTab === 'bricks' ? 'buildLibrary.searchBricksLabel' : 'buildLibrary.searchStructuresLabel')"
                />
                <!-- Removing from My Structures takes one click, so it can be taken back. -->
                <div v-if="removedStructureName" class="build-library-undo" role="status">
                    <span class="build-library-undo-text">{{ t('editor.structureRemoved', { name: removedStructureName }) }}</span>
                    <button
                        ref="undoButton"
                        type="button"
                        class="action-btn action-btn--secondary build-library-undo-btn"
                        :aria-label="t('buildLibrary.undoRemoveLabel', { name: removedStructureName })"
                        @click="$emit('undo-remove-personal-structure')"
                    >{{ t('buildLibrary.undoRemove') }}</button>
                </div>
            </div>

            <div v-if="activeTab === 'bricks'" class="brick-palette">
                <label v-if="selectedDefinitionId && !selectionActive" class="brick-palette-color" :title="t('buildLibrary.colorHint')">
                    {{ t('buildLibrary.color') }}
                    <input type="color" class="brick-palette-color-input" :value="activeColorCss" @input="onColorChange" />
                </label>
                <VillagePaletteSwatches v-if="selectedDefinitionId && !selectionActive" :selected="activeColor" @choose="chooseColor" />
                <p v-if="filteredBrickGroups.length === 0" class="build-library-empty">{{ t('buildLibrary.noBricks') }}</p>
                <div v-for="group in filteredBrickGroups" :key="group.category" class="palette-group">
                    <h4 class="palette-category">{{ brickSectionName(group.category) }}</h4>
                    <ul class="palette-list palette-list--grid">
                        <li v-for="definition in group.definitions" :key="definition.id" class="palette-cell">
                            <button
                                type="button"
                                :class="['palette-item', 'build-library-item', { 'palette-item--active': definition.id === selectedDefinitionId }]"
                                :title="libraryItemDescription(definition)"
                                :aria-pressed="definition.id === selectedDefinitionId ? 'true' : 'false'"
                                :tabindex="definition.id === brickTabStopId ? 0 : -1"
                                :data-brick-id="definition.id"
                                :aria-keyshortcuts="brickKeys[definition.id] || null"
                                @click="selectBrick(definition.id)"
                                @focus="brickFocusId = definition.id"
                                @keydown="onBrickKeydown($event, definition.id)"
                            >
                                <BuildLibraryPreview kind="brick" :item="definition" :preview-service="previewService" />
                                <kbd v-if="brickKeys[definition.id]" class="palette-item-key" :title="t('buildLibrary.brickKey', { key: brickKeys[definition.id] })">{{ brickKeys[definition.id] }}</kbd>
                                <span class="palette-item-name">{{ libraryItemName(definition) }}</span>
                                <span class="palette-item-size">{{ brickSize(definition) }}</span>
                            </button>
                        </li>
                    </ul>
                </div>
            </div>

            <div v-else class="structure-library-panel">
                <div class="build-library-source-tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="sourceFilter === 'all'"
                        :class="['build-library-source-tab', { 'build-library-source-tab--active': sourceFilter === 'all' }]"
                        @click="setSourceFilter('all')"
                    >{{ t('buildLibrary.all') }}</button>
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="sourceFilter === 'built-in'"
                        :class="['build-library-source-tab', { 'build-library-source-tab--active': sourceFilter === 'built-in' }]"
                        @click="setSourceFilter('built-in')"
                    >{{ t('buildLibrary.builtIn') }}</button>
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="sourceFilter === 'personal'"
                        :class="['build-library-source-tab', { 'build-library-source-tab--active': sourceFilter === 'personal' }]"
                        @click="setSourceFilter('personal')"
                    >{{ t('buildLibrary.myStructures') }}</button>
                </div>
                <div class="build-library-filters">
                    <select v-model="categoryFilter" class="build-library-filter-select" :aria-label="t('buildLibrary.filterLabel')">
                        <option value="all">{{ t('buildLibrary.allCount', { count: categoryOptions.total }) }}</option>
                        <option v-for="option in categoryOptions.options" :key="option.category" :value="option.category">
                            {{ t('buildLibrary.categoryCount', { category: libraryCategoryName(option.category), count: option.count }) }}
                        </option>
                    </select>
                    <select v-model="sortKey" class="build-library-filter-select" :aria-label="t('buildLibrary.sortLabel')">
                        <option v-for="option in sortOptions" :key="option.key" :value="option.key">{{ t(option.label) }}</option>
                    </select>
                </div>

                <p
                    v-if="filteredStructureGroups.length === 0 && filteredPersonalStructureGroups.length === 0 && filteredRecentStructures.length === 0 && filteredPinnedStructures.length === 0"
                    class="build-library-empty"
                >
                    {{ t('buildLibrary.noStructures') }}
                </p>

                <div v-if="filteredPinnedStructures.length > 0" class="palette-group pinned-structures-group">
                    <h4 class="palette-category">{{ pinnedTitle }}</h4>
                    <ul class="structure-list">
                        <StructureLibraryCard
                            v-for="structure in filteredPinnedStructures"
                            :key="'pinned-' + structure.id"

                            :nav-key="'pinned-' + structure.id"

                            :tab-stop="structureTabStopKey === 'pinned-' + structure.id"

                            @navigate="onStructureNavigate"

                            @focused="structureFocusKey = $event"
                            :structure="structure"
                            :preview-service="previewService"
                            source="built-in"
                            :is-menu-open="openMenuId === structure.id"
                            @place="placeStructure"
                            @toggle-menu="toggleMenu"
                            @info="inspectStructure"
                            @fork="forkStructure"
                            @fork-to-library="forkToLibrary"
                        />
                    </ul>
                </div>

                <div v-if="filteredRecentStructures.length > 0" class="palette-group recent-structures-group">
                    <h4 class="palette-category">{{ t('buildLibrary.recent') }}</h4>
                    <ul class="structure-list">
                        <StructureLibraryCard
                            v-for="entry in filteredRecentStructures"
                            :key="'recent-' + entry.structure.id"

                            :nav-key="'recent-' + entry.structure.id"

                            :tab-stop="structureTabStopKey === 'recent-' + entry.structure.id"

                            @navigate="onStructureNavigate"

                            @focused="structureFocusKey = $event"
                            :structure="entry.structure"
                            :preview-service="previewService"
                            :source="entry.source"
                            :is-menu-open="openMenuId === entry.structure.id"
                            @place="placeStructure"
                            @toggle-menu="toggleMenu"
                            @info="inspectStructure"
                            @fork="forkStructure"
                            @fork-to-library="forkToLibrary"
                            @export="exportPersonalStructure"
                            @rename="renamePersonalStructure"
                            @remove="removePersonalStructure"
                        />
                    </ul>
                </div>

                <div v-for="group in filteredStructureGroups" :key="group.category" class="palette-group">
                    <h4 class="palette-category">{{ libraryCategoryName(group.category) }}</h4>
                    <ul class="structure-list">
                        <StructureLibraryCard
                            v-for="structure in group.structures"
                            :key="structure.id"

                            :nav-key="structure.id"

                            :tab-stop="structureTabStopKey === structure.id"

                            @navigate="onStructureNavigate"

                            @focused="structureFocusKey = $event"
                            :structure="structure"
                            :preview-service="previewService"
                            source="built-in"
                            :is-menu-open="openMenuId === structure.id"
                            @place="placeStructure"
                            @toggle-menu="toggleMenu"
                            @info="inspectStructure"
                            @fork="forkStructure"
                            @fork-to-library="forkToLibrary"
                            @export="exportPersonalStructure"
                        />
                    </ul>
                </div>

                <div v-if="sourceFilter !== 'built-in'" class="personal-structure-library">
                    <div class="personal-structure-library-header">
                        <h4 class="palette-title personal-structure-library-title">{{ t('buildLibrary.myStructures') }}</h4>
                        <button
                            type="button"
                            class="action-btn action-btn--secondary personal-structure-library-import"
                            @click="triggerImportBlueprint"
                        >{{ t('buildLibrary.importBlueprint') }}</button>
                        <button
                            v-if="hasPersonalStructures"
                            type="button"
                            class="action-btn action-btn--secondary personal-structure-library-export-all"
                            :title="t('buildLibrary.exportAllHint')"
                            @click="$emit('export-all-personal-structures')"
                        >{{ t('buildLibrary.exportAll') }}</button>
                        <input
                            ref="importFileInput"
                            type="file"
                            accept="application/json"
                            class="personal-structure-library-import-input"
                            :aria-label="t('buildLibrary.importFile')"
                            @change="onImportBlueprintFileChosen"
                        />
                    </div>
                    <div v-for="group in filteredPersonalStructureGroups" :key="group.category" class="palette-group">
                        <h4 class="palette-category">{{ libraryCategoryName(group.category) }}</h4>
                        <ul class="structure-list">
                            <StructureLibraryCard
                                v-for="structure in group.structures"
                                :key="structure.id"

                                :nav-key="structure.id"

                                :tab-stop="structureTabStopKey === structure.id"

                                @navigate="onStructureNavigate"

                                @focused="structureFocusKey = $event"
                                :structure="structure"
                                :preview-service="previewService"
                                source="personal"
                                :is-menu-open="openMenuId === structure.id"
                                @place="placeStructure"
                                @toggle-menu="toggleMenu"
                                @info="inspectStructure"
                                @fork="forkStructure"
                                @rename="renamePersonalStructure"
                                @export="exportPersonalStructure"
                                @remove="removePersonalStructure"
                            />
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `
};
