import { EditorActionRegistry, actionCategoryLabel } from '../../application/editor/EditorActionRegistry.js';
import { displayText, t } from '../i18n/i18n.js';

// The command palette (0.1.50): one searchable list over the
// EditorActionRegistry — the same definitions that drive keyboard
// shortcuts, the sidebar, and docs/user/ControlsReference.md. No
// second shortcut table, no second operation list.
//
// Behavior: substring search across label/category/id, category
// grouping, arrow-key navigation, Enter executes (only when enabled),
// Escape closes. Disabled actions stay visible with their
// disabledReason — discoverability includes knowing WHY something is
// unavailable. All search/grouping logic lives on EditorActionRegistry
// itself, which is what tests/CommandPalette.test.js exercises; this
// component is the thin visual layer.
//
// 0.9.213 — Editor Undo/Redo Label Mirrors. displayLabel() below reads
// an action's own contextualLabel(ctx) (EditorActionRegistry.js's own
// display-only field — null for every action except history.undo/
// history.redo, which mirror CommandHistory's own getUndoLabel()/
// getRedoLabel()) and falls back to the static action.label. Search
// still matches on the static label only, in the chosen language — this is
// a display override, not a second label.
//
// `plan(query)` (optional) reads the query as a request in plain words
// (core/building/PlainCommand.js, "paint the roof red") and returns
// `{ label, enabled, reason, run, heading? }` or null; when it reads one,
// that row comes first, under its heading ("From your words" unless it
// names another), and Enter runs it.
export default {
    name: 'CommandPalette',
    props: {
        registry: {
            type: Object,
            required: true
        },
        getContext: {
            type: Function,
            required: true
        },
        plan: {
            type: Function,
            default: null
        }
    },
    emits: ['close'],
    data() {
        return {
            query: '',
            activeIndex: 0
        };
    },
    computed: {
        context() {
            return this.getContext();
        },
        filtered() {
            return this.registry.findMatching(this.query, t);
        },
        planned() {
            return this.plan ? this.plan(this.query) : null;
        },
        // The planned row takes index 0, before the actions.
        offset() {
            return this.planned ? 1 : 0;
        },
        rows() {
            const rows = [];
            let index = this.offset;
            if (this.planned) {
                rows.push({ header: true, planned: true });
                rows.push({ header: false, planned: true, index: 0 });
            }
            for (const group of EditorActionRegistry.groupByCategory(this.filtered)) {
                rows.push({ header: true, category: group.category });
                for (const action of group.actions) {
                    rows.push({ header: false, action, index });
                    index += 1;
                }
            }
            return rows;
        }
    },
    watch: {
        query() {
            this.activeIndex = 0;
        }
    },
    mounted() {
        this.$nextTick(() => {
            if (this.$refs.search) {
                this.$refs.search.focus();
            }
        });
    },
    methods: {
        t,
        categoryName(category) {
            return t(actionCategoryLabel(category));
        },
        actionEnabled(action) {
            return action.enabled(this.context);
        },
        rowEnabled(row) {
            return row.planned ? this.planned.enabled : this.actionEnabled(row.action);
        },
        reasonFor(action) {
            if (!action.disabledReason) {
                return null;
            }
            return displayText(action.disabledReason(this.context));
        },
        // 0.9.213 — see this file's own header. action.contextualLabel is
        // the same "read by the UI, defaults to inert" shape as
        // disabledReason above: absent on every action except
        // history.undo/history.redo, and null on those two whenever
        // nothing is available (matching disabledReason exactly).
        displayLabel(action) {
            if (typeof action.contextualLabel === 'function') {
                const label = action.contextualLabel(this.context);
                if (label) {
                    return displayText(label);
                }
            }
            return t(action.label);
        },
        rowStyle(row) {
            if (row.header) {
                return {
                    padding: '6px 10px 2px',
                    fontSize: '10px',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-faint)'
                };
            }
            const enabled = this.rowEnabled(row);
            const active = row.index === this.activeIndex;
            return {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                width: '100%',
                padding: '6px 10px',
                border: 'none',
                borderRadius: '3px',
                textAlign: 'start',
                fontFamily: 'inherit',
                fontSize: '13px',
                cursor: enabled ? 'pointer' : 'not-allowed',
                background: active ? 'var(--accent-tint)' : 'transparent',
                color: enabled ? (active ? 'var(--ink-strong)' : 'var(--ink-soft)') : 'var(--ink-faint)'
            };
        },
        onKeydown(event) {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                event.stopPropagation();
                this.activeIndex = Math.min(this.activeIndex + 1, this.filtered.length + this.offset - 1);
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                event.stopPropagation();
                this.activeIndex = Math.max(this.activeIndex - 1, 0);
            } else if (event.key === 'Enter') {
                event.preventDefault();
                event.stopPropagation();
                this.executeAt(this.activeIndex);
            } else if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                this.$emit('close');
            }
        },
        executeAt(index) {
            if (this.planned && index === 0) {
                if (this.planned.enabled) {
                    this.planned.run();
                    this.$emit('close');
                }
                return;
            }
            const action = this.filtered[index - this.offset];
            if (!action || !this.actionEnabled(action)) {
                return;
            }
            this.registry.execute(action.id, this.context);
            this.$emit('close');
        }
    },
    template: `
        <div
            role="dialog"
            :aria-label="t('commandPalette.title')"
            :style="{
                position: 'fixed',
                inset: 0,
                zIndex: 60,
                background: 'rgba(0, 0, 0, 0.55)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                paddingTop: '12vh'
            }"
            @click.self="$emit('close')"
        >
            <div
                :style="{
                    width: '460px',
                    maxWidth: '90vw',
                    maxHeight: '60vh',
                    display: 'flex',
                    flexDirection: 'column',
                    background: 'var(--surface-low)',
                    border: '1px solid var(--line)',
                    borderRadius: '6px',
                    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5)',
                    overflow: 'hidden'
                }"
            >
                <input
                    ref="search"
                    v-model="query"
                    type="text"
                    :placeholder="t('commandPalette.placeholder')"
                    :aria-label="t('commandPalette.search')"
                    @keydown="onKeydown"
                    :style="{
                        padding: '10px 12px',
                        background: 'var(--paper)',
                        border: 'none',
                        borderBottom: '1px solid var(--line)',
                        color: 'var(--ink)',
                        fontFamily: 'monospace',
                        fontSize: '13px',
                        outline: 'none'
                    }"
                />
                <div :style="{ overflowY: 'auto', padding: '6px' }">
                    <div v-if="rows.length === 0" :style="{ padding: '12px 10px', color: 'var(--ink-faint)', fontSize: '12px' }">
                        {{ t('commandPalette.noMatches') }}
                    </div>
                    <template v-for="(row, rowIndex) in rows" :key="rowIndex">
                        <div v-if="row.header" :style="rowStyle(row)">{{ row.planned ? (planned.heading || t('commandPalette.fromYourWords')) : categoryName(row.category) }}</div>
                        <button
                            v-else-if="row.planned"
                            type="button"
                            class="command-palette-plain"
                            :disabled="!planned.enabled"
                            :aria-disabled="!planned.enabled"
                            :style="rowStyle(row)"
                            @click="executeAt(0)"
                            @mouseenter="activeIndex = 0"
                        >
                            <span>
                                {{ planned.label }}
                                <span
                                    v-if="!planned.enabled && planned.reason"
                                    :style="{ marginInlineStart: '8px', fontSize: '11px', color: 'var(--ink-amber)' }"
                                >— {{ planned.reason }}</span>
                            </span>
                        </button>
                        <button
                            v-else
                            type="button"
                            :disabled="!actionEnabled(row.action)"
                            :aria-disabled="!actionEnabled(row.action)"
                            :title="actionEnabled(row.action) ? t(row.action.description) : reasonFor(row.action)"
                            :style="rowStyle(row)"
                            @click="executeAt(row.index)"
                            @mouseenter="activeIndex = row.index"
                        >
                            <span>
                                {{ displayLabel(row.action) }}
                                <span
                                    v-if="!actionEnabled(row.action) && reasonFor(row.action)"
                                    :style="{ marginInlineStart: '8px', fontSize: '11px', color: 'var(--ink-amber)' }"
                                >— {{ reasonFor(row.action) }}</span>
                            </span>
                            <span
                                v-if="row.action.shortcut"
                                :style="{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--ink-faint)', flexShrink: 0 }"
                            >{{ row.action.shortcut }}</span>
                        </button>
                    </template>
                </div>
            </div>
        </div>
    `
};
