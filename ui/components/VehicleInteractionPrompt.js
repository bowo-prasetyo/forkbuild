import { describeVehicleStoreAction, vehicleTypeLabel } from './avatarInteractionLabels.js';
import { t } from '../i18n/i18n.js';

// 0.9.98 — Vehicle Mount/Dismount World View Integration.
//
// The smallest UI seam this milestone adds: a floating, bottom-center
// interaction affordance — "[E] Mount <Type>" while an unmounted avatar
// has a vehicle in interaction range, "[E] Dismount" while mounted, and
// nothing at all otherwise. Deliberately mirrors ActionFeedback.js's own
// tiny, one-line, inline-styled, `pointer-events: none` floating overlay
// exactly — no new UI framework, no modal, no toast queue — just anchored
// a little higher up so the two never visually collide.
//
// PRESENTATION ONLY — MAKES NO MOUNT/DISMOUNT DECISION OF ITS OWN.
// `state` is exactly whatever
// application/world/WorldNavigationSession.js#avatarVehicleInteractionState()
// returned (in turn
// application/avatar/AvatarVehicleInteractionController.js#vehicleInteractionState()'s
// own output) — an already-authoritative
// `{ mounted, vehicleType, targetVehicleId }` snapshot. This component
// never computes distance, never queries a vehicle list, never decides
// eligibility, and never re-derives `targetVehicleId` — it only asks "is
// there something to show," and if so, formats one of two fixed strings
// from fields the runtime already resolved. See that method's own header
// for the full observation chain.
//
// `targetVehicleId` itself is read only for `visible` — it is never
// displayed. A raw vehicle id is an internal, deterministic identity
// string (core/vehicles/VehicleIdentity.js's own `vehicle:<seed>:<cellX>,<cellZ>`
// shape), never a player-facing label.

export default {
    name: 'VehicleInteractionPrompt',
    props: {
        // { mounted, vehicleType, targetVehicleId } from
        // WorldNavigationSession#avatarVehicleInteractionState(), or
        // null/absent (no local avatar, or the host has chosen not to
        // show this while Avatar Control Mode is off — the host decides
        // that gating; this component only ever renders nothing without
        // a usable state).
        state: {
            type: Object,
            default: null
        },
        // 0.9.670 — Avatar Inventory (store/deploy). { canStore,
        // canDeploy, vehicleType } from
        // WorldNavigationSession#avatarStoreInteractionState(), the
        // identical "already-authoritative snapshot, formatted only"
        // contract `state` above already has. Optional/null exactly like
        // `state` — a host that has not wired store/deploy yet simply
        // never shows this second line.
        storeState: {
            type: Object,
            default: null
        }
    },
    computed: {
        visible() {
            return Boolean(this.state) && (this.state.mounted || Boolean(this.state.targetVehicleId));
        },
        label() {
            if (!this.state) {
                return '';
            }
            if (this.state.mounted) {
                return t('vehiclePrompt.dismount');
            }
            return t('vehiclePrompt.mount', { vehicle: vehicleTypeLabel(this.state.vehicleType) });
        },
        store() {
            return describeVehicleStoreAction(this.storeState);
        },
        storeVisible() {
            return this.store !== null;
        },
        storeLabel() {
            if (!this.store) {
                return '';
            }
            if (this.store.action === 'store') {
                return t('vehiclePrompt.store');
            }
            return this.store.position
                ? t('vehiclePrompt.deployNumbered', { vehicle: this.store.vehicleLabel, position: this.store.position })
                : t('vehiclePrompt.deploy', { vehicle: this.store.vehicleLabel });
        },
        // Only while there is something to cycle through and somewhere to deploy.
        cycleVisible() {
            return Boolean(this.store && this.store.canCycle);
        }
    },
    methods: { t },
    template: `
        <div
            v-if="visible || storeVisible"
            aria-live="polite"
            :style="{
                position: 'absolute',
                left: '50%',
                bottom: '54px',
                transform: 'translateX(-50%)',
                zIndex: 34,
                pointerEvents: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px'
            }"
        >
            <div
                v-if="visible"
                :style="{
                    background: 'rgba(18, 18, 18, 0.92)',
                    border: '1px solid var(--line-strong)',
                    borderInlineStart: '3px solid var(--accent)',
                    borderRadius: '4px',
                    padding: '6px 14px',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    color: 'var(--ink)',
                    whiteSpace: 'nowrap'
                }"
            >{{ label }}</div>
            <div
                v-if="storeVisible"
                :style="{
                    background: 'rgba(18, 18, 18, 0.92)',
                    border: '1px solid var(--line-strong)',
                    borderInlineStart: '3px solid #4c8caf',
                    borderRadius: '4px',
                    padding: '6px 14px',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    color: 'var(--ink)',
                    whiteSpace: 'nowrap'
                }"
            >{{ storeLabel }}</div>
            <div
                v-if="cycleVisible"
                :style="{
                    background: 'rgba(18, 18, 18, 0.8)',
                    border: '1px solid var(--line-strong)',
                    borderInlineStart: '3px solid var(--line-strong)',
                    borderRadius: '4px',
                    padding: '4px 12px',
                    fontFamily: 'monospace',
                    fontSize: '11px',
                    color: 'var(--ink-muted)',
                    whiteSpace: 'nowrap'
                }"
            >{{ t('vehicleInteractionPrompt.cycle') }}</div>
        </div>
    `
};
