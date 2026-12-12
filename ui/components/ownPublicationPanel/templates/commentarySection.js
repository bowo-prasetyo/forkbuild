// Own Publication panel template: the Publication's Commentary, collapsed to one line until opened.
// It renders in OwnPublicationPanel's scope, so it uses the component's props, data, computed properties and methods.
export const commentarySectionTemplate = `<div v-if="getPublicationCommentariesCommand" class="own-publication-commentary">
                <h5 class="own-publication-commentary-title">
                    <button
                        type="button"
                        class="own-publication-commentary-toggle"
                        :aria-expanded="commentaryOpen ? 'true' : 'false'"
                        @click="commentaryOpen = !commentaryOpen"
                    >{{ commentaryOpen ? '▾' : inlineGlyph('▸') }} {{ t('ownPublicationPanel.commentaryCount', { count: publicationCommentaries.length }) }}</button>
                </h5>

                <!--
                    v-show, not v-if: collapsing hides the section but keeps the remote check
                    mounted, so it still fetches new comments and the count stays current.
                -->
                <div v-show="commentaryOpen" class="own-publication-commentary-body">

                <p v-if="publicationCommentaryError" class="own-publication-commentary-error">{{ publicationCommentaryError }}</p>

                <PublicationCommentaryRemoteCheck
                    v-if="publication"
                    :publication-id="publication.id"
                    @refreshed="refreshPublicationCommentaries"
                />

                <p v-if="!publicationCommentaries.length" class="own-publication-commentary-empty">{{ t('ownPublicationPanel.noCommentaryYet') }}</p>
                <ul v-else class="own-publication-commentary-list">
                    <li
                        v-for="commentary in publicationCommentaries"
                        :key="commentary.commentaryId"
                        class="own-publication-commentary-entry"
                    >
                        <span class="own-publication-commentary-author"><IdentityName :identity-id="commentary.authorIdentityId" /></span>
                        <p class="own-publication-commentary-content">{{ commentary.content }}</p>
                        <CommentaryNetworkDistribution :commentary="commentary" />
                    </li>
                </ul>

                <p v-if="addPublicationCommentaryCommand && !viewerIdentityId" class="own-publication-commentary-signin-hint">
                    <NameNeededNotice :no-name-text="t('ownPublicationPanel.signInToAddCommentary')" />
                </p>
                <form
                    v-else-if="addPublicationCommentaryCommand"
                    class="own-publication-commentary-form"
                    @submit.prevent="submitPublicationCommentary"
                >
                    <textarea
                        v-model="newCommentaryText"
                        class="own-publication-commentary-input"
                        :disabled="!publication || publicationCommentarySubmitting"
                        :placeholder="t('ownPublicationPanel.addAComment')"
                    ></textarea>
                    <CommentaryDistributionPicker v-model="commentaryDiscoveryProvider" :disabled="publicationCommentarySubmitting" />
                    <button
                        type="submit"
                        class="action-btn own-publication-commentary-submit-action"
                        :disabled="!publication || !newCommentaryText.trim() || publicationCommentarySubmitting"
                    >{{ publicationCommentarySubmitting ? t('ownPublicationPanel.posting') : t('ownPublicationPanel.postComment') }}</button>
                </form>
                <p v-if="addPublicationCommentaryCommand && lastCommentaryDistributionProvider" class="publication-commentary-distribution-status">
                    {{ commentarySavedText(lastCommentaryDistributionProvider) }}
                </p>
                </div>
            </div>`;
