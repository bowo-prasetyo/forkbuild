// A floating, bottom-center affordance for World Residents: "[T] Talk ·
// [R] Remove Resident" while one is close enough to talk to or remove. Adding one is
// never prompted (it could be done almost anywhere, so the prompt would
// never go away); the Avatar panel's Residents row offers that instead.
//
// PRESENTATION ONLY. `state` is exactly
// WorldNavigationSession#residentInteractionState()'s
// { canAdd, canRemove, canTalk, refusal, targetResidentId }; this component decides
// nothing. Sits above AnimalInteractionPrompt (whose two lines end below
// 200px), so the two never overlap.
import { t } from '../i18n/i18n.js';
export default {
    name: 'ResidentInteractionPrompt',
    props: {
        state: {
            type: Object,
            default: null
        }
    },
    computed: {
        visible() {
            return Boolean(this.state && (this.state.canTalk || this.state.canRemove));
        },
        label() {
            if (!this.state) return '';
            const parts = [];
            if (this.state.canTalk) parts.push(t('residentPrompt.talk'));
            if (this.state.canRemove) parts.push(t('residentPrompt.remove'));
            return parts.join(' · ');
        }
    },
    template: `
        <div
            v-if="visible"
            aria-live="polite"
            :style="{
                position: 'absolute',
                left: '50%',
                bottom: '200px',
                transform: 'translateX(-50%)',
                zIndex: 34,
                pointerEvents: 'none',
                background: 'rgba(18, 18, 18, 0.92)',
                border: '1px solid var(--line-strong)',
                borderInlineStart: '3px solid #6f9b5a',
                borderRadius: '4px',
                padding: '6px 14px',
                fontFamily: 'monospace',
                fontSize: '12px',
                color: 'var(--ink)',
                whiteSpace: 'nowrap'
            }"
        >{{ label }}</div>
    `
};
