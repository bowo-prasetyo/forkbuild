// 0.5.5 — Geographic Place Directory & Identity UX.
//
// The place a ui/components/GeographicPlaceDirectoryPanel.js row opens
// into: a read-only exploration of ONE core/world/GeographicPlaceView.js
// entry — every region that fingerprint-matched into it, the combined
// community naming view across all of them, and a plain-language
// answer to "why do we think these are the same place?" Deliberately
// captioned "Other descriptions of this place," never "other regions
// that are this place" — the latter would claim an identity this
// architecture has never established. See core/world/PlaceIdentity.js's own
// header, and docs/Principles.md, "Geographic Similarity Suggests
// Identity; It Never Mutates Identity (0.5.4)," which this panel exists
// purely to make VISIBLE, not to go any further than.
//
// Deliberately READ-ONLY: publishing or retracting a naming claim stays
// ui/components/PlaceNamingPanel.js's own job, scoped to one region at
// a time — this panel's "Names" button per region opens exactly that
// existing panel rather than duplicating its publish/retract machinery.
// A world-wide place directory that could also mutate naming claims
// would blur the same line 0.5.4 was careful to draw: this panel shows
// candidacy, it never acts on it.
//
// 0.5.6 — Geographic Place Navigation & Arrival. "Go to Place" is the
// one NEW action this milestone adds, and it is still just navigation:
// the host handles the emit by calling the exact same
// session.focusLocation() every other destination in this codebase
// already uses, addressed by this place's own derived
// `place:<fingerprintKey>` id (see core/world/GeographicPlaceNavigation.js)
// — never a second camera mechanism, never a `focusGeographicPlace()`.
import { t } from '../i18n/i18n.js';
export default {
    name: 'GeographicPlacePanel',
    props: {
        // A GeographicPlaceView#toJSON() shape, or null.
        place: {
            type: Object,
            default: null
        }
    },
    emits: ['focus-region', 'open-names', 'show-on-map', 'go-to-place', 'cancel'],
    methods: {
        t,
        formatRegionLabel(region) {
            const kind = region.kind ? `${region.kind.charAt(0).toUpperCase()}${region.kind.slice(1)}` : 'Place';
            return region.name ? `${kind} · ${region.name}` : kind;
        },
        formatSummary() {
            if (!this.place) return '';
            return t('geographicPlace.summary', {
                descriptions: t('geographicPlace.descriptions', { count: this.place.descriptionCount }),
                worlds: t('geographicPlace.worlds', { count: this.place.worldCount }),
                contributors: t('geographicPlace.contributors', { count: this.place.authorCount })
            });
        },
        regionKey(region) {
            return `${region.worldId}:${region.id}`;
        },
        onKeydown(event) {
            if (event.key === 'Escape') {
                event.stopPropagation();
                this.$emit('cancel');
            }
        }
    },
    template: `
        <div
            v-if="place"
            role="dialog"
            :aria-label="t('geographicPlacePanel.geographicPlace')"
            class="modal-overlay"
            @click.self="$emit('cancel')"
            @keydown="onKeydown"
        >
            <div class="modal-panel geographic-place-panel">
                <h3><bdi>{{ place.displayName }}</bdi></h3>
                <p class="locations-panel-hint">{{ formatSummary() }}</p>

                <section class="naming-panel-section">
                    <h4 class="locations-panel-section-title">{{ t('geographicPlacePanel.communityNames') }}</h4>
                    <p v-if="place.names.length === 0" class="locations-panel-empty">
                        {{ t('geographicPlacePanel.nobodyHasPublishedANaming') }}
                    </p>
                    <ul v-else class="naming-panel-list">
                        <li v-for="entry in place.names" :key="entry.name" class="naming-panel-item">
                            <div class="naming-panel-item-info">
                                <span class="naming-panel-item-name"><bdi>{{ entry.name }}</bdi></span>
                                <span class="naming-panel-item-score">{{ entry.score }} {{ entry.score === 1 ? 'author' : 'authors' }}</span>
                            </div>
                        </li>
                    </ul>
                </section>

                <section class="naming-panel-section">
                    <h4 class="locations-panel-section-title">{{ t('geographicPlacePanel.describedBy') }}</h4>
                    <p class="form-hint form-hint--neutral">
                        {{ t('geographicPlacePanel.otherDescriptionsOfThisPlace') }}
                    </p>
                    <ul class="naming-panel-list">
                        <li v-for="region in place.regions" :key="regionKey(region)" class="naming-panel-item">
                            <div class="naming-panel-item-info">
                                <span class="naming-panel-item-name">{{ formatRegionLabel(region) }}</span>
                            </div>
                            <div class="naming-panel-item-actions">
                                <button class="action-btn" @click="$emit('focus-region', region.id)">{{ t('geographicPlacePanel.focus') }}</button>
                                <button class="action-btn" @click="$emit('open-names', region.id)">{{ t('geographicPlacePanel.names') }}</button>
                            </div>
                        </li>
                    </ul>
                </section>

                <section v-if="place.reasons.length > 0" class="naming-panel-section geographic-place-reasons">
                    <h4 class="locations-panel-section-title">{{ t('geographicPlacePanel.whyGroupedTogether') }}</h4>
                    <ul class="geographic-place-reasons-list">
                        <li v-for="reason in place.reasons" :key="reason">✓ {{ reason }}</li>
                    </ul>
                    <p class="form-hint form-hint--neutral">{{ place.caveat }}</p>
                </section>

                <div class="modal-actions">
                    <button class="action-btn action-btn--primary" @click="$emit('go-to-place')">{{ t('geographicPlacePanel.goToPlace') }}</button>
                    <button class="action-btn" @click="$emit('show-on-map')">{{ t('geographicPlacePanel.showOnMap') }}</button>
                    <!-- 0.5.7 — reached only from
                         GeographicPlaceDirectoryPanel's own row click
                         (see this component's own header), so "cancel"
                         always means "back to the directory I came
                         from," never "close World View's Places
                         surface entirely" — the host wires this to
                         goBackInPlaces(), not a full close. -->
                    <button class="action-btn" @click="$emit('cancel')">{{ t('geographicPlacePanel.back') }}</button>
                </div>
            </div>
        </div>
    `
};
