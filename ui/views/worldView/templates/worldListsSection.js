// World view template: the unavailable (Advanced only), loaded and nearby World lists.
// It renders in WorldView's scope, so it uses the names its setup() returns.
export const worldListsSectionTemplate = `<div v-if="advanced && failedWorlds.length > 0" class="world-view-section world-view-section--error">
                    <h4>{{ t('worldView.unavailableWorlds', { count: failedWorlds.length }) }}</h4>
                    <ul class="world-list world-list--failed">
                        <li v-for="w in failedWorlds" :key="w.documentId" class="world-item world-item--failed">
                            <span class="world-item-title"><bdi>{{ w.title }}</bdi></span>
                            <span class="world-item-author"><bdi>{{ w.author }}</bdi></span>
                        </li>
                    </ul>
                </div>

                <!-- Hidden while it would only repeat the header's own World. -->
                <div v-if="loadedWorlds.some((w) => w.documentId !== $route.params.documentId)" class="world-view-section">
                    <h4>{{ t('worldView.worldsInView', { count: loadedWorlds.length }) }}</h4>
                    <ul class="world-list world-list--loaded">
                        <li
                            v-for="w in loadedWorlds"
                            :key="w.documentId"
                            :class="['world-item', { 'world-item--current': w.documentId === $route.params.documentId }]"
                        >
                            <span class="world-item-title"><bdi>{{ w.title }}</bdi></span>
                            <span class="world-item-author"><bdi>{{ w.author }}</bdi></span>
                        </li>
                    </ul>
                </div>

                <div v-if="nearbyWorlds.length > 0" class="world-view-section">
                    <h4>{{ t('worldView.nearbyWorlds') }}</h4>
                    <ul class="world-list world-list--nearby">
                        <li
                            v-for="w in nearbyWorlds"
                            :key="w.documentId"
                            class="world-item world-item--clickable"
                            @click="focusWorld(w.documentId)"
                        >
                            <span class="world-item-title"><bdi>{{ w.title }}</bdi></span>
                            <span class="world-item-author"><bdi>{{ w.author }}</bdi></span>
                        </li>
                    </ul>
                </div>`;
