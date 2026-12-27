# Roadmap: unnumbered work, September 2026

## Distribution, network settings and wallets (unnumbered, 2026-09-20 to 2026-09-23)

**Publications page layout.** The tools disclosure is split into three tabs (Blockchain Anchoring, Archive Tools,
References & Achievements); each entry's Details disclosure is split into four (Snapshot, Decentralization &
Evidence, Placements & IPFS, History); each entry's Distribution section is a disclosure that starts open. All
presentation only.

**World View Snapshot distribution.** `distributeWorldEncounterSnapshot()` read a Publication's bytes from
`LocalPublicationCatalog`, which never holds World Publications, so it failed for nearly every real click. It now
reads `publicationContentStore.get(publication.contentReference)`; the same fix went into the Publications page.
World View gained a storage picker (Arweave, IPFS (Local Kubo), IPFS (Remote Pinning)); Remote Pinning publishes
through `ipfsRemotePublicationCoordinator` and announces through the Snapshot discovery publisher, returning the
same result shape. Failures in both World View panels now go through `sanitizeDistributionErrorMessage()`. A Nostr
announcement failure after a successful pin is kept as `result.announcementError` and never fails the pin.

**One Nostr relay set, with fan-out.** `core/networks/NostrRelayConfiguration.js` accepts `relayUrls` (a list). New
`NostrMultiRelaySnapshotDiscoveryPublisher`, `NostrMultiRelaySnapshotDiscoveryQueryService`,
`NostrMultiRelayPlaceNamingDiscoverySource` and `NostrMultiRelayPublicationCommentaryDistribution` query and publish
across every relay. Relays are independent stores, so this is fan-out, not ordered failover (the Arweave/IPFS
gateway rule). Snapshot announcements had been hardcoded to `wss://relay.damus.io`; they now use the configured set.
The separate "Nostr Publication Relays" configuration (`core/NostrPublicationRelaySetConfiguration.js`, its store,
use case, provider and settings page) was removed and merged into this one set, reversing the earlier decision to
keep them apart. Later, the Set use cases for Arweave Gateway, IPFS Gateway and Nostr Relays accept only the list
form.

**Nostr or Arweave for every announcement.** New `application/placeNaming/ArweavePlaceNamingDiscoveryPublisher.js`; the Snapshot
and Place Naming runtime compositions take `discoveryProvider: 'nostr' | 'arweave'`, like Publication distribution.
A new settings page, `/settings/announcement-discovery-provider`, stores the default for Publication, Snapshot, Place
Naming and Commentary. `ui/main.js` builds both Snapshot discovery publishers and exposes
`resolveSnapshotDiscoveryPublisher(discoveryProvider)`, so Snapshot distribution also has a per-click override.

**Proof & Anchoring preference.** `application/anchoring/PreferredPublicationAnchorCreationCoordinator.js` (plus its
composition use case) resolves the stored `PROOF_AND_ANCHORING` preference. A new `/settings/anchor-provider` page
and a "Use Preferred Provider" button in the Publication Center use it. Base is excluded (it needs a reviewed wallet
transaction), so the preference is Bitcoin or Arweave. A later fix returned `preferredAnchorCreationCoordinator`
from the Publications page's `setup()`; the button had never actually rendered.

**More endpoints are configurable.** `core/networks/IpfsNodeConfiguration.js` (+ store and use case) sets the Kubo API URL for
the IPFS write path, edited on the Content Provider page (previously always `127.0.0.1:5001`).
`core/networks/BitcoinEsploraConfiguration.js` (+ store, use case and `/settings/bitcoin-esplora`) sets the Esplora endpoint
used for broadcast, confirmation, funding lookups and proof verification. Both follow the Arweave/IPFS Gateway
pattern.

**Saved preferences seed every picker.** `application/settings/SavedProviderDefaultChoice.js`
(`resolveSavedProviderDefault()`) picks the saved provider as a picker's initial value only when it is one of the
options offered; otherwise the old default stands. It only seeds the first value and never overrides a choice
already made. It is used by the Editor, Publications, Repository and both World View distribution surfaces.
`OwnPublicationPanel` also gained the Nostr/Arweave selector it was missing (it always used Nostr).

**Remote Pinning as the Content default.** Content Provider settings can save `remote-pinning`, and the composition
root and every distribution dialog accept it. `local` is no longer offered, because content always stays on this
device first: `PreferredSnapshotPlacementCreationCoordinator#preferableStorageTypes()` excludes it, and a legacy saved
`local` reads as no preference.

**Remote-pinning credential memory.** `application/ipfs/IpfsRemotePublishingCredentialMemory.js` keeps the last saved
pinning credential in a module-scope variable for the tab's lifetime only (no browser storage), so a new entry's
form can be prefilled without breaking the 0.8.68 ephemeral-credential rule.

**Wallet timeouts.** NIP-07 `getPublicKey()`/`signEvent()` now time out after 2 minutes, and
`NostrPublicationDiscoveryPublisher`'s outer timeout went from 8s to 250s, so a slow nos2x approval is no longer
abandoned early. The Arweave, Bitcoin (UniSat) and Base (EIP-1193) signers got the same 120s bound on their
connect/sign calls.

**One Distribute action.** World Encounters, My Publication and the Editor's post-publish overlay each gained one
"Distribute" button that runs Publication and Snapshot distribution in sequence, never concurrently: both legs can
sign through the same wallet extension, which can hang if asked twice at once. EditorView also gained Distribute
Snapshot. The dialogs (0.9.672) later got one shared settings block (Storage, one Remote Pinning draft, one
Announcement/Discovery substrate) read by both legs; results and errors stay per protocol. When Snapshot
distribution is available, Storage lists only the backends the Snapshot registry reports, plus Remote Pinning.

**Settings page code.** Every settings page uses the 560px card layout. The shared form lifecycle moved into
`ui/composables/useEndpointSettingsForm.js` and `ui/composables/useRoleProviderPreferenceForm.js`, and the "one URL
per line" parser into `utils/splitNonEmptyLines.js`. The never-visible `'saving'` status was removed.

## World View, vehicles and wildlife (unnumbered, 2026-09-21 to 2026-09-23)

**Tree species.** `core/nature/NaturalFeatureField.js#TREE_SPECIES` (CONIFER/BROADLEAF/SCRUB) is chosen from the moisture
field: grassland fringe trees are SCRUB, and forest splits into wetter CONIFER and drier BROADLEAF with a narrow blend
band. `renderer/NaturalFeatureTileMesh.js` builds one instanced trunk/canopy pair per species present in a tile.

**Lighting.** Instanced tree and animal colors rendered almost black: the materials set `vertexColors: true` on
geometry with no color attribute. `renderer/Lights.js` also replaced its ambient light with a `HemisphereLight` and
raised both intensities for `MeshStandardMaterial`.

**Wildlife collision.** `core/nature/WildlifeCollisionGeometry.js` (deer 0.5, rabbit 0.3 base radius, scaled per animal),
`core/avatar/AvatarWildlifeCollisionQuery.js` and `application/avatar/AvatarWildlifeConstraint.js` (reusing
`core/avatar/AvatarTreeMovement.js`'s circle resolution). The constraint runs after tree collision as a sixth optional
constraint. It blocks walking, not riding.

**Double elevation fix.** A mounted vehicle's domain position already carries real terrain height, so the render
lift was adding it twice (sinking into valleys, floating over hills). `syncVehicles()` now renders the vehicle as is,
and the avatar render path skips its own lift while riding (`ridingVehicle`, `_isRidingMovableVehicle()`).

**Drones fly.** `core/avatar/AvatarDroneVerticalState.js` (GROUNDED/RISING/HOVERING/DESCENDING, `DRONE_HOVER_ALTITUDE = 4`,
`stepDroneAltitude()`). Drones are placed (`VEHICLE_TYPE_DRONE_SHARE = 0.02`, the rarest type), rendered
(`buildDrone()`), mountable, and movable as a real `AERIAL_VEHICLE` (speed 16). A drone can't be dismounted while
meaningfully above the ground. Tree collision is skipped only while HOVERING. Building collision became
height-aware for free by passing the drone's real Y into `core/avatar/AvatarCollision.js`. Ground vehicles now read
BICYCLE 6 < MOTORCYCLE 9 < CAR 12 < DRONE 16.

**Map, compass and styles.** The compass updates during an orbit drag. The `<style>` block `WorldView.js` injected at
load is gone (it duplicated `css/main.css`). The map reads `getMapContent()` only while it is open.

**World Encounter locations.** `application/worldEncounter/WorldEncounterLeadAssociationsQueryComposition.js` supplies real
lead-association evidence to `WorldEncounterCanvas` through a new `leadAssociationsQuery` prop. The
`decentralizedLeadAssociations` array had never been passed in production, so every outcome was UNAVAILABLE and the
Choose Location panel never appeared. One local-only publication provider is now shared by encounter discovery and
this query.

## Editor, Commentary and cleanup passes (unnumbered, 2026-09-22 to 2026-09-23)

**Brick colors.** Each brick type's default color moved from `renderer/ThreeBrickFactory.js` onto
`BrickDefinition#color`. `core/building/Brick.js` gained an optional per-instance `color` (0xRRGGBB, `null` = the
definition's color), set with the undoable `SetBrickColorCommand`. There is a swatch in the Build Library (for the
next bricks placed) and one in the Selection Inspector (to recolor the selection). `core/building/ColorHex.js` converts to
and from CSS hex. `WorldRenderer#_onBrickUpdated` now also applies the color.

**Commentary fetch-on-open.** `application/publication/commentary/RefreshPublicationCommentaryCommandComposition.js` checks Nostr and
Arweave side by side for one Publication and returns `{ newCount, checked, failed }`; it never rejects.
`ui/components/PublicationCommentaryRemoteCheck.js` runs it when a Commentary section opens and from a "Check for new
comments" button. It is mounted in every Commentary section. This answers 0.9.628's "when to fetch" question.
Comments posted from World View's panels are still only saved locally.

**Shared Commentary section.** `ui/components/PublicationCommentarySection.js` replaces the Repository card and
list views' two drifting copies. The list view also now honors the saved Announcement/Discovery default.

**Coding conventions.** `utils/sortOptionsByLabel.js`: choice lists are sorted alphabetically by label unless the
order carries meaning. Comments explain why, and change history belongs here, not in code. See
`docs/CodingConventions.md`.

**Identity security.** `LocalIdentityProvider#exportLocalIdentity()` now counts wrong passphrases against the same
per-identity lockout as unlock (`_decryptWithAttemptLimit()`), so Export can no longer be used to guess without a
cooldown. `IdentityUseCase.declareSuccessor()` now also publishes `VaultLockChanged`. Passphrase fields use
`autocomplete="new-password"`.

**Peers and Conversations.** `ConnectedPeerRegistry#connectedSince()` and `PeerSessionManager#isPublishing()` make
the connection timer and the "Be Discoverable" state app-wide instead of per page visit. "Open Chat" is gated on
`chatUseCase.canChat()`, so a blocked friend gets none. `PeerPresenceUseCase#list()` reads each store once, and
`onChange()` no longer passes a list.

**My Worlds.** One damaged `world-experience:*` entry no longer breaks the page:
`LocalWorldExperienceStore#getExperience()` treats it as never visited, and `LocalWorldExperience` validates
`lastVisitedAt` and camera values.

**My Avatar.** Component controls come from the template's declared components. The two visibility sections share
`ui/components/VisibilityPolicyForm.js`.

**Dead code removed.** Each pass kept behavior and updated the source-pinning tests:

- Editor: `replayRecoveredOperation()` and its wiring; `EditorContext`'s camera state and `CAMERA_STATE_CHANGED`;
  `DocumentState.readOnly`; `ui/components/GroupsPanel.js`; `application/TransformSelectionUseCase.js` (superseded by
  `SpatialEditingService`); `InputRouter`'s `ESCAPE_PRIORITY`/`resolveEscapeTarget()` (EditorView implements the Escape
  chain itself); `EditorActionRegistry`'s `capabilities.canEdit` gate, the `ui.promptCreateStructure()` fallback and
  `getByCategory()`; `EditorSession#getSelectionCount()`/`snapSelectionToGrid()`; the unused key-up/wheel dispatch
  chain. The Toolbar requires `feedback` (no `alert()` fallback).
- World View: an unused handler and refs, all 29 `typeof session.x === 'function'` guards, and duplicate focus
  handlers.
- Repository: `PublicationPage.empty()`, `PublicationQuery.withPage()` and the unused `forkCounts` prop.
  `License.idOf()` gives one "UNSPECIFIED" fallback.
- My Worlds: `getRecentlyVisitedWorlds()` and `LocalWorldExperienceStore#updateCamera*()`.
- My Avatar: `onPolicyChanged()` on both visibility use cases.
- My Identities: `IdentityUseCase` `login()`, `logout()`, `protectIdentity()`, `vaultLock()`, `isRevoked()`,
  `getRevocationRecord()` (the provider methods remain); `onRemoteLifecycleChanged()`. The per-identity forms were
  collapsed into one open form at a time.
- Peers: `PeerSessionManager#listCandidates()`/`forgetCandidate()`; the `lifecycleState` summary field.
- Publications page: a third of the file's comments (version history) removed; five unused `isValid*State` exports.

## Code-size cleanup (unnumbered, 2026-09-24)

**Shared SHA-256.** `core/document/Sha256.js` (`sha256()`, `sha256Hex()`) replaces five identical hand-written copies in
`application/publication/observationArchive/PublicationObservationArchiveFingerprint.js`, `application/achievement/AchievementEvidenceFingerprint.js`,
`application/leaderboard/snapshot/Fingerprint.js`,
`application/claimSnapshotReconciliation/PlanIdentity.js` and
`anchoring/BitcoinAnchorSignedPsbtFinalizer.js`. It stays synchronous (`crypto.subtle.digest()` is Promise-only) and
dependency-free. Fingerprints are unchanged; the plan-identity boundary test now allows exactly this one import.

**Shared helpers.** Local copies of four small helpers now come from `utils/`: `isNonEmptyString()` and
`isPlainObject()` (`utils/typeGuards.js`), `parseJSONOrNull()` (`utils/parseJsonOrNull.js`) and `withTimeout()`
(`utils/withTimeout.js`, which takes the timeout message as a third argument so each caller keeps its own). This
removed 61 definitions across 55 files. The eight validators whose copy trimmed whitespace now call
`isNonBlankString()`, so both behaviors are kept. Five source-pinning tests that counted imports or `setTimeout()`
calls now allow the `utils/` helpers.

**Milestone history out of comments.** Per docs/CodingConventions.md (comments explain why; history lives here),
the comments in the sixteen most comment-heavy files were rewritten to describe the current design without
milestone tags, "AMENDED BY" notes or superseded reasoning. Line counts: `ui/components/WorldEncounterCanvas.js`
6424 → 2464, `application/world/WorldNavigationSession.js` 8053 → 5573, `ui/views/WorldView.js` 5906 → 3477,
`ui/main.js` 3596 → 1278, `ui/components/OwnPublicationPanel.js` 3513 → 1130, `ui/views/EditorView.js` 2649 →
1781, `application/publication/observationArchive/PublicationObservationArchive.js` 2205 → 1159, `application/editor/EditorSession.js` 1963 → 1420,
`application/chat/VoiceUseCase.js` 1489 → 854, `application/avatar/AvatarMovementController.js` 1424 → 406,
`application/chat/ChatUseCase.js` 1179 → 630, `application/avatar/AvatarVehicleInteractionController.js` 1011 → 432,
`core/vehicles/AvatarVehicleMovementCapability.js` 854 → 200, `application/world/CreateWorldViewUseCase.js` 826 → 390,
`application/publication/distribution/PublicationDistributionLifecycleStore.js` 681 → 145 and
`application/avatar/AvatarVehicleMovementController.js` 628 → 219. No code changed. Phrases that source-pinning tests quote
were kept. Tests that used a version-tagged comment as an anchor now anchor on code or on the current comment text
(the `document lifecycle` divider, `4.1. `, the Nearby Place Names `CollapsibleSection`, the Arweave snapshot store
construction, and the WorldEncounterCanvas observer-local header). Three assertions that only checked that a comment
still said something the code no longer does were dropped or reduced to existence checks
(ArweaveAnnouncementDiscoveryCapabilityBoundaryAudit B2, ArweaveAnnouncementDiscoveryIntegrationBoundaryAudit I6/I7).

**Large views split into composables.** `ui/views/DecentralizedPublicationsView.js` (7,547 → 4,389 lines) and
`ui/views/WorldView.js` (3,478 → 2,275 lines) keep their templates, but most of each `setup()` now lives in
per-feature composables under `ui/views/decentralizedPublications/` (fifteen composables plus the shared
`presentation.js` badge/label constants) and `ui/views/worldView/` (eleven composables). Each composable takes its
collaborators as explicit arguments and returns its state and actions; `setup()` destructures them, so the names
the template reads are unchanged. The split was mechanical and verified three ways: every free identifier in the
moved code still resolves, every name the template reads is still returned from `setup()`, and a server-side render
of each view (logged out, stubbed injections) produces byte-identical HTML before and after. Source-reading tests
now read each view together with its modules through `tests/support/ViewSourceFiles.js`; a handful of function-body
regexes were adjusted for the composables' indentation, and three single-file checks now accept the view's own
modules.

**WorldNavigationSession split by concern.** `application/world/WorldNavigationSession.js` (5,573 → 1,805 lines) keeps
its constructor, lifecycle (`start()`, `dispose()`), frame-loop setup, navigation, selection and streaming. Its
other 210 methods now live in ten modules under `application/worldNavigation/`: local avatar, avatar presence,
place queries, world experience, collaboration, placements, fork-on-write, World content, place naming and document
history. `installMethods()` puts them on the prototype as ordinary non-enumerable methods, so the class's public
shape, `this` and `instanceof` are unchanged; defining a name twice throws. Verified by snapshotting every prototype
member (name, flags and source text) before and after: all 264 are identical. Source-reading tests read the class
with its modules through `tests/support/SourceFileGroups.js` (renamed from `ViewSourceFiles.js`); three checks that
it imports exactly one CommandHistory class now count distinct modules rather than import statements.

**Stylesheet split into parts.** `css/main.css` (6,436 lines) is now an entry point that `@import`s eleven parts
under `css/main/` (app shell, editor, repository and account, World View, World navigation panels, spatial
panels, tools and settings, identity/publications/peers, World map and places, publication evidence, World
encounters and history; 108–789 lines each). The parts are contiguous slices of the old file imported in their
original order, so the cascade is unchanged: joined back together they match the old file line for line, and
Chromium parses the old and new stylesheets into the same 877 rules in the same order. `index.html` is untouched.
The nine source-reading tests that read `css/main.css` now read its parts through `stylesheetFiles()` in
`tests/support/SourceFileGroups.js`.

**Publications template split into sections.** `ui/views/DecentralizedPublicationsView.js` (4,389 → 1,188 lines)
keeps the page's outer template, but its largest sections now live as template strings in nine modules under
`ui/views/decentralizedPublications/templates/`: the three tools tabs (Blockchain Anchoring, Archive Tools,
References & Achievements) and, per publication, the Distribution section and the Snapshot, Evidence and
Placements tabs (the Evidence tab further split into its anchor transaction plans and per-anchor evidence list).
They are interpolated back into `template`, so they render in the view's own scope with no new props or
components. The assembled template string is identical to the old one (269,631 characters), and the rendered
Publications page (DOM and every element's computed style, disclosures open) is identical before and after.
`publicationsPageFiles()` now includes the template sections after the view, and
`publicationsViewSourceWithTemplate()` returns the view with its sections expanded for checks that span the whole
template. Eighteen tests that read the view file alone now read it through one of these.

**WorldEncounterCanvas methods split by concern.** `ui/components/WorldEncounterCanvas.js` (2,464 → 1,708 lines)
keeps its props, data, computed properties, lifecycle hooks and template, plus `selectEncounter()` and
`refreshWorldViewFromRegistry()`. Its other 43 methods live in five modules under
`ui/components/worldEncounterCanvas/` (observer-local encounters; selection outcomes and their labels; material
inspection, repository admission and distribution; snapshot content views and comparison; publication discovery
and commentary), spread into `methods`. The label helpers moved with the methods that use them. Comparing the
component before and after: all 45 methods have the same source text apart from indentation, and props, data,
computed properties and the template are unchanged.

**WorldView and EditorView `setup()` split further.** `ui/views/WorldView.js` (2,275 → 1,951 lines) moves five
more concerns into `ui/views/worldView/`: viewport input, Home and Locations, Editor hand-off, document actions and
World presence sync. `ui/views/EditorView.js` (1,781 → 1,030 lines) moves five into a new `ui/views/editorView/`:
post-publish distribution, selection actions, the structure library, blueprint export and import, and structure
inspection. They follow the existing composable convention. Presence sync keeps its subscription bookkeeping
private and exposes `syncCurrentWorldSpatialPresence()` (the 100 ms interval) and `disposeWorldPresence()`
(teardown); that is the only change beyond moving code. EditorView's tab-indented section now uses spaces.
`refreshSpatialUI()` stays in WorldView: it reads 44 of the view's names. Each moved group was checked with a scope
analysis: every name it reads is passed in or imported, every name the rest of `setup()` uses is returned, no `let`
is shared across the boundary, and no composable runs before its inputs exist. The names `setup()` returns, the
templates and the component lists are unchanged, and ESLint's `no-undef`/`no-unused-vars` report nothing new
(WorldView's nine pre-existing unused destructured names remain). In Chromium, the Editor and a World View render
identical DOM and computed styles before and after, including after pointer, keyboard and button interaction
(with marker positions masked, since they vary from run to run).

**Tests read split files as groups.** Source-reading tests now read each split file through its group in
`tests/support/SourceFileGroups.js`, including tests that still passed reading the file alone, so checks that code
never does something keep covering the moved code. Other adjustments: method regexes that expected eight-space
indentation (moved methods now sit at four), inventories that list files (they now name the module holding the
code), and relative import paths quoted from source.

**More shared helpers.** 102 identical local copies of 17 small helpers across 64 files now come from shared
modules: `lerp()`/`smoothstep()` (`utils/interpolation.js`), `isFiniteCoordinate()`/`isFiniteXZPosition()`
(`core/document/FiniteCoordinates.js`), `responseContentLength()`/`byteLength()` (`utils/responseSize.js`),
`bytesToHex()`/`hexToBytes()`/`concatBytes()`/`reverseBytes()` for the Bitcoin and Base codecs (`utils/bytes.js`;
`identity/Ed25519.js` keeps its stricter versions), `hasOnlyKeys()` (`utils/typeGuards.js`), `normalizeRelayUrls()`
(`application/nostr/NostrRelayUrls.js`), and, in `application/claimSnapshotReconciliation/`, `candidateIdentityKey()`
(`CandidateIdentityKey.js`), `isGenuineDecision()`/`canonicalDecisionKey()` (`decision/DecisionRecord.js`) and
`isGenuineObservation()`/`canonicalObservationKey()` (`revalidationObservation/ObservationRecord.js`). The
reconciliation helpers are import-free leaf modules, so the views that use them still import no plan or discovery
code. Copies whose bodies differ were left alone. Source-pinning tests that count import lines now skip these
shared-helper imports, through `tests/support/SharedHelperImports.js`.

**EditorSession and WorldNavigationSession split further.** `application/editor/EditorSession.js` (1,420 → 465
lines) keeps its constructor, lifecycle, context queries and gizmo presentation. Its other 60 methods live in five
modules under a new `application/editorSession/`: selection editing, transforms, clipboard and groups, structures
and blueprints, and pointer input. `application/world/WorldNavigationSession.js` (1,805 → 791 lines) keeps its
constructor, `start()`, runtime setup and `dispose()`. Its other 64 methods live in five more modules under
`application/worldNavigation/`: navigation, selection, state queries, World streaming, and document operations.
`installMethods()` moved to `utils/installMethods.js`, since both classes use it now. Section headers the earlier
split left behind (Local World Experience, Fork-on-write, World Location Browser) now head the modules that hold
those methods. Leading tabs in `WorldNavigationSession.js` and three of its modules are now spaces. Verified by
snapshotting every prototype member (name, flags and source text) before and after: all 82 EditorSession and 264
WorldNavigationSession members are identical, as are both constructors. Tests that read either class's source now
read it with its modules through `tests/support/SourceFileGroups.js` (129 reads in 85 files). 35 of those tests
had been failing because they read only `WorldNavigationSession.js` after the earlier split; they pass now.

**WorldEncounterCanvas and OwnPublicationPanel split further.** `ui/components/WorldEncounterCanvas.js` (1,708 → 715
lines) moves its 36 computed properties into four modules under `ui/components/worldEncounterCanvas/` (canvas
projection, selection and inspection, distribution, snapshot comparison) spread into `computed`, and five template
sections into `ui/components/worldEncounterCanvas/templates/`. `ui/components/OwnPublicationPanel.js` (1,130 → 413
lines) moves 17 of its methods into two modules under a new `ui/components/ownPublicationPanel/` (publication actions,
the Snapshot diagnostic pipeline) and four template sections into its `templates/`. Module-level helpers moved with
the only code that uses them. Comparing each component definition before and after: the compiled template string is
identical, and so is the source of every prop, computed property, method, watcher and lifecycle hook, apart from
indentation. Tests read OwnPublicationPanel with its modules through `tests/support/SourceFileGroups.js` (186 reads in
103 files); checks on template order read `ownPublicationPanelSource()` or `worldEncounterCanvasSource()`, which
expand the template in place. Other adjustments follow the earlier splits: inventories name the module holding the
code, method regexes expect four-space indentation, and import paths quoted from source gained a `../`.

**WorldView template split further.** `ui/views/WorldView.js` (1,399 → 1,237 lines) moves three more template
sections into `ui/views/worldView/templates/`: the header and actions, the World lists, and the navigation HUD. The
expanded template (`worldViewSourceWithTemplate()`) is identical before and after. `setup()` is left as it is: what
remains is refs, injections, composable wiring, `refreshSpatialUI()` and the returned names, and the one cohesive
block left (the automatic Snapshot cascade, its retention reconciliation and the place-naming monitor) shares two
`let` flags with `refreshSpatialUI()` and unmount, so extracting it would change code rather than move it.

**Composition root split by subsystem.** `ui/main.js` (1,278 → 453 lines, 198 → 37 imports) calls seven compose
functions in a new `ui/main/`: identity and peers, content and Snapshots, anchoring, World discovery, injected-wallet
services, publication distribution, and Snapshot discovery. Each is a contiguous block of the old file moved
verbatim into a function, called at the same point, taking the earlier bindings it reads and returning the ones later
code uses, so evaluation order is unchanged. A scope analysis confirmed no block assigns an outer binding or has one
assigned from outside, and no hoisted function is used before its block. The Publication and Commentary wiring stays
in `ui/main.js`, because two late-assigned `let` bindings connect it to the injected-wallet services. Every
`app.provide()` call stays in `ui/main.js`, directly after the compose call that returns its value. Loading the app
in Chromium before and after gives identical results: all 119 provided values (constructor, member names and
normalized function source), console output, and the rendered home page and nine routes. Tests read the root with
its compose functions through `mainFiles()` (267 reads in 168 files); inventories that named `ui/main.js` now name
the compose function holding the code, and checks that only the composition root may read
`window.arweaveWallet`/`window.nostr` count `ui/main/` as part of it. Two unused bindings the old file already had
(`resolvedIpfsGatewayUrl`, `resolvedNostrRelayUrl`) moved unchanged.

**Leaderboard claim and snapshot files grouped into folders.** The 30 `application/leaderboard/` files that repeated
the folder's own name (up to 72 characters) now live in `leaderboard/claim/` (the claim record, history and their
views), `leaderboard/claimSnapshot/` (claim–snapshot association, correspondence and divergence views) and
`leaderboard/snapshot/` (the snapshot, its fingerprint, verification and exchange, and the snapshot-claim use cases),
with the `PublisherLeaderboard` prefix dropped. `PublisherLeaderboardView.js` and `PublisherRankingPolicy.js` stay
where they are. The four `ui/components/ReconciliationCandidate*` components moved to `ui/components/reconciliation/`
the same way. Exported identifiers are unchanged. Imports, source paths in tests, comments and docs name the new
paths; the two leaderboard family-census tests count the new folders (the family is now 83 files, since the folders
also hold six claim files the prefix never matched). The Bitcoin and Base anchoring folders keep their names, since
each file there is named after the class it exports.

**Shared test helpers.** Five helpers that test files each defined for themselves now come from `tests/support/`:
`assert()` (`Assert.js`, 992 files), `InMemoryStorageProvider` (`InMemoryStorageProvider.js`, 608),
`makeIdentity()` (`TestIdentity.js`, 165), the one-line source readers `readSource()`/`rawSource()`/`source()`
(`SourceText.js`, 363 copies; files keep their local names through `import { readSource as rawSource }`) and
`serialize()` (`Serialize.js`, 100). Only copies whose text matched the shared version exactly were replaced; the
comment describing a removed copy went with it, and imports and `SOURCE_ROOT` constants that only it used were
dropped. The counting `assert()` and `n()` stay in each file, since the browser runner loads every test into one
page and a shared counter would accumulate across files. 1,115 test files lose about 10,700 lines.

**A test suite that runs, passes and gates changes.** Before this change 156 of the 1,119 test files failed under
Node (144 already failed at the oldest commit in this clone), `tests.html` listed seven files that no longer
existed and left out twenty that did, and nothing ran the tests automatically. Most failures were not defects:
they were checks on source text (a string or regex matched against a file, an import count, a file-name census),
on git state (`git status`/`git diff` expected clean, or `git show` of an old commit), or on another test file
still passing, and they broke whenever code was moved or reworded.

- 327 test files were removed. 318 of the 348 files named as audits, reassessments, gates, baselines or closures
  went outright. The other 30 each covered production lines no other test did (measured with V8 line coverage):
  27 stayed with their text-only sections taken out, one (`AvatarInventory`) only matched the naming pattern, and
  two went after their behaviour checks moved to a new test or turned out to come from re-running since-deleted
  files. Seven more files that executed no production code at all went too. `ProductIntegrityBoundaryHardening` (which edited `core/collaboration/CausalStamp.js` on disk mid-run) became
  `tests/LayerBoundaries.test.js`, which reads real import statements: `core/` imports nothing from `application/`,
  `renderer/` or `ui/`, and `renderer/` nothing from `application/` or `ui/`. The behaviour checks of one closure
  audit moved to `tests/FailureOutcomeLabels.test.js`.
- In the tests that stayed, source-text and git-state assertions were removed, tests that sliced a function out of
  a view with a regex now mount the real composable (`usePostPublishDistribution`), and tests that had drifted from
  current APIs were corrected: an empty `CommandRegistry`, `MoveStructurePlacementCommand`'s `delta`, the world's
  `placements` key, remembering the wrong side of a peer connection, listening for a call's end only after
  hanging up, and the array shape of post-publish distribution results. Vocabulary checks over leaderboard
  claims and snapshots now look at field names, not at random signatures and did:key values that can contain
  "xp" or "tier" by chance.
- One product bug was found and fixed: `WebRtcPeerConnection` passed the remote side a `null` stream because
  `addAudioTrack()` sends a bare track, so a voice call could show as connected while `ChatView`'s `<audio>`
  element had nothing to play. The remote track is now wrapped in its own `MediaStream`.
- Line coverage of production code measured under Node went from 56,954 to 57,392 lines. The lines no longer
  covered are mostly the voice use case, which is now tested in Chromium (not measured). Two modules lost the only
  tests that reached them and got focused ones: `tests/SnapshotDistributionContentBackendSelection.test.js`, and
  every resolution outcome's label in `tests/FailureOutcomeLabels.test.js`. The third,
  `application/publication/PublicationAuthorNameIdentityConvergence.js` (the "several identities publish under
  this name" notice), is imported by no production file, so it has no test until something uses it.
- A revoked identity's new connection attempt is now checked for what matters: it never authenticates (its own
  handshake fails at once, the other side's times out). Creating the invitation itself still succeeds, without an
  identity hint.

How tests run now: `npm test` (Node 22). `tests/run.mjs` runs every file in its own process, in parallel, with
`tests/support/NodePreload.mjs` supplying Vue (the existing shim) and WebRTC (`node-datachannel`); files that open
real peer connections run one at a time afterwards, with local ICE candidates only (no external STUN server).
`tests/support/RunTestFile.mjs` ends a test's process once nothing can run again, because libdatachannel's threads
can otherwise keep it alive after the test has passed; it exits the way Node would have, 13 included for a
top-level `await` that never settled.
The four voice tests need Web Audio and media tracks, start with `// @environment browser`, and run in headless
Chromium through `tests/run-browser.mjs`. `tests.html` is gone. `.github/workflows/tests.yml` runs the Node tests,
the rendezvous worker's tests and the browser tests on every pull request and on pushes to `main`. Testing rules
are in docs/CodingConventions.md.

**Key handling on audited and platform cryptography.** Identity keys were signed by a hand-written, BigInt Ed25519
and SHA-512 (not constant-time and never reviewed), protected by a home-made cipher with 600 PBKDF2 iterations,
stored unencrypted unless the user typed an optional passphrase, and generated with a silent `Math.random` fallback
when no secure random source existed.

- `identity/Ed25519.js` keeps its API but delegates to noble-curves 2.4.0 and noble-hashes 2.4.0 (noble-curves was
  audited by Trail of Bits at 2.3.0; 2.4.0 adds hardening on top). Their ES modules are copied into `vendor/` by
  `scripts/vendor.mjs`, which only rewrites the package-name imports into relative paths so the browser and
  Node load the same files; `tests/IdentityCryptography.test.js` fails if `vendor/` differs from the pinned npm
  packages. Verification is strict RFC 8032 (non-canonical S and small-order keys are rejected), and signatures
  interoperate with WebCrypto's Ed25519 in both directions. `randomSeed()` throws when `crypto.getRandomValues` is
  missing.
- `identity/KeyEncryption.js` uses WebCrypto: PBKDF2-HMAC-SHA256 with 600,000 iterations and AES-256-GCM, records
  refusing more than 10,000,000 iterations. Legacy records still decrypt (with the same primitives, through WebCrypto)
  and are re-encrypted in the current format on the next successful unlock or export; a fixture written by the old
  code (`tests/fixtures/legacy-identity-key-encryption.json`) proves both a stored key and a version 1 export file
  still open. Identity export files are now `formatVersion: 2`; import accepts 1 and 2.
- Because WebCrypto is asynchronous, the operations that derive a key are too: `createProtectedLocalIdentity()` (new),
  `protectIdentity()`, `unlock()`, `changePassphrase()`, export and import. Everything else stays synchronous:
  `createLocalIdentity()` and `login()` create unprotected identities and now refuse a passphrase instead of taking
  one; `authenticate()`, `declareSuccessor()`, `revokeIdentity()` and the device grants require a protected identity
  to be unlocked first. `IdentityUseCase` keeps the UI's one-call shape (it unlocks with the given passphrase when
  the identity is locked) and publishes the lock state once per action.
- Passphrases are the default. New passphrases (creating, protecting, changing, and exporting an unprotected
  identity) need at least 8 characters. The login dialog and My Identities ask for a passphrase and its
  confirmation, explain that there is no reset, and create an unprotected identity only after the user ticks
  "Create without a passphrase". Unprotected identities are marked ⚠ Unprotected in My Identities, which gains a
  Protect with Passphrase action (the provider supported it; no UI offered it). Actions that derive a key show
  progress. An end-to-end run in Chromium covered the opt-out, a protected identity signing a publication, unlocking
  after a reload, protecting an existing identity and unlocking a legacy key, which was upgraded in storage.

**Scripts served from the app's own origin, under a Content Security Policy.** The page loaded Vue, Vue Router,
`@vue/devtools-api` and Three.js from unpkg with no integrity check, so whoever controlled that CDN (or the path to
it) could run code with access to every identity key the page unlocks.

- `scripts/vendor-noble.mjs` became `scripts/vendor.mjs`, which also copies Vue 3.4.31 (the full browser build,
  since templates compile in the browser), Vue Router 4.4.5, `@vue/devtools-api` 6.6.4 and Three.js 0.160.0 (the
  module build and `OrbitControls`) into `vendor/`, byte for byte, with each package's license and version. The
  versions are the ones the CDN URLs named, now pinned exactly in `package.json`. `index.html`'s import map and the
  browser test runner point at `vendor/`, and the app works offline.
- `index.html` carries a Content Security Policy: scripts only from the app's origin plus the import map by hash
  (`'unsafe-eval'` remains for Vue's template compiler), styles and fonts only from the origin, no objects, frames,
  workers, `<base>` or form submissions. `connect-src` allows any HTTPS/WSS endpoint, because relays, gateways and
  APIs are user-configurable, and plain HTTP only to localhost (the IPFS node).
- `tests/VendoredLibraries.test.js` replaces the vendor check in `tests/IdentityCryptography.test.js` and covers every
  package; `tests/ContentSecurityPolicy.test.js` checks the import map's hash, the directives, and that every
  import-map entry is a vendored file.
- New `docs/Deployment.md`: hosting requirements, how to upgrade a vendored library, the policy directive by
  directive, and the response headers a host should add (`frame-ancestors`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy`).
- In Chromium with every request to another host blocked, all routes render with no policy violations, and the
  end-to-end run (creating a protected identity, building, saving, publishing and the Repository's thumbnails)
  passes; an injected inline script and a script from another origin are both refused.
- CI: `tests/UserConfigurableRendezvousConfiguration.test.js` sent a real lookup to the default rendezvous server.
  Offline that failed at once; on GitHub's runners it connected, and the open socket kept the test's process
  alive until the runner's timeout. The test now uses its fake WebSocket, and `tests/support/NodePreload.mjs`
  makes WebSocket and fetch to any host but this machine fail immediately in every Node test.

**Rendezvous server: signed changes and limits.** The reference server in `server/rendezvous-worker/` authenticated
no one: anyone could overwrite any identity's entry, withdraw it with a publication id anyone can look up, set an
expiry decades away, and fill its storage.

- PUBLISH now requires the publication to be signed by the identity it names. Identity ids are `did:key`s, so the
  server verifies each signature against the id itself (WebCrypto Ed25519, over the same canonical envelope the app
  signs) and needs no accounts. The app already signed publications whenever it could; a locked identity is now told
  to unlock instead of publishing unsigned.
- REMOVE carries the identity's signature over withdrawing that one publication: a new `rendezvous-removal` signature
  type (`core/social/RendezvousPublicationEnvelope.js#getRendezvousRemovalSigningDescriptor`), produced by
  `peer/RendezvousPublicationSigning.js#signRendezvousRemoval` and sent by `RendezvousDiscoveryProvider.unpublish()`.
- The server refuses a publication older than the stored one (no rollback to an old endpoint) and keeps a withdrawn
  entry as a tombstone until it expires (a withdrawn publication cannot be replayed).
- Limits: 32 KB messages, publications lasting at most 15 minutes and dated at most 5 minutes ahead, 120-request
  bursts then 2 per second per connection, 16 connections per IP address, and 100,000 stored identities
  (`MAX_ENTRIES`). The entry count is kept in storage and recounted by the sweep alarm.
- Tests: `server/rendezvous-worker/worker.test.js` now uses real Ed25519 identities and covers forgery, tampering,
  replay, withdrawal, every limit and the connection cap; the new `tests/RendezvousWorkerInterop.test.js` runs the
  app's own client classes against the worker through an in-memory WebSocket.
- Not done here: the default server is still one personal `workers.dev` deployment. Running more than one server
  (the app already publishes to and looks up on every configured URL) is an operations task for the release.

**TURN credentials: no key in the app, and no request on page load.** `peer/IceServerConfig.js` held a Metered API
key and `ui/main` fetched TURN credentials with it in the background on every page load: every visitor, signed in or
not, contacted `forkbuild.metered.live`, and anyone could read the key and spend the account's relay quota.

- The key and the Metered endpoint are gone from the app. The rendezvous worker gains `GET /turn-credentials`: with
  `METERED_DOMAIN` and the `METERED_SECRET_KEY` secret set, it creates a Metered credential that expires after an
  hour and returns its ICE servers (`{ iceServers, expiresAt }`), answering each IP address at most 20 times an hour.
  Without those settings it answers 404.
- The app asks for credentials only when a connection starts: `WebRtcPeerConnectionProvider` takes a `turnIceServers`
  source and `prepareIceServers()`, which `PeerSessionManager` awaits before `createInvitation()`,
  `acceptInvitation()` and `connectToDiscovered()`. The source (`createTurnCredentialSource()`) asks the configured
  rendezvous servers (`wss://host` → `https://host/turn-credentials`), caches the credential until five minutes
  before it expires (a failure for ten minutes), shares concurrent requests, and degrades to STUN (plus any user TURN
  entry) within 5 seconds.
- Tests: `tests/IceServerConfig.test.js` is rewritten for the new source and hook, including that constructing the
  provider requests nothing; the worker tests cover the endpoint, its rate limit, CORS and that the secret key never
  appears in a response. Source-text assertions on the old background fetch were removed, as was
  `TurnWebRtcIntegration`'s Section J, which re-ran other test files as child processes.
- Operator action: the old key was public in this repository's history, so it must be rotated in the Metered
  dashboard, and the worker redeployed with the new settings.

**Editing while signed out, and a full browser storage.**

- Every brick placed while signed out (or with a locked identity) threw an uncaught error: the Editor's and World
  View's command propagation handlers (`DocumentCommandPropagationUseCase`, `WorldCommandPropagationUseCase`) tried
  to broadcast each local edit and threw because no identity could sign it. With no identity there is also no
  authenticated peer to send to, so the handlers now skip broadcasting and the edit stays local.
  `tests/SignedOutEditingPropagation.test.js` covers both, signed out and locked.
- Full storage: `LocalStorageProvider.save()` turns each engine's quota error into `StorageFullError`
  (`storage/StorageFullError.js`), whose message is fit to show (World View already shows error messages). The Editor's
  save failure says storage is full and points to Export instead of "Try again", which cannot help
  (`ui/components/saveFailureMessages.js`). The autosave timer no longer throws: `AutosaveScheduler` takes an
  `onError`, and the Editor reports a paused crash recovery once until a save succeeds. These messages stay up for 10
  seconds. `tests/StorageFullHandling.test.js` covers them; in Chromium, with storage filled, placing a brick and
  pressing Ctrl+S showed both messages and no uncaught error.
- Getting Started now explains the crash-recovery copy, the storage limit, and that building needs no login.- `tests/AvatarCollision.test.js` failed about one run in seven: its wall was placed at a hash of a random
  publication id, so it landed on different procedural terrain, water and trees each run. It is now placed at a
  fixed spot (0 failures in 30 runs).

**Release preparation for 1.0.**

- The advanced areas are marked **Experimental**: routes carry `meta: { experimental: true }`
  (`/publications`, the leaderboard, reconciliation and publisher snapshot claim pages, and the anchoring and
  Bitcoin settings), and `ui/components/ExperimentalBanner.js` is shown above each of them. The Publications link
  and the two settings rows carry an Experimental badge. Nothing was removed.
- New documents: `SECURITY.md` (private reporting through GitHub, scope), `CONTRIBUTING.md`, `docs/Privacy.md`
  (what is stored, and every server the app can contact and when) and `docs/ReleaseNotes-1.0.md` (a draft: the app
  still reports 0.9.703 until the release is tagged).
- Getting Started no longer says to open `index.html` from disk, and marks Publications experimental; the README
  lists the experimental areas and no longer says there is no central server, since the default setup uses a
  rendezvous server.
- The top navigation's links no longer break across lines, and wrap as whole links on narrow windows.

**TURN relay from Cloudflare.** Metered's free tier refuses to create credentials through its API (the rendezvous
worker's `/turn-credentials` answered 400, "not available with the Free Tier"), so the worker gains Cloudflare
Realtime TURN: with the `CLOUDFLARE_TURN_KEY_ID` and `CLOUDFLARE_TURN_API_TOKEN` secrets it asks
`rtc.live.cloudflare.com` for ICE servers with an hour-long credential, dropping port-53 entries, which browsers
block. Cloudflare is used when both providers are configured. Every provider now counts against a monthly allowance
(`TURN_CREDENTIALS_PER_MONTH`, default 10,000); past it the endpoint answers 503 and the app connects without a relay.
A failing provider's 502 names the step and status, with the key blanked; if Metered's credential listing fails, the
new credential is used with Metered's standard relay addresses. `wrangler.toml` no longer sets `METERED_DOMAIN`.

**1.0.0 (2026-09-25).** The version moves from 0.9.703 to 1.0.0 (`core/app/version.js`, shown on the About page, and
`package.json`), and `docs/ReleaseNotes-1.0.md` is no longer a draft. The release is tagged `v1.0.0`.

**Watching the relay allowance.** The rendezvous worker gains `GET /turn-stats` (this month's credential count, the
allowance and the provider; counts only, so it skips the origin check and opens in a browser), logs a warning at 80%
of `TURN_CREDENTIALS_PER_MONTH` and on every request refused past it, and `wrangler.toml` enables `[observability]`
so those logs are kept and searchable in the Cloudflare dashboard.


## Local storage in IndexedDB (unnumbered, 2026-09-25)

**Documents, chat history and everything else local now live in IndexedDB.** localStorage gives each site about
5 MB, which is why the storage-full handling above was needed. Every store already went through the synchronous
`StorageProvider`, and its 63 callers rely on getting an answer immediately, which IndexedDB cannot give. So instead of making the
whole app asynchronous, `storage/LocalStorageProvider.js` now keeps its JSON strings in a pluggable backend, and
`storage/IndexedDbStorageBackend.js` is one: it reads the whole database into memory once at startup, answers reads
from memory, and commits writes in the background, one relaxed transaction per task. No store or use case changed.

- `ui/boot.js` is the new page entry point: it opens storage (`storage/openBrowserStorage.js`) and only then imports
  `ui/main.js`, so no module can read storage before it is ready. If IndexedDB is missing or does not open within
  10 seconds, the session keeps using localStorage.
- On open, any `forkbuild:` entries in localStorage are moved into IndexedDB (replacing the same names) and then
  removed from localStorage, so existing data carries over, and so does anything saved during a localStorage session.
- Save (Toolbar button and Ctrl/Cmd+S, through `ui/components/saveDocument.js`) waits for `flushLocalStorage()`,
  which commits with strict durability, so "Saved" means stored and a full storage is still reported with
  `StorageFullError`; the document is then marked unsaved again. The first flush asks the browser for persistent
  storage (`navigator.storage.persist()`), so data is not evicted under disk pressure.
- A failed background write stays in memory and is retried with the next commit; `onWriteError()` reports it.
- Tabs: after a commit the written names are broadcast on the `forkbuild-storage` BroadcastChannel and other tabs
  read those entries back from IndexedDB. Reading, rather than taking the values from the message, keeps each tab's
  copy equal to disk, because IndexedDB orders transactions and messages can arrive in any order. Entries a tab has
  written and not yet stored are left alone.
- Tests: `tests/IndexedDbStorageBackend.test.js` (batching, durability, failures and retry, tabs, Save, fallback,
  against a fake database) and `tests/IndexedDbStorageBackendBrowser.test.js` (real IndexedDB in Chromium:
  reopening, moving localStorage data in, a 12 MB entry, two tabs). In Chromium the app starts as before, moves an
  existing localStorage entry into IndexedDB, and Ctrl+S stores the document and its manifest in IndexedDB.
- Not changed: the whole dataset stays in memory, which suits the tens of megabytes this app keeps. If published
  content (`content:`, `snapshot:`) grows into hundreds of megabytes, those stores should read IndexedDB
  asynchronously instead.

## Instanced brick rendering (unnumbered, 2026-09-25)

**Bricks are drawn as instances, not one mesh each.** WorldRenderer used to give every brick its own `THREE.Mesh`,
`BoxGeometry` and material: one draw call per brick, which made builds of tens of thousands of bricks unusable (a
hollow 233×233 pyramid is 54,289 bricks). `renderer/BrickInstanceRegistry.js` replaces `renderer/MeshRegistry.js`:
bricks of the same definition within the same 16-unit cube of space share one `InstancedMesh` (a chunk), with one
material for every chunk and one geometry per definition.

- Per instance: its transform, its color (`instanceColor` over a white material) and a highlight: an
  `instanceEmissive` attribute that the material's shader (`onBeforeCompile`) adds to its emissive light, so selection
  looks exactly as `material.emissive` did. A chunk starts at 64 instances and doubles when full; removing a brick
  moves the chunk's last instance into its slot. Chunks are spatial so frustum culling and the raycaster's
  bounding-sphere test skip whole regions.
- The registry maps brick id → document and building, and answers what picking, selection and presence outlines ask
  (`brickIdForIntersection()`, `getPosition()`, `getBounds()`, `setHighlight()`, `forEachPosition()`).
  `WorldRenderer#brickInstances` replaces `#meshRegistry`; `PickingService`, `SelectionRenderer`,
  `SpatialSelectionRenderer` and `RemoteSpatialPresenceRenderer` use it. A picked face's normal now includes the
  instance's rotation.
- `BrickRenderer#describe()` gives a brick's definition, transform and resolved color; `ThreeBrickFactory` builds
  geometry on its own (`createGeometry()`), and still builds standalone meshes for structure placements, previews and
  thumbnails, which are unchanged.
- Tests: `tests/BrickInstanceRegistry.test.js` (batching, growth, removal, moves across chunks, WorldRenderer events,
  picking with rotated instances, marquee, highlights, presence outlines) and
  `tests/BrickInstanceRenderingBrowser.test.js` (real WebGL: each instance's color and highlight on screen). Seven
  tests that built fake per-brick meshes now use the registry.
- Measured in headless Chromium on the hollow pyramid (54,289 cubes, whole pyramid in view): draw calls 54,289 → 316,
  JavaScript time per `render()` 386 ms → 2.2 ms, building the scene 1.4 s → 0.16 s, JS heap 819 MB → 29 MB, one pick
  16 ms → 2.6 ms. The solid pyramid (2,135,445 cubes), impossible before, takes 680 draw calls, 5 ms of JavaScript
  per frame, 9.7 s to build and 813 MB of heap. Frame times there are dominated by software rasterization (no GPU),
  so they say nothing about a real GPU. In the Editor, the pyramid opens and a clicked brick glows exactly as before
  (pixel-identical screenshot).
- Not changed: every brick is drawn, including ones hidden inside a solid build, so a solid pyramid still sends about
  25 million triangles per frame to the GPU; skipping bricks enclosed on all six sides is the natural next step.
  Structure placements are still one mesh per brick.

## Sharing large builds (unnumbered, 2026-09-25)

**Large content moves between peers in parts, and large Snapshots are routed to IPFS.** A build's bytes leave a
device three ways: the peer `forkbuild:content` protocol (publication content by hash), the peer
`forkbuild:snapshot-content-transfer` protocol (Snapshot materialization), and Snapshot distribution to Arweave or
IPFS. The two peer protocols refused anything over 48 KB (about 350 bricks), and Arweave took at most 256 KiB. The
other 48 KB limits (World Encounter material, publication material, discovery envelopes) apply to the signed
publication record, never to a build, so they stay.

- `application/peer/ChunkedPeerTransfer.js`: content too large for one RESPONSE goes as `RESPONSE_PART` messages, each
  part's JSON-escaped text at most 60 KiB, so every message fits the 64 KiB peer message limit whatever the content
  escapes to. The sender pauses while the data channel holds more than 1 MiB (`PeerConnection#bufferedAmount`, new). The
  receiver (`PartAssembler`) takes parts in any order, ignores duplicates, and accepts parts only for content it
  requested (`OutstandingRequests`), at most 64 MiB per transfer and two transfers at once, dropping one idle for 30 s;
  the joined content is hash-checked exactly like a RESPONSE. Content that fits is still one RESPONSE, and older peers
  ignore the new kind. See docs/Protocol.md, "Large content in parts".
- Both exchanges report `onTransferProgress()`, and `PeerContentRetrievalCoordinator` and
  `MaterializeSnapshotFromPeerUseCase` restart their 8 s wait on each part, so the timeout bounds silence rather than
  the whole transfer.
- `ContentStore#maxContentBytes` (Infinity unless a store sets one): the Arweave stores take it from the signer's new
  `maxDataBytes` (the injected wallet signer signs single-chunk transactions, 256 KiB). `executeSnapshotDistributionCommand`
  refuses a larger build before anything is signed or uploaded, with `ContentTooLargeError`: "This build is 7.4 MB, more
  than the 256 KB Arweave storage accepts. Choose IPFS storage to distribute it." IPFS has no limit.
- IPFS uploads (local node, remote pinning) get one more second of timeout per 128 KiB (`utils/uploadTimeout.js`), so
  a multi-megabyte upload over a slow connection is not cut off; smaller uploads keep their timeouts.
- Tests: `tests/ChunkedPeerTransfer.test.js` (splitting, validation, reassembly bounds, send-buffer waiting, both
  exchanges over an authenticated connection, unsolicited and forged parts, timeouts restarting on progress, Arweave
  refusal and store limits) and `tests/ChunkedPeerTransferWebRtc.test.js`: the hollow 233-base pyramid (54,289 bricks,
  7.4 MB) crosses a real WebRTC data channel in 141 parts in 0.4 s (on one machine), send buffer peaking at 330 KiB, and
  arrives verified.
- Not changed: Arweave storage still means one single-chunk transaction; multi-chunk Arweave uploads (and bundling) are
  unimplemented, so large builds go to IPFS or directly to peers.

## Compact document format (unnumbered, 2026-09-25)

**Document schema 2 stores bricks as a table, and new bricks get short ids.** Of the 136 bytes a brick took in a
stored or published document, 36 were its UUID and most of the rest repeated property names. The hollow 233-base
pyramid was 7.49 MB.

- `core/building/BrickTable.js`: each building's bricks are one `brickTable`: `definitions` and `colors` palettes in first-use
  order, `ids`, and six numbers per brick (definition index, x, y, z, rotation, color index or 0). Bricks keep their
  order, so the form is canonical and content hashes stay meaningful. `Building`/`World#toJSON({ compactBricks })`
  write it and `Document#toJSON()` asks for it; `Building.fromJSON()` reads either form; `World#toJSON()` without the
  option is unchanged for in-memory uses (forking, command history).
- `DOCUMENT_SCHEMA_VERSION` is 2. The schema 1 → 2 migration turns each `bricks` array into a table and changes
  nothing else, ids included; schema 0 documents migrate through it too. `DocumentValidator` checks the table, naming
  the brick and field at fault. A published schema 1 snapshot keeps its bytes and still verifies. An app older than
  this one refuses schema 2 documents as newer than it supports.
- `createBrickId()`: new bricks, and a fork's copied bricks, get 12 random characters from `[0-9A-Za-z]` (71 bits;
  about a one-in-a-billion chance of any collision in a two-million-brick document) instead of a 36-character UUID.
- Hollow pyramid: 7.49 MB → 3.09 MB for an existing document (UUIDs kept), 1.79 MB built new (4.2× smaller); the solid
  pyramid 290 MB → 70 MB. Serializing it takes 7 ms instead of about 85, stringifying 10 ms instead of 80.
- Autosave and Save no longer parse the previous checkpoint to learn its revision: `LocalRecoveryStore` keeps a small
  `recovery-info:{documentId}` record (`RecoveryStore#loadRevision()`), and falls back to the checkpoint for ones
  written before it. Save no longer parses the checkpoint twice. An autosave of the hollow pyramid (median of repeated
  runs, storage writing JSON text) takes 28 ms for a new build and 37 ms for one with UUIDs, instead of 119–135 ms.
- Tests: `tests/CompactDocumentFormat.test.js` (codec, validation, short ids, canonical round trip, schema 0/1
  migration with UUIDs and groups, old snapshots verifying, forks, sizes, revision reads); twelve tests that read
  stored bricks directly now go through `tests/support/StoredDocumentBricks.js`, and the historical fixtures gain
  `SCHEMA_1_DOCUMENT` next to a schema 2 `CURRENT_DOCUMENT`. In the browser, a schema 1 document written the old way
  opens in the Editor and is saved back as schema 2.
- Not done: autosave still writes the whole document. At hollow-pyramid scale that is now cheap; a change-only
  checkpoint (a base plus a journal of brick changes, compacted from time to time) would matter only near the solid
  pyramid's scale, where saving, loading and memory are all limits anyway.

## Published copies stay on disk (unnumbered, 2026-09-25)

**Published content and snapshots are no longer held in memory.** The IndexedDB backend read every entry into memory
at startup. Publishing a build stores it three times (the editable document, `snapshot:{publicationId}` and
`content:{hash}`), and every publication received from peers adds a `content:` entry, so memory and startup grew with
everything ever published or seen: three published hollow pyramids were 16.4 MB, all resident.

- `IndexedDbStorageBackend`: entries under `COLD_KEY_PREFIXES` (`content:`, `snapshot:`) are cold. `open()` reads
  every name but only non-cold values (key ranges around the cold prefixes); a cold write stays in memory until stored,
  then moves to a warm cache (16 M characters, most recently used first, the latest value always kept); `loadItem()`
  reads one asynchronously (concurrent reads of one entry share a read); `hasItem()`, `keys()` and `isLoaded()` answer
  without reading. A synchronous `getItem()` of a cold entry not in memory throws `StorageEntryNotLoadedError`
  (`storage/StorageEntryNotLoadedError.js`) rather than returning null, which would read as "not stored". Other tabs'
  cold writes update the index and drop the warm copy; entries moved from localStorage are cold too.
- `LocalStorageProvider#load()` rethrows that error with `ready`, a promise already reading the entry (a failed read
  never surfaces as an unhandled rejection); `loadAsync()` and `exists()` are new on `StorageProvider`.
  `retryWhenLoaded(read)` runs a synchronous reader from async code, waiting for each entry it finds on disk.
- `LocalContentStore#get()` is asynchronous, like every other ContentStore; `has()` checks existence without reading;
  `getSync()` serves World View. The four UI distribution paths that read it synchronously now await it;
  `CreateExternalSnapshotPlacementUseCase` reads through `retryWhenLoaded()`.
- World View streaming stays synchronous (the rule `tests/WorldLifecycleIdentityProductReassessment.test.js` pins): a
  world whose published content is still on disk is skipped without counting as a failed load, and the next periodic
  `updateSpatialView()` loads it.
- Measured in Chromium with three published hollow pyramids: 16.41 MB stored, 5.36 MB held in memory after a restart
  (the three editable documents); opening the database took 15 ms. The Editor opens them as before.
- Tests: `tests/ColdStorageBrowser.test.js` (real IndexedDB: names without values at open, reading on demand, the
  bounded cache, cold writes, removal, two tabs, content moved from localStorage, and a published World loading
  through `LoadPublishedWorldSessionUseCase` once read) and `tests/StreamingColdContent.test.js`.
- Not changed: editable documents stay in memory, since about twenty places read them synchronously (collision and
  selection against placed structures, World View streaming, search, catalogs, the Editor). Keeping them on disk too
  means making those reads asynchronous, a larger change of its own.

## Steem announcement substrate proposed (unnumbered, 2026-09-25)

**A written proposal for Steem as a third Announcement/Discovery substrate, before any code.** Nostr relays may drop
events, and Arweave charges per post. Steem blocks become irreversible within about a minute, which gives
announcements a durable, ordered and timestamped place at no per-post fee.

- `docs/Protocol.md`, "Proposed: Steem Announcement Substrate": announcements are replies to monthly discovery
  threads (`@forkbuild/forkbuild-<family>-<YYYY-MM>`), not top-level posts, so they stay out of Steem tag feeds.
  Threads rotate monthly because `get_content_replies` has no paging. Threads and announcements decline payout and
  turn votes off in the same transaction, so announcements can't be downvoted. Signing goes through Steem Keychain.
  The existing envelopes are carried unchanged and verified by the existing verifiers. Readers accept direct replies
  only, ignore votes and reputation, and read configurable thread accounts and API nodes.
- "Discovery thread", not "anchor", because PublicationAnchor already means anchoring evidence.
- `docs/Publishing.md` points to the proposal.
- Not done: no code yet. The `@forkbuild` account exists; its threads have not been created.

## Steem discovery thread page (unnumbered, 2026-09-25)

**An operator page that creates the monthly Steem discovery threads.** The threads must exist before anyone can
announce, at least twelve months ahead. Posting 52 of them by hand, five minutes apart, each with votes off in the
same transaction, is error-prone, and steemit.com's editor cannot turn votes off at all.

- `core/networks/SteemDiscoveryThread.js`: families, `YYYY-MM` periods, permlinks, the thread post and its `comment` +
  `comment_options` operations, and `checkSteemDiscoveryThreadContent()` for what `get_content` returns (author,
  root post, category, declined payout, votes and curation off, replies on, metadata). The app will reuse it when
  announcing and reading are built.
- `steem/SteemRpcClient.js` (condenser_api calls with API node failover; a chain error is never retried on another
  node) and `steem/SteemKeychainBroadcaster.js` (Keychain holds the key; ForkBuild never sees it).
- `scripts/steem-threads/`: check, preview the operations, and create the missing threads. It waits for the chain's
  root-post interval from the account's `last_root_post` and from its own last post, re-checks each thread just
  before posting, confirms each on the chain, and stops at the first refusal, unconfirmed post or wrong thread.
- Tests: `tests/SteemDiscoveryThread.test.js`, `tests/SteemRpcClient.test.js`, `tests/SteemKeychainBroadcaster.test.js`
  and `tests/SteemThreadCreation.test.js` (a fake chain and clock: pacing, skipping, stopping). The page was also
  driven in Chromium against a mocked API node and a fake Keychain.

## Steem announcements decline payout, votes stay on (unnumbered, 2026-09-26)

**Threads and announcements now only decline payout; they no longer turn votes and curation off.** Creating the
first thread failed with Steem Keychain's "Posting key is incorrect" although the key was right. Tests on
`@forkbuild` narrowed it down: a custom_json, a plain post, and a reply with its `comment_options` declining payout
all signed and broadcast, while the same reply with `allow_votes` and `allow_curation_rewards` false failed inside
Keychain before anything was broadcast. Keychain cannot sign options that turn votes off.

- `core/networks/SteemDiscoveryThread.js`: `comment_options` sends `allow_votes: true` and `allow_curation_rewards: true`,
  and the thread check no longer requires votes to be off (a thread with them off still passes). The thread text
  says votes don't change whether an announcement is accepted.
- `docs/Protocol.md`: the thread and announcement options, and why votes stay on. With payout declined a vote moves
  no rewards, so there is little reason to downvote, and readers ignore votes anyway.
- The thread page links the repository's favicon.
- Also learned: a test post was upvoted within minutes, after which the chain refused to change its options
  (`comment.abs_rshares == 0`). Sending the options in the post's own transaction, as the page does, is required.

## Reading Steem announcements (unnumbered, 2026-09-26)

**ForkBuild now reads Publications, Snapshots, Place Naming claims and Commentary from the Steem discovery threads.**
The four September 2026 threads exist on the chain, so readers can find announcements as soon as anyone replies;
announcing from the app comes next.

- `core/networks/SteemDiscoveryAnnouncement.js`: reads one reply's shape (direct reply to the thread, `forkbuild.version` 1,
  the thread's family, an object envelope) and nothing more; the envelope is checked by its family.
- `application/steem/SteemDiscoveryThreadReader.js`: reads one family from every thread account's monthly threads,
  from the first configured month (default 2026-09) to now, at most 36 months, four requests at a time. It keeps
  the newest 2,000 replies per thread, caches earlier months for 10 minutes and the current month for 30 seconds, and reports found, empty or
  unavailable; one failed thread never hides the others. `steem/SteemRpcClient.js` gains `getContentReplies()`.
- One adapter per family, each matching the existing Nostr/Arweave shape: `SteemPublicationDiscoveryQueryService`
  (leads for the World discovery registry), `SteemSnapshotDiscoveryQueryService` (joins the snapshot candidate
  search, with `searchWithOutcome()`), `SteemPlaceNamingDiscoverySource` (one thread for all regions, so it keeps only
  envelopes whose world and region derive the requested tag) and `PublicationCommentarySteemDistribution` (read by
  a new substrate-neutral `DiscoverPublicationCommentaryUseCase` and added to "Check for new comments").
- Settings: `core/networks/SteemReadingConfiguration.js`, `storage/SteemReadingConfigurationStore.js`,
  `SetSteemReadingConfigurationUseCase` and Network Settings → Steem (`/settings/steem`): API nodes, thread
  accounts, first month. The commentary status line now lists three unreachable networks as "Nostr, Arweave or
  Steem".
- Tests: `tests/SteemDiscoveryThreadReader.test.js`, `tests/SteemAnnouncementReaders.test.js` (each adapter, and each
  through the real composite service it feeds) and `tests/SteemReadingConfiguration.test.js`. Two older tests that
  count commentary wiring in `ui/main.js` now expect the Steem source. The app was loaded in Chromium, and the
  settings page saved, refused an `http://` node, and linked from Network Settings.
- Not done: announcing to Steem from the Distribute dialog and commentary posting; nothing has been read from the
  real chain yet, since this environment can't reach a Steem node.

## Announcing on Steem (unnumbered, 2026-09-26)

**Publications, Snapshots, Place Naming claims and Commentary can now be announced on Steem**, completing the
substrate: Steem is the third choice, next to Nostr and Arweave, wherever an announcement substrate is chosen.

- `core/networks/SteemDiscoveryAnnouncement.js` builds the reply and its `comment_options` (payout declined, votes on, shared
  with the threads through `steemDeclinedPayoutOptions()`), the reply permlink, and a size bound.
- `application/steem/SteemAnnouncer.js` announces as the device's saved account (`core/networks/SteemAnnouncingConfiguration.js`,
  Network Settings → Steem → Posting), through Steem Keychain looked up at announce time. It checks the current
  month's thread exists and accepts replies (once per thread), refuses an announcement over 64 KiB, and reports
  what it broadcast with status "accepted". Every refusal has its own message: no account, no Keychain, a missing or
  closed thread, an unreachable node, too large, or a declined signature.
- One publisher per family with the existing Nostr/Arweave shapes: `SteemPublicationDiscoveryPublisher`,
  `SteemSnapshotDiscoveryPublisher`, `SteemPlaceNamingDiscoveryPublisher`, and
  `PublicationCommentarySteemDistribution#publish()`. `SteemReadingRuntimeComposition` became `SteemRuntimeComposition`.
- Wiring: the publication runtime, orchestrator and command pass a Steem publisher through for `'steem'`; the
  snapshot publisher resolver, place naming runtime and commentary wrapper select Steem; the Editor and World View
  Distribute dialogs, the Publications page and the commentary form offer Steem, and route it like Arweave (one
  publisher, not a relay fan-out); the Announcement / Discovery default accepts `'steem'`. The commentary form warns
  before posting to Steem when no account is set or Keychain is missing, since a comment's distribution runs after
  the local save and its failure is otherwise silent.
- Tests: `tests/SteemAnnouncer.test.js` (operations, the announcer's refusals, a round trip where each family's
  publisher posts and its reader reads it back, the account setting, and the composition branches). Four older tests
  that pin the two-choice selects and commentary selection now expect Steem. In Chromium the app's own
  `resolveSnapshotDiscoveryPublisher('steem')` refused without an account, then, with one saved, broadcast through a
  fake Keychain to `@forkbuild/forkbuild-snapshot-2026-09` with payout declined.
- Not done: tracking when an announcement becomes irreversible; nothing has been announced on the real chain from
  this environment, which can't reach a Steem node.

## Steem announcements wait out the reply interval (unnumbered, 2026-09-26)

**The first real Distribute to Steem posted the Snapshot, then the chain refused the Publication**: "You may only
comment once every 3 seconds" (`STEEM_MIN_REPLY_INTERVAL_HF20`). Distribute sends the two back to back from the same
account. The same run showed Steem Keychain works inside the app despite its content security policy.

- `application/steem/SteemAnnouncer.js` queues announcements, so concurrent calls go one at a time and a failed one
  never blocks the next. Before each broadcast it waits until 4.5 seconds (the interval plus a margin for clock
  differences) have passed since its own last post and since the account's `last_post` on the chain; if the chain
  still refuses for the interval, it waits once more and retries once.
- Tests: `tests/SteemAnnouncer.test.js` runs on a fake clock and checks the queue order and gap, waiting out a recent
  post from another device, not waiting for a quiet account, one retry after a refusal and no second, and a failed
  announcement not blocking the queue.

## Steem content storage proposed (unnumbered, 2026-09-26)

**A written proposal for Steem as a third Content substrate, before any code.** IPFS content stays available only
while someone pins it, and Arweave charges per upload. Every Steem full node keeps the whole block log, and uploading
costs only Resource Credits, which regenerate. The 64 KiB transaction limit, one Keychain approval per transaction and
the 3-second reply interval make it suitable for small builds only.

- `docs/Protocol.md`, "Proposed: Steem Content Storage": a `'steem'` ContentStore stores content as a manifest (a
  direct reply to a new monthly content thread, `@forkbuild/forkbuild-content-<YYYY-MM>`) and, when it doesn't fit
  inline, parts of at most 48 KiB replying to the manifest. Content is encoded as `utf8` or `gzip-base64`, whichever
  is shorter. The locator is `steem://<uploader>/<manifest permlink>`.
- Content threads keep large bodies out of Steem feeds and away from the discovery threads, whose readers fetch every
  direct reply's body.
- Part SHA-256 hashes only catch wrong or edited parts early. Trust still comes from `contentHash` and the signed
  Publication, as for every other store.
- An upload is at most 20 parts; larger builds get `ContentTooLargeError` pointing to IPFS or Arweave. Decompression
  stops at the manifest's `size`, so a small upload can't expand without bound.
- Suggested order: the inline case first (one approval), then parts with progress and resuming, then an RC estimate
  and measured compression ratios.

## Storing small Snapshots on Steem (unnumbered, 2026-09-26)

**The inline case of Steem content storage: a Snapshot stored in one Steem post, with one Keychain approval.** This
is the first step of `docs/Protocol.md`, "Proposed: Steem Content Storage". Parts, progress and resuming are not
built yet.

- `core/networks/SteemContentManifest.js` builds and reads a manifest (a reply to `@forkbuild/forkbuild-content-<YYYY-MM>`
  whose body is the encoded content) and the `steem://<author>/<permlink>` locator. `content` joins
  `STEEM_DISCOVERY_FAMILIES`, so the operator page creates content threads too; their title and body say that
  replies store content.
- `content/SteemContentStore.js` (`storage: 'steem'`) encodes with `utf8` or `gzip-base64`, whichever is shorter
  once escaped for the operations, and refuses anything over 48 KiB with `SteemContentTooLargeError` before posting.
  Reading checks the manifest's thread, content hash and body length, refuses a manifest with parts, and stops
  decompressing past the declared size. The resolver still verifies the content hash.
- `application/steem/SteemAnnouncer.js` gains `postContent()`, sharing the announcement queue and reply interval, so
  Distribute posts the content, waits 4.5 seconds, then posts the announcement.
- Wiring: `composeSteemRuntime()` builds the store, `ui/main.js` registers it in the Snapshot creation and
  resolution registries, and `'steem'` joins `SNAPSHOT_DISTRIBUTION_ELIGIBLE_STORAGE_TYPES`. The Distribute dialogs
  label it "Steem (small Snapshots only)", and the Publications page and the Content Provider page offer "Steem". Signed Claim material
  on Steem storage is refused with a reason, since the dialogs share one Storage choice.
- Measured: gzip then base64 shrinks typical builds only about 1.6 times, because brick UUIDs don't compress. One
  post holds about 2,500 bricks; the whole village structure library is 6.5 KB.
- Tests: `tests/SteemContentStore.test.js` (locators, the content thread, the manifest format, encoding and a bounded
  decode, a round trip through the real announcer, refusals when storing and reading, and a Distribute to Steem
  storage and a Steem announcement resolved through `DecentralizedSnapshotResolver`).
- Not done: parts, progress and resuming; the RC estimate; content threads have not been created on the chain yet,
  so storing fails with a clear message until the operator page creates them.

## Steem content storage in parts, with progress, resuming and a Resource Credits check (unnumbered, 2026-09-26)

**Builds too large for one Steem post are stored as a manifest and up to 20 parts, an interrupted upload resumes,
and an upload the account can't afford is refused before anything is posted.** This finishes the order of work in
`docs/Protocol.md`, "Proposed: Steem Content Storage", which is now marked built.

- Parts: `core/networks/SteemContentManifest.js` builds and checks parts (replies to the manifest at
  `<manifest permlink>-p<index>`), splits `gzip-base64` text into 48 KiB slices, and refuses manifests with more than
  20 parts, other part permlinks, or lengths that don't add up. `SteemContentStore.put()` posts the manifest (listing
  every part's length and SHA-256) and then each part through `SteemAnnouncer.postContentPart()`; `get()` reads the
  parts with one `get_content_replies`, checks author, parent, permlink, length and SHA-256, and joins them.
- Progress: `put(bytes, { onProgress })` reports each accepted post; `ui/main.js` provides the latest report as
  `steemContentUploadProgress`, and the Editor and World View Distribute dialogs and the Publications page show it
  (`describeSteemContentUploadProgress()`). A render check in Chromium caught that Options API components receive the
  injected ref already unwrapped.
- Resuming: `storage/SteemContentUploadStore.js` remembers an upload whose manifest is posted, per account and content
  hash. Storing the same content again reads the manifest back and posts only missing parts, editing any changed part
  without `comment_options`; a manifest that no longer matches starts a fresh upload. A failed part throws
  `SteemContentUploadIncompleteError`, saying how many posts are stored.
- Resource Credits: `core/networks/SteemResourceCredits.js` implements the chain's rc plugin (packed transaction size, resource
  usage for `comment` and `comment_options`, the price curve, and manabar regeneration) in BigInt, from the steemit/steem
  source. `application/steem/SteemResourceCreditEstimator.js` reads the account and prices from `rc_api` and
  `condenser_api`. Too few RC throws `SteemResourceCreditsError` before posting; no estimate lets the upload go ahead;
  the chain's own refusal is reported as running out of Resource Credits.
- The Distribute dialogs' label is now "Steem (Snapshots only)", since parts hold up to about 30,000 bricks.
- Tests: `tests/SteemContentStore.test.js` (parts, progress events, missing, edited and impostor parts, resuming after
  a declined part, fixing a changed part, a stale record, the RC refusal before and during an upload),
  `tests/SteemResourceCredits.test.js` (hand-computed sizes, usage and costs, regeneration, the estimator over a fake
  node) and `tests/SteemContentStoreBrowser.test.js` (a build in parts with Chromium's compression and WebCrypto).
- Not done: comparing the RC estimate with a live node, which this environment can't reach; the content threads
  still have to be created on the chain before anything can be stored.

## Steem anchoring proposed (unnumbered, 2026-09-26)

**A written proposal for Steem as a fourth Proof/Anchoring choice, before any code.** A Steem block is irreversible
within about a minute and its time follows a fixed 3-second schedule, and anchoring costs Resource Credits rather
than a fee. The timestamp is backed by about 21 elected witnesses rather than proof of work, so Steem is proposed
as an addition to Bitcoin anchoring, never a replacement.

- `docs/Protocol.md`, "Proposed: Steem Anchoring": anchor type `steem`, a `custom_json` with id `forkbuild-anchor`
  carrying the Publication's own `contentHash` (a `custom_json` can't be edited or deleted, unlike a post), signed
  through Steem Keychain. The proof is `{ blockNum, trxId, chain }` and nothing else. The verifier reads the
  operation from its block, never from `get_content`, treats a block that isn't irreversible yet as unavailable,
  and asks at least two API nodes. The evidence view shows the block's own time and witness.
- It sets out what Steem is weaker at (witness collusion, the 2020 takeover and Hive fork, no light client, few API
  nodes) and says the UI must describe it as "attested by Steem witnesses".
- `docs/Publishing.md` points to the proposal.
- Not done: no code yet. Order of work: the verifier and its evidence view, then the publisher, then tracking
  irreversibility, then optionally keeping block evidence and batching.

## Steem anchor verifier and publisher (unnumbered, 2026-09-26)

**Steem is a fourth, Experimental Proof/Anchoring choice: "Create Steem Anchor" broadcasts a custom_json carrying the
Publication's contentHash through Steem Keychain, and "Verify Evidence" checks it in its irreversible block.** This
is steps 1 and 2 of `docs/Protocol.md`, "Proposed: Steem Anchoring".

- `core/networks/SteemAnchor.js`: the `forkbuild-anchor` custom_json (`{ version: 1, contentHash }`, nothing else), the
  `{ blockNum, trxId, chain: 'steem' }` proof, the `steem:<trxId>` locator, and finding an anchor in a transaction
  (condenser and appbase operation shapes).
- `anchoring/SteemProofVerifier.js`: asks each configured API node (at most three) separately for the last
  irreversible block and the block. Not yet irreversible, no answer, a node without the block and nodes that
  disagree are unavailable; a node returning another block number is left out; only an irreversible block the
  answering nodes agree on and that lacks the transaction or anchor is a rejection. The operation is read from the
  block, never from `get_content`.
- `anchoring/SteemAnchorPublisher.js`: broadcasts through the announcer's new `postAnchor()` (same queue, no reply
  interval wait), then confirms the block Keychain names, or reads the blocks since the broadcast to find the
  transaction by account and contentHash. Failures are unavailable with a reason, never thrown.
- `anchoring/SteemAnchorEvidenceView.js`: block, transaction, "Attested by: Steem witnesses (elected by stake, not
  proof of work)", and a SteemWorld block link.
- `SteemRpcClient` gains `getBlock()` and `getDynamicGlobalProperties()`. `composeSteemRuntime()` builds the three
  anchor services, and `ui/main.js` registers them, so the Publications page and the Proof/Anchoring settings page
  offer Steem (labelled as Experimental and weaker than Bitcoin). The user guide explains the difference.
- Changed from the proposal: Keychain's `requestBroadcast` rather than `requestCustomJson`, reusing the existing
  broadcaster; no `publicationId` in the operation, since a publisher is given only the contentHash; the verifier
  accepts a single answering node (the default configuration has one), and compares nodes when more are configured;
  the block's time and witness are returned by the verifier but not shown in the app yet.
- Tests: `tests/SteemAnchoring.test.js` (the format, the verifier's valid, rejected and unavailable cases over a fake
  chain with several nodes, the publisher with and without a block number from Keychain, failures, the evidence
  view, and an anchor created through `CreateExternalPublicationAnchorUseCase` and verified VALID by another replica
  once its block is irreversible).
- Not done: tracking irreversibility after publishing, showing the block's time, keeping block evidence, batching;
  not yet tried against a live node or a real Keychain from this environment.

## Steem anchoring: finality, block time, kept block evidence and batches (unnumbered, 2026-09-26)

**A Steem anchor now reports "Anchored" once its block is final, shows when its block was recorded, keeps its
signed block as evidence that can be checked offline, and several publications can be anchored with one Keychain
approval.** This finishes `docs/Protocol.md`, "Proposed: Steem Anchoring", which is now marked built.

- Finality: `anchoring/SteemAnchorFinalityObserver.js` checks the last irreversible block every 3 seconds (up to 3
  minutes) and reads the block once final, so a transaction a fork dropped is reported as dropped. `ui/main.js`
  provides it as `anchorFinalityObservers`; the Publications page watches each Steem anchor it creates and shows
  "Waiting for finality", then "Anchored".
- Block time: `ExternalAnchorVerifier` passes a proof verifier's `details` on (never deciding with them).
  `SteemProofVerifier` returns the block's time, witness and node agreement, and the Publications page shows them
  under the anchor after verifying. The evidence view shows the block time from kept evidence without any network.
- Kept evidence: `core/networks/SteemBinary.js` serializes transactions, every current operation and the block header as the
  chain does, and computes transaction ids, block ids and the transaction Merkle tree; it matches dsteem byte for
  byte for all 45 operations (checked during development, with dsteem's ids kept as test vectors).
  `core/networks/SteemBlockEvidence.js` keeps the signed header, the anchor transaction and its Merkle path in the proof, and
  checks offline the block id, the witness signature (secp256k1 recovery), the transaction id and its inclusion.
  Evidence is kept only after all of that checks out against the node's block, so a block this code can't read
  gives an anchor without evidence. The verifier and evidence view report evidence, and the chain still decides.
- Batches: one `custom_json` carries the Merkle root (leaves and nodes domain-separated) of up to 64 contentHashes,
  and each Publication's proof adds its path. `SteemAnchorPublisher#publishBatch()`,
  `CreateExternalPublicationAnchorUseCase#executeBatch()` and `PublicationAnchorCreationCoordinator#createBatch()` /
  `batchAnchorTypes()` create one signed anchor per Publication. The Publications page's Blockchain Anchoring tools
  have **Anchor Several Publications on Steem** (`useBatchAnchoring.js`).
- Vendored: noble's `secp256k1.js` and `legacy.js` (RIPEMD-160), through `scripts/vendor.mjs`.
- Peer exchange: kept evidence makes a Steem anchor 1–2 KB, so `PublicationAnchorPeerExchange` now also stops
  adding anchors to a RESPONSE at one message's size. Before, a publication with a few dozen such anchors would have
  produced a RESPONSE too large to send, and nothing was sent.
- Tests: `tests/SteemAnchorEvidence.test.js` (dsteem vectors, signature recovery, the Merkle tree, evidence and every
  kind of tampering, batches, the verifier and evidence, finality, the evidence view, and a batch created and
  verified VALID by another replica with the block time passed on), `tests/SteemBatchAnchoringUI.test.js` (the
  page's composables: a created anchor reported as anchored, the verification note, a batch and a declined batch),
  and `tests/SteemAnchoring.test.js` over a fake chain whose blocks are real (`tests/support/FakeSteemChain.js`).
  The Publications page was loaded in Chromium to check the new card renders without errors.
- Not done: trying it against a live node and a real Keychain, neither reachable from this environment; checking a
  kept signing key against the witness's key history.

## Signed Claims on Steem storage (unnumbered, 2026-09-26)

**A Publication's Signed Claim can now be stored on Steem, and World discovery reads it back.** Before, choosing
Steem storage in a Distribute dialog stored the Snapshot but refused the Signed Claim with "Steem storage holds
Snapshots only for now". Nothing technical stood in the way: the claim is a few kilobytes of JSON, one inline
manifest in the content thread, and its signature is what makes it trustworthy, whatever carries it.

- Storing: `composePublicationMaterialUploader({ materialStorage: 'steem', steemMaterialStore })` wraps the Steem
  runtime's `SteemContentStore` in the existing `ContentStorePublicationMaterialUploader`, as IPFS does. The store is
  passed down from `ui/main/composePublicationDistribution.js` through both publication distribution commands (the
  single-provider one and the Nostr multi-relay one). Without a store, Steem storage is refused with a reason.
- Reading: `application/worldEncounter/SteemWorldEncounterMaterialResolver.js` reads a `steem://` locator through
  its own announcer-less `SteemContentStore` with a 48 KiB limit, and follows the Arweave material resolver's
  contract (unavailable for missing or malformed content, a rejection when no node answers). `SteemContentStore`
  now attaches the node error as `cause` when it can't reach Steem, which is how the resolver tells the two apart.
  `composeWorldEncounterMaterialSources()` sends `steem://` uris to it and every other uri to Arweave;
  `composeSteemRuntime()` provides it as `publicationMaterialResolver`.
- The Distribute dialogs' storage label is now "Steem".
- Tests: `tests/SteemPublicationMaterial.test.js` (the uploader choice, a claim stored and announced on a fake
  chain through the real command, discovery, retrieval and signature verification end to end, a tampered claim
  rejected by the verifier, the resolver's refusals and rejection, and routing by uri).
- Not done: World discovery only links an announced claim to a Publication already known on this device when that
  Publication's `contentReference.uri` equals the announced uri; that is how discovery works for every substrate,
  and it is unchanged here.

## Steem content in json_metadata, with a notice in the body (unnumbered, 2026-09-26)

**Content stored on Steem now travels in each post's `json_metadata`, and the body is a one-line notice for people.**
On Steemit, stored content showed up as screens of base64, or as "comment pruned due to size". The ForkBuild app
reads the posts, not people, so the body now says what the post is: "Data stored by ForkBuild. It is read by the
ForkBuild app, not meant to be read here, and its payout is declined." with a link to `docs/Protocol.md`.
Resource Credits and the transaction limit count `body` and `json_metadata` the same way, so this costs nothing.

- Format version 2 (`core/networks/SteemContentManifest.js`): `forkbuild.data` carries an inline manifest's encoded text and
  each part's slice; `steemContentNotice()` writes the body, which never repeats user-written text.
  `steemContentManifestOperations()` and `steemContentPartOperations()` take `data` instead of `body`, and so do the
  announcer's `postContent()` and `postContentPart()`. `steemContentPartData()` reads a part in its manifest's version.
- Version 1 posts, including everything stored before this change, still read. An unfinished version 1 upload is
  started afresh rather than finished in version 2. A part whose `json_metadata` is missing or cut short is reported
  as carrying no ForkBuild data, rather than as edited.
- `scripts/steem-threads/content-check.html` checks the one thing this depends on: that API nodes return a near-48 KiB
  `json_metadata` in full. It stores random test content (a manifest and two near-full parts, three Keychain
  approvals) through the real `SteemContentStore` and reads it back from each listed node on its own
  (`SteemContentCheck.js`). The shared operator page stylesheet now honours `hidden` on tables.
- Tests: `tests/SteemContentStore.test.js` (the version 2 format, notices, tampering with the data, version 1 manifests
  and uploads in parts, not resuming a version 1 upload) and `tests/SteemContentCheck.test.js` (the test content, and
  reading it back from a good node, one that cuts `json_metadata` short, and one that is down).
- Checked on the live chain (2026-09-26): the chain accepted the three test posts, and `https://api.steemit.com`, the
  default API node, returned all 86,110 characters unchanged
  (`steem://forkbuild/forkbuild-c-mui7cxxx-aj71p6ic#17b12eb5`). Other API nodes have not been checked yet; the page
  can read that same test content from any node added later.

## "See it in 3D": a link from a Steem post into World View (unnumbered, 2026-09-26)

**The notice on a Signed Claim stored on Steem now links straight into World View, for anyone.** The notice's only
link went to the project on GitHub; someone reading Steemit gains far more from walking around the build itself.

- The link: `https://bowo-prasetyo.github.io/forkbuild/#/view/steem/<author>/<permlink>`, naming the claim's own
  post (`core/app/ForkBuildAppLinks.js`). `SteemContentStore.put(bytes, { kind: 'publication' })` writes it into the
  notice ("A build published with ForkBuild: [see it in 3D](…)"); `ContentStorePublicationMaterialUploader` passes
  `kind`, which other stores ignore. Snapshot posts keep the plain notice: they're posted before the claim, so they
  can't name it.
- Why the claim and not the Snapshot: World View shows only Publications whose signature checks out (the rule World
  discovery already follows), and a bare Snapshot carries no signature.
- Opening it (`application/steem/OpenSteemPublicationLink.js`, `ui/views/SteemPublicationLinkView.js`): reads the
  claim, verifies it with World discovery's verifier, finds the Snapshot by content hash (on the device, at the
  claim's own locator, or among announced candidates on Steem, Arweave or Nostr), keeps it through
  `StoreSnapshotContentUseCase`, admits the Publication to the discovery provider and the durable admission log,
  and opens World View. Failures say why, and offer "Try again" when that could help. Wired in `ui/main.js` as
  `openSteemPublicationLink`.
- Checked in Chromium against the real app, with Playwright answering the app's Steem API calls from a fake chain
  holding a real signed build: a fresh browser following the link lands in World View with the build drawn, and a
  link to a missing post explains itself (also at phone width).
- Tests: `tests/SteemPublicationLink.test.js` (the link and notices, opening a link through the real resolver,
  verifier, Steem snapshot announcement, resolver and local store, loading the result with World View's
  `LoadPublishedWorldSessionUseCase`, reopening without a search, and each reason a link doesn't open).
- Not done: the World View panel calls any shown Publication "My Publication" and offers Unpublish and Distribute,
  including one that came from someone else; that predates this change.

## A check for putting images on Steem posts (unnumbered, 2026-09-26)

**Before notices on Steem get a build's thumbnail, a check confirms images can be uploaded from ForkBuild's own
site.** A notice with a picture, the title and the description would draw far more readers into World View, but
Steem front ends only show images from an image host, and uploading to one from `bowo-prasetyo.github.io` depends on
two things that can't be tested without the live services: that Steem Keychain signs image bytes as the host
expects, and that the host accepts uploads from this site.

- `steem/SteemImageUpload.js`: `steemImageSigningPayload()` (the "ImageSigningChallenge" prefix and the image bytes,
  as a Buffer in JSON, the form Keychain signs), `createSteemKeychainImageSigner()` over Keychain's
  `requestSignBuffer`, and `uploadSteemImage()`, which posts the image to `<host>/<account>/<signature>` and
  resolves to the address the host returns, or rejects with a `SteemImageUploadError` naming the step (signing or
  upload) and the host's answer. A blocked or unreachable upload says the host may not accept uploads from this site.
- `scripts/steem-threads/content-check.html` gains an image upload check (`SteemImageUploadCheck.js`): it draws a
  320×200 test picture, the size of ForkBuild's thumbnails, has Keychain sign it (one approval, nothing posted on the
  chain), uploads it, checks that the returned address loads, and shows each step.
- Checked in Chromium with a stand-in Keychain and image host: the picture is drawn, Keychain is asked to sign the
  prefix and the PNG (9,464 bytes for a 9,443-byte image), the upload goes to `/<account>/<signature>` as form data,
  and the preview loads; also at phone width.
- Tests: `tests/SteemImageUpload.test.js` (the payload, the signer, uploading and each way it fails, and the check).
- Checked live (2026-09-26, account `forkbuild`): Steem Keychain signed the 10,017-byte test image (a 130-character
  signature), steemitimages.com accepted the upload from this site and returned
  `https://cdn.steemitimages.com/DQmYHT6cvKFRcympSgDeXukiQ4uLgVMfihjb3yPvZhB2adi/forkbuild-image-check.png`, which
  loads. The returned address is on `cdn.steemitimages.com`, not the upload host.
- Not done: the notice itself (thumbnail, title and description on a Signed Claim's post).

## A picture, title and description on Steem notices (unnumbered, 2026-09-26)

**A Signed Claim's post on Steem now shows the build: its thumbnail, title, author and description, above the "See
it in 3D" link.** A picture and a few words draw far more Steemit readers into World View than a line of text.

- `core/networks/SteemContentManifest.js`: `steemContentNotice({ viewUrl, card })` lays out the card (the picture links to the
  view too), and `json_metadata.image` lists the picture for front-end previews. `steemNoticeText()` makes
  user-written text safe for Markdown: one line, no links, no control or direction-override characters, HTML and
  Markdown escaped, `@` and `#` broken with a zero-width space so they neither notify nor tag, and capped (title
  100, author 40, description 300). `isSteemNoticeImageUrl()` accepts only https addresses that can't end the
  Markdown early.
- `application/steem/SteemPublicationNoticeCard.js`: the describer finds each part on its own (title and author from
  the claim, description from the build in the local content store, the picture drawn and uploaded) and falls back
  part by part. `SteemPublicationNoticeComposition.js` supplies the browser pieces: `DocumentThumbnailRenderer`
  (created on first use) and `uploadSteemImage()` through Steem Keychain, as the Steem account in settings.
- `SteemContentStore` takes a `describePublication` hook and asks it before posting a Signed Claim (reporting phase
  `describing`: "adding a picture of the build. Approve signing the picture in Steem Keychain."); a hook that fails
  leaves the plain link notice and never stops the post. Wired through `composeSteemRuntime()` from
  `ui/main/composeWorldDiscovery.js`.
- Checked in Chromium with a stand-in Keychain and image host: a stepped pyramid from a local content store was drawn
  by the real WebGL thumbnail renderer, signed, uploaded and laid out, with a mention and a tag in its description
  neutralised.
- Tests: `tests/SteemPublicationNotice.test.js` (the text rules, including links, mentions, tags, HTML, Markdown,
  hidden characters and caps; picture addresses; the layout; the describer and each fallback; the store asking only
  for Signed Claims, reporting progress, and posting plainly when the card fails).
- Checked live (2026-09-26): distributing "Twin House With Rabbits" posted
  `@forkbuild/forkbuild-c-muiesncy-wkg6k1nb` with its thumbnail uploaded to
  `https://cdn.steemitimages.com/DQmf2MADzdCGgTshHpSNXKSV9CRACfPuurhnNznJ5X4ocPG/forkbuild-build.png` and listed in
  `json_metadata.image`. That build's description was its title, so the notice showed it twice; a description that
  only repeats the title is now left out.
- Checked live on a device that had never opened ForkBuild: the notice's link showed the loading page, then World View
  with the build, fetched from Steem and checked on the way.

## Share and Copy link for a distributed Publication (unnumbered, 2026-09-26)

**A Publication whose Signed Claim is on Steem now offers Share… and Copy link, so a builder can send friends the
link that opens the build in 3D on any device.** The `#/world/<documentId>` address works only in a browser that
already has the build; the `#/view/steem/…` link works anywhere, so it is the one to share.

- `publicationShareUrl(material)` (`core/app/ForkBuildAppLinks.js`) turns a distribution's `steem://` material locator
  into the view link. `application/publication/PublicationShareLink.js`: `describePublicationShare()` (nothing
  before a distribution; the link, title and text for a Steem claim; a reason to distribute with Steem storage for a
  claim elsewhere), `sharePublicationLink()` (the Web Share API, falling back to the clipboard; closing the sheet
  is not an error) and `copyPublicationShareLink()`.
- `ui/components/PublicationShareLink.js` follows the Publication's distribution record, so it appears as soon as a
  distribution finishes. It is shown in World View's publication panel, in the Editor and World View Distribute
  dialogs' results (which now take `publicationId` and `publicationTitle`), and on the Publications page.
- Found while building it: startup restores distribution records only for Publications in the catalog, so a build
  published from the Editor lost its record in memory after a reload. The component restores its Publication's
  record on demand through `publicationDistributionLifecycleRestorer`, now provided by `ui/main.js`.
- Checked in Chromium on the real app: a build opened from its Steem link, given a Steem distribution record and
  reloaded, shows Share… and Copy link in World View's panel; Copy link copied the link and Share passed the title,
  text and link to the share sheet (both stubbed).
- Tests: `tests/PublicationShareLink.test.js` (the link, what is offered, a real distribution command making the
  link available, and sharing, cancelling, falling back and copying).
- Not done: links for claims stored on Arweave or IPFS.

## Distribution records saved for every Publication (unnumbered, 2026-09-26)

**A build published from the Editor now keeps its distribution record, and so its Share button, after a reload.** On
the live site, World View showed no Share button for "Thin Pyramid with Stair", distributed with its claim on Steem.
The persistence bridge saved a distribution record only for Publications it was told to watch at startup: the
catalogued ones that already had a saved record. A build published from the Editor is not in the catalog, so its
distribution was held in memory only and gone after a reload; restoring it on demand (the previous change) found
nothing to restore. The earlier check in Chromium had written the record by hand, which hid this.

- `PublicationDistributionLifecycleMemoryStore#subscribeAll()` reports every Publication's changes, and
  `PublicationDistributionLifecyclePersistenceBridge#observeAll()` saves each of them. `ui/main/composeWorldDiscovery.js`
  uses it in place of watching the restored ids one by one.
- Checked in Chromium on the real app, with no record written by hand: a build opened from its Steem link and
  distributed from World View's Distribute dialog (claim on Steem, announced on Steem, through a stand-in Keychain
  posting to a fake chain) shows the share link in the dialog and, after a reload, in World View's panel. The same
  run without this change shows it in the dialog and not after the reload.
- Tests: `tests/PublicationShareLink.test.js` (a Publication no one watched is distributed, its record is saved, and
  after a reload the share link comes back; a failing listener doesn't stop the others). It fails without the change.
- Publications distributed before this change have no saved record; distributing them again saves one.

## Share links for claims on Arweave and IPFS (unnumbered, 2026-09-26)

**Share… and Copy link now work for a Publication whose Signed Claim is stored on Arweave or IPFS, not only
Steem.** The links are `#/view/ar/<transaction id>` and `#/view/ipfs/<cid>`, next to `#/view/steem/<author>/<permlink>`,
and open the same way: the claim is read and verified, the build found by content hash and checked, and World View
opened on it.

- `core/app/ForkBuildAppLinks.js`: `describePublicationClaimLocator()`, `publicationViewUrl()` and
  `publicationClaimLocatorFromViewPath()` turn a claim's locator into a link and back, accepting only an Arweave id of
  43 base64url characters and a bare CID, so nothing odd reaches a link or a gateway.
- `application/publication/OpenPublicationLink.js` (moved from `application/steem/`, which keeps
  `openSteemPublicationLink()` as a thin wrapper) takes a claim locator on any of the three networks; its messages
  name the network, and an Arweave claim not found yet says a new upload can take a few minutes.
- `application/publication/PublicationClaimRetriever.js` picks the reader by network: the Steem resolver, the Arweave
  material resolver over the configured gateways, and the new `IpfsWorldEncounterMaterialResolver` over the
  configured IPFS gateways (48 KiB at most, a JSON object). `composePublicationClaimRetriever()` builds it for
  `ui/main/composeWorldDiscovery.js`, which keeps the UI from naming concrete resolvers.
- `ui/views/PublicationLinkView.js` (renamed from `SteemPublicationLinkView.js`) serves all three routes and offers
  Try again when a network or search couldn't be reached, the build wasn't found, or an Arweave or IPFS claim isn't
  there yet. Share adds a note for Arweave (minutes after distributing) and for the builder's own IPFS node (only
  while it's online); none for Steem or a remote pinning service.
- Checked in Chromium on the real app, in fresh browsers: an Arweave link and an IPFS link (claims served as
  arweave.net and ipfs.io would, the Snapshot announced on a fake Steem chain) each opened World View on the build;
  a missing Arweave claim showed the "few minutes" message with Try again.
- Tests: `tests/PublicationLinkNetworks.test.js` (the links both ways and what they refuse, Share's notes, the IPFS
  reader and its refusals, the retriever, and opening Arweave and IPFS links through the real Arweave resolver and
  IPFS gateway store with a really signed Publication, including a claim not there yet and a network down).
- Also fixed in the user guide: the "Share with friends" paragraph had been inserted into the middle of "Sharing a
  link on Steem".

## IPFS share links: time to find content, and a clearer message (unnumbered, 2026-09-26)

**Opening an IPFS share link now gives each gateway 30 seconds, and says plainly what went wrong and what to do.** On
the live site, a link to a claim on IPFS failed with "IpfsGatewayContentStore: could not reach gateway at
https://gateway.pinata.cloud — signal is aborted without reason": the gateway store gives up after 5 seconds, and a
gateway often needs tens of seconds to find content that lives on someone's own IPFS node. With one gateway
configured, there was nothing to fall back to.

- `composePublicationClaimRetriever()` gives IPFS gateways 30 s (`PUBLICATION_CLAIM_IPFS_TIMEOUT_MS`) when reading a
  claim for a link; the gateway stores' 5 s default elsewhere is unchanged.
- `IpfsGatewayContentStore` reports its own timeout as "gateway at … did not answer within 30 s" instead of the
  browser's abort text.
- When IPFS can't be reached, the link page adds: a gateway can take a while to find content on someone's own node,
  so try again, and adding another gateway in Network Settings (such as https://ipfs.io or https://dweb.link) gives
  one to fall back to.
- Checked in Chromium on the real app: a gateway answering after 8 s (which the 5 s limit cut off) now opens World
  View; one that never answers shows the new message after 30 s, with Try again.
- Tests: `tests/PublicationLinkNetworks.test.js` (the timeout message, and the advice on IPFS but not on Arweave).

## Free public servers as Network Settings defaults, and Reset to Defaults (unnumbered, 2026-09-26)

**Every list-shaped Network Settings page now defaults to several free public servers, and every one offers the same
Reset to Defaults.** Most defaults were a single server (arweave.net, ipfs.io, relay.damus.io, blockstream.info,
api.steemit.com), so the failover and fan-out code already in place had nothing to fall back to unless a person
configured more by hand. The Bitcoin endpoint could not hold more than one server at all.

- New default lists, each next to its value object: Arweave `arweave.net`, `ardrive.net`, `permagate.io`; IPFS
  `ipfs.io`, `dweb.link`, `4everland.io`, `ipfs.filebase.io` (from the IPFS project's public-gateway-checker list);
  Bitcoin `blockstream.info/api`, `mempool.space/api`; Nostr `relay.damus.io`, `nos.lol`, `relay.primal.net`; Steem
  `api.steemit.com`, `api.justyy.com`. The singular `DEFAULT_*_URL` constants stay, as each list's first entry, for
  the paths that take one endpoint (Arweave publishing and anchoring, single-relay Place Naming discovery).
- Deliberately unchanged: STUN (`peer/IceServerConfig.js` records why ICE entries are added one tested at a time), TURN
  and Rendezvous. The default TURN relay already comes from the rendezvous servers (`GET /turn-credentials` on
  `server/rendezvous-worker/`, short-lived credentials fetched when a connection starts); the TURN Server page is only
  for a relay of one's own, so a built-in default there would mean publishing a credential. Its page now says so,
  instead of claiming there is no default relay. Rendezvous is our own server. Steem stays at two nodes because
  `SteemProofVerifier` needs every answering node to agree, so each extra node is one more that can hold a proof
  back as unavailable.
- Bitcoin: `BitcoinEsploraConfiguration` takes `apiUrls` (a saved single `apiUrl` still loads), and
  `anchoring/BitcoinEsploraFailover.js` wraps each Esplora adapter. Reads and broadcasts move to the next endpoint
  only when one is unreachable; a definite answer, including a broadcast rejection, is never retried elsewhere.
- `ui/composables/useEndpointListSettings.js` gives the Arweave, IPFS, Bitcoin, Nostr, STUN and Rendezvous pages one
  shape: the servers in effect are listed; the text box starts from them; Save is disabled until it changes, so the
  defaults are never saved as a preference and later default updates still reach people who never changed anything;
  **Reset to Defaults** (formerly "Use Deployment Default" or "Use Defaults" on most pages) clears the store. The
  Steem page, with its three fields, follows the same Save rule and button.
- `scripts/check-network-defaults.mjs` checks every default still answers and allows CORS from the site's origin.
  It could not be run from the sandbox this was built in (outbound traffic to these hosts is blocked there); DNS
  showed `ar-io.net` no longer resolves, so `ardrive.net` took its place.
- The IPFS share-link advice no longer suggests adding ipfs.io or dweb.link, which are now defaults.
- Tests: `tests/BitcoinEsploraFailover.test.js` (each wrapper's failover and when it stops, and the use cases building
  a wrapper only for two or more endpoints); `tests/NetworkSettingsSharedForms.test.js` (every list page starts from
  its defaults, won't save them unchanged, and Reset refills them); `tests/SteemReadingSettingsView.test.js` (the same
  for the Steem page); Bitcoin configuration and persistence tests for the list shape.

## Announcement Index: record discovery results and show them first (unnumbered, 2026-09-26)

**Everything discovery finds is now kept on this device, and World View shows it before the network answers.**
A Nostr or Arweave query returns only the newest 20 announcements for a tag, and Snapshot candidates, Place
Naming claims and Publication leads were held in memory only. So every visit started from nothing, and an
announcement pushed out of that newest page was never seen again. docs/AnnouncementIndex.md sets out the whole
design in six phases; this entry covers Phases 1 and 2.

- `application/announcementIndex/AnnouncementIndex.js` stores records per kind and tag in the same storage as
  everything else (IndexedDB in the browser). Each record has a key, a payload, the origins that reported it,
  and first- and last-seen times. It holds at most 2,000 records a tag, dropping the least recently seen, and
  refuses payloads over 8 KiB. `AnnouncementKinds.js` defines each kind's checks and key. A Place Naming claim's
  key includes its signature, so a forged copy under a real claim id is kept beside the real claim, never in its
  place, and a claim must belong to the region tag it is stored under.
- `IndexedDiscoverySources.js`: every Nostr, Arweave and Steem source of Snapshot candidate and Place Naming
  discovery is wrapped so its successful results are recorded. Results and failures pass through unchanged, and
  a failure to record is ignored. The index joins each aggregator as one more source. An empty index reports
  UNAVAILABLE, never EMPTY, so it cannot turn "every substrate failed" into "nothing was announced". Publication
  discovery services also return the leads they found before for the same origin, so a lead keeps the origin
  that decides how its material is fetched.
- World View, on its first refresh with a position, hands indexed Snapshot candidates to automatic placement and
  seeds nearby Place Naming claims (`PlaceNamingDiscoveryMonitor#seed()`, which only fills an empty result).
  Network discovery still runs on the same refresh and replaces the seeded claims.
- Checked in Chromium on the real app: with a Snapshot candidate saved in the index, opening World View requested
  its Arweave locator while every relay and gateway was unreachable.
- Tests: `tests/AnnouncementIndex.test.js` (keys, merging across origins, persistence, limits, each kind's checks,
  recording being transparent to callers, the Snapshot, Place Naming and Publication paths answering from the
  index while offline, and seeding). `tests/SnapshotDiscoveryOutcomePresentationClosureAudit.test.js` accepts
  the wrapped Nostr source in its check of the production wiring.

## Announcement Index: sync cursors (unnumbered, 2026-09-26)

**A sync now pages each substrate until every announcement under a tag has been read**, rather than taking the
newest 20. This is Phase 3 of docs/AnnouncementIndex.md; nothing runs it on its own yet (Phase 4 adds the
background scheduler).

- `application/announcementIndex/NostrTagSync.js`: per relay and target, a cursor of the newest and oldest
  `created_at` read, plus a gap while newer events are still being paged down. The head pages down from the top
  to `newest`; backfill pages below `oldest`. Only an empty page ends paging, because relays cap page sizes below
  the requested `limit`. Boundaries are inclusive, so events sharing a boundary's second are read again rather
  than skipped.
- `application/announcementIndex/ArweaveTagSync.js`: GraphQL pages sorted `HEIGHT_DESC`, continued with each
  edge's `cursor`. The head reads down to the previous run's newest ids; backfill resumes from a saved page cursor
  until `hasNextPage` is false. Bodies are fetched with the existing 48 KiB cap.
- Each run reads at most five pages of 100 per endpoint, so a large backlog is read over several runs, and a burst
  of new announcements larger than that is finished on the next run without skipping anything.
- `AnnouncementSyncTargets.js`: the Snapshot tag and each Place Naming region tag record into the index;
  `forkbuild-commentary` imports each envelope through `importCommentaryEnvelope()`, which verifies its signature,
  into the Commentary store. Tag names come from each kind's own reader or publisher. Publication leads are not
  synced: their tags are typed per search.
- `AnnouncementSync.js` runs one target on every relay, the Arweave endpoint and Steem at once, and reports each
  endpoint's outcome; one failing never stops the others.
- Tests: `tests/AnnouncementSync.test.js`, against a fake relay that pages like a real one (inclusive
  `since`/`until`, newest first, an optional server-side cap) and a fake GraphQL gateway with edge cursors. It
  covers a 250-event backfill over several runs, a relay capping pages at 7, a 100-event burst after catching up,
  15 events in one second across a boundary, Arweave head and backfill, one relay failing while the others
  succeed, and the Place Naming and Commentary targets.

## Announcement Index: background sync (unnumbered, 2026-09-26)

**The Announcement Index now fills itself in the background**, from the first time World View opens in a session,
and keeps doing so after it closes. This is Phase 4 of docs/AnnouncementIndex.md. Until now, discovery searched only when World View's player had moved 100 units,
when a Commentary section opened, or when **Discover** was clicked.

- `application/announcementIndex/BackgroundAnnouncementSync.js` runs the Phase 3 sync 10 s after it starts, then
  every 5 minutes, or every 30 s while an endpoint is still behind. It skips runs while the tab is hidden, and runs
  targets one after another. The Snapshot and Commentary tags are synced every run. Place Naming region tags take
  turns, ten per run.
- `AnnouncementIndex#watch()` / `watchedTags()`: every discovery search notes its tag, found or not, so the sync
  keeps reading the regions a player has visited. It keeps the 100 most recent tags, and writes a tag at most
  once a minute.
- `ui/main/composeAnnouncementSync.js` wires the scheduler to the configured relays, Arweave gateway and Steem
  reader. Imported Commentary goes through the existing notification bridge, so a new comment on one of this
  identity's Publications is announced even when no Commentary section is open.
- World View subscribes: after each run it re-hands indexed Snapshots to automatic placement, and replaces its
  nearby Place Naming claims with the index's (`PlaceNamingDiscoveryMonitor#seed(…, { replace: true })`).
- It starts when World View first opens, not when the app opens: docs/Privacy.md promises that opening the app
  contacts nothing but the site it is served from.
- Checked in Chromium on the real app: the Home page made no sync request; about 10 s after World View opened,
  the sync queried Arweave GraphQL for the Snapshot and Commentary tags, newest first.
- Two older tests that match source text now allow for the sync: `tests/PublicationCommentaryNostrAsynchronousDistribution.test.js` counts five notification bridge call sites, not four. World View listens through `onSynced()`, so `tests/WorldViewPublicationDistributionIntegration.test.js`'s ban on `.subscribe(` in World View still holds.
- Tests: `tests/BackgroundAnnouncementSync.test.js` covers:
  - the first-run delay, the catch-up and regular intervals, and stop;
  - hidden tabs, and `runNow()` joining a run in progress;
  - rotation;
  - a failing run still being rescheduled, and a broken listener not stopping the others;
  - watched tags and their write throttle;
  - replacing seeded claims.

## Announcement Index: peers share their index (unnumbered, 2026-09-26)

**Connected peers now share their Announcement Indexes**, so one connection gives a new device every Snapshot and
Place Naming claim its peer has discovered. This is Phase 5 of docs/AnnouncementIndex.md.

- New peer protocol `forkbuild:announcement-index` (docs/Protocol.md, "Announcement Index exchange").
  - When a peer authenticates, each side sends a SUMMARY: kind, tag, count and a digest of the record keys per
    tag, at most 300 tags within one message.
  - The other side REQUESTs each tag whose digest differs, at most 50 per summary. RESPONSEs carry the payloads,
    split to fit peer messages.
- Only Snapshot candidates and Place Naming claims are shared. A Publication lead's origin cannot be vouched for
  by a peer, and Commentary has its own protocol.
- Received records pass the index's usual checks and carry the origin `peer:<identityId>`.
  - A RESPONSE counts only for a tag requested from that peer in the last five minutes.
  - A peer may add at most 20,000 records an hour.
  - A Place Naming author may hold at most 100 claims per region tag.
- `composeAnnouncementSync()` now also builds the exchange, and gives World View one `announcementIndexChanges`
  signal for both finished syncs and peer records (grouped over one second).
- docs/Privacy.md: connected peers learn which tags this device holds, including the World regions it has searched
  for Place Naming.
- Tests: `tests/AnnouncementIndexPeerExchange.test.js` covers:
  - two devices on the real in-memory peer network exchanging both ways, without Publication leads;
  - identical indexes sending only summaries;
  - a misbehaving peer, where unrequested, expired, over-author-cap and over-hourly-cap records are all refused;
  - responses split to fit peer messages.

## Announcement Index: narrower tags for Snapshots and Commentary (unnumbered, 2026-09-26)

**Snapshot and Commentary announcements now carry a narrow tag beside their global one**, and readers ask for it.
This is Phase 6, the last phase of docs/AnnouncementIndex.md. Both global tags are shared by every announcement
in the network, so a capped query under them can miss exactly the Snapshots near the player or the comments on
one Publication.

- `core/publication/NarrowDiscoveryTags.js`: `forkbuild-commentary:<publicationId>`, and
  `forkbuild-snapshot:cell:<cx>:<cz>` for a Snapshot's claimed position in 1,000-unit cells.
- Publishing: the narrow tag rides on the same Nostr event (a second `t` tag) or Arweave transaction.
  `createArweaveTaggedTransactionUpload()`'s `uploadTaggedTransaction(material, tag, extraTags = [])` signs every
  tag. The Nostr and Arweave Snapshot publishers add the cell tag when there is a claimed position; both Commentary
  distributions add the Publication tag. Steem is unchanged: announcements there are replies to monthly threads,
  which tag feeds don't list, and readers fetch each thread whole and filter on the device.
- Reading:
  - Commentary `discover(publicationId)` reads both tags on Nostr and Arweave, and returns an event found under
    both only once.
  - World View's Snapshot discovery reads the player's cell beside the global tag
    (`WorldSnapshotDiscoveryMonitor` now passes its spatial context to the command). The background sync reads
    watched cells in turn. On startup, World View shows the index's 3×3 cells around the player.
  - The index stores a Snapshot under a cell tag only when its claimed position lies in that cell.
  - Global tags are still read, so earlier announcements are still found.
- Tests: `tests/NarrowDiscoveryTags.test.js` covers:
  - the tag helpers, including negative coordinates and -0;
  - the Nostr and Arweave Snapshot publishers adding the cell tag only with a position, and the upload signing
    extra tags;
  - both Commentary distributions tagging and reading the Publication tag;
  - the monitor passing its context;
  - the index refusing a Snapshot filed under the wrong cell.

## Announcement Index: background sync starts with the app (unnumbered, 2026-09-27)

**The background announcement sync now starts when the app opens**, whichever page is shown, instead of the first
time World View opens. It reads only announcements (small pointers and signed claims, at most 48 KiB each), never
content bytes, and publishes nothing, so starting it early costs little. In return, the index is already fuller
by the time a player reaches World View.

- `ui/main.js` starts `BackgroundAnnouncementSync` at load; World View no longer starts it.
- docs/Privacy.md no longer says that opening the app contacts only its own site. It names this one automatic
  exception, and adds a row for the background sync to the table of servers: which relays, gateway and Steem
  nodes it queries, and for which tags.

## Phones and tablets: touch controls and a compact layout (unnumbered, 2026-09-27)

**ForkBuild can now be played on a phone.** Until now every control needed a keyboard or a mouse: walking only
answered W/A/S/D, panning needed a right-drag, multi-select needed Ctrl or Shift, and the page kept its desktop
layout at any width, so the nav, the World View panel and the Editor sidebar covered most of a phone's screen.

- World View touch pad (`ui/components/TouchMovementPad.js`), shown on touch screens while Avatar Control Mode is
  on, with a **Walk** button that toggles the mode:
  - A joystick for W/A/S/D. `core/avatar/TouchJoystickKeys.js` maps the thumb's offset to keys in eight sectors, with a
    dead zone, and holds Shift (run) at the rim.
  - **Jump**, and context buttons shown under the same conditions as the on-screen prompts: Ride/Get Off (`E`),
    Store/Deploy (`Q`), Catch/Release (`F`), and, while riding, steering (`←`/`→`) and Brake (`Ctrl`).
  - `application/avatar/TouchMovementInput.js` turns these into the session's existing
    `avatarKeyDown`/`avatarKeyUp`, so the session stays the one place that decides what a key does. It sends a key
    only when its held state changes, and holds each button for at least 120 ms: the session samples Jump and the
    interaction keys once per frame, so a quicker tap could be missed.
- Editor touch input (`application/editorSession/pointerInputMethods.js`): the tools act on pointer-down, so with
  one finger both orbiting and tapping, every orbit placed a brick or cleared the selection. A touch now reaches
  the tools only when it lifts as a tap (moved at most 10 px, no second finger), replayed as a hover, press and
  release at the lift point, which also gives Place a fresh preview to commit. Gizmo handles still take a touch at
  once. A lost pointerup cannot block later taps, and pointercancel drops the tap.
- Editor touch bar (`ui/components/EditorTouchActionBar.js`): Undo, Redo, Rotate, Delete, Multi (each tap becomes a
  Ctrl-click, toggling a brick in or out of the selection) and More (the Command Palette). Each runs the same
  `EditorActionRegistry` action as its shortcut; Rotate while placing sends the Place tool's `R`.
- `R` in the Place, structure placement and composition tools now turns the next preview even when nothing is
  hovered yet, instead of doing nothing. Touch never hovers before a tap, so Rotate would otherwise not work there.
- Compact layout at 720 px and narrower (`css/main/touch-and-compact.css`, `ui/composables/useMediaQuery.js`): the
  nav folds behind a **Menu** button, World View's panel opens from a **Panel** button and starts closed, the
  navigation HUD shrinks, the Editor sidebar becomes a drawer opened from **Tools** (closing when something is
  picked to place), and the Editor toolbar scrolls sideways. Buttons get 40 px tap targets on touch screens, and
  the 3D views set `touch-action: none` so the page does not scroll or zoom under a drag. Desktop layouts are
  unchanged.
- Docs: a Touch screens section in docs/user/ControlsReference.md, notes in the Editor and Avatars guides, and
  docs/Architecture.md on how touch reaches the tools and the avatar.
- Tests: `tests/TouchMovementInput.test.js` covers the joystick's sectors, dead zone, run threshold and thumb clamp,
  key transitions, the button minimum hold and `releaseAll`. `tests/EditorTouchTap.test.js` covers a tap replaying as
  a click, drags and two-finger touches never reaching the tools, stale pointer ids, pointercancel, Multi-select
  and gizmo drags by touch, and that mouse input is unchanged. `tests/PlacementPreviewUX.test.js` now checks that a
  turn made before any hover carries into the next preview.

## Phones and tablets: stored-vehicle cycling and animal decoration by touch (unnumbered, 2026-09-27)

**The touch pad can now choose which stored vehicle to deploy and decorate a World with an animal**, two of the
four keyboard actions the first touch release left out. Desktop gets a prompt for `G`, which had none.

- `ui/components/avatarInteractionLabels.js` formats the store/deploy and decoration states the session already
  resolves, for both the keyboard prompts and the pad, so they show the same actions under the same conditions.
  The vehicle and species names moved here from the two prompt components.
- Cycling: with two or more vehicles carried, **‹** and **›** beside **Deploy** press `[` and `]`. Deploy names the
  selected vehicle and its place in the list ("Deploy Car 2/3").
- Decoration: World View now polls `animalDecorationInteractionState()` with the other interaction states.
  - The pad shows **Decorate** or **Undo Decoration**.
  - `AnimalInteractionPrompt` shows "[G] Decorate with <Species>" or "[G] Undo <Species> Decoration".
  - The button does not press `G`: the session's `G` ignores a refusal (not signed in, no EDIT access) on purpose,
    which suits a stray key press but leaves a tapped button doing nothing. The button runs
    `toggleNearestAnimalDecorationHere()` through World View's `guarded()`, which shows the reason, and the fork
    notice when decorating made an editable copy.
- The keyboard prompts are hidden while the touch pad shows, since the pad's buttons replace them; before, they
  overlapped the pad.
- Hands-free continuous movement and Editor box selection still have no touch control; they are next.
- Tests: `tests/AvatarInteractionLabels.test.js` covers store vs deploy, the position shown only with several
  vehicles, no cycling while riding, decorate winning a tie as `G` does, and fallback names.

## Phones and tablets: hands-free Cruise (unnumbered, 2026-09-27)

**The touch pad has a Cruise button for the hands-free walk and run** that `Alt` + `W` starts on a keyboard, so a
player can travel without holding the joystick.

- Each tap takes the next step: walk forward, then run, then stop. The button sends the keyboard's own chords
  (`Alt`+`W`, `Alt`+`Shift`+`W`, then a plain `W`, which ends any hands-free movement) through
  `avatarKeyDown`/`avatarKeyUp`, so the continuous-movement rules stay in the session alone. `cruiseChord()` in
  `application/avatar/TouchMovementInput.js` picks the chord; `pressChord()` sends it at once (a chord is read on
  keydown and needs no minimum hold), without releasing a W or Shift the joystick is holding.
- `WorldNavigationSession#avatarContinuousMovementState()` reads the current intent and mode, which World View
  polls with the other interaction states so the button shows **Cruise: Walk**, **Cruise: Run** or, for a backward
  cruise started from a keyboard, **Cruise: Back**.
- As on a keyboard, pushing the joystick forward or back stops a cruise, and pushing it sideways steers it.
- Tests:
  - `tests/TouchCruiseIntegration.test.js` drives a real `WorldNavigationSession` through walk, run and stop,
    checks that the joystick turns without stopping and stops when pushed forward, and that there is no state
    without an avatar.
  - `tests/TouchMovementInput.test.js` adds the chord for each state, and a chord's order and its respect for
    keys the joystick holds.

## Phones and tablets: box selection by touch (unnumbered, 2026-09-27)

**The Editor's touch bar has a Box button, the touch form of the Shift-drag marquee**, the last of the four
keyboard-only actions the first touch release left out.

- While **Box** is on, a one-finger drag draws the selection box (`application/editorSession/pointerInputMethods.js`
  reuses the Shift-drag marquee state, `marqueeSelect()` and the overlay). With **Multi** also on the box adds to
  the selection, as `Ctrl/Cmd+Shift`-drag does. A still tap is still a tap, and gizmo handles still take a touch
  first.
- The camera controls are off while the box is drawn, as for Shift-drag, so the camera never sees that finger and
  a second finger cannot become a pinch. A second finger or a pointercancel cancels the box and turns the controls
  back on. So the scene works like a drawing surface while Box is on, and the player turns Box off to move the
  camera; turning it off cancels any box in progress.
- Fixed from the first touch release: on phones narrower than about 380 px the open Tools drawer (85% of the
  width) covered its own Hide Tools button, so it could not be closed. The drawer is now at most the width less
  7rem.
- The touch bar's buttons are a little narrower so all seven fit a 360 px-wide phone; narrower screens scroll it.
- Tests: `tests/EditorTouchTap.test.js` adds a box drag (rect, replace, camera off then on), Box with Multi
  (additive), a still tap in Box mode, cancellation by a second finger and by pointercancel, and gizmo handles
  winning over the box.

## Snapshot bytes: read locally first, fetched only nearby (unnumbered, 2026-09-27)

**World View no longer downloads every Snapshot the Announcement Index knows about, and never downloads one this
device already holds.** Content bytes are the expensive part of discovery. Before, opening World View handed every
indexed Snapshot under the global tag (up to 2,000) to the automatic cascade at once, with no limit on how many
downloaded in parallel. And the resolve step always fetched from the store the announcement's locator names, so a
Snapshot already stored locally was downloaded again on every visit; the store step only noticed afterwards
(`ALREADY_AVAILABLE`).

- Local first: `DecentralizedSnapshotResolver#resolveCandidate()` (and `resolve()`) take an optional
  `localContentStore`. When it holds the candidate's content hash and those bytes verify, they are returned as
  `RESOLVED` without asking the network, or even needing a network store. A miss, a failing read or a mismatch
  falls through to the network as before, so a bad local copy is never trusted and never blocks. Both
  `executeResolveSelectedSnapshotCommand()` and `executeDiscoverSnapshotCommand()` forward it, and
  `ui/main/composeSnapshotDiscovery.js` passes `publicationContentStore`, the IndexedDB-backed store Snapshots are
  materialized into. So the manual Resolve button and link opening benefit too.
- Nearby only: `application/snapshot/NearbySnapshotCandidates.js` picks which candidates World View's cascade
  gets. A candidate is kept when its position lies in the 3×3 map cells around the viewer, the block discovery
  already reads. The position is the local placement for its Publication when there is one, otherwise the
  announcement's `claimedPosition`; this decides only what is worth fetching, never where anything is placed,
  so the cascade still never reads `claimedPosition`. Candidates with no position (announcements from before
  claimed positions) are kept up to 20 per call, newest first, the cap the global tag's network query used to
  impose. A candidate skipped now is offered again as the viewer moves near it.
- A few at a time: World View wraps the cascade's resolve command in `limitConcurrency()` (`utils/`), four at
  once. A fetch still waiting when the view closes is skipped.
- Not done: removing fetched Snapshots when storage runs short. They share the store with the player's own
  published content, so removal needs to know which entries were fetched from elsewhere.
- Tests:
  - `tests/LocalFirstSnapshotResolution.test.js`: a local hit skips the network (even without a network store), a
    miss fetches, a mismatching, failing, throwing or vanished local copy falls through, both commands forward the
    store, and a Snapshot fetched and stored once is read locally the next time.
  - `tests/NearbySnapshotCandidates.test.js`: the cell block, a placement winning over a claim, the cap on
    candidates with no position, no viewer position, and `limitConcurrency()`'s limit, order and error handling.

## Public lobby and the rendezvous answer mailbox (unnumbered, 2026-09-27)

**People who don't know each other's identity ids can now meet and connect: an opt-in public lobby, one for
everyone and one per World.** Until now every connection started from an identity someone already had, because
the rendezvous server only answers "where is this exact identity?". That keeps strangers from ever being listed,
but it also meant a new player knew nobody to connect to. The lobby adds the smallest opening that keeps the
existing rules: a list of only those who chose to join, holding no addresses.

- The answer mailbox came first, because the lobby cannot work without it. A rendezvous publication carried the
  WebRTC offer, but the answer had to be copied back by hand, which strangers cannot do, and which also left the
  automatic Known Peer connection (0.9.345) unable to complete. The worker now takes `POST_ANSWER` (signed by the
  answering identity; the first answer per publication wins, and an answered publication is no longer returned
  by LOOKUP) and `FETCH_ANSWER` (signed by the publisher, because an answer lists the answerer's addresses).
  `PeerSessionManager#connectToDiscovered()` leaves the answer there and reports `delivered`; `publishSelf()`
  polls for one and completes the connection itself; an answer it cannot apply closes the pending connection, so
  the spent publication never looks available. Without a signing identity or a mailbox the reply is still
  returned to hand over.
- Lobby cards (`core/social/LobbyCard.js`): identity, lobby (`public` or `world:<documentId>`), a self-chosen display
  name of at most 40 characters, a lifetime of at most 15 minutes, signed by the identity. No offer and no
  address. The worker gains `JOIN_LOBBY`, `LEAVE_LOBBY` and `LIST_LOBBY` (a random sample of at most 50), with
  replay protection like PUBLISH and a total cap (`MAX_LOBBY_CARDS`, 20,000). Listing is a separate contract,
  `peer/RendezvousLobbyTransport.js`, so identity lookup still cannot list anyone.
- `application/peer/PublicLobbyUseCase.js` joins on every configured server, renews cards while the app runs,
  and keeps the device discoverable while any lobby is joined, republishing as soon as a publication is spent.
  Those standing offers skip fetching a TURN credential (`publishSelf({ prepareRelay: false })`): the player
  asked that the relay be used only when needed, to save the monthly allowance. The person who clicks Connect
  may fetch one, and ICE relays only when no direct path works. Listings keep only cards that verify by their own
  signature and drop this identity and blocked ones; `connect()` is Find Someone by exact identity; `block()`
  derives the key from the did:key. Leaving never waits for an offer still being prepared; that offer withdraws
  itself when it lands.
- UI: `ui/components/PublicLobbyPanel.js`, on the Peers page (**Public Lobby**) and behind a **Lobby** button in
  World View. It shows who is listed, **Connecting…** until the handshake authenticates, then **Connected**.
  Joining lasts for the session and the page leaves every lobby on `pagehide`.
- Deliberately unchanged, as the player chose: a lobby connection is an ordinary authenticated peer, so the
  announcement index and publication sync run with a stranger as with anyone; `docs/Privacy.md` and the Peers
  guide now say so explicitly. Friendship still gates chat and voice.
- Four principles in `docs/principles/peers.md`: "A Rendezvous Answer Is Signed, And Readable Only By The
  Publisher", "A Lobby Card Says Who Is Present, Never Where To Reach Them", "The Lobby Is The Only Listing, And
  Only Of Those Who Join It", "A Standing Offer Never Spends A Relay Credential".
- Needs the new worker: a server from before this answers the lobby's requests with an unknown-type error, which
  the lobby reports as "does not offer a lobby yet", and the mailbox falls back to handing the reply over.
- Tests:
  - `server/rendezvous-worker/worker.test.js`: the mailbox (signatures, first answer wins, LOOKUP hides answered
    publications, only the publisher reads), lobby cards (signatures, per-lobby listing, replay and rollback,
    name and lifetime limits, leave), the listing and total caps, and the alarm sweeping expired cards.
  - `tests/RendezvousWorkerInterop.test.js`: the app's own signed answers and cards against the real worker.
  - `tests/RendezvousAnswerMailbox.test.js`: Find Someone and automatic Known Peer connection completing over real
    WebRTC with nothing copied, and the hand-over fallback for a locked identity.
  - `tests/LobbyCard.test.js`: lobby names, display-name normalization, lifetime cap, signing and verification.
  - `tests/PublicLobby.test.js`: strangers connecting over real WebRTC and the joiner staying reachable for a
    second one, no relay credential for standing offers, leaving (including mid-republish), a junk answer in the
    mailbox (the spent offer is closed and replaced at once, so the joiner is never stranded), World lobbies kept
    apart, blocked, forged and expired cards dropped, a locked identity, no server, an unreachable server and a
    server from before the lobby.

## Rendezvous answers pushed, not polled (unnumbered, 2026-09-27)

**A publisher waiting for someone to connect now gets the answer pushed down its open rendezvous connection
instead of polling for it every 2 seconds.** Polling was the main cost of the public lobby: every waiting device
sent 30 requests a minute to every server and kept its Durable Object from hibernating, so 1,000 people waiting
meant about 500 requests a second. It also added about a second, on average, before a connection could complete.

- Worker: FETCH_ANSWER takes `watch: true`. The signed request returns an answer already waiting, acknowledges
  with `watching: true`, and records the watch in the socket's attachment, which survives hibernation. When
  POST_ANSWER stores an answer, the worker pushes `{ type: 'ANSWER', identityId, publicationId, answer,
  answererId }` to the connections watching that publication and ends their watch. Only a connection whose watch
  carried the publisher's signature ever receives it, as FETCH_ANSWER already required. The rate limiter now
  merges into the attachment instead of overwriting it.
- Client: `WebSocketRendezvousTransport` raises pushed answers (`onAnswerPushed()`), `RendezvousDiscoveryProvider`
  keeps those for its own current publication (`onAnswer()`), `DiscoveryBootstrap` merges its providers, and
  `PeerSessionManager` completes the connection on whichever of push or check comes first, and only once. The
  first check runs as soon as it publishes, so the watch is in place before anyone can answer.
- Fallback: checks continue every 30 seconds while every server replied `watching: true`, to catch a push lost to
  a dropped connection, and every 2 seconds otherwise, so a server from before pushes still works.
- Result: about 2 requests a minute per waiting publisher instead of 30 (about 33 a second for 1,000 people), an
  idle Durable Object, and a connection that completes one round trip after the answer is posted.
- Tests:
  - `server/rendezvous-worker/worker.test.js`: a signed watch is acknowledged and stored beside the rate limiter,
    an unsigned one is refused, the answer is pushed to the watching connection only and ends the watch, a late
    watch returns the answer at once, a stale publication is not watched, and FETCH_ANSWER without `watch` is
    unchanged.
  - `tests/RendezvousWorkerInterop.test.js`: the app's client registers a watch with the real worker and receives
    the push.
  - `tests/RendezvousAnswerMailbox.test.js`: with checks an hour apart a connection still completes promptly,
    after exactly one check (the test fails when the push is ignored), and a network that never pushes is still
    polled at the frequent rate.

## Be Discoverable with a locked identity (unnumbered, 2026-09-27)

**Be Discoverable with a locked identity now says to unlock it, and a failed attempt no longer leaves a pending
peer behind.** Reported from a browser whose passphrase-protected identity was locked: the button answered
"RendezvousDiscoveryProvider: an invitation with no identityHint cannot be published", and every click added an
"Unknown peer · Connecting…" card to My Peers that nothing could ever answer.

- A locked identity cannot sign, so `DiscoverPeersUseCase#createInvitation()` built the invitation without an
  identity and the publish step refused it, after the WebRTC offer had already been made and registered.
- `PeerSessionManager#publishSelf()` now checks that the identity can sign before making an offer, with a message
  that says to unlock it, and closes the offer when publishing throws or publishes nothing (no rendezvous server).
  The public lobby, which publishes through the same method, benefits too.
- The Peers page disables **Be Discoverable** while the identity is locked and says why; the "no rendezvous
  server" message now points to Network Settings instead of a source file.
- Tests: `tests/PublishSelfGuards.test.js` (a locked identity, repeated tries, unlocking afterwards, an
  unreachable network, and no network, each leaving no pending connection). It fails on the previous code with
  the reported message.

## Share with Peers: published Worlds in a connected peer's Repository (unnumbered, 2026-09-27)

**A World published on one device can now reach the Repository of someone connected to it.** Reported after two
connected browsers kept separate Repositories: a plain Publish lists a World on its own device only, the connection
sync announces only the decentralized publication catalog, and a peer-announced envelope reaches the Repository only
after a manual Retrieve on the experimental Publications page, which did not fetch the World's snapshot either. There
was no product path to share a Repository entry with a peer at all.

- **Share with Peers** (`application/publication/sharing/SharePublicationWithPeersUseCase.js`, a button on the
  identity's own Repository cards) wraps the signed Publication in a signed DecentralizedPublication through
  `PublicationResolver#publish()`, catalogs it and announces it. Cataloging is what makes `forkbuild:content` serve
  the Publication's JSON and `PublicationPeerConnectionSync` announce it to later peers; the snapshot is already in the
  same content store from publishing. Sharing again reuses the envelope. Only the identity's own signed Publications
  can be shared.
- **Retrieval** (`RetrieveSharedPublicationUseCase`) resolves the envelope from connections authenticated as the
  sharer only (including their authorized devices), requires the Publication inside to be signed by the sharer, adds
  it to the Repository's discovery provider, and fetches its snapshot over `forkbuild:snapshot-content-transfer`, so
  **Explore** works. Content addresses are 32-bit FNV-1a, which a peer can collide, so no relay is ever a source.
- **Automatic for Friends and Known Peers** (`AutoRetrieveSharedPublicationsUseCase`): a share from a Friend or Known
  Peer who is not blocked is retrieved when it arrives or when its sharer reconnects. Anyone else's waits under
  **Shared with you** in the Repository (`ui/components/SharedWithYouPanel.js`) for a **Retrieve** click, the choice
  the player made: now that the lobby admits strangers, no stranger's connection may fill a device's storage.
- The Repository remounts its catalog when a World joins it while the page is open.
- The use cases take the Publication kind from `CreatePublicationDisplayKindRegistryUseCase`'s new
  `publicationKindPlugin`, keeping the rule that only the registry names that kind.
- Not changed, noted for later: World View shows its **My Publication** panel (with Unpublish and Distribute) for
  any Publication in the Repository, including one retrieved from a peer. That predates this change.
- Two principles in `docs/principles/publication.md`: "A Shared World Is Fetched Only From Whoever Shared It" and
  "Only A Trusted Sharer's World Is Retrieved Without Asking".
- Tests: `tests/SharePublicationWithPeers.test.js`: sharing only one's own World, idempotently, reaching peers that
  connect later; a stranger's manual Retrieve with the snapshot; automatic retrieval on arrival and on reconnection
  for a trusted sharer and never for an untrusted or blocked one; refusal when only a relay is connected; refusal of
  a World re-shared under another identity. The two security rules were each checked to fail the test when removed.

## Owner-only actions on World View's publication panel (unnumbered, 2026-09-27)

**World View's publication panel offers Unpublish and Distribute only on the viewer's own World.** It opens for any
Publication in the Repository, and since Share with Peers that routinely includes Worlds other people published: the
panel called itself **My Publication** and offered to unpublish or distribute someone else's World.

- `OwnPublicationPanel`'s new `isOwnPublication` is true when the signed-in identity signed the Publication, read from
  the session (`IdentityUseCase#currentSession()`, followed through `onSessionChanged`) so a locked identity still
  recognizes its own; an unsigned legacy Publication counts as the viewer's, since peers only share signed ones.
- Otherwise the panel is titled **Publication**, says only the publisher can unpublish or distribute it, and hides
  Unpublish, Distribute and the distribution dialog. `unpublishOwnPublication()`, `distributeOwnSnapshot()` and
  `distributeOwnPublication()` also refuse, so a direct call cannot bypass the hidden buttons. Placements, Snapshot
  tools, the share link and Commentary stay for everyone.
- Tests: `tests/OwnPublicationPanelOwnership.test.js` (ownership, including a locked identity, someone else's, signed
  out and legacy; the guarded methods; following the session). The three distribution tests that call the panel's
  methods on a stand-in context now declare that context the viewer's own (`isOwnPublication: true`).

## Be Discoverable looks for Known Peers too (unnumbered, 2026-09-27)

**Two Known Peers who both click Be Discoverable now connect.** Reported from two open browsers: each click only
published an offer and waited, because the automatic Known Peer connection (0.9.345) runs only at startup and when a
relationship changes, so neither side ever looked the other up.

- `FindPeerUseCase#publishSelf()` announces a success through a new `onPublished()`, and
  `AutoConnectKnownPeersUseCase` runs one pass on it: the person who clicks second finds the first. It remains one
  pass per click, never a timer, so the rendezvous operator still cannot watch a Known Peers list over time. The
  public lobby's frequent republishing goes to `PeerSessionManager` directly and triggers no lookups.
- Tests: `tests/RendezvousAnswerMailbox.test.js` adds two running Known Peers who connect once both have clicked
  Be Discoverable, with no lookup from a direct (lobby-style) publish; it fails when the new trigger is removed.

## World View panel layout, step 1 (unnumbered, 2026-09-27)

**World View's left panel now reads top to bottom as look, go, around, then your own tools.** An audit found it ran
about 2,000px in a 280px column, with publication management filling the first ~700px: on a 900px-tall screen, and on
a phone, Explore / Map / Places and everything below them started off-screen.

- New order: header (title, byline, status, Camera · Editing), then one utility row (Home, Locations, Notifications,
  👥 N online, Lobby), the Explore / Map / Places tabs, Nearby, inspection panels, Search, Avatar, the controls hint,
  and the publication section (`ui/views/worldView/templates/publicationSection.js`), with other Worlds in view last.
  The publication panel is still outside the Explore-only content, so it never depends on primary mode or a peer.
- Less repetition: the byline moved up under the title; the 👥 N online indicator is now the only Members button (it
  already opened the same panel); Worlds in View shows only when it lists a World besides the one in the header; the
  Nearby groups drop their repeated prefix (Places, Landmarks, People, Place Names, World Encounters).
- Things sit with what they act on: Explore Here / What's Here? open the Nearby section, and Move Placement renders
  beside Place through `OwnPublicationPanel`'s new `placement-actions` slot.
- The hover card (`templates/hoverCard.js`) floats over the viewport's bottom-right corner, so hovering no longer
  shifts the panel's content up and down.
- The publication panel had no styles of its own: its label/value lists used the browser's 40px indent and its
  buttons wrapped raggedly. It now has compact grids, a wrapping button row, and a heading styled like the rest.
- Tests: `tests/WorldViewPanelLayoutBrowser.test.js` mounts the real templates with Vue in Chromium (group titles and
  the camera queries in Nearby, Worlds in View's visibility, the hover card out of the panel, Move Placement beside
  Place, the placement grid). The browser runner's import map gains `vue` and serves CSS as `text/css`. Four tests
  that found the Place Names section by its old title, the commentary-surface allow-list, and the check that the
  publication panel is never nested in World Encounters follow the moved files.

## World View panel layout, steps 2 and 3 (unnumbered, 2026-09-27)

**World View's panel stops showing controls you can't use or rarely need, and Notifications moves to the app
header.** Follows step 1's reorder (above).

- Empty states: Places, Landmarks and People show only when they have something, with one line while all three are
  empty (Place Names and World Encounters always show; their emptiness is a discovery result of its own). Without an
  avatar of your own, the Avatar section shows only Show Other Avatars and the hint, not four disabled toggles and
  four disabled camera buttons.
- The publication panel shows Distribute and the share link up front; **More** holds Export Snapshot, Check Snapshot
  Match, Diagnostic Tools and Unpublish. Unpublish now asks once (`unpublishConfirming`, reset when the Publication
  changes). Export and Check stay on the primary screen, only folded, not moved into Diagnostic Tools: 0.9.324 kept
  that popup for the manual recovery pipeline, and these are ordinary checks on the active Publication. Their results
  render outside the menu. Commentary folds to "▸ Commentary (N)"; its body uses `v-show`, so the remote check still
  runs and the count stays current.
- Notifications is a 🔔 button in the app header beside the account, on every page (a text link in the nav wrapped
  it onto a second line at 1440px). ui/App.js hosts NotificationHistoryPanel
  through the new `application/chat/NotificationHistoryAccess.js` (composed in ui/main.js over the same storage World
  View's session uses; NotificationEventStore keeps no cache). Explore resolves the Publication the way
  `WorldNavigationSession#findPublicationById()` does; a mounted World View registers its `focusWorld()` so Explore
  moves within it, since a bare route change would not; elsewhere Explore routes to `/world/:documentId`. World View
  drops its own Notifications button, dialog and wrappers. Signed out, the panel now says "Sign in to view your
  notifications" without the use case's class name in front.
- The controls hint is behind a **?** button at the end of the utility row, readable when shown, instead of
  low-contrast text in the middle of the panel.
- Tests: `tests/NotificationHistoryAccess.test.js` (a real comment's notification read through a second store over
  the same storage, recipient-only; the signed-out message; Publication resolution through both providers; failure and no-identity cases).
  `tests/WorldViewPanelLayoutBrowser.test.js` adds the folded empty groups, the logged-out Avatar section, the More
  menu, Unpublish's confirmation and Commentary's fold. `tests/NotificationHistoryUILifecycle.test.js` checks the
  panel's wiring in ui/App.js instead of World View.

## Editor sidebar layout (unnumbered, 2026-09-27)

**The Editor's left sidebar shows only what can act on the current selection, and the selection tools sit above the
Build Library instead of below fifteen bricks.** Same approach as World View's panel layout (above).

- One contextual Selection panel (`ui/components/EditingSidebar.js`, which now renders `SelectionInspector` inside
  it) replaces the separate Selection, Transform, Groups and Clipboard sections. With nothing selected it shows a
  hint, Select All, Paste once the clipboard has something, and the group list; with bricks selected, Rotate,
  Duplicate, Delete, Copy, Paste, Color, Focus and Deselect, with three collapsed sections named for what they hold
  (Exact position & rotation; Align, distribute, repeat; Groups & blueprint) in place of three "Advanced" toggles.
  Previously about fifteen disabled controls showed with an empty selection.
- A StructurePlacement selection shows only StructureInstancePanel. The generic numeric panel used to render beside
  it, a second X/Y/Z/R form (with a Y the placement never takes) next to the instance's own X/Z/Rotation.
- Ambiguous labels: the selection's Clear is **Deselect**, the numeric panel's Clear is **Reset fields**, and the
  group buttons say "group" (Add to group, Delete group, …) so they don't read as acting on the selection.
- Document Information takes a `compact` prop: the Editor shows the title and an edit button, plus fork origin and
  the editability notice when they apply. The status row is left out because the toolbar's Saved / Unsaved indicator
  already shows it, except that a never-saved document gets a small Draft chip (the toolbar says "Saved" for it).
  World View keeps the full panel.
- The Place button stays highlighted while placing a structure (`PLACE_STRUCTURE`, `COMPOSE_STRUCTURE`), not only a
  brick.
- Bricks show as a two-column tile grid in five display sections (Basic, Structure, Roofs & Stairs, Openings,
  Details) via `groupBricksForDisplay()` in BuildLibraryPanel.js. Eleven of the fifteen bricks had a registry category
  to themselves; the sections are display only and `BrickDefinition.category` is unchanged. Both windows now sit
  together under Openings.
- The sidebar is 248px wide (was 220px). Its panels share `css/main/editor-sidebar.css` instead of inline styles, and
  the Align, Repeat and numeric buttons no longer use a monospace font.
- `EditorActionRegistry#onExecute()`: EditorView refreshes its action context after any action runs. Copy changes
  the clipboard and not the document, so Paste used to stay disabled after Copy until something else changed.
- Tests: `tests/EditorSidebarLayoutBrowser.test.js` (empty, brick and placement states, section titles, the numeric
  focus hook, no sideways overflow with every section open, the compact header against the full one);
  `tests/BuildLibraryUX.test.js` Section F (display sections over the real brick registry); `tests/EditorUX.test.js`
  Section E (`onExecute`).

## Peers page layout (unnumbered, 2026-09-27)

**The Peers page leads with what needs doing and the people you already have, shows each person once, and folds the
ways to connect into one tabbed panel.** Same approach as the World View and Editor layout passes (above).

- Order: a header with **Your ID** (and Copy full ID), **Needs your attention**, **People**, **Connect with someone
  new**, and a folded **Blocked (N)** that appears only when someone is blocked. The tools for meeting new people
  used to come first, and the people you already have last. The title is now "Peers", matching the nav.
- **Needs your attention** (`templates/attentionSection.js`) holds connections still in progress, as "step N of 5",
  with the reply box inline when one is waiting for the other side's reply, and incoming friend requests with
  Accept / Decline. It shows only when there is something. Reply text is kept per connection
  (`useConnectionFlow`'s `replyTexts`), so two waiting connections no longer share one box.
- **People** (`templates/peopleSection.js`, merged by `buildPeople()` in `peerConnections/people.js`) has one row per
  identity, merging Known Peers, current friends and live authenticated connections. It used to show up to three
  cards for one person. Connections are matched through `PeerPresenceUseCase#findConnectedPeers()` (new, the list
  form of `findConnectedPeer()`), so a friend on an authorized device lands on the friend's row. Tags (Friend,
  Remembered, Blocked, Revoked, Request sent, Wants to be friends), an online dot, one or two main actions (Chat,
  Reconnect, Add Friend), and a ⋯ menu (a native `<details>`) for the rest. Filters: All, Friends, Online. The three
  records stay separate; only the display merges.
- **Reconnect works for friends who were never remembered.** A Friends card had no Reconnect, only the text
  "Reconnect to unfriend". `PeerReconnectionUseCase` takes an optional `getFriendship` lookup and accepts a current
  friend as the expected identity (a pending request does not qualify). The identity check is unchanged, a
  friend reconnect never remembers them, and `onReconnectRejected` now also carries `target`.
- **One name per person.** Rename edits the Known Peer alias; for someone not remembered, **Name & Remember** does
  both, building the `PeerIdentity` from their live connection or friendship record (a `PeerIdentity` refuses an
  identityId that doesn't match its key). The separate per-connection "Local alias" field is gone.
- **Connect with someone new** (`templates/connectSection.js`): tabs for Invite, Paste an invitation, Find by ID
  (with Be Discoverable) and Public lobby. "Add a Candidate", which looked identical to Connect to Peer, is now
  "Save an invitation for later", folded under Find by ID. Invite, Paste and Reconnect share
  `peerConnections/InvitationExchange.js`, where Reconnect used to repeat the whole flow nested inside its card.
- Copy: six explanatory paragraphs become one-line hints and a "How this works" link to the user guide. The Blocked
  paragraph no longer names a source file (`core/social/PeerBlockRecord.js`). An action's error shows on the row it came
  from, or above the list if that row is filtered out.
- Styles in `css/main/peers-page.css`; unused rules for the old page are removed from
  `identity-publications-and-peers.css`.
- Tests: `tests/PeersPageLayoutBrowser.test.js` (the real view over fake use cases: section order, one row per
  person, Reconnect and Name & Remember for a never-remembered friend, Add Friend, Accept and Finish Connecting
  from the attention list, filters, tabs, no sideways scroll at 390px with a menu open); `tests/PeersPeopleList.test.js`
  (`buildPeople()`, including a friend online from another device); `tests/PeerConnectionResilience.test.js` adds
  reconnecting a friend, the identity check on it, and refusing a pending request.

## Choosing who can place a publication (unnumbered, 2026-09-27)

**A publisher can now choose that only they may place their publication in the World.** Until now, placing a
Publication had no permission check at all (`placePublication()` called it "an open product decision"), so anyone
who held a build could place a copy of it anywhere in their own World.

- `core/publication/PlacementPolicy.js` (new): `PlacementPolicy.ANYONE` (`'anyone'`, the default) and `PUBLISHER_ONLY`
  (`'publisher-only'`), `evaluatePlacementPermission()` and `PlacementNotPermittedError`. The placer is compared by
  did:key with the Publication's `publisherIdentity`, or by name for an unsigned legacy Publication. A value this
  version doesn't know is treated as publisher-only, so a newer, stricter setting is never read as permission.
- The setting lives on `DocumentMetadata.placementPolicy`, is chosen in **Document Properties** ("Who can place it
  in the World") and shown in the Document Information panel. `LocalPublisherProvider` copies it onto the
  Publication, inside the signed payload, so it can't be stripped or loosened without breaking the signature.
  Both the metadata and the Publication write it only when it isn't the default, so existing documents keep their
  content hash and existing Publications keep their signatures. Forks start from the default (the new author
  chooses for themselves); importing an exported document keeps it.
- Enforced where placements come into being: `PlacePublicationUseCase` throws `PlacementNotPermittedError` (and
  `checkPermission()` answers ahead of time); `ReplicaMergeService` takes an optional `findPublicationById` and
  rejects a peer's placement the policy doesn't allow (`REJECTED`, reason `PLACEMENT_POLICY`); Claimed Builds get a
  new `ClaimedBuildAcceptance.PUBLISHER_ONLY` state, so Accept Position is disabled with a reason instead of
  failing on click.
- Like the license's fork permission, this binds honest clients only; the docs say so plainly. New principle:
  "A Publisher Decides Who May Place Their Publication".
- Docs: `docs/Protocol.md` (the optional field on the document envelope and the Publication, and the placement-record
  rule), `docs/Architecture.md`, `docs/user/04-PublishingAndForking.md` ("Choosing who can place it") and
  `docs/user/03-WorldView.md` (Accept Position, and "Why can I place other people's builds?").
- Tests: `tests/PublicationPlacementPolicy.test.js` (the default and its serialization, signing and tamper
  detection, who may place, `PlacePublicationUseCase` refusing and writing nothing, merge rejection, the Accept
  Position state, the Document Properties dialog, and forks versus imports).
  `WorldCreationPublicationLifecycleProductReassessment` now lists `placementPolicy` in DocumentMetadata's expected
  fields.

## Placing is not copying: wording (unnumbered, 2026-09-27)

**World View and the docs stop calling a placement a "copy".** A placement is a signed pointer to one unchanged
Publication; only a fork is a copy. Calling both "copy" blurred the difference that the placement setting above
depends on.

- The Placements panel's **Place Copy Here** is now **Add Placement Here**, and its rows, tooltips and remove
  confirmations say "placement" (`ui/components/ownPublicationPanel/templates/placementsSection.js`). The
  confirmations read "Placed at …" and "Placement removed from World" (`useOwnPublicationActions.js`).
- The placement setting reads **Anyone may place it**, and Accept Position's hint says it places the build "with a
  placement signed by you" rather than "your own copy".
- `docs/user/03-WorldView.md` gains a **Placing vs forking** note (a table of what each creates, who's the author,
  and which setting controls it), and its placement sections use the same terms. `04-PublishingAndForking.md` links
  to it.
- Tests updated for the new labels: `PlaceCopyHereDuplicateGuard`, `WorldViewPanelLayoutBrowser`,
  `PublicationPlacementRowActions` and `PublicationPlacementPolicy`.

## Signatures bind the key to the did:key (unnumbered, 2026-09-28)

**A signed record can no longer be passed off as someone else's.** `LocalAuthorizationVerifier#verifyDescriptor()`
checked a signature against the public key the record carried and that the signature's `signer` equalled the carried
`id`, but never that the key was the one the did:key `id` encodes. So anyone could sign a Publication with their own
key, set `publisherIdentity` to `{ id: <someone else's did:key>, publicKey: <their own key> }`, and have
`verifyPublication()` report it as validly signed by that person.

- Affected: every verifier that checks a record against an identity it carries. `verifyPublication()`,
  `verifyPlacement()`, `verifyDecentralizedPublication()`, `verifyPublicationAnchor()` and
  `verifyPublicationSnapshotPlacement()`. The others rebuild the key from the signer's did:key and were never
  affected; peer authentication already made this check itself.
- Fix: `identity/Ed25519.js#publicKeyMatchesDidKey()` (new), checked inside `verifyDescriptor()` so every current and
  future caller gets it; a mismatch is refused with reason "public key does not match identity".
  `PeerAuthenticationSession` now uses the same helper.
- This change doesn't go back over records a device verified and stored before it.
- New principle: "A did:key Names Its Key". Docs: `docs/Protocol.md` ("Signatures").
- Tests: `tests/VerifierDidKeyBinding.test.js` (the binding helper; a forged Publication and a forged placement
  refused; genuine ones, and an attacker signing honestly as themselves, still valid).
## Publisher placements travel with Snapshots (unnumbered, 2026-09-28)

**Other people now see a build where its publisher put it.** Placement records never left the device that made
them, so a walker saw someone else's build either as an unverified ghost at its announced `claimedPosition`, or at
its deterministic fallback spot. Those differed whenever the publisher had moved it, and a build set to **Only I may
place it** could then never appear at the publisher's real position for anyone else.

- `core/publication/SnapshotDiscoveryEnvelope.js`: an optional `placementRecord` beside `claimedPosition`, the publisher's signed
  PlacementRecord. It is kept only when it names the same Publication at exactly the claimed position; otherwise it
  is left out and the claim stands. `snapshotCandidateFromEnvelope()` replaces the field-by-field copies in the Nostr,
  Arweave (two) and Steem query services and the Announcement Index sync. Readers that predate it ignore it.
- Sending: World View's `placementClaimFor()` announces the publisher's own signed placement
  (`getPublisherPlacementRecord()`, the most recently updated one this device holds signed by the Publication's
  publisher) and its position; without one it falls back to the old unsigned claim. `snapshotDistributionCommand`,
  `executeSnapshotDistributionCommand` and the three `publish()`s pass it through. The Remote IPFS path, which
  announced no position at all, now announces the same claim.
- Receiving: `application/placement/AdoptPublisherPlacementUseCase.js` (new) adopts a record into the placement
  registry only when the Publication is known here, the record's owner is the Publication's `publisherIdentity`
  (same id and key, and the did:key encodes that key), its integrity holds, and its signature verifies against the
  Publication's key rather than the key the record carries. A higher revision of the same placement replaces a lower
  one; a placement held for another owner is never replaced. `useClaimedBuilds` offers every candidate's record and
  retries ones whose Publication is unknown when a reconcile finds it known (after **Verify**, a share or an
  encounter). The ghost then yields to the real placement.
- It deliberately doesn't use the retired peer-replication merge (`ReplicaMergeService`): one signer's revisions need
  no vector-clock conflict handling, and `HistoricalPlacementReplicationBoundaryAudit` keeps that family unwired.
- The Announcement Index and `SnapshotCandidateDiscoveryQueryService` add the record's own hash to their dedup keys,
  so a later revision (the publisher moved it) is kept beside an earlier one instead of dropped as a duplicate.
- New principle: "A Position Counts Only When Its Publisher Signed It". The placement-policy principle added the day
  before no longer names peer merging as a live path. Docs: `docs/Protocol.md`, `docs/AnnouncementIndex.md`,
  `docs/Architecture.md`, and both user guides.
- Tests: `tests/PublisherPlacementAnnouncement.test.js` (the envelope, the index keys, adoption including a forged
  key, a tampered position, a later move and a late older revision, which record gets announced, and World View
  retrying once the Publication is known). Updated for the new source shapes: `ArweaveSnapshotDiscoveryQueryService`,
  `DistributeExistingClaimedPositionThroughSnapshotDistribution` and `SnapshotDistributionRuntimeComposition`.
- Not done: the Editor's post-publish **Distribute** still announces no position, as before.

## Content hashes are SHA-256 (unnumbered, 2026-09-28)

**A forged build can no longer pass as someone else's signed Publication.** A Publication's signature covers its
`contentHash`, not its bytes, and the content hash was 32-bit FNV-1a, which has no secret and can be run backwards:
three chosen characters in any text field made any build match any hash, in about 15 ms. Anyone who could supply bytes
for a hash (announcing a Snapshot under a victim's hash, a gateway, a Steem node, a pinning service, or a connected
peer, lobby strangers included) could show a different build under the author's name and valid signature. Reported
privately as GHSA-8ggw-xpjf-w4rh.

- `serializer/contentHash.js`: `computeContentHash()` is now SHA-256 over the text's UTF-8 bytes (64 hex characters),
  through the vendored noble-hashes. `computeFnv1a32()` is the old function under its own name.
  `contentHashMatches(text, hash, { allowLegacy })` picks the algorithm from the hash's length, never from a field an
  attacker could set, and refuses text with lone surrogates.
- `core/document/ContentReference.js#verify()` refuses an FNV-1a hash unless the caller passes `allowLegacy`, and decodes bytes
  as strict UTF-8 without dropping a byte-order mark, so different bytes can't decode to the same text. It is strict
  by default, so a path that forgets to choose fails closed.
- Legacy hashes are honored only for this device's own data: `LocalPublisherProvider#isOwnPublication()` (same id and
  same hash as one of its own records) lets World View keep loading Publications made here before the change, and
  crash-recovery checkpoints written by the previous version still recover. Someone else's legacy Publication is
  refused with a message saying its author needs to publish it again.
- Content stores, the Steem manifest and new Publications record `algorithm: 'sha256'`. Equivocation and replay
  checks for presence and profiles use SHA-256.
- FNV-1a stays, under its own name, where values must not change and a signature covers the real data: the
  deterministic grid position (every unplaced build would otherwise move), PlacementRecord's own hash and a
  Signature's `signedHash` pre-check (stored records keep verifying), and blueprint fingerprints.
- Hashes are 32 bytes, which still fits a Bitcoin OP_RETURN; peer protocols already accepted up to 128 hex characters.
- New principle: "A Hash That Binds A Signature Must Resist Collisions". Docs: `docs/Protocol.md` ("Document
  envelope"), `docs/Architecture.md`, `docs/DeveloperFAQ.md`, `docs/ReleaseNotes-1.0.md`.
- Tests: `tests/ContentHashCollisionResistance.test.js` forges an FNV-1a collision for a real document and checks it
  is refused by `ContentReference`, by `StoreSnapshotContentUseCase` (which stored it before the change) and under a
  legacy hash; that malformed UTF-8, a BOM and lone surrogates are refused; that new Publications use SHA-256; that
  this device's own legacy Publication and recovery checkpoint still load while someone else's is refused; and that
  grid positions are unchanged. Two tests that asserted an 8-character hash now expect 64.
- Not done: the Editor and Publications page don't yet offer to re-publish a legacy Publication, and blueprint
  fingerprints stay FNV-1a. The mock `SigningIdentity#sign()`/`verify()` used by the unwired delegation code is still
  a mock and must be replaced before delegation is wired.
## World View's Home key goes home (unnumbered, 2026-09-28)

**The Home key in World View now does what the Home button does.** The user guides said it returned the camera and
avatar to your own world, but World View's renderer carried the Editor's camera-reset shortcut, so the key snapped the
camera to (10, 10, 10) looking at the map origin, usually thousands of units from your world, and left the avatar
where it was.

- `renderer/CameraController.js`: a `resetKey` option (default `Home`); `null` turns the reset shortcut off.
  `renderer/Renderer.js` passes a `cameraResetKey` through, and `application/world/RenderWorldViewUseCase.js` sets it
  to `null`. The Editor keeps its reset.
- `ui/views/worldView/useViewportInput.js`: an unmodified `Home` outside a text field calls the same `goHome()` as the
  button, and prevents the page scroll.
- Docs: `docs/user/03-WorldView.md` names the key; `docs/user/ControlsReference.md` also corrects World View's
  undo/redo, which does have `Ctrl/Cmd+Z` and `Ctrl/Cmd+Shift+Z` / `Ctrl/Cmd+Y` bindings.
- Tests: `tests/WorldViewHomeKey.test.js` (Home goes home; not in a text field or with a modifier; other keys still
  reach Avatar Control Mode) and `tests/CameraResetKeyBrowser.test.js` (the reset shortcut by default, and off with
  `resetKey: null`).
- Not done: the Editor's reset still fires while a text field has focus, where Home should only move the cursor.

## Split the Publications guide; Bitcoin wallet on the page (unnumbered, 2026-09-28)

**The Bitcoin wallet can now be connected without an existing anchor.** **Connect Bitcoin Wallet** only appeared
inside an existing Bitcoin anchor's card, and **Create Bitcoin Anchor** never succeeds, so someone with no anchor
received from a peer could never reach the Bitcoin pipeline.

- `ui/views/decentralizedPublications/templates/anchoringToolsTab.js`: a page-level **Bitcoin Wallet** card above
  **Bitcoin Funding**, like **Base Network**, checked against Bitcoin mainnet (the connection view already was).
  `anchorEvidenceList.js` no longer repeats it inside each Bitcoin anchor's card.

**`docs/user/09-PublicationsAndEvidence.md` is now four guides.** It had grown to about 23,000 words, half of all the
user docs, with Network Settings (not experimental) buried in it.

- 09 keeps the overview: where claims come from, the Publications page (now with a map of each card's Distribution
  section and details tabs, and the History tab's Cross-Domain Timeline, which wasn't documented), Commentary, Local
  Snapshot, Decentralization, and what survives a reload.
- New `10-NetworkSettings.md`, `11-EvidenceAndStorage.md` (evidence, the Bitcoin and Base pipelines, Snapshot
  Placements, IPFS publishing, Steem) and `12-ArchiveAndLeaderboards.md`. Together about 11,000 words, rewritten
  in plain statements. Links from the other guides point at the moved sections.
- Corrections found on the way: the Proof / Anchoring Provider page also offers Steem, and Historical Bitcoin
  Anchor Evidence is in the Blockchain Anchoring tab.

## Blueprint fingerprints are SHA-256 (unnumbered, 2026-09-28)

**A different design can no longer take over someone's signed authorship or lineage claims.** Signed attribution and
lineage claims name a design only by its fingerprint, which was `"bp:"` plus 32-bit FNV-1a of the canonical design.
Three characters in a description made any design match any fingerprint in about 13 ms, so Alice's signed "I made
this" showed on Mallory's design, and the import check against "the design on file" passed. The content-hash fix
earlier the same day left fingerprints on FNV-1a because every stored claim is signed over its fingerprint; this entry
is that transition. Part of GHSA-8ggw-xpjf-w4rh.

- `core/building/BlueprintFingerprint.js`: `deriveBlueprintFingerprint()` is `"bp2:"` plus SHA-256 (64 hex characters).
  `deriveLegacyBlueprintFingerprint()` gives the old `"bp:"` value, only to find claims made under it.
  `isCurrentBlueprintFingerprint()` and `isLegacyBlueprintFingerprint()` tell them apart by prefix and length.
- Views: `BlueprintAttributionUseCase#communityView()` and `BlueprintLineageUseCase#lineageView()` add
  `legacyClaims`, the claims under the design's old fingerprint. They are never counted as authors or shown as
  lineage, because a different design can share that fingerprint.
- Re-signing: `communityView()` also gives `myLegacyClaim`, and `resignLegacyAttribution(structure)` signs this
  identity's authorship under the current fingerprint and retracts the old claim. It runs only when a person clicks
  **Re-sign for this design** in the Structure info panel, which says how many older claims there are: the app never
  re-signs on its own, since a forged design that matches the old fingerprint would otherwise get signed. A lineage
  claim involves two designs, so it is declared again with **Derived from this**.
- Imports: `BlueprintAttributionExchange`, `BlueprintLineageExchange` and the attribution publication kind refuse any
  claim whose fingerprint isn't current, with a message saying its author needs to sign it again. Blueprint files
  still import; their older bundled claims are left out, and the import message says how many.
- Docs: `docs/Architecture.md`, the fingerprint principle (short version and a "Changed by" note), the Editor guide
  and the release notes.
- Tests: `tests/BlueprintFingerprintCollisionResistance.test.js` forges a design with Alice's old fingerprint and
  checks her old claim counts for neither design; that she can re-sign it for her own design only, after which she is
  the author and the forged design still has none; that old attributions are refused from files and from the network;
  and that old lineage claims are counted apart, refused on import, and replaced by declaring the lineage again.
  `tests/BlueprintIdentityAttribution.test.js` now expects `"bp2:"` fingerprints.

## Delegations are signed for real (unnumbered, 2026-09-28)

**The delegation code no longer trusts a signature anyone can write.** `core/SigningIdentity.js` was a placeholder from
0.2.17 whose `sign()` produced the text `mock-sig-<publicKey>-<hash>` and whose `verify()` compared that text, so
anyone who knew a public key (which is public) could "sign" a delegation in its owner's name. Only the delegation code
used it, and delegation isn't wired into the running app, so nothing live was exposed; this removes the trap before it
is.

- `core/SigningIdentity.js` is deleted. `core/publication/Delegation.js` uses the real public-key `identity/SigningIdentity.js`,
  and gains `getSigningDescriptor()` (signature type `delegation`) and `withSignature()`.
- `CreateDelegationUseCase(resolver, identityProvider)` signs through `signCanonical()`; the issuer is always the
  provider's own identity.
- `identity/DescriptorSignature.js` holds the one Ed25519 descriptor check (moved unchanged from
  `LocalAuthorizationVerifier#verifyDescriptor()`, which now calls it) and `identityForDidKey()`.
  `LocalAuthorizationVerifier#verifyDelegation()` and `VerifyDelegationUseCase` use it with the issuer's key taken
  from its did:key; `DelegationVerifier#verify()` takes the action's `descriptor` and `signature` instead of a raw
  payload and checks both the action and the delegation that way.
- Tests: `tests/DelegatedAuthorization.test.js` is rewritten on real identities, keeping its 15 cases, and adds
  forgeries: the old `mock-sig-…` format, a delegation in Alice's name signed by Bob, Alice's did:key paired with Bob's
  key, a stored delegation changed after signing, and a delegation signature replayed as an action's. It used to end
  in `runTests().catch(console.error)`, which reported success even when an assertion failed; it now uses top-level
  `await`. `tests/DelegationHardening.test.js` sections 13 and 17 use real identities.
- Still needed before delegation is wired in: a way for grants to travel between devices, signed revocation, a nonce
  check against replay, and a decision on chains (refused today). `docs/Architecture.md` lists them.

## Release 1.1.0 (unnumbered, 2026-09-28)

**Version 1.1.0 is released.** Everything since 1.0.0 ships under its own version number, so the two security
advisories for 1.0.0 can name a patched version: GHSA-8ggw-xpjf-w4rh (forgeable content hashes and blueprint
fingerprints) and GHSA-73v7-4rm7-r8jc (signatures not bound to the signer's did:key). Both list 1.0.0 and earlier as
affected and 1.1.0 as patched. It is a minor release rather than a patch because it also adds features (IndexedDB
storage, the compact document format, touch controls, the public lobby, share links, background discovery and
Steem).

- `package.json`, `package-lock.json` and `core/app/version.js` (shown on the About page and stamped into new documents
  as `engineVersion`) say 1.1.0. `PROTOCOL_VERSION` is unchanged.
- `docs/ReleaseNotes-1.1.md` is new: the two security fixes first (SHA-256 content hashes and blueprint
  fingerprints, and the did:key binding), then what's new, fixes, upgrading from 1.0.0 and known limitations. The
  "Since 1.0.0" list in `docs/ReleaseNotes-1.0.md` was missing the did:key fix, the layout work, the Home key fix and
  the Bitcoin wallet on the Publications page; it moved to the new file and now points there. The README names 1.1.0
  and links both.

## Following people (unnumbered, 2026-09-28)

**You can follow someone to keep up with their work, as on X, without either side asking the other for anything.**
Friendship is mutual and exists to authorize chat, voice and visibility; there was no way to say "show me what this
person makes" without that. Following is that: private, one-sided, and granting the followed identity nothing (the
principle "Following Is A Local Subscription, Never A Relationship").

- Store: `core/social/FollowRecord.js` and `application/identity/FollowUseCase.js`, kept per signed-in identity under
  `follows:<identityId>`. Only a did:key can be followed, never a typed author name, and never yourself. Nothing is
  signed or sent.
- Feed: `application/publication/FollowingFeed.js` lists the Repository's admitted Publications whose signature
  verifies against a followed, unblocked identity, newest first. `ui/views/FollowingView.js` (`/following`, **Following**
  in the top bar) shows the people you follow, with **Unfollow**, and that feed. It fetches nothing by itself.
- Notifications: `DecentralizedPublicationDiscoveryProvider#onAdded()` is new; `FollowedAuthorPublicationNotifier`
  listens to it, after the startup rebuild, and saves a `publication.followed-author-published` notification.
  `core/social/NotificationDeduplicationPolicy.js` deduplicates that event type by `publicationId` instead of
  `commentaryId`, so a Publication heard of again never notifies twice.
- Announcement Index: an `isKeptFirst` option. `FollowedAnnouncementRetention.js` keeps Snapshot records carrying a
  followed publisher's signed placement, and Place Naming claims a followed author signed, ahead of the rest when a
  tag is full, after checking the signature. Publication leads carry no author and get no preference. This was listed
  as not built in `docs/AnnouncementIndex.md`.
- Shared Worlds: a followed identity counts as a trusted sharer for `AutoRetrieveSharedPublicationsUseCase`.
- UI: `ui/components/FollowButton.js` on publication cards, on the Author view (one per verified signing identity
  under that name), in the Peers page's ⋯ menu with a **Following** tag and filter, and as **Follow Their Work** in
  World View's Avatar Info Panel. That panel's camera button now reads **Follow Avatar** / **Stop Following Avatar**,
  so the two follows can't be confused. Remote avatar info carries `signerIdentityId`, the verified presence signer,
  rather than the unverified `ownerIdentity`.
- Not built: a public, signed follow list (as Nostr's contact lists), follower counts, and a per-author discovery tag
  so following could fetch an author's history from relays.
- Tests: `tests/Following.test.js`. `tests/support/MinimalVueCompositionApiShim.js#mountComponent()` takes props.

## A shorter Publications page (unnumbered, 2026-09-28)

**The Publications page lists publications that failed their check in one folded group of short cards, and every
card's sections start folded.** Since content hashes became SHA-256, every publication made before then fails with
"Content does not match its own reference". On a device with twenty of those, each card still opened a full
Distribution section (about a dozen buttons to announce, place and anchor content that can't be checked), so the page
ran to dozens of screens, and the batch-anchor picker offered all twenty.

- `ui/views/DecentralizedPublicationsView.js`: `failedCheck(entry)` is true once a check ends in anything but
  Available or Content unavailable (an unsupported kind included). `usableEntries` get the full card as before;
  `failedEntries` go in a folded "N publications that can't be used" group (open when nothing usable is listed), each
  card showing its status, the reason, the content hash and **Re-check** only. Nothing is stored; a Re-check that
  succeeds moves the card back.
- The "no peer" notice at the top shows only when some publication could be retrieved. The intro is shorter. The
  per-card "Snapshot, Anchoring, IPFS & Evidence Details" disclosure is now called **Details**; its tabs already say
  what's inside.
- `templates/distributionSection.js`: Distribution is folded by default, as `docs/user/09-PublicationsAndEvidence.md`
  already said. The Bitcoin/Base hint names the tab that holds those steps instead of repeating the disclosure's long
  name.
- `templates/snapshotTab.js`: one "no peer" notice for the three peer sections instead of one each; with no peer
  connected, those sections show only results they already have.
- `useBatchAnchoring.js` takes `isAnchorable`: the picker lists, **Select Unanchored** picks and a batch anchors only
  usable publications, since an anchor of a hash that can't be checked proves nothing.
- Tests: `tests/PublicationsPageLayoutBrowser.test.js` renders the page with real Vue; `tests/SteemBatchAnchoringUI.test.js`
  covers a failed publication being left out of a batch.

## No anchors for old hashes, removing failed publications, and titles (unnumbered, 2026-09-28)

**Nothing is anchored or placed under a legacy content hash, failed publications can be removed from this device,
and Publications page cards and the batch-anchor picker show real names.** Follows "A shorter Publications page"
above, which only hid the anchoring buttons for failed publications.

- Anchoring: nobody can check bytes against an FNV-1a hash, so a record of one proves nothing.
  `LEGACY_HASH_EXTERNAL_REASON` (serializer/contentHash.js) is the refusal everywhere, each time before a publisher,
  wallet or store is asked: `CreateExternalPublicationAnchorUseCase#execute()` and `#executeBatch()` return
  PUBLISH_REJECTED (a batch holding one legacy hash is refused whole); `BitcoinAnchorTransactionConstructionCoordinator`
  and `BasePublicationTransactionPlanCoordinator` return FAILED; `BitcoinAnchorPublicationCoordinator#publishAnchor()`
  returns PLAN_FAILED; `BaseAnchorPublisher#publish()` returns `published: false`. `CreatePublicationAnchorUseCase`
  throws as a backstop, so no anchor naming one is ever signed. Anchors received from peers or imported are not
  affected.
- Placement: `CreateExternalSnapshotPlacementUseCase` throws before its integrity check. This device can still read its
  own legacy content, but nobody who fetched the placed bytes could check them.
- Removing: each card in the "can't be used" group has **Remove from This Device**, and the group has **Remove All N
  from This Device**, each confirmed inline. They call `LocalPublicationCatalog#remove()`, which is local only; a peer
  that still has the publication may announce it again. Only failed entries can be removed.
- Names: `publicationTitle(entry)` reads a checked Publication's `title` or a place name claim's `name` (shortened past
  80 characters). A card leads with it and moves the content kind to the line below; picker rows start with it.
  Unchecked, unavailable and failed entries, and blueprint attributions, keep the content kind.
- Tests: `tests/LegacyContentHashAnchoringRefusal.test.js` drives each refusal with collaborators that fail if called.
  `tests/PublicationsPageLayoutBrowser.test.js` covers Remove, Remove All, Cancel and the names. Ten anchoring tests
  used 8-hex sample hashes, which are the legacy format; they now use 64-hex ones.

## Your own old publications say how to publish them again (unnumbered, 2026-09-28)

**On the Publications page, a publication that one of this device's identities signed, and that failed only because
of its old FNV-1a hash, is listed first in the "can't be used" group with a Yours badge and the steps to publish it
again, instead of "its author needs to publish it again".** The 1.1 release notes say publications made with 1.0.0
still open on your device; that is about the Repository's own records (`LocalPublisherProvider#isOwnPublication()`),
not these catalog envelopes, whose content is read from a store that also holds bytes received from peers.

- Deliberately not changed: `PublicationResolver` still refuses every legacy hash, yours included. The store can't
  tell your bytes from a peer's, so accepting "own" legacy content would reopen the forgery the SHA-256 change closed.
- `isOwnLegacyEntry(entry)` in `DecentralizedPublicationsView.js`: failed with CONTENT_HASH_MISMATCH, a legacy hash,
  and a publisher id among `identityUseCase.listIdentities()` (read again with every list refresh). The envelope
  signature is checked before the hash, so that id is genuine. Without `identityUseCase`, nothing is marked as yours.
- The advice is per kind, so it lives beside each kind's `describe()` in
  `CreatePublicationDisplayKindRegistryUseCase` as `republishAdvice`: a World is published again and shared (link to
  the Repository), a blueprint attribution is re-signed and published (link to the Editor), a place name is published
  again in World View (no single page to link). The page reads it through `republishAdviceFor(kindPlugin)` in
  `decentralizedPublications/presentation.js`, which gives a kind without advice a generic sentence, and stays free of
  content-kind names as `tests/PublicationDisplayKindIntegration.test.js` requires.
- Tests: `tests/OwnLegacyRepublishAdvice.test.js`; `tests/PublicationsPageLayoutBrowser.test.js` covers the order,
  the badge, the advice and the link, and that other people's cards get none of it.

## Test files wait for their own tests (unnumbered, 2026-09-28)

**Every test file now awaits the async work it starts at top level, and both runners refuse one that doesn't.**
479 of the Node test files ended with `run();` or `run().catch(...)`. Importing such a file resolves before `run()`
finishes, which `tests/support/RunTestFile.mjs` takes as "the test is done": once nothing is left to wait on it ends
the process, with a pass if nothing had failed yet, even though later checks never ran. That is how
`tests/IdentityEventErrorBoundaryAudit.test.js` passed on `main` with an assertion that no longer held (fixed
in #1263); whether it passed depended on timing.

- Each of those 479 calls is now `await run(...)`. The full suite passes with every file running to its end, so no
  other test had been hiding a failure this way.
- Guard: `tests/support/UnawaitedTopLevelWork.mjs` finds a column-0 call to a function the file declares async
  (`async function name(` or `const name = async`) that isn't awaited. `tests/run.mjs` and `tests/run-browser.mjs`
  fail such a file without running it, naming the line. Synchronous `run();` calls are left alone: they finish before
  the import does.
- Docs: `docs/CodingConventions.md` and `docs/DeveloperFAQ.md` state the rule for Node files too (it was written only
  for browser tests).
- Tests: `tests/UnawaitedTopLevelWork.test.js` drives the detector on sample sources, then runs `tests/run.mjs` on a
  scratch file to show the refusal end to end.

## The Publications page's tools move below the publications (unnumbered, 2026-09-28)

**Wallet, Archive & Publisher Tools, the folded panel of page-wide tools, is now at the bottom of the Publications page
instead of above the list,** so the publications come first. Most of it (Base network observation, three kinds of
archive records, fingerprints) is for experts.

- It stays on the same page, not a route of its own: the per-publication Bitcoin and Base steps use the wallet
  connection and funding observed in that panel, all held by the page's component, and a separate route would drop
  that state on every navigation between the two.
- `openPublicationsTools(tab)` opens the panel on a tab and scrolls to it (the panel's `open` is now bound to
  `publicationsToolsOpen`). The page intro links to it, and the Bitcoin and Base transaction-plan steps, which said
  "observe wallet funding above", now link to it instead.
- Tests: `tests/PublicationsPageLayoutBrowser.test.js` checks the panel comes after the publications and the failed
  group, starts folded, and that the intro's link opens it on Blockchain Anchoring.

## Distribution leads with your preferred provider (unnumbered, 2026-09-28)

**In a Publications card's Distribution section, Content and Proof / Anchoring each lead with one button for the
provider you saved under Configure, named for it (Store on IPFS, Anchor on Steem), and fold every other provider's card
under "Other … options".** Opened, the section used to show a card per storage backend and per anchor type (up to
seven buttons) with a long Bitcoin/Base note, even for someone who had already chosen where their content and anchors
go.

- Nothing is chosen for the person: the button only ever uses their own saved preference, through the existing
  preferred-provider coordinators, and every other provider stays one click away. With nothing saved, or a saved
  provider that can't be used with one click, the cards show open, as before, and a line says why.
- `preferredDistributionChoice(savedKey, availableKeys, { walletGuidedKeys })` in
  `decentralizedPublications/presentation.js` decides: the Content preference must be one of
  `preferableStorageTypes()` (so never Local, nor IPFS Remote Pinning, which needs an endpoint each time), and the
  anchoring preference one of the available anchor types other than `WALLET_GUIDED_ANCHOR_TYPES` (Bitcoin, Base), which
  are made through their wallet steps in Details. The view reads both preferences once from `roleProviderPreferenceStore`
  when it opens.
- The anchoring "Use Preferred Provider" button is replaced by "Anchor on …" in the same place; the Content one stays in
  Details → Placements & IPFS, now joined by "Store on …" in Distribution. Announcement / Discovery is unchanged: its
  substrate picker is already seeded from the saved preference.
- Tests: `tests/PreferredDistributionChoice.test.js`; `tests/PublicationsPageLayoutBrowser.test.js` covers a usable
  storage preference (button, folded options, the click reaching the preferred trigger), a Bitcoin anchoring
  preference (no button, options open, hint), a Steem one, and no storage preference.

## Your own old Worlds open in the Editor from the Publications page (unnumbered, 2026-09-28)

**A World you shared before content hashes became SHA-256 now has its own title and an Open in Editor link on its
Publications card, instead of a generic Open Repository.** With 19 such cards, "find the World in the Repository
yourself" meant guessing which card was which.

- Why the page couldn't say which World it was: the World's id is inside the entry's wrapped content, and that
  content is read only after it matches the entry's hash, which an old FNV-1a hash can't vouch for.
- `FindOwnSharedPublicationUseCase` (`application/publication/sharing/`) answers without trusting those bytes. It
  reads them from this device's content store only as a claim of which Publication (id and snapshot hash) they wrap,
  and returns `{ publicationId, documentId, title }` from this device's own record with exactly that id and hash,
  through the new `LocalPublisherProvider#findOwnPublication()` (which `isOwnPublication()` now uses). Bytes from
  anyone else can at most point at one of this device's own Worlds, and never supply the title or the World id. It
  names no content kind, as `tests/PublicationDisplayKindIntegration.test.js` requires; bytes of another kind match
  no record. `CreateFindOwnSharedPublicationUseCase` wires it to the same storage `CreatePublisherUseCase` publishes
  into, and `ui/main.js` provides it as `findOwnSharedPublicationUseCase`.
- The view looks up each of your own old entries once, after its check, and links to `/editor?load=<documentId>`,
  as the Repository's Open does. Other people's entries are never looked up. Without a record (the World was
  unpublished since), the card keeps the kind's own advice and Open Repository.
- The entry itself is still refused, as before: the new link only helps you publish the World again.
- Tests: `tests/FindOwnSharedPublication.test.js` (found, tampered bytes ignored beyond id and hash, every no-match
  case, `findOwnPublication()`); `tests/PublicationsPageLayoutBrowser.test.js` covers the title, the Editor link,
  that only your own entries are looked up, and the fallback.

## The Publications page is a regular feature, with Experimental parts (unnumbered, 2026-09-28)

**The Publications page no longer shows the route-wide Experimental banner or the Exp. badge in the top bar; instead it
marks its own Experimental parts.** An audit of each feature on the page found that the list and its checks, cleaning
up failed publications, announcing on Nostr or Arweave, storing on IPFS or Arweave, and a card's local snapshot
(Check, Import, Get from Peer) rest on the same verifiers and peer layer as the stable core. Anchoring, the
wallets, Steem (built 2026-09-26 and never run against a live node from this environment), remote pinning and the expert
tabs and tools don't yet, and stay Experimental.

- Graduated: `/publications` loses `meta: { experimental: true }`; `ui/App.js` drops its nav badge (and
  `.experimental-badge--nav`, now unused). A line under the intro says what the badges mean.
- Marked Experimental on the page: the Proof / Anchoring block; Steem and IPFS (Remote Pinning) wherever offered
  (a badge on a card, "(Experimental)" in an option; storage types through `EXPERIMENTAL_STORAGE_TYPES` and
  `storageTypeOptionLabel()` in `decentralizedPublications/presentation.js`); the
  Decentralization & Evidence, Placements & IPFS and History tabs (**Exp.**); the Snapshot tab's Acquisition, Peer
  Snapshot Possession, Comparison and Snapshot State sections; and the Wallet, Archive & Publisher Tools panel.
- Removed a button that never worked: **Create Bitcoin Anchor** ran the one-click Bitcoin publisher, which
  `ui/main/composeAnchoring.js` deliberately wires to a broadcaster that always reports unavailable. The card now
  lists only `oneClickAnchorTypes()` (neither Bitcoin nor Base) and says Bitcoin and Base anchors are made through
  their wallet steps. The publisher stays registered, since the Proof / Anchoring Provider page offers Bitcoin.
- Fixed: Distribute Snapshot announced on the saved Announcement/Discovery provider but always said
  **Nostr: Announced** and linked **Configure Nostr**. The card now has its own Substrate picker (seeded from that
  preference), passes it to `snapshotDistributionCommand`, and names the substrate this attempt used. The Remote IPFS
  publish's badge is named for the provider its announcement went to as well.
- Fixed: on a World's card, Distribute Snapshot distributed the envelope's content (the Publication record) as if it
  were the World's snapshot, with no Publication id or position. It now distributes the World's own snapshot
  (the wrapped Publication's `contentReference`) with its publisher's signed placement when this device holds one,
  as World View does. `application/placement/PublisherPlacementClaim.js` (new) holds
  `latestPublisherPlacementRecord()`, now also used by World View's `getPublisherPlacementRecord()`, and
  `PublisherPlacementClaimLookup`, provided as `publisherPlacementClaimLookup` by
  `CreatePublisherPlacementClaimLookupUseCase`. Other kinds are still announced by content hash alone.
- Fixed: a relationship between zero claims read **Agreement** ("Agreement · 0 known placements").
  `describeClaimRelationship()` says **Nothing to compare yet** in Snapshot State, the Decentralization card and the
  placement convergence line.
- Docs: README, `docs/user/01`, `09`, `11`, `12`, the user README and FAQ, `docs/Privacy.md` (Nostr, Arweave and IPFS
  reads are no longer marked experimental), `docs/Architecture.md` and `docs/DeveloperFAQ.md` (marking part of a page).
- Tests: `tests/PublicationsPageExperimentalParts.test.js` (one-click anchor types, relationships, labels, the
  placement lookup and World View picking the same record); `tests/PublicationsPageLayoutBrowser.test.js` covers the
  badges, the missing Bitcoin card, and Distribute Snapshot on a World and on another kind.
- Not done: running Steem against a live node, and creating its monthly threads twelve months ahead, both needed
  before Steem can graduate. The one-click Bitcoin publisher itself is left in place.

## Back up your data (unnumbered, 2026-09-28)

**A new Your Data page backs up everything ForkBuild keeps in this browser to one encrypted file and restores it;
documents and structures export all at once; an exported identity carries its lifecycle records; and the Repository
marks publications that exist only on this device.** An audit of browser storage found every store writes through one
StorageProvider keyspace (IndexedDB `forkbuild`, or `forkbuild:` localStorage keys), and that clearing site data
deleted documents, recovery checkpoints, identities with their revocations and device grants, structures, your own
publications (Publish stores them locally only), claims you authored, peers, friends, follows, chat, avatar and
settings, with only single documents, single blueprints and single identity keys exportable. One full backup covers
all of it; per-view buttons were added only where moving one kind of thing on its own is useful.

- `application/backup/BackupEntryGroups.js` names every store's key or prefix and the kind of data it holds.
  `DeviceBackupUseCase` collects every entry except `local-session` (other people's `content:` only on request, your
  own publications' content always), and restores by replacing everything or by adding what's missing (keeping this
  device's entry where both have one, and combining `forkbuild-index`, `local-identities` and
  `forkbuild-publications`), writing only names it knows, then waits for `flushLocalStorage()`.
  `DeviceBackupFile` is the `.forkbuild-backup` format: a magic line, a JSON header, and gzip-compressed JSON
  encrypted with AES-256-GCM under PBKDF2-SHA256 (600,000 iterations), the header as additional data
  (docs/Protocol.md, "Device backup").
- `ui/views/YourDataView.js` at `/settings/data` (**Your Data** in the top menu): what's stored by kind,
  `navigator.storage.estimate()`, a request for persistent storage, Back Up to a File, and Restore (open, preview,
  choose merge or a confirmed replace, then reload, since every store read its data at start-up).
- Editor: **Export All Documents** at the bottom of Recent writes a `forkbuild-document-bundle`
  (`application/document/DocumentBundle.js`); the toolbar's **Import** reads it, saving documents under their own id
  when nothing is stored there, skipping identical ones, and saving a copy beside a different version. The Toolbar
  takes `savedDocumentsRevision` to re-read Recent. **Export All** beside My Structures writes a
  `forkbuild-blueprint-bundle` (`application/blueprint/BlueprintBundle.js`); **Import Blueprint** reads it through
  `EditorSession#importBlueprintIfNew()`, which skips a design whose fingerprint is already in My Structures.
- Identity export adds `lifecycle` (revocation, succession, device authorizations) through
  `identity/IdentityLifecycleTransfer.js`; import verifies each record and stores those the device lacks, for a new
  identity and for one already there, and reports them as `restoredLifecycle`. Before, re-importing a revoked identity
  after clearing data showed it as active.
- `application/publication/LocalOnlyPublicationCheck.js` (provided as `localOnlyPublicationCheck`): an own
  publication with no uploaded Signed Claim material and no IPFS or Arweave placement of its content. Repository cards
  say **Only on this device**, linking to Your Data.
- Principles: new "A Device Backup Is Always Encrypted, And A Restore Never Logs Anyone In"; "An Imported Document
  Always Gets A Fresh Identity" and "Duplicate Identity Import Is A No-Op, Never A Silent Overwrite" amended.
- Docs: README, `docs/user/13-YourData.md` (new), `02`, `04`, `05`, the user README and FAQ, `docs/Privacy.md`,
  `docs/Architecture.md` ("Backup and restore", identity export) and `docs/Protocol.md` (document and blueprint
  bundles, identity `lifecycle`, device backup).
- Tests: `tests/DeviceBackup.test.js` (grouping, collection, the file's encryption and authenticated header, merge,
  replace, an identity unlocking after a restore); `tests/YourDataPageBrowser.test.js` (the page in Chromium: summary,
  backup download, wrong passphrase, merge, confirmed replace, reload, phone width);
  `tests/ExportAllDocumentsAndStructures.test.js`; `tests/IdentityExportLifecycleRecords.test.js`;
  `tests/LocalOnlyPublicationCheck.test.js`. `tests/PublisherPerformanceLeaderboardUi.test.js` counts thirteen top-nav
  links.
- Not done: a reminder when no backup has been made for a while, and backing up to anywhere but a downloaded file.

## Backup reminders, folder and share destinations (unnumbered, 2026-09-28)

**ForkBuild now reminds people who haven't backed up for a while, can back up to a folder (by click or automatically
once a day) and can share a backup to another app.** The first backup milestone ended with a downloaded file only, and
nothing prompting anyone to make one.

- `application/backup/BackupStatusStore.js`: `device-backup-status` (last backup date and destination, the first day
  the device held work, reminder interval, snooze, automatic backups, the last automatic failure). It joins
  `local-session` in `DEVICE_ONLY_ENTRY_NAMES`: never backed up or restored, kept by a replacing restore, which records
  the backup's date (`DeviceBackupUseCase#restore({ createdAt })`).
- `application/backup/BackupReminder.js`: `backupReminderDue()` (a week after work first appears if never backed up,
  then after 7/14/30/90 days or never, silenced by a snooze) and `holdsUserData()` (documents, identities, structures,
  peers or chat). `ui/components/BackupReminderBanner.js` shows it under the header except on Your Data, with Back Up
  Now (one-click to the folder when possible, otherwise Your Data) and Remind Me in a Week.
- `DeviceBackupFile#deriveBackupEncryptionKey()` / `encodeDeviceBackupWithKey()`: a non-extractable, encrypt-only
  key remembered for backups that don't ask for the passphrase. `storage/IndexedDbValueStore.js` keeps it and the
  folder handle in a separate `forkbuild-backup` database, since neither is JSON.
- `application/backup/BackupFolder.js` (one file a day, keeps ForkBuild's newest ten, removes nothing else) and
  `BackupDestinations.js` (choose/forget folder, remember/forget key, back up to the folder asking for permission
  right after the click, `runAutomatic()` that never asks), started by `startAutomaticBackups()` in `ui/main.js`.
- Your Data: Share Backup… (Web Share with a file; a slow encryption keeps the file for a second tap), Back Up to
  "folder", "Remember the backup key", and a Reminders and automatic backups section (last backup, interval, folder,
  the daily automatic backup, Forget Backup Key).
- Principles: new "A Remembered Backup Key Can Only Make Backups".
- Docs: README, `docs/user/13-YourData.md`, the FAQ, `docs/Privacy.md`, `docs/Architecture.md` and `docs/Protocol.md`.
- Tests: `tests/BackupReminderAndDestinations.test.js` (status store, reminder policy, snooze, device-only entries,
  the remembered key, the folder's daily files and pruning, destinations, automatic backups, scheduling);
  `tests/BackupDestinationsBrowser.test.js` (Chromium, with real IndexedDB and a directory handle from the origin
  private file system: choosing a folder, remembering the key, one-click and automatic backups across sessions, the
  two-tap share, and the banner).
- Not done: backing up to peers or to IPFS or Arweave. Peers would need a storage agreement and quotas nobody
  enforces, and public storage would keep a passphrase-protected copy of every private key open to offline guessing
  forever.

## Repository cards say where a publication was distributed (unnumbered, 2026-09-28)

**Your own publications' Repository cards now say where this device recorded distributing them ("Stored on IPFS ·
Announced on Nostr"), replacing "Only on this device".** The old note claimed something this device can't know: a
distribution made from another device, or a Distribute Snapshot (whose result nothing kept past a reload), left it
showing on a publication that did exist elsewhere. A positive statement of what was recorded is never false in that
way; with no record, the card says "No distribution recorded on this device".

- `application/publication/OwnPublicationDistributionRecord.js` (replaces `LocalOnlyPublicationCheck.js`, provided as
  `publicationDistributionRecord`): `describe(publication)` returns null for anyone else's publication, otherwise
  `{ stored, announced }`, one entry per kind (IPFS, Arweave, Steem; Nostr, Arweave, Steem) with its locator or
  announcement id. Sources: the Signed Claim's distribution lifecycle (material storage or URI scheme; discovery origin
  through `substrateOfOrigin()`), signed snapshot placements, and the new log.
- `application/snapshot/OwnSnapshotDistributionLog.js` (`own-snapshot-distributions`, backed up with your
  publications): one entry per content hash, storage and substrate. `ui/main/composePublicationDistribution.js` logs
  every completed `snapshotDistributionCommand`, so the Editor's dialog, World View and the Publications page all
  record their snapshot distributions.
- `ui/components/PublicationCard.js`: the line, with each name's locator or announcement id as its tooltip (no link,
  so looking never contacts a gateway); the "No distribution recorded" line keeps the link to Your Data.
- Docs: README, `docs/user/13-YourData.md`, `04`, the user README and `docs/Architecture.md`.
- Tests: `tests/OwnPublicationDistributionRecord.test.js` (origins, the log, describing publications from each
  source, and the composed command logging a Distribute Snapshot); `tests/LocalOnlyPublicationCheck.test.js` removed.
- Not done: checking that a recorded upload is still available, and learning about distributions made from another
  device.


## Wandering wildlife (unnumbered, 2026-09-29)

**Deer and rabbits now wander slowly around where the world placed them, pausing, turning and walking, instead of
standing frozen.** Motion is sampled from time exactly as placement is sampled from space, so it needs no storage,
no simulation and no networking: everyone looking at the same spot at the same moment sees the same animals there.
An audit of the animal code before this change found three systems (the renderer, collision and catching) each
asking separately where an animal was, agreeing only because nothing moved; they now share one formula and one clock.

- `core/nature/WildlifeMotion.js`: `animalPoseAt(seed, animal, time)` and `wildlifeInRegionAt()`. Per-species segments
  (deer 14 s, rabbits 7 s, offset per animal) of pause, turn, then an eased walk between hashed waypoints. Waypoints
  stay inside the animal's lattice cell and its species' wander radius (deer 3, rabbits 2), and one off its zone or
  in a river falls back to the spawn point. Staying in the cell keeps the tile partition, ids and catch exclusion
  unchanged.
- One clock: `WorldNavigationSession`'s `wildlifeClock` (wall-clock seconds) goes to `Renderer`,
  `AvatarWildlifeConstraint`, `AvatarAnimalInteractionController` and `AnimalRuntimeInstances#sync()`, which now
  refreshes wild animals to their current pose. Catching reads wild animals from a fresh query, never a stale
  tracked copy.
- Rendering: wildlife tiles keep their animals and `updateWildlifeTileMesh()` rewrites instance matrices each frame
  (no rebuild, no extra draw call); bounding spheres are padded so a wandering animal is never culled while in view.
- Fixed: a caught animal kept an invisible collider at its spawn point for the rest of the session; collision now
  skips caught animals.
- Fixed: the runtime store saved every tracked animal, so after a reload wild animals came back as "released" copies
  drawn beside the real ones. Only released animals are saved now, and wild ones in an old save are skipped
  (`core/nature/AnimalIdentity.js#isDeterministicAnimalId()`).
- Fixed: streamed tiles were removed from the scene but never disposed, so GPU memory grew while roaming.
  `TerrainStreamingController` takes a `disposeTile` hook (`renderer/TileDisposal.js`): terrain and water tiles free
  their geometry and material, vegetation and wildlife tiles only their instance buffers.
- Principles: new "A Wild Animal Wanders On A Path Sampled From Time, Never Simulated"; "An Animal Has Three
  Possible Homes" notes the change.
- Docs: `docs/user/03-WorldView.md`, `docs/user/06-AvatarsAndPresence.md` and `docs/Architecture.md`.
- Tests: `tests/WildlifeMotion.test.js` (determinism, staying in the cell and wander radius, continuous position and
  heading, standing only on valid ground, region queries and tile partition while moving);
  `tests/WildlifeMotionIntegration.test.js` (collision at the current pose and the caught-collider fix, catching,
  store refresh, session persistence, tile updates and bounding spheres, tile disposal). The wildlife collision
  flagship test now runs on a frozen clock.
- Not done: released animals and decorations still stand still; no walk or hop animation (the animal glides; added
  below); motion never reacts to avatars, which would make replicas disagree.

## Wildlife walk animation (unnumbered, 2026-09-29)

**Wandering animals no longer glide: rabbits hop and deer step along, nodding their heads.** No legs or new
geometry: the gait is carried by the body and head transforms the wildlife tiles already rewrite every frame.

- `core/nature/WildlifeMotion.js`: `animalPoseAt()` also reports `gaitPhase`, the strides walked so far in the current walk
  (0 when standing). Each species has a `strideLength` (deer 1.0, rabbit 0.5); a walk takes a whole number of
  strides, rounded down so a stride is never shorter than the species' own and the cadence never flutters, and the
  phase follows the eased walk's progress, so the gait speeds up and slows down with the animal and every walk ends
  exactly on a stride boundary. Walks shorter than one stride (1% of rabbit and 3% of deer walking time) shuffle.
- `renderer/AnimalGait.js`: `gaitOffsetsAt(species, gaitPhase)` → `{ lift, bodyPitch, headPitch }`, zero at every
  whole stride. A rabbit hop is an arc (0.16 high) with the nose tipping up on take-off and down on landing; a deer
  step raises the body slightly twice per stride and nods the head (0.22 rad) in time.
- `renderer/WildlifeTileMesh.js`: body and head matrices are now written separately; the head nods about a
  per-species `neckPivot` set back inside the body, so it swings on a neck-length arm. At rest the head still shares
  the body's transform. Collision and catching only read x/z, so they are unaffected.
- Docs: `docs/user/03-WorldView.md`, `docs/Architecture.md`.
- Tests: `tests/AnimalGait.test.js` (rest at whole strides, hop and step shapes, continuity at 60 fps over real
  walks, lift/pitch/nod applied in the tile with the neck staying attached); `tests/WildlifeMotion.test.js` checks
  gaitPhase counts forward while walking, is 0 standing, and ends each walk on a whole stride.
- Not done: legs (would change every animal's resting look and add a draw call per species per tile); idle
  animation such as grazing (added below); released animals and decorations.

## Wildlife idle animation (unnumbered, 2026-09-29)

**Standing animals no longer freeze between walks: deer graze with their muzzles in the grass or lift their heads
and look around, and rabbits nibble or sit up on their haunches.** Like the walk, it needs no new geometry and no
extra draw calls, and every replica sees the same animal doing the same thing at the same moment.

- `core/nature/WildlifeMotion.js`: a new `IDLE_ACTION` vocabulary (NONE, GRAZE, ALERT) and per-species `idleChances` (deer
  55% graze, 25% alert; rabbits 50%, 30%; the rest just stand). `animalPoseAt()` picks one action per pause from
  (seed, cell, segment) and reports `idleAction`, `idleSeconds` and `idleDuration`. The idle window runs from arrival
  to the turn before the next walk, so an action never overlaps turning or walking; a window under 1.5 s is spent
  standing.
- `renderer/AnimalIdle.js`: `idleOffsetsAt()` turns the action into body lift and pitch and head pitch and yaw, eased
  in and out over 0.7 s so every pause starts and ends at rest. A grazing deer lowers its head 0.45 rad and chews; an
  alert deer raises it and slowly looks side to side; a rabbit nibbles at 4 Hz, or sits up (body pitched back 0.5 rad
  and lifted so its rump stays on the ground) and glances about.
- `renderer/WildlifeTileMesh.js`: walking animals take gait offsets and standing ones idle offsets; the head now also
  turns (yaw) about its neck pivot.
- Docs: `docs/user/03-WorldView.md`, `docs/Architecture.md`; the wandering principle's full text covers idling.
- Tests: `tests/AnimalIdle.test.js` (one action per pause, only while standing, over before the turn, at the
  species' odds; rest at both ends; continuity at 60 fps through walks, pauses and the moves between them; a grazing
  head lowered but above the ground, a sitting rabbit's rump on the ground). `tests/AnimalGait.test.js` and
  `tests/WildlifeMotionIntegration.test.js` now expect a standing head to move with idling while staying attached at
  the neck.
- Not done: released animals and decorations still stand still; idling never reacts to avatars (replicas would
  disagree); tail flicks and ear twitches (no tails or ears are modeled).

## Released animals and decorations idle; ears and tails (unnumbered, 2026-09-29)

**Released animals and animal decorations no longer stand frozen: they graze, look around and turn in place. And
every animal now has ears and a tail** — long upright ears and a cotton tail for rabbits, ears held out to the
sides and a short cocked tail for deer.

- `core/nature/WildlifeMotion.js#stationaryAnimalPoseAt(seed, animalKey, species, time)`: the idle-in-place counterpart of
  `animalPoseAt()`, keyed by id (FNV-1a) instead of a lattice cell. Same per-species segments: one `IDLE_ACTION`
  per pause, then a 1.2 s turn in place to a new heading. These animals never wander: their Y is authoritative and
  can be the top of a structure, so a wander could leave them in mid-air. A decoration's id is World content, so
  every replica sees it doing the same thing.
- `renderer/AnimalRenderer.js` builds a small joint graph (`BODY_FRAME` → body, `NECK` → head), still two meshes;
  `AnimalVisual#animateAt()` drives it with `renderer/AnimalIdle.js`'s offsets, matching exactly how
  `WildlifeTileMesh.js` composes instance matrices. `AnimalFieldRenderer#animate()` and
  `WorldRenderer#animateDecorations()` run every frame on the new `Renderer#wildlifeTime()`, wired by
  `RenderWorldViewUseCase` and, for decorations in the Editor, `RenderWorldUseCase`.
- Ears and tails: small low-poly ellipsoids merged into the shared `SPECIES_PRESET` head and body geometry (a local
  merge helper; no new vendored file). They nod, hop and graze with what they are attached to, cost no extra mesh or
  draw call, and reach released animals and decorations through the same presets.
- Docs: `docs/user/03-WorldView.md`, `docs/user/06-AvatarsAndPresence.md`, `docs/Architecture.md`; the wandering
  principle's full text covers animals that stay put.
- Tests: `tests/StationaryAnimalIdle.test.js` (idle and turn in place per id, one action per pause, smooth turns,
  determinism; the joint graph at rest and animated matching the tiles' composition exactly; per-frame drivers never
  moving an animal; merged geometry well-formed, ears above the head, tail on the rump).
- Not done: ears and tails don't twitch on their own (they would need their own instanced mesh: one more draw call
  per species per tile); a decorated animal is keyed by its new decoration id, so it may turn to a new heading the
  moment it is decorated; animals don't react to avatars.

## Animals watch your avatar (unnumbered, 2026-09-29)

**Come near an animal and it turns its head to watch you: a grazing deer stops and lifts its head, and a rabbit
sits up if you get close.** Only your own avatar is watched, and only on your screen; no animal ever moves because
of you, so where it is (and so collision and catching) stays the same for everyone.

- `renderer/AnimalReaction.js#reactToObserver(species, offsets, pose, x, z, observer)`: applied after the gait or idle
  offsets in all three draw paths (wildlife tiles, released animals, decorations). Stateless: a pure function of the
  observer's position, the animal's position and its pose.
  - Distance: fades in inside the look radius (deer 8, rabbits 5), full within 60% of it.
  - View: an animal only sees what is in front of it; the reaction fades out toward directly behind, so the head
    never whips from one shoulder to the other as you cross behind it. The head turns at most 1.3 rad (deer) or
    1.1 rad (rabbit) on its neck.
  - Posture: the head turns while walking too, but lifting it (and a rabbit within 3 sitting up in its alert pose)
    only happens as far as the animal is settled in its pause (`idleEnvelope()`), so starting or ending a walk never
    snaps.
- `Renderer#setWildlifeObserver()` / `wildlifeObserver()`: `RenderWorldViewUseCase` hands it the local avatar's drawn
  position, whether or not "show my avatar" is on (a hidden avatar still walks and collides). Never a remote avatar
  (their positions arrive late, so reactions would not match what their owners see); no observer in the Editor.
- Docs: `docs/user/03-WorldView.md`, `docs/user/06-AvatarsAndPresence.md`, `docs/Architecture.md`; the wandering
  principle's full text covers reacting to the viewer.
- Tests: `tests/AnimalReaction.test.js` (the look radius and view cone, the neck's limit, continuity circling and
  approaching an animal and over a minute of real walks and pauses with an avatar nearby, grazing interrupted and
  rabbits sitting up only while settled, every draw path, and positions never changing).
- Not done: fleeing or any other change of position (would make players disagree about where an animal is);
  reacting to other players' avatars; looking up or down at the avatar's height.

## World Residents (unnumbered, 2026-09-29)

**A World can have residents: people who live there and stroll around the spot they call home, walking round
buildings, trees and water rather than through them. When one is standing and you come near, it turns to face you,
and it waves when you walk up to it.** A World's author adds one by standing where it should live and pressing `R`
(or the Avatar panel's **Add Resident Here**); it is World content, saved, published and forked with the World.

- `core/world/WorldResident.js`: `{ id, worldId, authorIdentityId, position }`, the position being the resident's home
  (World-local, y always 0). `World#addResident()`/`removeResident()`/`getResident(s)()`, `RESIDENT_ADDED`/`_REMOVED`
  events; `toJSON()` writes `residents` only when there is one, so other Worlds serialize byte for byte as before.
  `DocumentValidator` checks the field. `CreateWorldResidentCommand`/`RemoveWorldResidentCommand`, registered.
- `core/world/ResidentMotion.js#residentPoseAt(resident, time, { isClear })`: sampled from time and keyed by id, like a
  wild animal (16 s segments, 1.1 m/s, 6 m wander radius). A waypoint is home unless home can see it; a walk goes
  straight when clear and by way of home (turning in place there) otherwise, so each segment depends only on
  (id, k) and the World.
- `core/world/ResidentPath.js#isResidentWalkClear()`: brick footprints and tree trunks against the resident's 0.3 radius,
  and dry, walkable ground all along. `application/world/ResidentRuntime.js` gathers each home's obstacles from
  `AvatarMovementConstraint#obstaclesNear()` (new: the bricks an avatar on the ground bumps into) and
  `treeCollisionGeometryInRegion()`, refreshed every 2 s one resident at a time, with each answer memoized.
- Rendering: `renderer/ResidentFieldRenderer.js`, an `AvatarVisual` per resident (at most 16, nearest first), dressed
  by `core/world/ResidentAppearance.js` from its id in an earthy palette; legs advance with the ground covered.
  `renderer/ResidentReaction.js#residentFacingFor()`: stateless, a settled resident within 6 turns to face the local
  avatar, fading out toward its back; one wave per approach within 3.5. Never in `remoteAvatarVisuals`, so never
  picked, listed or hidden as a player.
- Collision: `AvatarResidentConstraint`, last in `AvatarMovementController`'s pipeline, at the session's
  `wildlifeClock`; skipped when the avatar is up on something.
- Session: `application/worldNavigation/residentMethods.js` (`addResidentHere()`, `removeNearestResidentHere()`,
  `toggleResidentHere()`, `residentInteractionState()`, the `R` key, per-frame `syncResidents()`). Adding is refused on
  a rooftop, in water or while riding; a new resident's id is chosen so it appears standing at the avatar's feet.
  UI: the Avatar panel's Residents row and a `[R] Remove Resident` prompt.
- Docs: `docs/user/03-WorldView.md`, `docs/user/06-AvatarsAndPresence.md`, `docs/user/ControlsReference.md`,
  `docs/Architecture.md`, `docs/Protocol.md`, `docs/CapabilityMatrix.md`, README; a new principle, "A Resident Walks
  A Path Sampled From Time And The World, And Is Never A Person".
- Tests: `tests/WorldResident.test.js` (value object, World, envelope and validation, commands and replay, forks),
  `tests/ResidentMotion.test.js` (determinism, bounds, continuity over an hour, walls never crossed, detours by way
  of home, path checks, appearance, noticing the viewer), `tests/ResidentIntegration.test.js` (runtime, a real brick
  wall, avatar collision, the session's add/remove/refusals/undo/key/rendering hand-off, the field renderer and its
  wave).
- Not done: a resident never reacts to anyone with its path (no stepping aside, following or fleeing — replicas would
  disagree); no walking indoors through doorways (a door narrower than the resident's reach from home is just a
  wall); residents on rooftops or bridges; choosing a resident's look, name or wander radius; a touch-pad button
  (the Avatar panel's button works on touch); the Editor doesn't draw residents.

## Residents tell you what's around (unnumbered, 2026-09-29)

**Stand beside a resident and press `T` (or tap Talk), and it tells you about its neighbourhood in a speech bubble:
a vehicle or an animal nearby, a landmark, someone who's around, the place it lives in, or another build some way
off — "About 3.6 km to the north-east, there's a build called “Hill Fort” by bob."** Talk again and it moves on to
something else. It points at what exists; it never sets a goal, a quest or a reward.

- Principles: "Exploration Guides Attention, Never Ownership or Mutation" (0.3.9) gets a *Changed by* note — its "no
  NPC guides" means no character that sets tasks, and a resident saying what's around is allowed. The residents
  principle gets the same note, and a new principle states the rule: "A Resident Tells You What's Around, Never What
  To Do".
- `core/world/ResidentTalk.js`: facts to sentences. `describeDistance()` rounds ("just a few steps", "about 80 m",
  "about 3.6 km"), `compassWord()` names the sector, `sanitizeSpokenText()` strips control and bidi-override
  characters, collapses whitespace and caps length (60 for titles, 40 for names). `composeResidentRemarks(facts,
  { turn })`: one nearby sentence (kinds take turns by nearest, the place last; a kind coming round again names its
  next-nearest) and one build sentence (nearest three take turns); `QUIET_REMARK` when there is nothing.
- `application/world/ResidentSurroundings.js#gatherResidentFacts()`: the replica's own view from the resident's
  position — vehicles (150 m; stored ones and the ridden one left out, moved ones where they are now), animals
  (100 m; caught ones left out, released ones in), landmarks (1 km), present people by shown name (500 m), other
  builds from the location search (5 km; not its own World or its parent), and the region it stands in.
- Session: `talkToNearestResident()`, `lastResidentSpeech()`, `setResidentDisplayNameResolver()`, the `T` key, and
  `canTalk` in `residentInteractionState()`. A per-resident turn counter is kept in the session only.
- Rendering: `renderer/ResidentSpeechBubble.js` draws the words as canvas text on a sprite over the resident's head
  (sRGB, not tone-mapped); `ResidentFieldRenderer#say()` shows it for 5–14 s by length, and hides it when you walk
  beyond 8 m or the resident leaves view. The facade's `showResidentSpeech()` passes it through.
- UI: `[T] Talk · [R] Remove Resident` prompt, Talk buttons in the Avatar section and the touch pad, and a
  screen-reader `aria-live` announcement ("A resident says: …").
- Docs: `docs/user/06-AvatarsAndPresence.md`, `docs/user/03-WorldView.md`, `docs/user/ControlsReference.md`,
  `docs/Architecture.md`, README, the principles above.
- Tests: `tests/ResidentTalk.test.js` (rounding, directions, sanitizing, each kind's sentence, turns moving on,
  nothing imperative; never a stored or ridden vehicle or a caught animal; builds deduplicated and never its own
  World; the session's T key, rotation and hand-off to the renderer; the bubble's lifetime and walking away), and the
  Avatar panel's Talk button in `tests/WorldViewPanelLayoutBrowser.test.js`.
- Not done: residents don't mention placed structures inside loaded Worlds by title unless the catalog knows them as
  builds; no voice (text only); no talking in the Editor; what a resident knows isn't limited by what it "could have
  seen" — it is the viewer's knowledge.

## Residents name placed structures; Focus on what they mention (unnumbered, 2026-09-29)

**A resident now also mentions structures placed in the World around it ("“Old Mill” by carol stands about 40 m to
the north."), and while its words are up a Focus button appears for each thing it mentioned that stays put, to swing
the camera over for a look.**

- Structures: `_residentFactsAround()` collects every loaded World's `StructurePlacement`s (300 m), named by
  `_residentStructureName(documentId)`: a known publication's title and author (`findByDocumentId()`), else the
  title this device saved the document under, else nothing — a bare document id is never spoken. New
  `RESIDENT_FACT_KIND.STRUCTURE`, one of the nearby kinds that take turns.
- Focus: `pickResidentRemarkFacts()` (what `composeResidentRemarks()` now speaks) and `focusTargetsFor()` for the kinds
  in `FOCUSABLE_FACT_KINDS` (vehicles, landmarks, structures, builds — not animals or people, who move on). Every
  gathered fact now carries its `position`. `lastResidentSpeech()` adds `focusTargets`, `spokenAt` and `seconds`;
  `speechSecondsFor()` moved to `core/world/ResidentTalk.js` so the bubble and the buttons agree.
  `focusResidentMention(index)` is the camera-only `focusPosition()` at the ground there: the avatar stays put and the
  active World is unchanged.
- UI: `ui/components/ResidentSpeechActions.js`, bottom-center above the prompts, shown on touch screens too, while the
  speech is current and the viewer is beside that resident.
- Principles: the talking principle gets a *Changed by* note — the viewer may choose Focus; a resident's words never
  move the camera by themselves.
- Also: `core/world/ResidentTalk.js` and its test spelled the invisible direction-override characters they strip as literal
  characters; they are `\u` escapes now.
- Tests: `tests/ResidentTalk.test.js` Section E (structure sentences, turns, focus targets and what never gets one,
  structures within reach, naming by publication or saved title and never by id, Focus through `focusPosition()` on the
  ground without moving the avatar or changing the World); `tests/WorldViewPanelLayoutBrowser.test.js` (the Focus row).
- Not done: Focus on people (they move; the People list's Follow already covers them).

## Ambient sound in World View (unnumbered, 2026-09-29)

**World View was silent. It now plays quiet background sound that follows the land around you — wind on high and
rocky ground, birdsong in forests, crickets in fields and grassland, lapping at a lake, running water by a river —
fading as you walk from one kind of land to another. `M` or the Sound button turns it off; a slider sets the
volume.**

Why this first: an audit of what World View already knows found that ecology zones and rivers are pure functions of
place, which is exactly what a background soundscape needs, and that everything could be synthesized with Web Audio:
no audio files to download or license, no new server, no Content Security Policy change and no new library.
Footsteps, vehicles, animals, residents and Editor sounds are later phases, built on the same provider.

- Mix: `core/app/AmbientSoundscape.js#ambientMixAt(seed, x, z)` weighs each zone's level per layer underfoot and on rings
  at 12 m and 30 m; `isRiverAt()` adds the stream layer.
- Service: `application/world/WorldSoundscapeService.js` samples at the local avatar (or the camera) four times a
  second, only after a 0.5 m move, and owns mute and volume through `application/settings/SoundSettingsStore.js`
  (`core/app/SoundSettings.js`, read leniently). Sound is on by default at half volume; browsers keep it silent until
  the first click, tap or key press, which calls `unlock()`.
- Provider: `audio/WebAudioSoundscapeProvider.js`, a new adapter directory. Noise loops and oscillators per layer,
  randomly timed bird calls, fades on every level change; the `AudioContext` is made on the first gesture and
  suspended while muted or hidden.
- UI: `ui/components/SoundControl.js` over the viewport (top right; bottom right on a narrow screen, above the touch
  pad on a touch screen, where the slider gives way to the device's volume buttons), `M` in
  `ui/views/worldView/useViewportInput.js`, wiring in `ui/views/worldView/useWorldSoundscape.js` and `ui/main.js`.
- Docs: `docs/user/03-WorldView.md` (Sound), `docs/user/ControlsReference.md`, `docs/Architecture.md` (Ambient
  sound), `docs/Privacy.md` (the stored preference).
- Tests: `tests/AmbientSoundscape.test.js` (levels in range, pure, silent without a position, forest/highland/field/
  lake/river each sound like themselves), `tests/SoundSettings.test.js`, `tests/WorldSoundscapeService.test.js`
  (preference applied, the mix follows the listener, no resume before a gesture, mute/volume remembered, dispose),
  and the browser test `tests/WebAudioSoundscapeProvider.test.js` (renders each layer with an `OfflineAudioContext`
  and checks it is audible, silence, volume and mute, fade-in, suspension while muted or hidden, no Web Audio, and
  World View's `M` key and gesture unlock).
- Not done: no sound in the Editor; no positional sound; recorded sounds could replace the synthesized ones later
  without changing the service.

## Footsteps, jumps, landings and vehicle engines (unnumbered, 2026-09-29)

**Your avatar is now heard as well as the land: footsteps that keep time with its walk or run and change with what
is underfoot (grass, forest leaves, beach sand, stone, water, bricks), a whoosh as it jumps and a thud as it lands,
and, while riding, the vehicle itself — a bicycle's tyres, a motorcycle's buzz, a car's rumble, a drone's whine —
rising with speed.**

Phase 2 of World View's sound, on the same synthesized Web Audio provider as the ambience, so still no audio files,
no server and no policy change. Everything is derived from what the avatar already does; nothing new is stored or
sent, and other people don't hear your footsteps.

- Cues: `core/avatar/AvatarSoundCues.js`. `advanceAvatarSound()` is a pure per-frame step over
  `{ position, animation, verticalState, vehicleType }`. Footsteps are counted by distance at one per leg swing of
  the existing gait (0.75 m walking, 0.94 m running), so being blocked is silent and teleports make none;
  `footstepSurfaceAt()` reads the ecology zone, rivers, and whether the avatar stands on bricks. A jump is leaving the
  ground; a landing needs 0.15 s in the air, so stair steps don't thud. An engine's load is speed over the ridden
  vehicle's top speed.
- Session: `WorldNavigationSession#avatarSoundObservation()` and `#onRenderFrame(callback)`.
- Service: `WorldSoundscapeService` subscribes to render frames when given an avatar observation, plays cues through
  `provider.playCue()`, and resends `provider.setEngine()` only on a type change or a load change of 0.02; it
  unsubscribes on dispose.
- Audio: `audio/AvatarSoundSynth.js` (footstep per surface, jump, landing) and `audio/VehicleEngineVoice.js` (a held
  voice per vehicle type) on an effects bus in `audio/WebAudioSoundscapeProvider.js`. Cues are dropped while the
  context isn't running, so unmuting never plays a backlog.
- Docs: `docs/user/03-WorldView.md` (Sound), `docs/Architecture.md` (the "Ambient sound" section is now "Sound").
- Tests: `tests/AvatarSoundCues.test.js` (surfaces per zone, river and bricks; step cadence walking and running; no
  steps idle, blocked or teleported; jump, landing, and no thud for a brief drop; engine load per vehicle; no avatar),
  `tests/WorldSoundscapeService.test.js` (frame cues, engine throttling, unsubscribing), the end-to-end
  `tests/AvatarSoundObservation.test.js` (a real session walked, jumped, ridden and dismounted), and the browser test
  `tests/WebAudioSoundscapeProvider.test.js` (each surface audible and short, softer steps quieter, jump and landing,
  no queued cues while suspended or muted, each engine louder and higher at speed, a silent parked bicycle, engines
  fading out and starting once audio does).
- Not done: other avatars' footsteps and positional sound; animals, residents and the Editor.

## Animal, resident and Editor sounds (unnumbered, 2026-09-29)

**The living things around you are heard now, and so is building. A deer snorts and a rabbit thumps when it looks up
alert or when you come close, their steps are heard as they wander, and catching or releasing one makes a rustle and
a rising or falling pluck. A resident hums a hello as it greets you, murmurs in its own voice as it talks, and is
heard walking by. Each is placed left or right of the camera and fades with distance. In the Editor every edit has a
short sound of its own, with undo, redo and save sounds, and the same Sound button, `M` and mute setting as World
View.**

Phase 3 of sound, on the same synthesized provider. As before nothing is downloaded, stored (beyond the existing
preference) or sent.

- Creatures: `core/app/CreatureSoundCues.js#advanceCreatureSound()`, a pure step over
  `WorldNavigationSession#creatureSoundObservation()` (new `application/worldNavigation/soundObservationMethods.js`:
  `soundListener()`, `animalsForSound()`, `carriedAnimalsForSound()`, `residentsForSound()`). Calls come from the
  deterministic idle schedule (`idleAction` turning ALERT) and from approach within an animal's look radius; steps from
  its `gaitPhase`; catch and release from the carried animals changing; a resident's greeting from standing within
  3.5 m, speech from a new `lastResidentSpeech()`, steps every 0.7 m. Nothing already true when sound starts is played.
  `placeSound()` gives each cue its distance fade and pan. `WorldSoundscapeService` samples them every 0.1 s of render
  frames and plays them with `provider.playCreatureCue()` (`audio/CreatureSoundSynth.js`).
- Editor: `EditorSession#onCommandActivity()` reports the user's own executed, undone and redone commands (a
  collaborator's arrive through `_remoteApplyingHistory()` and are left out); `core/app/EditorSoundCues.js` maps every
  registered command type to one of eleven cues; `application/editor/EditorSoundService.js` plays them, and Save, on
  `WebAudioSoundscapeProvider({ ambience: false })` with `audio/EditorSoundSynth.js`. The Toolbar emits `saved`.
- Shared: `application/settings/SoundPreference.js` (mute and volume, used by both services) and
  `ui/composables/useSoundControls.js` (the Sound button, `M` and gesture unlock, used by both views;
  `useWorldSoundscape()` is now a thin wrapper). `ui/main.js` provides `createEditorSound`.
- Docs: `docs/user/03-WorldView.md` and `docs/user/02-TheEditor.md` (Sound), `docs/user/ControlsReference.md`
  (`M` in both views), `docs/Architecture.md` (Sound).
- Tests: `tests/CreatureSoundCues.test.js` (distance fade and pan, alert calls once, startle and rearm, steps, catch and
  release, greetings, speech once and longer for more words, resident steps and voices), the end-to-end
  `tests/CreatureSoundObservation.test.js` (a real session: listener, a real wild animal caught and released, a real
  resident talked to, 10 Hz sampling), `tests/EditorSound.test.js` (every registered command has a sound, composites,
  undo/redo, a real two-replica collaboration where the remote edit is silent, the service and shared preference), and
  the browser test (every creature and Editor sound audible, panning, distance, no ambience in the Editor).
- Not done: other avatars' footsteps and vehicles, and true 3D (HRTF) sound; `M` isn't listed in the Editor's
  Keyboard Shortcuts overlay, which lists the action registry.

## Vehicle get-on, get-off and brake sounds, tree sounds, World View edit sounds (unnumbered, 2026-09-29)

**Three gaps left after the sound phases, from the original audit: getting on and off a vehicle and braking are
heard now (a bicycle's bell and kickstand, a motorcycle's kick-start, a car door and ignition, a drone spinning up and
down; brake pads or tyres squealing, louder the faster you were going); the trees around you are heard by kind
(leaves rustling in broadleaf woods and scrub, wind sighing in conifers); and changes made to a World in World View
(landmarks, regions, residents, decorations, undo and redo) make the same sounds as in the Editor.**

- Vehicles: `core/avatar/AvatarSoundCues.js` adds MOUNT, DISMOUNT and BRAKE cues from the ridden vehicle type changing and
  from `braking` (`avatarSoundObservation()` now reports `movementState().brakingRequested`) turning on at 15% of top
  speed or more; `audio/VehicleEventSynth.js` plays them.
- Trees: `core/app/AmbientSoundscape.js` adds LEAVES and PINES layers from `naturalFeaturesInRegion()` within 20 m,
  weighted by nearness; the provider plays them as a gusting high rustle and a slow airy band.
- World View edits: `WorldNavigationSession#onCommandActivity()` over each World's CommandHistory (a collaborator's
  operations never pass through it), played by `WorldSoundscapeService` with the Editor's cues.
  `application/commands/describeCommand.js` is now shared by both sessions.
- Docs: `docs/user/03-WorldView.md` (Sound), `docs/Architecture.md` (Sound).
- Tests: `tests/AmbientSoundscape.test.js` (broadleaf, conifer and treeless ground; a lone tree louder up close),
  `tests/AvatarSoundCues.test.js` (mount, dismount, changing vehicle, already riding, braking at speed once, not at a
  standstill or on foot), `tests/AvatarSoundObservation.test.js` (a real session mounting, dismounting and braking),
  `tests/WorldSoundscapeService.test.js` and `tests/CreatureSoundObservation.test.js` (World View edits, and adding,
  undoing and redoing a real resident heard), and the browser test (both tree layers, every vehicle's get-on,
  get-off and brake).

## `M` in the Editor's Keyboard Shortcuts overlay (unnumbered, 2026-09-29)

The Editor's Keyboard Shortcuts overlay (`?`) now lists **Sound on/off — `M`** with the other view-level shortcuts
(Save, tool switching), closing the last gap noted when Editor sounds landed. `M` stays a view shortcut
(`ui/views/EditorView.js`, step 3.8) rather than a registry action, because it isn't an editing operation.

- `ui/components/KeyboardShortcutsOverlay.js`: a `VIEW_LOCAL_SHORTCUTS` row.
- Docs: `docs/user/02-TheEditor.md` (Sound).
- Tests: `tests/KeyboardShortcutsOverlayBrowser.test.js` mounts the real overlay and checks the row is listed once,
  and that no Editor action claims plain `M`.

## Other players' footsteps, and 3D sound (unnumbered, 2026-09-29)

**Other people's avatars are heard now: footsteps on whatever they walk on, jumps and landings, from where they are,
as long as you can see them. And the sounds around you are placed in 3D (in front or behind, above or below, as well
as left and right) turning as the camera turns, with a 3D/Stereo button beside the volume slider.**

Both use what World View already has: presence already carries each player's position and animation, and Web Audio's
PannerNode (HRTF) and AudioListener do the placement. Nothing new is sent; the 3D choice is kept with the sound
preference. Other players' vehicles need a presence change and stay a separate milestone.

- Players: `soundObservationMethods.js#remoteAvatarsForSound()` (over the new `RemoteAvatarRegistry#currentPresence()`)
  feeds `core/app/CreatureSoundCues.js`, which runs each player through `advanceAvatarSound()`; PLAYER_FOOTSTEP, JUMP and
  LAND cues, played through the same footstep synthesis. Hidden avatars aren't heard.
- 3D: cues carry `position`; `soundListenerPose()` sets the AudioListener every frame through the new
  `listenerPose` option of `WorldSoundscapeService`; the provider's `setSpatial()`/`setListener()` and a PannerNode per
  placed cue with its rolloff off. `core/app/SoundSettings.js` gains `spatial` (a choice saved before reads as on),
  `SoundPreference#setSpatial()`/`toggleSpatial()`, and `SoundControl`'s 3D/Stereo button in World View.
- Docs: `docs/user/03-WorldView.md` (Sound), `docs/Architecture.md` (Sound), `docs/Privacy.md` (the stored choice).
- Tests: `tests/CreatureSoundCues.test.js` (positions on placed cues; another player's steps, jump and landing, placed
  where drawn, softer, not beyond 20 m), `tests/CreatureSoundObservation.test.js` (the real listener pose; a real
  `RemoteAvatarRegistry` player heard walking and silent when hidden), `tests/SoundSettings.test.js` and
  `tests/WorldSoundscapeService.test.js` (the 3D choice, the listener every frame), and the browser test (rendered
  HRTF: right and left ears, straight ahead, a turned listener, distance left to the cue's gain, the stereo fallback,
  and the 3D button).
- Not done: vehicles other people ride; a player's landing weight (their vertical speed isn't sent).

## Other players' vehicles, seen and heard (unnumbered, 2026-09-29)

**Someone riding a bicycle, motorcycle, car or drone is now seen riding it: the vehicle is drawn under them, facing
the way they go, and heard: its engine following their speed from where they are, their getting on and off, and a
squeal when they stop sharply. Your own copy of a vehicle someone else rides disappears and can't be mounted
meanwhile.**

What an avatar rides travels as its own signed message on `forkbuild:avatar-vehicle`, not as a presence field, so
older clients keep accepting presence and simply don't see riders. Where a vehicle stands unridden stays each
replica's own, as before: after a dismount the vehicle reappears for others wherever their replica last had it.

- Message: `core/vehicles/AvatarVehicleAdvertisement.js` (`{ avatarId, ownerIdentity, riding, vehicleId, vehicleType,
  sequence }`, signing type `avatar-vehicle`), `LocalAuthorizationVerifier#verifyAvatarVehicleAdvertisement()`,
  `AvatarVehicleTrustBoundary`, `AvatarVehicleSigning`, `AvatarVehicleSyncService`; wired in `CreateWorldViewUseCase`
  like the profile and interaction channels, gated by the presence visibility policy.
- Session: `application/worldNavigation/remoteVehicleMethods.js` sends on getting on or off and every 2 s, takes in
  others' each frame, hides ridden vehicles from `syncVehicles()`, from mounting (`isTakenByOther` on
  `AvatarVehicleInteractionController`) and from what residents mention (`riddenVehicleIds` in
  `ResidentSurroundings`).
- Drawing: `renderer/RemoteRiderVehicles.js` and `setRemoteAvatarVehicle()` on the render facade; a remote rider is no
  longer lifted by the ground height twice.
- Sound: `core/app/CreatureSoundCues.js` runs each player through its vehicle, adds PLAYER_MOUNT/DISMOUNT/BRAKE (braking
  estimated from a sharp slowdown) and returns the nearest three riders' engines within 40 m;
  `WebAudioSoundscapeProvider#setRemoteEngines()` keeps a placed engine voice per rider.
- Docs: `docs/Protocol.md`, `docs/Privacy.md`, `docs/Architecture.md` (Riding, Sound), the principle "Others See What
  You Ride, Never Where You Parked", `docs/user/06-AvatarsAndPresence.md` and `docs/user/03-WorldView.md`.
- Tests: `tests/RemoteRiderVehicles.test.js` (message shape and signing; the trust boundary; two real sessions over
  in-memory channels: getting on is told once and drawn for the other, their copy hidden and not mountable, the
  heartbeat, getting off, heard riding at the drawn height), `tests/RemoteRiderVehiclesRenderer.test.js`,
  `tests/ResidentTalk.test.js` (a vehicle someone else rides isn't mentioned),
  `tests/CreatureSoundCues.test.js` (engines follow speed, getting on and off, one brake for a sharp stop and none
  for easing off, the nearest three within 40 m) and the browser test (placed engine voices per vehicle, 3D and
  stereo, fading out, rider cues). Checked in the real app with two identities in two browsers.
- Not done: sharing where a vehicle was left; a stored or newly deployed vehicle is seen by others only while ridden.

## Internationalization, phase 1: the foundation (unnumbered, 2026-09-29)

ForkBuild showed English only, with every piece of text written straight into its components. This lays the
foundation for translating it without changing how anything else works: a translator, a way to choose the language,
and a pseudo-locale for finding text that isn't ready yet. It is the first of the phases planned for i18n: next,
text built in `core/` and `application/` (action labels, library names, errors) becomes keys, then the UI is moved
over area by area, then resident speech and the hand-made plurals, then a first real translation.

- Translator: `ui/i18n/Translator.js` (lookup with an English fallback and a one-time report of each gap,
  `Intl.PluralRules` plural forms with `=N` exact matches, `{name}` parameters, `Intl` number and date formatting);
  `ui/i18n/i18n.js` holds the app's one instance and exports `t()`, `formatNumber()`, `formatDate()`,
  `setAppLocale()` and `applyDocumentLanguage()`. No library: the browser's `Intl` does the locale work, and the
  import map and its CSP hash are unchanged.
- Locales: `ui/i18n/locales.js` lists English and the pseudo-locale `en-XA` (`ui/i18n/pseudoLocalize.js`: accented,
  30% longer, bracketed, placeholders kept) and chooses one from the saved setting, then the browser's languages
  (exact, then by language), then English. The pseudo-locale is never chosen automatically.
- Setting: `core/app/LanguageSettings.js` and `application/settings/LanguageSettingsStore.js` (`language-settings`,
  read leniently). `ui/boot.js` sets the locale and the page's `lang`/`dir` after opening storage and before
  importing the app. Changing the language saves it and reloads, rather than switching live and leaving text
  computed earlier in the old language.
- UI: a **Language** page (`ui/views/LanguageSettingsView.js`, `/settings/language`) in the top nav, listing each
  language by its own name, with the pseudo-locale under **For translators**. `ui/App.js`'s header and nav and
  `ui/components/SoundControl.js` now go through `t()` as the first examples.
- Docs: `docs/Translating.md` (messages, plurals, adding a language, making text translatable),
  `docs/CodingConventions.md`, `docs/Architecture.md` (UI), `docs/Privacy.md`, `docs/user/01-GettingStarted.md`,
  `CONTRIBUTING.md`.
- Tests: `tests/I18n.test.js` (parameters, number and date formatting per locale, plural categories in English,
  Polish and Indonesian, fallback and gap reporting, the pseudo-locale, every shipped locale matching English's keys,
  placeholders and plural shapes, locale choice, the stored setting, the Language page saving and reloading, the
  app-wide translator and page language) and `tests/I18nSoundControlBrowser.test.js` (the real SoundControl in
  English and in the pseudo-locale). `tests/PublisherPerformanceLeaderboardUi.test.js` now counts fourteen top-nav
  links.
- Not done: the rest of the UI's text, keys from `core/` and `application/`, any real translation, right-to-left
  styles (the stylesheet still uses physical `left`/`right`), and translated user docs.

## Internationalization, phase 2: text from `core/` and `application/` as messages (unnumbered, 2026-09-29)

Phase 1 gave the UI a translator, but much of what a person reads was written in English below the UI, where `t()`
can't be called: the Editor's action labels and feedback, the license and presence labels, the passphrase rules,
the messages for opening a Publication link, the fork-on-edit notice and refusal, the World welcome suggestions and
the Build Library's names. Those layers now name their text with a message key instead, and the UI shows it in the
chosen language. English reads exactly as before.

- Mechanism: `core/app/Message.js` (`message(key, params)`, a frozen descriptor whose `toString()` is its key, so one
  that slips past `t()` is visible rather than `[object Object]`) and `core/app/UserFacingError.js` (an Error carrying a
  descriptor; its `.message` is the key plus a developer detail). `ui/i18n/i18n.js` adds `t(descriptor)`,
  `displayText()`, `errorText()` and `hasMessage()`; `Translator` translates descriptor parameters and joins lists
  with `Intl.ListFormat`.
- Editor actions (`application/editor/EditorActionRegistry.js`): every label and description is named after the
  action's id (`editorAction.<id>`, `.description`, `.done`, `.nothing`), categories are ids
  (`editorActionCategory.<id>`), and reasons and "not available" feedback are messages. `findMatching(query, toText)`
  searches what the person reads. A session refusing an action with a UserFacingError now reaches the person as its
  message, where the fork-on-edit refusal used to show "WorldNavigationSession: forking is not permitted…". The
  command palette, Keyboard Shortcuts overlay (including its own tables), sidebar, selection inspector and both views'
  feedback show them.
- Label modules: `LicenseLabels.js`, `PlacementPolicyLabels.js`, `DocumentLifecycleStatus.js`,
  `AvatarPresenceLabels.js` and `NewPassphrasePolicy.js` return descriptors; `forkOnWriteMethods.js`'s notice and
  refusal too.
- Links: `OpenPublicationLink.js` says each outcome as one whole sentence per network, with the network's own error
  as an untranslated `{detail}`; `core/app/ForkBuildAppLinks.js` labels and `PublicationClaimRetriever.js`'s missing-reader
  error are messages; `ui/views/PublicationLinkView.js` is fully translated.
- `core/world/WorldWelcomeContext.js`: suggestion reasons and activity summaries are messages, one whole sentence per
  activity with and without a target.
- Build Library: `ui/i18n/libraryText.js` looks up a built-in brick's or structure's name and description by id
  (`library.core.slope45`), falling back to the item's own name, so personal blueprints and community libraries are
  never translated; search matches both the shown and the English name.
- Docs: `docs/Translating.md` (text from `core/` and `application/`), `docs/CodingConventions.md`,
  `docs/Architecture.md` (UI).
- Tests: `tests/I18nMessageKeys.test.js` (descriptors, UserFacingError, `t`/`displayText`/`errorText`, nested and
  list parameters, every editor action run through a capable, an empty and a bare session with every label, reason
  and report checked for an English message, a refusal reaching the person as its message, every label module value,
  every link outcome on every network, every built-in library item, and the pseudo-locale); 18 existing tests now read
  labels and feedback through `t()`, and `WandererPresenceSessionContinuityProductReassessment` checks the presence
  labels by behavior instead of source text. Checked in the real app: the Editor's library, palette and shortcuts in
  English and the pseudo-locale, with no untranslated keys.
- Not done: command history descriptions ("Place Brick", "Undo …"), which documents store, so they need their own
  change; the Publications page's result views (`PublicationEvidenceDiscoveryView.js` and the other four), which move
  with that page; other thrown errors, area by area; resident speech.

## Internationalization, phase 3: the Editor (unnumbered, 2026-09-29)

The first area of the UI moved to `t()`, so the whole Editor can be shown in another language: in the pseudo-locale
nothing is left in plain English but the ForkBuild name, blueprint fingerprints and a new document's default title.
Phase 3 goes area by area, one pull request each; World View, the Publications page, and Identity, Peers, Chat and
the settings pages follow.

- Components: `Toolbar`, `EditingSidebar`, `SelectionInspector`, `NumericTransformPanel`, `AlignmentPanel`,
  `RepeatPanel`, `StructureInstancePanel`, `BuildLibraryPanel`, `StructureLibraryCard`, `StructureInfoPanel`,
  `DocumentInfoPanel`, `MetadataEditorDialog`, `CreateBlueprintDialog`, `ForkFailureDialog`, `RecoveryBanner`,
  `TransformFeedback`, `EditorTouchActionBar`, `EditorDistributionDialog`, `PublicationShareLink` and
  `saveFailureMessages`; `ui/views/EditorView.js` and its composables in `ui/views/editorView/`. Summaries built
  from pieces ("Imported 3 documents, 1 already here") are now separate messages joined with the language's list
  format; counts use plural forms; dates and numbers use the chosen locale.
- Build Library categories: `libraryCategoryName()` in `ui/i18n/libraryText.js` translates built-in structure
  categories and brick sections, and leaves a category a person typed as they typed it; the category filter is sorted
  by the names shown.
- Below the UI: `core/building/BlueprintSimilarity.js#describeBlueprintSimilarity()`, `core/building/sortStructures.js`'s sort labels,
  `application/steem/SteemContentUploadProgressText.js` (one whole message per combination of resuming and Resource
  Credits) and `application/publication/PublicationShareLink.js` return messages. The refusals in
  `BlueprintAttributionUseCase` and `BlueprintLineageUseCase` (sign in first, nothing to claim, a claim that won't
  verify) are UserFacingErrors, so the Editor shows them in the person's language instead of the use case's own
  text with its class name stripped.
- Docs: `docs/Translating.md` lists which areas are ready.
- Tests: updated to read converted text through `t()`, including older source-text checks in
  `WorldEditingUnsavedStateProductReassessment`, `SortOptionsByLabel`, `EditorTransformGestureFeedback` (which now
  allows its one translator import) and the harnesses of `ForkFailureUXConvergenceAudit` and
  `UnifiedDistributionActionUX`, which run extracted source and now receive `t`. Checked in the real app by scanning
  every text, title, label and placeholder of the Editor, its Structures tab, a structure's details, the document
  properties dialog, a selected brick and the Recent list in the pseudo-locale.
- Not done: the default title of a new document and the undo/redo and history labels, which are stored in documents;
  numbers typed into the numeric panel still need a `.` as the decimal point.

## Internationalization, phase 3: World View (unnumbered, 2026-09-29)

The second area moved to `t()`: World View's panels, dialogs, prompts, Explore sidebar, map, compass and feedback can
now be shown in another language. The Publications page and Identity, Peers, Chat and the settings pages follow.

- Components: the 88 files World View renders — `ui/views/WorldView.js`, its composables and templates in
  `ui/views/worldView/`, `WorldEncounterCanvas` and `OwnPublicationPanel` with their subdirectories, and the panels
  they open (locations, landmarks, regions, place naming, geographic places, search, map, members, collaborators,
  focus, welcome, lobby, placement, avatar, vehicle, animal and resident prompts, touch pad). Messages are named
  after the component (`worldSearchPanel.find`). Fallback failures ("… could not be completed.") are `failure.*`
  messages, and an error's own text is shown with `errorText()`. Counts use plural forms; dates, distances and
  radii use the chosen locale.
- Values core/ keeps as ids: `ui/i18n/worldText.js` translates compass directions (the dial, the legend and every
  "12m NE"), region kinds, terrain zones and lakes/rivers in the location reading, and what a collaborator is doing
  ("Building House"). `RegionFormModal`'s kind list uses the same messages.
- Below the UI: `core/world/WorldFocusContext.js` returns messages for the focus panel's subtitle, a collaborator's
  activity, a geographic place's summary and "You are in / near …". `core/world/WorldSpatialContext.js#description` and
  `describeSpatialActivity()` keep their English for the 3D markers, which the renderer draws and are not yet
  translated.
- Fixes found on the way: coordinates are shown without digit grouping ("1095.0", not "1,095.0"), and the
  distribution dialog's network names (Arweave, Nostr, Steem) stay names rather than messages.
- Tests: `tests/support/EnglishSource.js#withEnglish()` puts the English back where a source has `t('key')`, so the
  older tests that check World View's wording by reading its source still check the words a person sees; about
  fifteen of them read through it now. `WorldViewFocus` reads the focus text through `displayText()`; the "imports
  nothing" checks on `HistoryTimelinePanel`, `PlacementInfoPanel` and `WandererMarker` allow the translator; the
  list of unreachable networks is joined by `Intl.ListFormat` ("Nostr, Arweave, or Steem"). Checked in the real
  app by opening a saved document in World View in the pseudo-locale, clicking through its sidebar, modes and
  panels, and scanning every text, title, label and placeholder: no plain English and no warnings.
- Not done: resident speech, the 3D markers' labels, and numbers typed into the placement and search fields, which
  still need a `.` as the decimal point.

## Internationalization, phase 3: the Publications page (unnumbered, 2026-09-29)

The third area moved to `t()`: the Publications page with its Wallet, Archive & Publisher Tools, the Repository and
its cards and list, Recent Worlds, an author's page, Home, and the experimental leaderboard and reconciliation
pages can now be shown in another language. Identity, Peers, Chat, Following and the settings pages follow.

- Components: `ui/views/DecentralizedPublicationsView.js`, its composables and templates in
  `ui/views/decentralizedPublications/`, `RepositoryView`, `PublicationCatalog`, `PublicationCatalogToolbar`,
  `PublicationCard`, `PublicationList`, `PublicationCommentarySection`, `SharePublicationButton`,
  `SharedWithYouPanel`, `ForkTree`, `WorldCard`, `RecentWorldsView`, `AuthorView`, `HomeView`, the leaderboard and
  reconciliation views, and `ui/components/reconciliation/`. Counts use plural forms; dates follow the chosen
  language (`ui/i18n/dateText.js`: a publication's date, and "today / yesterday / 3 days ago" from
  `Intl.RelativeTimeFormat`, which also fixes World View's welcome panel); a card's license reads as its name.
- A sentence with a link or button inside it is one message: `ui/i18n/I18nText.js` places each element, passed as a
  slot, where the message's `{placeholder}` sits, so a translation can move it.
- Below the UI: the application views the page reads its states from return messages (core/app/Message.js), among them
  what a publication check found, how a retrieval went, each content kind's summary and republish advice, and the
  anchoring, evidence, snapshot, placement and IPFS views under `application/anchoring/`, `application/ipfs/`,
  `application/publication/` and `application/snapshot/`. A sentence with an optional part ("… between observation
  2 and observation 3") has one message per form.
- Fixes found on the way: `worldEncounterCanvas.source` was defined twice in the English messages, so World View's
  "Source" label read "Source: {source}"; `tests/I18n.test.js` now fails on a key written twice. Network and product
  names (Arweave, Nostr, Steem, IPFS, Bitcoin, Base) are shown as they are rather than as messages.
- Tests: `withEnglish()` also puts English back for `message('key')`, and the older tests that read this area's
  wording from its source read through it; tests of the application views compare `displayText()` of what they
  return. Checked in the real app in the pseudo-locale on every page named above, opening each folded panel and
  clicking through its non-destructive buttons, with an identity signed in: no plain English but names and data,
  and no warnings. The publication cards themselves are covered by `PublicationsPageLayoutBrowser`, which renders
  them with real Vue.
- Not done: the technical reason a publication failed its check (the checker's own detail) stays English, as does
  a new document's default title.

## Internationalization, phase 3: Identity, Peers, Chat and settings (unnumbered, 2026-09-30)

The last area moved to `t()`: Identity, Peers, Chat, Conversations, Following, Your Data, About, the avatar page and
every settings page, with the sign-in dialog, the user menu, the backup and experimental banners, the notification
history and the visibility form. With it every page of the app can be shown in another language.

- Components: `ui/App.js`, `LoginModal`, `UserWidget`, `NewPassphraseFields`, `NotificationHistoryPanel`,
  `VisibilityPolicyForm`, `BackupReminderBanner`, `ExperimentalBanner`, `IdentityManagementView`,
  `PeerConnectionsView` with `ui/views/peerConnections/`, `ChatView`, `ConversationsView`, `FollowingView`,
  `YourDataView`, `AboutView`, `AvatarSettingsView`, `NetworkSettingsView` and each endpoint and provider settings
  page, and the composables `useEndpointSettingsForm` and `useRoleProviderPreferenceForm`. Counts use plural forms
  and dates follow the chosen language; a sentence with a link, button or bold name inside is one `I18nText`
  message. A friendship's state, an avatar part, a backup group and a provider option read as words, not codes.
- Below the UI: refusals a person reads from `application/avatar/`, `backup/`, `chat/`, `identity/`, `peer/`,
  `presence/` and `identity/LocalIdentityProvider.js` (sign in first, already friends, wrong passphrase with the
  attempts left, a folder the browser won't allow …) are `UserFacingError`s with `refusal.*` messages; each keeps
  its old English as the developer detail. `NotificationHistoryAccess` passes such an error on unchanged instead
  of wrapping it. Every view shows errors with `errorText()`.
- Tests: the older tests that read this area's wording from its source read through `withEnglish()`. Checked in
  the real app in the pseudo-locale on every page named above, with an identity signed in: no plain English but
  names, addresses and data, and no warnings. `PeersPageLayoutBrowser` caught a date helper the Peers template
  used but was not given.
- Not done: resident speech in World View, a publication check's technical detail, and history labels and a new
  document's default title (stored in documents) stay English.

## Internationalization: resident speech (unnumbered, 2026-09-30)

What a World Resident says can now be shown in another language, the first of the three gaps left after phase 3.

- `core/world/ResidentTalk.js` returns messages, not English sentences: one message per kind of thing (a vehicle, an animal,
  a landmark, a person, a build, a placed structure, the place itself), with `{where}` ("about 3.2 km to the north")
  and `{distance}` as messages of their own, one per compass direction, so a language can word and order each part.
  Distances are numbers written the language's way ("3,2 km"). Titles and names stay as written. A vehicle's Focus
  button label is a message too.
- The renderer draws the bubble and cannot translate, so World View gives the session a translator
  (`setResidentSpeechTranslator(displayText)`); the remarks the bubble, the screen-reader line and the speech
  timing get are already in the chosen language.
- English wording change: a build now reads "There's a build called “Hill Fort” by bob, about 3.1 km to the north."
  instead of starting with the distance, so no translation has to capitalize a parameter.
- Found on the way: adding a resident, landmark, decoration or region where it isn't allowed showed the developer
  message ("WorldNavigationSession: a resident can't be added here (water)"). Those refusals are `UserFacingError`s
  now, with the existing `residentRefusal.*` messages and new shared `worldRefusal.*` ones. The welcome panel's
  "this World" fallback and the "↳ Fork of …" line on publication cards and lists were English too.
- Checked in the real app, in English and the pseudo-locale: a resident added to a World and talked to four times,
  with the bubble, the announcement and the Focus button all translated, and no warnings.
- Next: history labels, then a new World's default title (and a fork's "Fork of …" title), set in the creator's
  language when the World is made.

## Internationalization: undo/redo and history labels (unnumbered, 2026-09-30)

Undo/redo labels and the History panel can now be shown in another language, the second of the three gaps left
after phase 3.

- Every command's `describe()` returns a message (`history.*`): "Place 3 Bricks" is one plural message with a
  `{count}`, a landmark's or region's own title is a parameter, and a decoration names its animal. "Undo {action}"
  and "Redo {action}" wrap it, so a language can put the verb where it needs to. A composite of one kind of command
  adds its children's counts; a mix is "{count} actions".
- Four commands carry a label chosen when they were made (align, distribute, move or rotate a selection, repeat,
  paste, delete or recolor several bricks, copy a structure in). It travels to peers and into recovery as
  `descriptionMessage: { key, params }` (`application/commands/HistoryDescription.js`), with no English
  `description`. An older peer, finding none, shows its own label for the command ("Transform Selection");
  a label an older version saved is English text and is shown as written.
- The History panel's times follow the chosen language.
- English wording changes: one pasted brick is "Paste Brick" (was "Paste 1 Brick"), like "Place Brick"; removing a
  landmark, region or animal decoration no longer names it by its internal id.
- Checked in the real app in the pseudo-locale: the Editor's command palette before and after an undo, and World
  View's Undo/Redo buttons and History panel after adding a resident; no warnings.
- Next: a new World's default title and a fork's "Fork of …" title, set in the creator's language.

## Internationalization: a new World's title in its creator's language (unnumbered, 2026-09-30)

The last of the three gaps left after phase 3. A title the app gives a document is saved with it, so it is set
once, in the language of whoever made the document, and saved like any other title (rather than stored empty and
shown in each viewer's language, which every place that shows or publishes a title, and older versions, would
have had to handle).

- `application/document/DocumentTitles.js` makes the three such titles: a new World ("Untitled ForkBuild World"),
  a fork ("Fork of {title}", from the Editor, World View's edit-to-fork and a published World) and a copy ("Copy of
  {title}"). `ui/main.js` sets them from the `document.*` messages at start-up; until then (tests, no UI) they are
  the English they have always been, which `tests/DocumentTitles.test.js` keeps equal to the English messages.
- A fork's license attribution names an untitled source the same way.
- English change: a fork of a World with no title is "Fork of Untitled ForkBuild World" (was "Fork of Untitled").
- Checked in the real app in the pseudo-locale: a new World in the Editor and the fork World View made of it on
  first edit are titled in that language; no warnings.
- Not done: when a title is somehow empty, a few places show an English stand-in ("Untitled Structure",
  "Untitled Landmark", "Untitled Location"); titles are never empty in practice, since a new World gets one and
  the metadata editor won't save an empty one.

## Internationalization: Bahasa Indonesia (unnumbered, 2026-09-30)

The first translation. ForkBuild can now be shown in Bahasa Indonesia, chosen on the Language page or picked
automatically for a browser set to Indonesian.

- `ui/i18n/messages/id.js` translates all 3,622 messages, in the same order and groups as English. It uses the formal
  "Anda"; network and product names and protocol words with no settled Indonesian form stay as they are. The words it
  uses for ForkBuild's own ideas are listed in `docs/Translating.md`, "Indonesian".
- Found in the real app on the way:
  - The storage line on Your Data was two messages around a conditional part and lost the space between them
    ("1.6 KBof the …"); it is one message with two forms now, and sizes follow the language ("1,6 KB",
    `ui/i18n/sizeText.js`).
  - The same lost space came from 17 other places where a conditional template began with a space
    (World View's "Editing fork — forked from …", the History panel, the lobby, publication cards):
    Vue drops a whitespace-only text node at a template's edge. The space now goes inside the expression, and
    `tests/TemplateConditionalSpacing.test.js` fails if one comes back.
- Tests: `tests/IndonesianLocale.test.js` (complete, chosen from the browser, one plural form, decimal comma, a
  resident's sentence, undo labels, a fork's title); `tests/I18n.test.js` checks every key and placeholder against
  English for every locale.
- Checked in the real app in Indonesian with an identity signed in: every page and settings page, their folded panels
  and non-destructive buttons, scanned for English words (none found, no warnings); World View with a resident
  talking, the undo button and the History panel; the Editor; and Home, the Editor and Your Data at phone width.

## Internationalization: Japanese (unnumbered, 2026-09-30)

The second translation. ForkBuild can now be shown in Japanese (日本語), chosen on the Language page or picked
automatically for a browser set to Japanese.

- `ui/i18n/messages/ja.js` translates all 3,622 messages, in the same order and groups as English. It uses polite
  です/ます sentences, 「」 around quoted titles, and keeps network and product names in Latin letters. The words it
  uses for ForkBuild's own ideas are listed in `docs/Translating.md`, "Japanese".
- Found on the way: six sentences were still built from pieces around a link, a badge or a name, which fixes the
  English word order (Japanese puts the name before the verb). Each is one message now, with the part as a
  placeholder: the lobby's "You're in this lobby as {name}." and its rendezvous-server note, a publication card's
  "{backItUp}, or Explore it…", the Publications page's "Parts marked {badge} …", and the Peers page's
  "Connecting to {name}" and "More actions for {name}". English and Indonesian say the same as before.
- The header's Log In button no longer wraps: Japanese can break between any two characters, so "ログイン" split in two.
- Tests: `tests/JapaneseLocale.test.js` (complete, chosen from the browser, one plural form, a resident's sentence,
  undo labels, a fork's title, a name before the verb, compass points).
- Checked in the real app in Japanese, not signed in: every page and settings page with their folded panels opened,
  scanned for English words (only product names, key names and hashes remain, no missing-message warnings); Home, the
  Editor and Your Data at phone width.


## Loading: pages load when first opened (unnumbered, 2026-09-30)

Opening ForkBuild downloaded every module of every page before showing anything: 1,739 modules, 4.4 MB compressed
(14.5 MB uncompressed), for a Home page of a few lines. An audit of the static import graph from `ui/main.js` found
that the 35 pages other than Home brought in about half of it (the World View alone about 300 modules, the Editor and
the Publications page about 150 each), and that Three.js (1.2 MB) was in the first load only because the Repository's
thumbnail renderer was imported by the app shell, although it was already constructed on first use.

- `ui/router/index.js` imports each page but Home with `import()`, so a page's modules load the first time it is
  opened. `ui/importWithRetry.js` retries a failed load with backoff, as `ui/boot.js` already did for the app: a host
  that drops one request under a burst would otherwise leave the page blank.
- The thumbnail renderer is imported on its first use (`application/editor/CreatePreviewUseCase.js`,
  `application/steem/SteemPublicationNoticeComposition.js`); `PreviewService` accepts a renderer factory that returns
  a promise and still runs one render at a time.
- The first load is now 840 modules, 2.1 MB compressed, without Three.js. Measured in headless Chromium over HTTP/2
  with gzip (median of runs, until Home is shown): 2.4 s to 0.9 s unthrottled, 2.6 s to 1.3 s on a 40 ms, 50 Mbit/s
  link, and 8.6 s to 4.9 s on a 150 ms, 9 Mbit/s link with the CPU slowed four times. Opening the Editor directly:
  3.2 s to 1.7 s and 9.9 s to 7.6 s.
- Tests: `tests/InitialLoadModuleGraph.test.js` walks the static imports from `ui/main.js` (resolving the import map)
  and fails if a page other than Home, or Three.js, is reachable; `tests/PreviewService.test.js` covers a renderer
  that loads asynchronously. Ten tests that read the router's source now look for `import('../views/….js')`.
- Checked in the real app: Home, the Editor, the Repository, the Publications, Peers and settings pages open with no
  console errors, and Three.js is not requested until a page draws in 3D.
- Not done, for later: the shell itself is still 840 modules, most of them services `ui/main.js` builds at startup for
  anchoring, wallets, distribution and discovery. Building those that no startup work needs on first use would be the
  next step; `<link rel="modulepreload">` hints would shorten the 20-level chain of imports the browser discovers one
  level at a time.

## Loading: services build with the pages that use them (unnumbered, 2026-09-30)

With pages loading when first opened, the app shell was still 840 modules (2.1 MB compressed), most of them services
`ui/main.js` built at startup and provided to every page. Mapping each of its 148 provided services to the pages that
inject them showed that 47 are used by only a few pages and do nothing until one opens: the Bitcoin, Base, Arweave and
Steem anchoring pipelines and their wallets (only the Publications page and the Proof & Anchoring settings), publication
and Snapshot distribution and discovery (the Editor, World View, the Publications page and a Publication link), the
publication observation archive (the Publications page and the leaderboards), and World View's and the Editor's sound.

- `ui/serviceGroups.js` holds service groups: `ui/main.js` defines each as a function that imports its modules, builds
  its services from the ones already running and provides them. Each is built once; a build that fails (a module that
  did not download) is tried again on the next navigation.
- `ui/router/pageServiceGroups.js` lists the groups each page needs, and the router loads them beside the page's own
  modules, so every service a page injects is provided before it renders.
- Four groups: `anchoring`, `distribution`, `observationArchive` and `sound`. The Arweave and Base anchor services moved
  from `composeInjectedWalletServices.js` into `composeAnchoring.js`, and so did Steem's anchor registrations, still
  ahead of Arweave's and Base's, so all of anchoring loads together and registers in the same order; the injected-wallet signers stay at startup, since comment
  distribution uses them. Everything that has to run from the start stays: the stores, the peer exchanges that listen
  for peers' messages, background announcement sync, backups, and what the header shows.
- The content-provider default the Editor, World View and the Publications page start from is now read from the saved
  preference when the `distribution` group first loads, rather than when the app starts, so a preference saved earlier
  in the same visit is picked up.
- The first load is now 592 modules, 1.5 MB compressed. Measured in headless Chromium over HTTP/2 with gzip (median of
  runs, until Home is shown): 0.89 s to 0.76 s unthrottled, and 4.95 s to 4.12 s on a 150 ms, 9 Mbit/s link with the
  CPU slowed four times. Opening the Editor directly is no slower (7.4 s to 7.0 s on that link), since it no longer
  downloads the anchoring services it never used.
- Tests: `tests/ServiceGroupCoverage.test.js` reads the modules each page and the header statically reach and the keys
  they inject, and fails if a page injects a group's service without listing the group, lists a group it does not use,
  or if the header injects a group's service; `tests/ServiceGroups.test.js` covers building once, concurrent requests
  and retrying a failed build; `tests/InitialLoadModuleGraph.test.js` also fails if a group's modules are statically
  reachable from `ui/main.js`. The static import walk those tests share is `tests/support/StaticImportGraph.js`.
- Checked in the real app with Vue's development build, which warns about every injection it cannot resolve: the
  Editor, World View, the Publications page, every leaderboard and reconciliation page, a Publication link, the settings
  pages, the Repository, Peers and Following open with no Vue warnings, as on the previous version, and render the same
  text; the Proof & Anchoring settings still list Arweave, Bitcoin and Steem.

## Loading: the first load's modules are preloaded (unnumbered, 2026-09-30)

With no bundler, the browser found the app's modules one import at a time: it fetched `ui/boot.js`, read its imports,
fetched those, read theirs, and so on, twenty levels deep before the last module of the first load was even requested.
On a slow link every level costs a full round trip, however fast the connection is otherwise.

- `index.html` now lists all 595 modules of the first load (`ui/boot.js`, `ui/main.js` and everything they reach through
  static imports) as `<link rel="modulepreload">`, breadth first, right after the import map, so the browser requests
  them all as soon as it reads the page. Pages and service groups are left out, since they load when first needed. A
  preload fetches and parses a module without running it, so `ui/boot.js` still runs `ui/main.js` only after storage is
  open. The list adds about 6 KB to the compressed page.
- `scripts/modulepreload.mjs` writes the list (`--check` reports whether it is current), from the static import walk now
  in `scripts/moduleGraph.mjs`, which the loading tests also use. `tests/ModulePreload.test.js` fails when the list is
  out of date, lists a module the first load doesn't need, or comes before the import map.
- Measured in headless Chromium over HTTP/2 with gzip, with each response delayed on the server (median time until Home
  is shown): 1.44 s to 0.97 s at 60 ms, and 3.03 s to 1.56 s at 150 ms. With Chrome's own throttling of a 150 ms,
  9 Mbit/s link and the CPU slowed four times: 4.1 s to 2.9 s. The number of requests is unchanged: each module is
  fetched once, by its preload.
- Chrome's DevTools throttling at 40 ms and 50 Mbit/s held the largest responses for about 80 s in most runs with the
  preloads, and once before them when opening the Editor; the same page with the delay made on the server instead loaded
  normally every time, so this is taken to be the throttling, not the page.
- Checked in the real app: a language saved before a reload is applied on the next load (storage is still read only
  after it opens), and every page opens with no Vue warnings under Vue's development build.
- Found on the way, not changed here: in Chromium a module request that fails is not requested again for the life of
  the page, so `ui/importWithRetry.js` cannot recover from a dropped request; the page stays blank, with or without the
  preloads.

## Loading: a dropped request no longer leaves the page blank (unnumbered, 2026-09-30)

When the host dropped a single module request while the app was starting, the page stayed blank. `ui/boot.js` retried
the import with backoff, but Chromium keeps a failed module request's failure for the life of the page: importing again
hands back the same error without asking the server, so every retry failed at once, and the retries only delayed the
blank page by about 15 s.

- `ui/boot.js` is now the entry point and nothing else: it imports only `ui/loadRecovery.js` and runs `ui/start.js`
  (what `boot.js` did before: open storage, choose the language, import the app) through its `loadApp()`. When the load
  fails to download, `loadApp()` reloads the page once: the new page fetches what is missing, and what did arrive comes
  back from the HTTP cache. The reload's time is kept in `sessionStorage`; a second failure within a minute of it, or a
  failure where `sessionStorage` cannot be used, shows a message with a Reload button in place of the app instead of
  reloading again, in the chosen language when the translations loaded and in English when they did not
  (`app.loadFailed`, `app.loadFailedReload`, translated into Indonesian and Japanese). An error that is not a failed
  download (a bug in a module, storage that will not open) is thrown as before.
- `ui/start.js` still retries the app's import, twice over 2 s rather than five times over 15 s, for browsers that do
  fetch a failed module again. Pages opened later keep their retries; a page that still fails to load is not handled
  here.
- `boot.js` and `loadRecovery.js` are the only files whose loss still leaves the page blank: nothing can run to recover
  without them. Both are small and among the first requested.
- Tests: `tests/LoadRecovery.test.js` (the browsers' download errors told apart from others, one reload, the message on
  a second failure within a minute, another reload after that, the message when nothing can record a reload, other
  errors thrown); `tests/LoadFailureNoticeBrowser.test.js` (the message and Reload button in a real DOM, in English and
  Japanese). `scripts/modulepreload.mjs` now also preloads from `ui/start.js`.
- Checked in the real app in Chromium by dropping one request for each of `ui/App.js`, `ui/components/UserWidget.js`,
  Vue, `ui/i18n/messages/en.js`, `ui/start.js` and `storage/openBrowserStorage.js`: each time the page reloaded once
  and Home appeared, with the reload record cleared afterwards. Dropping every request for `ui/App.js` showed the message
  after one reload, in Japanese when Japanese was chosen; dropping every request for `en.js` showed it in English. An
  ordinary load is as fast as before.

## Loading: a page that fails to download says so (unnumbered, 2026-09-30)

A page opened after the app started (or a service group it needs) that failed to download did nothing: the click was
retried for about 15 s, then silently dropped, leaving the person on the page they were on with no word of why. A deep
link to such a page showed the header over an empty page. Retrying in the same page could not help in Chromium, which
keeps a failed module request's failure for the life of the page; only a new page fetches it again, and a new page ends a
voice call and every peer connection, so ForkBuild does not reload on its own here.

- `ui/pageLoadFailure.js` catches the router's error when it is a failed download (the same test
  `ui/loadRecovery.js` uses) and remembers the page that could not load; the next navigation that completes forgets it.
  Other router errors are logged as before.
- `ui/components/PageLoadFailureNotice.js`, under the header, says "This page couldn't load. Check your connection, then
  reload ForkBuild to open it." with Reload, which loads ForkBuild again on that page, and Dismiss. With a voice call in
  progress it adds "Reloading ends your voice call." (`app.pageLoadFailed`, `app.pageLoadFailedEndsCall`,
  `app.pageLoadFailedDismiss`, in English, Indonesian and Japanese.)
- A page's load is retried for 2 s instead of 15 s before the notice shows.
- Tests: `tests/PageLoadFailure.test.js` (a failed download shows the notice and other errors do not, a completed
  navigation clears it and an aborted one does not, Reload opens the failed page, the call warning, Dismiss).
- Checked in the real app in Chromium: with the Editor's module dropped, clicking Editor showed the notice after about
  2.5 s and stayed on Home; Dismiss hid it; opening About worked and cleared it; Reload opened the Editor. A deep link to
  the Editor showed the header and the notice, and a dropped service-group module (the Publications page's anchoring)
  showed it too. Every page still opens with no Vue warnings under Vue's development build.

## Loading: GitHub Pages publishes a bundled copy (unnumbered, 2026-09-30)

Even with preload hints, the first load was about 600 separate modules (1.6 MB compressed), each its own request, and a
return visit after GitHub Pages' ten-minute cache checked every one of them again. Working on ForkBuild still needs no
build step; only what GitHub Pages publishes is now bundled.

- `scripts/build.mjs` (`npm run build`) writes `dist/`: the repository's files as they are (without `tests/`, `server/`
  and `.github/`, so `scripts/steem-threads/` and everything else keep working), plus the app bundled by esbuild
  (0.28.2, a pinned dev dependency) into `bundle/`, and an `index.html` that loads it. Every `import()` stays its own
  file (each page, service group, translation and the thumbnail renderer), bare imports resolve through `index.html`'s
  import map so the bundle runs the same vendored files, and names are kept (`Command` reads `constructor.name`).
  File names carry a content hash, source maps sit beside them, and the published `index.html` has no import map, so its
  Content Security Policy has no hash for one. No application source changed.
- `.github/workflows/pages.yml` builds, opens the result in Chromium, and publishes `dist/` on every push to `main`;
  it needs Settings → Pages → Source set to GitHub Actions (`docs/Deployment.md`, "GitHub Pages", including how to go
  back to publishing the repository as it is).
- `tests/run-bundle.mjs` (`npm run test:bundle`, part of `npm test` and a CI job on every pull request) builds the site
  and opens every page the router defines, with other hosts unreachable: no page error, Home loads no other page, no Vue
  warning (production Vue prints none, so one would mean a second copy of Vue), and with Vue's development build no Vue
  warning either. A chat page opened while nobody is signed in logs an error in the unbundled app too; that one message
  on that page is allowed. Two tests that search the whole repository skip a local `dist/`.
- Measured in headless Chromium over HTTP/2 with gzip (median time until Home is shown): 1.05 s to 0.42 s with 60 ms
  per response and 1.70 s to 0.56 s with 150 ms (delay made on the server), and 3.1 s to 1.3 s with Chrome's throttling
  of a 150 ms, 9 Mbit/s link and the CPU slowed four times. Home makes 80 requests instead of 617 and transfers 0.4 MB
  instead of 1.6 MB; opening the Editor directly takes 3.3 s instead of 6.2 s on the slow link.
- Checked on the bundle: every page renders the same text as the unbundled app; dropping a startup file still reloads
  once and dropping it every time still shows the message; a page whose file is dropped still shows the notice. Only
  the entry point, the recovery code and esbuild's 138-byte naming helper must arrive for that recovery to run.

## Chat: opening a conversation while signed out (unnumbered, 2026-09-30)

Opening a chat page while nobody was signed in logged "ConversationReadTracker: no user is currently logged in": the
page marks the conversation read when it opens, and the read tracker refuses to record a read with no owner. The error
also stopped the page from finishing its setup, so it never listened for new messages, connections, calls or sign-ins:
signing in with the page open left it showing "Sign in to an identity" until you left and came back.

- `ui/views/ChatView.js` marks the conversation read only while someone is signed in, and when someone signs in with it
  open, re-reads it and marks it read. That happens in a watcher on the page's own sign-in state, not in the session
  listener, which still only records the state (`tests/IdentityEventErrorBoundaryAudit.test.js`: the sign-in itself
  runs that listener and must not fail because of it).
- `tests/run-bundle.mjs` no longer allows that error on the chat page, so opening every page without errors covers it
  again.
- Checked in the real app: opening a chat page signed out logs nothing and asks to sign in; signing in on that page shows
  the conversation and marks it read once. Before the change, the same steps logged the error and the page stayed on
  the sign-in prompt.

## Shared World: one name for a World's signed record (unnumbered, 2026-10-01)

"Publication" meant two things. It is the word for every entry on the Publications page (a Blueprint Attribution, a
Place Naming Claim, or a World's signed record), and it was also the name of that third kind on its own. So the
Publications page showed cards titled **Publication** next to other publications, the guides told the two apart only
by a capital P, and Japanese, where the page and the kind were both 公開物, could not tell them apart at all.

- A World's signed record (`forkbuild.publication`) is now called a **Shared World** wherever the app shows it: the
  kind under a card's name and its summary on the Publications page, **My Shared World** in World View, **Discover
  Shared World** and **Shared World Discovery**, a World Encounter's kind, Claimed Builds, a shared link that can't be
  opened, a fork that can't complete (**Back to Shared World**), and "Shared World published successfully." in the
  Editor. "Publication" keeps its general meaning: the Publications page, its statuses, anchoring and the archive.
- In the **Distribute** dialogs (Editor and World View), the section that distributes the signed record is titled
  **Signed Claim**, and its button is **Distribute Signed Claim only**: the dialog's own hint already said it
  "distributes the Signed Claim and the Snapshot", and "Distribute Shared World only" would wrongly suggest the Snapshot
  is not part of it. The id row in its result reads **Shared World**.
- `humanizeContentKind()` (`ui/views/decentralizedPublications/presentation.js`) gives the three known kinds a
  translated name (it title-cased the kind string before, in English only); any other kind is still named from its
  string. `tests/PublicationKindLabels.test.js` covers it.
- English, Indonesian (Dunia Bersama) and Japanese (共有ワールド) changed together, and `docs/Translating.md` lists
  the term. Only text people see changed: kind strings, message keys, the protocol and stored data are as they were,
  so nothing changes for peers on an older version.
- User guides 03, 04, 09, 11, 13, the FAQ and the guide index use the new names; guide 09 lists the three kinds.
  Eight tests that checked the old English text now check the new text.

## What surrounds a publication (unnumbered, 2026-10-01)

Guide 09 listed the three kinds of publication, but a card also shows Content, Announcement / Discovery, Proof /
Anchoring and Commentary, and World View adds Snapshots and Placements. Nothing said which of these are publications
and which are done with one, so they read like more kinds.

- Guide 09 has a new section, "What surrounds a publication": one table naming each term, what it is, and where it is
  set or explained. Only the publication is required; the rest are optional steps or attachments.
- The Network Settings, Nostr relay, announcement provider and Steem reading pages listed what they announce as
  "Publications, Snapshots, Place Naming and Commentary", which used "Publication" in its old narrow sense and
  counted place names apart from publications. They now say "publications (Shared Worlds, Blueprint Attributions and
  place names), Snapshots and comments", in English, Indonesian and Japanese. Guides 10 and 11 say the same.

## Internationalization: German (unnumbered, 2026-10-01)

The third translation. ForkBuild can now be shown in German (Deutsch), chosen on the Language page or picked
automatically for a browser set to German (`de`, `de-DE`, `de-AT`, `de-CH` …).

- `ui/i18n/messages/de.js` translates all 3,632 messages, in the same order and groups as English. It uses the formal
  "Sie", infinitives for buttons, „…“ around quoted titles, and keeps network and product names and the protocol words
  German uses as they are (Gateway, Relay, Snapshot, Hash, Wallet, Peer). The words it uses for ForkBuild's own ideas
  are listed in `docs/Translating.md`, "German".
- German has `one` and `other` plural forms, and numbers follow `de` (`3,2 km`, `1.200 Steine`).
- The user guide and `Privacy.md` are translated in `docs/user/de/`; `scripts/check-doc-translations.mjs` knows the
  language and its out-of-date banner.
- Tests: `tests/GermanLocale.test.js` (complete, chosen from the browser, plural forms, a resident's sentence with a
  decimal comma, undo labels with digit grouping, a fork's title, compass points). `tests/I18n.test.js` used German as
  its example of a language ForkBuild doesn't ship; it uses Swedish now, and checks that a German browser gets German.

## Internationalization: Spanish (unnumbered, 2026-10-01)

The fourth translation. ForkBuild can now be shown in Spanish (Español), chosen on the Language page or picked
automatically for any browser set to Spanish (`es`, `es-MX`, `es-419`, `es-AR`, `es-ES` …).

- `ui/i18n/messages/es.js` translates all 3,632 messages into neutral Latin American Spanish, in the same order and
  groups as English, so one translation serves every Spanish-speaking country. It uses the formal "usted" (never
  "vos" or "vosotros"), words understood across Latin America (computadora, agregar, billetera), infinitives for
  buttons, “…” around quoted titles, and keeps network and product names and the protocol words Spanish-speaking
  developers use as they are (Snapshot, gateway, relay, endpoint, hash). The words it uses for ForkBuild's own ideas
  are listed in `docs/Translating.md`, "Spanish".
- Spanish has `one` and `other` plural forms, and numbers follow `es` (`3,2 km`, `12.000 bloques`).
- The user guide and `Privacy.md` are translated in `docs/user/es/`; `scripts/check-doc-translations.mjs` knows the
  language and its out-of-date banner.
- Tests: `tests/SpanishLocale.test.js` (complete, chosen from Latin American and European Spanish browsers, plural
  forms, a resident's sentence with a decimal comma, undo labels with digit grouping, a fork's title, compass points).

## Internationalization: Brazilian Portuguese (unnumbered, 2026-10-01)

The fifth translation. ForkBuild can now be shown in Brazilian Portuguese (Português (Brasil)), chosen on the Language
page or picked automatically for any browser set to Portuguese (`pt-BR`, `pt-PT`, `pt`): it is the only Portuguese
shipped, so a European Portuguese browser gets it too.

- `ui/i18n/messages/pt-BR.js` translates all 3,632 messages, in the same order and groups as English. It addresses the
  reader as "você", uses infinitives for buttons, “…” around quoted titles, and keeps network and product names and the
  protocol words Brazilian developers use as they are (Snapshot, gateway, relay, endpoint, backend, hash). The words it
  uses for ForkBuild's own ideas are listed in `docs/Translating.md`, "Brazilian Portuguese".
- Brazilian Portuguese has `one` and `other` plural forms, and numbers follow `pt-BR` (`3,2 km`, `12.000 blocos`).
- The user guide and `Privacy.md` are translated in `docs/user/pt-BR/`; `scripts/check-doc-translations.mjs` knows the
  language and its out-of-date banner.
- Tests: `tests/BrazilianPortugueseLocale.test.js` (complete, chosen from Brazilian and European Portuguese browsers,
  plural forms, a resident's sentence with a decimal comma, undo labels with digit grouping, a fork's title, compass
  points).

## Release 1.2.0 (unnumbered, 2026-10-01)

**Version 1.2.0 is released.** Everything since 1.1.0 ships under its own version number. It is a minor release:
it adds features (five translations and the Language page, Following, Your Data and backups, World Residents, sound,
wildlife animation, other players' vehicles, loading on demand and the bundled GitHub Pages copy) and fixes, with no
security fix and no protocol change.

- `package.json`, `package-lock.json` and `core/app/version.js` (shown on the About page and stamped into new documents
  as `engineVersion`) say 1.2.0. `PROTOCOL_VERSION` is unchanged.
- `docs/ReleaseNotes-1.2.md` is new: what's new, fixes, upgrading from 1.1.0 (what 1.1.0 does with residents and
  riders, and switching GitHub Pages to GitHub Actions) and known limitations. `docs/ReleaseNotes-1.1.md` points to
  it, and the README names 1.2.0 and links all three.

## Distribute after publishing, for claims, names and comments (unnumbered, 2026-10-02)

The Distribution guide listed three more things that can go to decentralized networks (authorship of a structure,
a place name, and a comment), but only a World's Signed Claim and Snapshot were offered a **Distribute** step right
after publishing. The others had to be found on the Publications page, a place name could only go to Nostr, and a
comment posted from World View never left the device. Each now gets the step where it is made.

- **Authorship of a structure.** After **Publish to Network** in the Editor's structure **Info** panel, the panel
  offers **Distribute** and **Not now**. **Distribute** opens `EditorDistributionDialog` with only the Signed Claim
  half, from a second `usePostPublishDistribution({ includeSnapshot: false })`; the offer is dropped when the panel
  closes or another structure is inspected.
- **A place name.** After **Publish A Name**, World View's naming panel offers **Distribute** with a **Network**
  picker (Arweave, Nostr or Steem, starting on the saved Announcement / Discovery preference), and every claim under
  **All Claims** has **Distribute** in place of the old Nostr-only **Publish to Nostr**.
  `distributePlaceNamingClaimCommand(claim, discoveryProvider)` replaces `publishPlaceNamingClaimToNostrCommand` and
  builds the chosen substrate's publisher per click, so the choice is no longer fixed at startup.
- **A comment.** A comment is distributed as it is posted, so it gets no separate button. Instead World View's three
  comment forms (My Shared World and both World Encounter panels) get the Repository's network choice
  (`CommentaryDistributionPicker`) and now travel like Repository comments: saved through the session first, then
  announced to peers and the chosen network by `PublicationCommentaryDistributor`, which `ui/main.js` now builds and
  shares with the Repository's `addPublicationCommentaryCommand`.
- Publishing still never distributes by itself: every one of these is a separate click.
- Tests: `tests/AttributionPostPublishDistribution.test.js`, `tests/WorldViewCommentaryDistribution.test.js`, and
  `tests/PlaceNamingClaimPublicationAction.test.js` rewritten to drive the real `usePlaceNamingPanel()`. Older tests
  that pulled `ui/main.js`'s comment wrapper or EditorView's distribution block out of the source now run the real
  modules.

## Internationalization: French (unnumbered, 2026-10-02)

The sixth translation. ForkBuild can now be shown in French (Français), chosen on the Language page or picked
automatically for any browser set to French (`fr`, `fr-FR`, `fr-CA`, `fr-BE`, `fr-CH` …).

- `ui/i18n/messages/fr.js` translates all 3,642 messages, in the same order and groups as English. It uses the formal
  "vous", infinitives for buttons, « … » around quoted titles, the typographic apostrophe, and French spacing: a
  no-break space inside « » and before `:` and `%`, a narrow one before `;`, `?` and `!`. It keeps network and product
  names and the protocol words French developers use as they are (Snapshot, endpoint, hash). The words it uses for
  ForkBuild's own ideas are listed in `docs/Translating.md`, "French".
- French is the first shipped language with a third plural form, `many`, for round millions ("1 000 000 de briques");
  the brick-count messages give it, and the rest fall back to `other`, as `Translator` already did. `one` covers 0 too.
  Numbers follow `fr` (`3,2 km`, `12 000`).
- The user guide and `Privacy.md` are translated in `docs/user/fr/`; `scripts/check-doc-translations.mjs` knows the
  language and its out-of-date banner.
- `tests/I18n.test.js` used French as its example of a language ForkBuild doesn't ship; it now uses Korean.
- Tests: `tests/FrenchLocale.test.js` (complete, chosen from French browsers in France, Canada, Belgium and
  Switzerland, plural forms including zero and a million, a resident's sentence with a decimal comma and guillemets,
  undo labels with French digit grouping, a fork's title, compass points, and French typography throughout).

## Internationalization: Korean (unnumbered, 2026-10-02)

The seventh translation. ForkBuild can now be shown in Korean (한국어), chosen on the Language page or picked
automatically for any browser set to Korean (`ko`, `ko-KR`, `ko-KP`).

- `ui/i18n/messages/ko.js` translates all 3,642 messages, in the same order and groups as English. It uses the polite
  합니다/하세요 style, noun phrases for buttons, “ … ” around quoted titles, and 님 after another person's name. It keeps
  network and product names in Latin letters and protocol words as the usual loanwords (스냅샷, 해시, 엔드포인트). The
  words it uses for ForkBuild's own ideas are listed in `docs/Translating.md`, "Korean".
- Korean has one plural form, so messages give `other` with a counter (`블록 {count}개`), plus `=1` for the undo labels
  that drop the number in English. A particle after a placeholder is written in both forms (`{name}을(를)`), since its
  form depends on the name. A resident names the place first ("북쪽으로 약 3.2km 떨어진 곳에 …"). Numbers follow `ko`
  (`3.2km`, `12,000`).
- The user guide and `Privacy.md` are translated in `docs/user/ko/`; `scripts/check-doc-translations.mjs` knows the
  language and its out-of-date banner, and every Getting Started page now lists Korean among the languages.
- `tests/I18n.test.js` used Korean as its example of a language ForkBuild doesn't ship; it now uses Thai.
- Tests: `tests/KoreanLocale.test.js` (complete, chosen from Korean browsers, the single plural form with the exact form
  for one brick, undo labels with Korean digit grouping and the verb last, a resident's sentence, a fork's title, a name
  with 님, compass points with 쪽, and no plain ASCII quotes).

## Daily visitor count (unnumbered, 2026-10-02)

ForkBuild had no way to know how many people use it: GitHub Pages reports no visitor numbers. The official site now
counts visitors once a day with GoatCounter, in the least revealing way that still gives a daily number, and says so
on the privacy page instead of "no analytics".

- `core/app/VisitorCount.js` decides whether to count: only on the official origin (`https://bowo-prasetyo.github.io`, so
  copies hosted elsewhere and `localhost` never count), only when this browser hasn't turned it off, never when the
  browser sends Global Privacy Control or Do Not Track, and at most once per calendar day on the device. The hit is
  one image request to `forkbuild.goatcounter.com/count` with a fixed path (`/`) and a cache-buster, no referrer and
  no cookie: no page, document, identity or stored data is sent.
- `application/settings/CountDailyVisit.js` records the day, then sends the hit; any failure is swallowed so the
  counter can't stop the app opening. `ui/start.js` calls it once at startup, as an `<img>` with
  `referrerPolicy = 'no-referrer'`; no script from another origin is loaded, and `index.html`'s Content Security
  Policy allows only that one image origin beyond its own (`img-src`).
- `application/settings/VisitorCountSettingsStore.js` keeps the choice and the last day counted, in this browser only.
  **Your Data → Daily visitor count** (`ui/components/VisitorCountSetting.js`) turns it off or on, saved at once; with
  Global Privacy Control or Do Not Track the switch is shown off and locked, saying why. It links to the public
  dashboard (<https://forkbuild.goatcounter.com/>) and the privacy page in the language being shown.
- `docs/Privacy.md` gains a "Visitor count" section (what GoatCounter receives and keeps, when nothing is sent, how to
  count a self-hosted copy) and a row in the server table; its translations, `docs/user/13-YourData.md` and its
  translations, the README and `docs/Deployment.md` follow. The new messages are translated into every shipped
  language.
- Tests: `tests/VisitorCount.test.js` (defaults and lenient reading, the privacy signals, the hit carrying only a fixed
  path, once a day across reloads and again the next day, never from other origins or when turned off or signalled,
  none of which uses up the day, and storage or send failures never escaping) and
  `tests/VisitorCountSettingBrowser.test.js` (the switch saves as it changes, shows a saved choice, is locked off by
  either signal, and links to the dashboard and privacy page); `tests/ContentSecurityPolicy.test.js` pins `img-src`.

## Sea terrain (unnumbered, 2026-10-02)

World View had lakes and rivers but no sea. It now has open sea, generated like every other terrain layer: a pure
function of the world seed and world coordinates, never stored.

- `core/nature/TerrainHeightField.js` gains `seaBasinAt(seed, x, z)`, a very slow noise field (1/2400) that eases from 0 on
  land to 1 over open sea across a continental shelf. `terrainHeightAt()` subtracts `seaBasinAt() * SEA_BASIN_DEPTH`
  (14, deep enough that full-depth sea never breaks the surface). No basin forms within 900 units of the origin, fading
  in by 1600, so the land under existing structures is unchanged. `TERRAIN_HEIGHT_BOUND` stays the land bound, so
  `WATER_LEVEL` and `HIGHLAND_ELEVATION` do not move; the new `TERRAIN_DEPTH_BOUND` names the deepest sea floor.
- `core/nature/Hydrology.js` gains `HYDROLOGY_FEATURE.SEA`: water whose ground lies at least `SEA_BASIN_MIN` (0.25) into a
  basin; every other water is still `LAKE`. Sea and lake share one water line. `waterSurfaceColorAt()` eases from the
  lake tone to the deeper `SEA_SURFACE_COLOR` across the shelf, and `renderer/WaterTileMesh.js` now colors water per
  vertex so a coast shows no seam.
- The location description says "sea" (`hydrologyFeature.sea`, translated into every shipped language). Avatars wade
  the shallows and are stopped by deep sea through the existing water-depth rule; nothing else changes.
- Tests: `tests/SeaTerrain.test.js` (purity and range, a dry origin, SEA exactly where basin water is, no island in
  open sea, a smooth descent, colors and description). `tests/Hydrology.test.js` and `tests/WorldGroundTerrain.test.js`
  allow for the fourth feature and the deeper floor; `tests/AvatarVehicleMovementControllerIntegration.test.js` moves
  a far-away on-foot fixture off what is now sea.

## Wading stops at the neck (unnumbered, 2026-10-02)

An avatar used to keep wading until the water reached the top of its head: `DEFAULT_MAX_WALKING_DEPTH` was
`AVATAR_COLLISION_HEIGHT` (1.8). It now stops at neck depth, so its head always stays above water.

- `core/avatar/AvatarWaterWalkability.js` adds `AVATAR_NECK_HEIGHT` (1.5, about 83% of the avatar's 1.8 height, leaving the
  0.3-unit head clear) and makes it `DEFAULT_MAX_WALKING_DEPTH`. Exactly 1.5 so a depth computed from the water line
  lands on the limit without floating-point drift. The speed curve is unchanged in shape, so wading now slows to a
  stop over 1.5 units instead of 1.8, and the wading render (feet on the lakebed) follows the same limit through
  `application/world/RenderWorldViewUseCase.js`. Lakes and the sea behave alike; rivers are unaffected.
- `docs/user/03-WorldView.md` and its seven translations say how deep an avatar can wade.
- Tests: `tests/AvatarShallowWaterTraversal.test.js` checks the limit is neck height, between shoulders and chin, and
  that water over the face blocks a step; its synthetic underwater shelf now scales with the limit, and its real-lake
  "comfortably shallow" fixture walks a shorter way in so it stays under the lower limit.

## Swimming, diving and underwater life (unnumbered, 2026-10-02)

An avatar used to stop wading once the water reached its neck. It now swims in water deeper than half its height,
can dive, and holds its breath under water; the water has fish and seaweed to dive for; and vehicles stop at the
waterline.

- `core/avatar/AvatarSwimming.js` holds the pure rules: `AVATAR_SWIM_DEPTH` (half of `AVATAR_COLLISION_HEIGHT`), the floating
  height (feet 1.4 below the surface, mouth above it), `deriveAvatarSwimMode()` (NONE / SURFACE / DIVING from a
  position and a water surface), `stepSwimFeetHeight()` (Space rises, C dives, no input drifts up, out of air rises
  regardless) and `stepAvatarBreath()` (150 s of air, refilled in 5 s; out of air, the avatar is pushed up and held at
  the surface until its breath is full). Swimming moves at the speed of wading at swim depth, so stepping off the
  shelf never jolts the pace.
- `application/avatar/AvatarMovementController.js` swims instead of walking where the water is deeper than swim depth
  over whatever the avatar would stand on, skipping the slope and step constraints, and carries a swimmer's world
  height from column to column. `AvatarWaterConstraint` no longer blocks; it supplies depth, the surface and terrain
  height. Falling or jumping into deep water lands on the surface. `swimState()` exposes the mode and air.
- Swimming is derived from the position, never sent: presence keeps its wire shape and `animation` values, so peers
  pose remote swimmers through `RenderWorldViewUseCase` (`AvatarVisual#setSwimMode()`, swim poses with a hip pitch in
  `core/avatar/AvatarPoseOffsets.js`). Avatars on foot are now lifted by the terrain alone at any depth; residents and
  released animals keep `withGroundElevation()`'s surface floor.
- Camera perspectives are framed from the avatar's real height (terrain added), so first person sees the world above
  the water while floating and below it once diving. `core/nature/UnderwaterView.js` tells the renderer when the camera is
  under a lake or the sea; it then uses a blue-green background and fog (deeper blue at sea). Water tiles gain a
  back-face-only underside so the surface reads as bright daylight from below.
- `core/nature/UnderwaterLifeField.js` places seaweed on lake and sea beds and fish schools where the water is deep over the
  school's whole circle, deterministically from the seed; `renderer/UnderwaterLifeTileMesh.js` streams them as a fifth
  tile layer, swaying the seaweed and moving the fish every frame.
- Vehicles: `core/vehicles/VehicleWaterline.js` and `application/avatar/VehicleWaterConstraint.js` stop bicycles, motorcycles and
  cars at 0.3 units of water (they can always drive out toward shallower water). A drone's floor over water is the
  surface, so it flies over lakes and the sea and can be landed on the water; getting off there leaves the avatar
  floating. Wheeled vehicles can't be deployed in water.
- UI: an **Air** meter (`ui/components/BreathMeter.js`) while diving and until the breath refills; on touch screens a
  **Dive** button and **Swim Up** in place of **Jump**; the keyboard hint mentions Space and C. Sounds: strokes at the
  surface splash, divers are silent. New messages in all eight languages.
- Docs: the World View, Avatars & Presence and Controls guides (and their seven translations), `docs/Architecture.md`
  and `docs/Protocol.md` (presence `position.y` above the bed while swimming; older clients draw such an avatar above
  the water).
- Tests: `tests/AvatarSwimming.test.js` covers the rules, swimming and diving through the controller, running out of
  air, jumping in, sloping beds, poses, sounds, vehicles at the waterline and a drone over the sea, the underwater view
  and underwater life. `tests/AvatarShallowWaterTraversal.test.js` keeps its wading checks and now expects the avatar
  to swim on past a drop-off instead of being blocked. Two steering test fixtures that sat at sea move to dry land.

## Swimming works in the app (unnumbered, 2026-10-02)

Swimming never switched on in World View: `AvatarMovementController` only treated a null movement capability as on
foot, but the session sets the WALK capability every frame while nothing is ridden, so Space jumped and C did
nothing in deep water. It now asks `movementCapability() === WALK`. `tests/AvatarSwimmingSession.test.js` swims,
dives and rises through a real `WorldNavigationSession`, wired as the app wires it.

## Riders face their vehicle (unnumbered, 2026-10-02)

A rider and its vehicle could point different ways. The ←/→ steering pulse turned only the vehicle, and after a
pulse the steering intent stayed NONE, so from then on A/D turned only the rider while the vehicle drove straight.
The vehicle's heading was also re-derived from its displacement, so reversing spun it 180° under a rider still facing
forward, and sliding along a wall or coasting skewed it. `AvatarVehicleMovementController#tick()` now keeps one
facing for both: a new ride starts from the vehicle's heading, A/D and steering pulses turn the vehicle, which takes
the facing it was driven along on a tick it really moved, and the returned `rotationY` is always that heading. A
stopped or blocked vehicle doesn't turn, so a rider can no longer spin on the spot; reversing and sliding move the
vehicle without turning it. `renderer/RemoteRiderVehicles.js` draws another player's vehicle facing that rider's
facing instead of guessing from movement. `core/vehicles/VehicleMovementHeading.js` stays only as the reference for the
degrees convention.

## Left and right turns go the right way (unnumbered, 2026-10-02)

D turned the avatar left and A turned it right, and the ←/→ steering pulses (and the touch pad's ↶/↷) were swapped
the same way. `rotationY` grows from +Z toward +X, and with the camera behind the avatar (`core/avatar/CameraPerspective.js`)
+X is on the screen's left, but a right turn added to it. `core/avatar/AvatarMovementSimulation.js` now subtracts for a right
turn (`RIGHT_TURN_SIGN`), on foot and riding, and `resolveVehicleMovementDirectionFromSteering()` turns RIGHT by
-45° and LEFT by +45°; the keys, the touch joystick and the touch buttons all go through these two. New
`tests/TurnDirectionOnScreen.test.js` projects each turn through a real Three.js camera framed by
`computeCameraFraming()`, in third and first person, and checks it lands on the side of the screen it names; the
steering tests that asserted the old direction are mirrored.

## East is on your right (unnumbered, 2026-10-02)

The compass, the world map and every spoken direction were mirrored: facing North, East was on your left. They
treated the facing yaw (0° = +Z, growing toward +X) as a compass bearing, but +X is on the left of someone facing +Z,
so a yaw grows anticlockwise. `core/world/CompassHeading.js` now converts with `compassBearingFromYaw()` (360° − yaw), so
North stays +Z and East is −X; `computeCompassHeading()` adds `bearing`, which the compass needle and number show,
while `degrees` stays the raw yaw that spatial presence carries and saved visits store, so nothing on the wire
changes. New `compassLabelBetween()` names the direction between two points for place navigation, residents and
the Nearby lists (`directionLabelBetween()`, `WorldSpatialContext#directionLabel()`). `core/world/WorldMapProjection.js`
draws −X (East) on the right, so the map is the World seen from above rather than its mirror. New
`tests/CompassDirectionOnScreen.test.js` starts from a real Three.js camera behind the avatar and checks the
compass, the map and spoken directions all agree with it.

## Wheels roll the way the vehicle goes (unnumbered, 2026-10-02)

Every bicycle, motorcycle and car wheel stood sideways, so vehicles drove perpendicular to their tyres. Each model
faces local +X, and a `TorusGeometry` is built in its XY plane with its axle along Z, which is already an upright wheel
rolling along X; the wheel builders in `renderer/VehicleRenderer.js` turned it a further quarter turn around Y,
believing the torus lay flat. That rotation is gone. New `tests/VehicleWheelAlignment.test.js` draws each wheeled
vehicle through `VehicleVisual` at several headings and checks every wheel is upright with its axle across the
direction of travel, and the body faces that way too.

## Explore lands on the World you asked for (unnumbered, 2026-10-03)

Exploring a World you had visited before could show nothing: a 1:6 Great Pyramid opened with "Camera: World ·
Editing: None", Home went to a neighbouring build, and selecting the pyramid's bricks jumped the camera away again.
World View saves the camera framing of the World it is leaving only once the active document has changed, and by then
the camera has already moved on, to the next World (Search → Focus) or so far that the World streamed out. That
framing was stored as the old World's, so the next visit restored a camera somewhere else; the World never streamed
in, or streamed back out, and a neighbour became active instead. `noteWorldExperienceCamera()` now remembers the
framing on every refresh while the camera is within the streaming radius of the World, and `saveWorldExperience()`
saves that one once the camera has left (or keeps the previous framing). `restoreWorldExperience()` ignores a stored
framing away from the World, which also repairs framings saved before this fix, and re-applies a stored Camera
Perspective only while the avatar stands at the World. The header no longer keeps the last World's title while no
World is active. New `tests/WorldExperienceFramingStaysAtItsWorld.test.js`.

## A link shows the build where its publisher placed it (unnumbered, 2026-10-03)

Opening a Publication's link (`#/view/steem|ar|ipfs/…`) in another browser showed the build at a stand-in position,
by the water rather than where its publisher put it, and its panel read "Placements (0)". The publisher's signed
placement travels beside the Snapshot announcement, and `OpenPublicationLink` already downloaded those announcements
to find the build, but never adopted the placement; World View only adopts one for Snapshots it finds near the
viewer, and the link had put the camera at the stand-in position instead. The link now adopts the publisher's signed
placement (new `application/placement/LinkedPublisherPlacement.js`, through `AdoptPublisherPlacementUseCase`: only
the publisher's own signature, newest revision wins), and while the device holds none it searches the announcements
for one even when the build is already here, so devices that opened the link before this fix pick it up too. New
cases in `tests/SteemPublicationLink.test.js`.

## The Editor's Distribute announces the publisher's placement (unnumbered, 2026-10-03)

A build distributed with the Distribute offered right after publishing in the Editor still opened on other devices at
its stand-in position with "Placements (0)", even after links began adopting placements: the Editor's Snapshot
distribution (`ui/views/editorView/usePostPublishDistribution.js`) announced the Snapshot without the publisher's
signed placement that publishing had just made, so there was nothing to adopt. It now looks the placement up with
`publisherPlacementClaimLookup`, as the Publications page and World View do, and announces `publicationId`,
`claimedPosition` and `placementRecord` beside the Snapshot, for Arweave, IPFS and Steem storage and for remote
pinning alike. New `tests/EditorSnapshotDistributionCarriesPlacement.test.js`.

## Steem notices get their picture again, through the rendezvous worker (unnumbered, 2026-10-03)

Steem notices for Signed Claims went out without the build's picture from 2026-09-29 on, with only a console warning.
steemitimages.com deployed a new version that day and has since answered uploads without CORS headers, so the
browser blocks the response on any other site ("Failed to fetch"); Keychain still signed, and drawing the thumbnail
still worked. The rendezvous worker gained `POST /steem-image/<account>/<signature>`
(`handleSteemImageUpload()`), which forwards the signed multipart upload unchanged to steemitimages.com and returns
its answer with CORS headers; it keeps no state, needs no Durable Object, accepts images up to 1 MB from
`ALLOWED_ORIGINS` only, and the host still verifies the signature. `uploadSteemImage()` tries the host first and,
when the browser can't reach it, sends the same signed image through `relay` (`DEFAULT_STEEM_IMAGE_RELAY`); it
resolves with `via: 'host' | 'relay'`. The image upload check on `content-check.html` uses the relay for
steemitimages.com and says when it did. A notice that still goes without its picture now says so, with the reason, in
both Distribute dialogs and on the Publications page: `createSteemPublicationNoticeDescriber()` takes
`onPictureMissing`, `ui/main/composeWorldDiscovery.js` keeps the latest problem in `steemNoticePictureProblem`, and
`describeSteemNoticePictureProblem()` words it (`steemUpload.noPicture`, in every locale). The relay needs the worker
redeployed (`wrangler deploy`). New cases in `server/rendezvous-worker/worker.test.js`,
`tests/SteemImageUpload.test.js` and `tests/SteemPublicationNotice.test.js`.

## Timber framing bricks, and the slope drawn as a wedge (unnumbered, 2026-10-04)

Building a German half-timbered house showed what the core bricks lacked. Bricks only turn about the vertical axis,
so nothing could lean: diagonal braces had to be faked from overlapping trims. The only thin upright was the round
column, and `core:slope_45` was drawn as a plain cube (`boxGeometry` in `renderer/ThreeBrickFactory.js`), although
`core/building/WalkableSurface.js` has always let an avatar walk up it as a ramp. The slope is now a wedge
(`wedgeGeometry()`), rising along its local +X like the stair and like the walked surface, so what is drawn is what
is walked on. Two primitives join `CoreLibrary`: `core:post`, a square 0.25 × 3 × 0.25 upright (column category), and
`core:brace_2x2`, a 0.25-thick bar corner to corner across a 2 × 2 panel (beam category, `braceGeometry()`). A brace
turned 180° gives the other diagonal, so a pair makes a cross. Both are named in every locale. A build that uses them
can't be drawn by an older copy of the app, as with any new brick; existing builds are unchanged apart from slopes
now showing as wedges.

The Village library's slope roofs had been laid out while the slope looked like a cube, so their rotations never
showed and several would have come out wrong as wedges. Cottage and Small Chapel now rise toward the ridge (rotations
0 and 180 instead of 90 and 270). Tool Shed and Stable now have one continuous pitch from the open front to the back
wall, each row back a step higher on cubes in the roof's color, instead of rows of separate ramps (a sawtooth). Dock
gains X-braces between its stilts and two posts under the far end of the plank, so every core brick is still used
somewhere in the library. New `tests/TimberBricksAndWedgeSlope.test.js`: the drawn wedge meets a downward ray at the
walked height at every rotation, the brace and its 180° turn cover opposite diagonals, and the Village roofs climb
without dropping or stepping.
## The Repository finds what others distributed (unnumbered, 2026-10-04)

A World distributed on Nostr, Arweave or Steem never reached anyone else's Repository: the Repository listed this
device's publications and the decentralized ones something else had already admitted (Share with Peers, a link,
World Encounters, the Publications page), and nothing searched the substrates for it. Someone who distributes a World
means it to be found, so opening the Repository (or an author's page) now searches every substrate's announcements
under the shared Publication tag, `forkbuild-publication`, and admits what verifies. New
`application/publication/RepositoryNetworkDiscovery.js` reads `searchEnvelopes()` from the Nostr relay set, the
Arweave GraphQL query and Steem (`SteemPublicationDiscoveryQueryService#searchEnvelopes()`, new). It fetches each new
record through the World Encounter material sources and admits it only when the composed verifier returns VERIFIED
and it is exactly the Publication announced, the bar `VerifyClaimedBuildPublication.js` already holds. Admitted
Publications go to the shared discovery provider and the durable admission log, so they stay after a reload. Each
run checks at most 20 new records, a refused record is not fetched again, an unavailable one is retried, and a
Publication the device already lists is never fetched. The catalog says what it is doing and found, with
**Check again** (`ui/components/publicationCatalog/useRepositoryNetworkDiscovery.js`). A found Publication has no
build on the device yet, so its Explore opens its signed record's link view (`#/view/ar|steem|ipfs/…`), which fetches
and checks the build and then opens World View; where each record was read is kept by new
`application/publication/NetworkPublicationLocatorStore.js`. Opening a link no longer lists a Publication the
Repository already has a second time. New `tests/RepositoryNetworkDiscovery.test.js`; two older tests that read
`PublicationCatalog.js`'s source for the Explore route now check `exploreRouteFor()` instead.

## Shared with you names each World (unnumbered, 2026-10-04)

**Shared with you lists each World by its title.** Reported from a Repository showing eighteen identical rows, "A World
shared by …G4u2HmQ2JN6KbN", with nothing to choose by: a share's envelope (`core/publication/DecentralizedPublication.js`) carried
only a content reference, and the title lives in the Publication, which arrives only on Retrieve, from a sharer who
must be connected.

- `DecentralizedPublication` takes an optional `contentTitle`, in its signed payload only when present, so envelopes
  signed before it still verify. `normalizeContentTitle()` gives its one canonical form (control characters and
  bidirectional overrides removed, whitespace collapsed, at most 120 characters); the validator accepts only that form.
  `PublicationResolver#publish()` takes it.
- `SharePublicationWithPeersUseCase` signs the World's title into the share. Sharing a World again that was shared
  under an untitled envelope makes a titled one; the titled one is reused from then on.
- `RetrieveSharedPublicationUseCase#listPending()` returns each share's `title`, and lists the envelopes one sharer
  made for the same bytes as one entry (the newest titled one). `retrieve()` refuses, adding nothing, a World whose
  Publication's title is not the one its envelope announced, so a stranger can't bait a Retrieve with a false title.
  The automatic path for Friends and Known Peers goes through the same check.
- `SharedWithYouPanel` shows the title, with "shared by …" under it, and keeps "A World shared by …" for an untitled
  share. Long titles wrap. New `sharedWithYouPanel.sharedByLine` in every locale.
- Principle "A Share Names Its World, And Must Be That World" in `docs/principles/publication.md`.
- Tests: `tests/SharePublicationWithPeers.test.js` (the title listed before retrieval; canonical form; a changed or
  removed title breaking the signature; an untitled envelope still verifying; sharing again after an untitled share,
  listed once and settled by one Retrieve; a false title refused on retrieval, which fails the test when the check is
  removed). `index.html`'s module preload hints regenerated.

## Joining a lobby connects Known Peers, as Be Discoverable does (unnumbered, 2026-10-04)

**Joining a lobby now gives Known Peers one automatic connection attempt.** Reported from two friends who joined a
lobby together and still had to click Connect: joining makes a device discoverable through
`PeerSessionManager#publishSelf()` directly, so `FindPeerUseCase#onPublished()`, the signal on which
`AutoConnectKnownPeersUseCase` makes its Be Discoverable pass, never fired. Joining a lobby says the same "I am
reachable now", and is also one click.

- `PublicLobbyUseCase#onJoined()` fires once after each successful `join()`. Renewing a card and replacing a spent
  offer never fire it, so staying in a lobby never turns into a polling loop of Known Peer lookups.
- `AutoConnectKnownPeersUseCase` takes an optional `publicLobbyUseCase` and makes one pass on each join.
  `ui/main/composeIdentityAndPeers.js` now builds it after the lobby use case to pass it in.
- The pass looks Known Peers up by identity and never reads the lobby listing, so "seeing someone in the lobby never
  connects to them on its own" still holds for strangers. A Known Peer is reached wherever they are discoverable, in
  the same lobby, another one, or through Be Discoverable.
- User guide "Reconnecting" and the lobby's Connect bullet updated in every language; `docs/Architecture.md`'s
  "Public lobby" updated.
- Tests in `tests/PublicLobby.test.js`: a join is announced once, not on renewal, a replaced offer, a refused join
  or after unsubscribing (fails when the announcement is removed); over real WebRTC, joining a lobby connects Alice
  to Bob, a discoverable Known Peer in another lobby, while Carol, a stranger in Alice's lobby, stays unconnected.

## Bricks collide and are walked on where they are drawn, turned (unnumbered, 2026-10-04)

Avatar collision and flat walking surfaces ignored `Brick.rotation`: every brick was its unturned box. A wall built
from `core:wall_1x3` segments turned to run along Z therefore blocked as a row of 1 × 0.25 slabs across X, with 0.75
gaps between them that the 0.7-wide avatar walked straight through, and the same segments stuck 0.5 into the room
on either side. A turned door leaf blocked a doorway it was drawn beside, and a turned floor plate was walked on
where it wasn't drawn, so an avatar fell through floors that looked solid. Found by walking a half-timbered house
built with the app's own movement code. `core/avatar/AvatarCollision.js#brickAabb()` now takes the rotation (new
`footprintHalfExtents()`): a quarter turn swaps width and depth exactly, any other angle gets the box enclosing the
turned footprint. `AvatarMovementConstraint` passes `brick.rotation` for building bricks and `brick.rotation +
placement.rotation` for bricks of placed Structures, and `core/building/WalkableSurface.js`'s flat surfaces use the turned box
at quarter turns and the exact turned rectangle at other angles, as stairs and slopes already did. The principle
"Start Simple: A Box Is A Good Enough Capsule" is updated to match. Editor bounds (selection, stacking, document
bounds) are unchanged. New `tests/RotatedBrickCollision.test.js`.

## Unpublishing keeps a distributed World off the Repository (unnumbered, 2026-10-04)

**A Publication unpublished on this device no longer comes back from the networks.** Reported after unpublishing a
World already distributed to Steem: it left the Repository, then reappeared as "1 new creation found on the
networks". Unpublish only removes the local record, while the signed record stays announced and validly signed on
Nostr, Arweave or Steem for good, so Repository network discovery's `isKnown` no longer recognised the id and
admitted it again like anyone else's World.

- New `publisher/UnpublishedPublicationLog.js` (`forkbuild-unpublished-publications`): the ids this device
  unpublished. `LocalPublisherProvider#unpublish()` adds the id after removing the record and snapshot.
- `ui/main.js` composes Repository network discovery's `isKnown` to also count those ids as known, so the record is
  not even fetched. It is a per-device memory, never a tombstone: nothing is announced, other devices and people
  still find the World, and explicit actions (opening a shared link, a peer sharing it, a World Encounter) are not
  affected. Publishing again makes a new id, which the log never names.
- The log is backed up and restored with your publications (`application/backup/BackupEntryGroups.js`).
- Unpublish's confirmation now says that distributed copies stay on the networks, where other people can still find
  them, and that this device won't list them again; updated in every language. User guide (World View's My Shared
  World, FAQ "Can I unpublish something?", Distribution), `docs/Architecture.md` and `docs/Privacy.md` updated.
- A World unpublished before this change, and already found again, stays listed: the log only covers unpublishes
  made from now on.
- Tests: new `tests/UnpublishedPublicationLog.test.js` (the log keeps each id once and ignores malformed entries;
  unpublish records the id, publishing again doesn't inherit it; with `isKnown` composed as `ui/main.js` does, a
  still-announced signed copy is neither fetched nor admitted, while without the log it is admitted, which fails the
  test when the log is removed; the log is in the publications backup group);
  `tests/WorldViewPanelLayoutBrowser.test.js` checks the new confirmation. The confirmation names no network, as
  the panel's template never does. `index.html`'s module preload hints regenerated.

## Blurt joins as a substrate, posted from each person's own account (unnumbered, 2026-10-04)

**Blurt is a fifth decentralized substrate, Experimental, for all three roles: Announcement/Discovery, Content and
Proof/Anchoring.** Blurt forked from Steem in 2020 and has no downvotes, which removes the reason Steem posts decline
their payout and go through `@forkbuild`'s monthly threads. So on Blurt there is no ForkBuild account: each person
posts from their own account, as top-level posts in the `forkbuild` category that keep their payout and earn BLURT
when upvoted. The design is docs/Protocol.md, "Proposed: Blurt Substrate", checked against Blurt's own source.

- **One Distribute, one post.** The chain accepts one top-level post per account every five minutes, and Distribute
  makes up to four posts (Snapshot data, its announcement, the Signed Claim, the Publication's announcement). The
  poster (`application/blurt/BlurtPoster.js`) makes one build post and, for 30 minutes, adds later announcements
  and anchors to it by editing it (edits aren't held to the interval), while stored content goes in replies under
  it. The post's body shows the build's card and lists what it carries. A full post (16 announcements or anchors, or
  56 KiB) starts a new one, after the interval if needed, and the dialogs say when a post is waiting.
- **Reading by tag and by author.** Readers list `forkbuild-<family>` with `get_discussions_by_created`. Blurt's tags
  plugin drops a post from its tag index when it pays out, after seven days, so readers also read the post histories
  (`get_discussions_by_author_before_date`) of followed accounts (Network Settings → Blurt) and of every account the
  device has seen post under the tag (`blurt-known-authors`).
- **The announcement post is the anchor.** A post whose metadata carries a Snapshot's content hash (its announcement,
  its stored data, or an explicit anchor) commits to it, so anchoring a build already distributed on Blurt reuses
  that transaction and posts nothing (`blurt-post-record:`). Otherwise the hash is added to the build post. Batches
  are one `forkbuild-anchor` custom_json, as on Steem. Verification, finality and kept block evidence work as for
  Steem.
- **Fees.** Every Blurt transaction burns `operation_flat_fee` per operation plus `bandwidth_kbytes_fee` per KiB.
  `core/networks/BlurtFees.js` computes it exactly from the packed transaction, and the content store refuses before posting
  when the account's balance is short. In the tests the estimate equals what the fake chain charges.
- **Shared with Steem.** Steem's binary serialization and block evidence became `core/networks/GrapheneBinary.js` and
  `core/networks/GrapheneBlockEvidence.js`, with Steem's and Blurt's operation tables on top (Blurt renumbers its
  operations). `core/networks/BlurtBinary.js` matches `@beblurt/dblurt` 0.17.0 byte for byte; the test keeps its transaction
  ids. Blurt Keychain (and WhaleVault) offers Steem Keychain's interface, so signing and the image upload reuse
  `steem/` with Blurt's names. Content encoding, part splitting and decoding reuse Steem's.
- **In the app.** Blurt appears wherever Steem does: the Distribute dialogs, the Publications page, the comment and
  place naming pickers, the Announcement/Discovery and Proof/Anchoring settings, a new Network Settings → Blurt page
  (`ui/views/BlurtSettingsView.js`), links (`#/view/blurt/<author>/<permlink>`), the background announcement sync and
  backups. All new text is translated into every language. User guides (Network Settings, Evidence & Storage,
  Distribution and the pages that list the networks), `docs/Architecture.md` and `docs/Privacy.md` updated; the
  translated user guides are marked out of date until they catch up. `scripts/check-network-defaults.mjs` checks the
  default Blurt nodes.
- **Not yet tried** against a live Blurt node or a real Blurt Keychain; neither is reachable from the development
  environment. The default nodes (`rpc.blurt.blog`, `rpc.beblurt.com`) and image host (`images.blurt.blog`) need
  checking from a browser.
- Tests: new `tests/BlurtPoster.test.js`, `BlurtDiscoveryReader.test.js`, `BlurtContentStore.test.js`,
  `BlurtAnchoring.test.js` and `BlurtSettings.test.js`, over `tests/support/FakeBlurtChain.js`, a fake chain with
  real block hashes and signatures that enforces Blurt's posting intervals, edits and fees and lists posts by tag and
  author. Tests that pin the list of networks now include Blurt. `index.html`'s module preload hints regenerated.

## Blurt posts are read through Nexus, which keeps them after payout (unnumbered, 2026-10-05)

Blurt readers found posts by tag only for their first 7 days: the chain's tags plugin, inherited from Steem, drops a
post from its tag index when it pays out, and readers made up for it by reading the histories of known and followed
authors. A fresh device therefore saw only last week's builds unless someone was followed.

- Readers now ask Nexus first (`blurt/nexus-go`, Blurt's indexer in the role Hivemind plays on Hive):
  `bridge.get_ranked_posts` sorted by `created` with the family's tag. Its source shows it matches every top-level
  post carrying the tag, paid out or not, and pages to older posts. When a node answers, nothing else is read; a node
  without `bridge` is skipped for the next (`callAnyNode()` in `blurt/BlurtRpcClient.js`), and with none the reader
  falls back to the tag listing and authors' histories as before.
- Nexus returns `json_metadata` parsed and leaves a top-level post's parent empty; the reader takes `depth` and
  `category` instead.
- `scripts/check-network-defaults.mjs` now pages each default Blurt node's Nexus listing until it finds a paid-out
  post, which shows that node keeps them. Not yet run: the development environment can't reach Blurt nodes.
- docs/Protocol.md ("Proposed: Blurt Substrate", "Reading") and the Network Settings guide updated.
- Tests: `tests/BlurtDiscoveryReader.test.js` reads 150 paid-out posts through a fake Nexus across pages with no
  account followed and no other source read, and skips a node without Nexus for one with it;
  `tests/support/FakeBlurtChain.js` answers `bridge.get_ranked_posts` in Nexus's post shape.

## Blurt settings drop the followed accounts and the first month (unnumbered, 2026-10-05)

A query from a browser confirmed what Nexus's source showed: `bridge.get_ranked_posts` sorted by `created` under a tag
returns paid-out posts on both default nodes, `https://rpc.blurt.blog` and `https://rpc.beblurt.com` (and on
`https://rpc.drakernoise.com`), each reaching a post over a week old within 700 posts. Nexus finds every build post
without following anyone, so the two settings that only served the fallback are gone.

- Network Settings → Blurt keeps only the API nodes. **Accounts to follow** and **First month to read** are removed,
  with their messages in every language; the page's introduction now says posts are read through Nexus.
- `BlurtReadingConfiguration` holds only `apiNodes`; a configuration saved with the old fields still reads, keeping its
  nodes. The reader's earliest month is fixed at `2026-10` (`BLURT_EARLIEST_PERIOD`), when ForkBuild first posted on
  Blurt, and its fallback reads the histories of the accounts this device has seen post.
- docs/Protocol.md ("Proposed: Blurt Substrate", "Reading"), docs/Architecture.md and the Network Settings guide
  updated.
- Tests: `tests/BlurtSettings.test.js` reads an older saved configuration; `tests/BlurtDiscoveryReader.test.js` reads
  remembered authors' histories in the fallback.

## Blurt pictures go through the rendezvous worker's relay (unnumbered, 2026-10-05)

The first real Signed Claim distributed on Blurt was posted without its picture: the browser's upload to
`images.blurt.blog` failed with "Failed to fetch", as Steem's did once steemitimages.com stopped sending CORS headers.
Blurt had no relay to fall back on.

- The rendezvous worker gains `POST /blurt-image/<account>/<signature>`, the `/steem-image` relay pointed at
  `https://images.blurt.blog` (`BLURT_IMAGE_HOST` names another). Both routes share one handler, checks and limits
  (`LIMITS.maxImageBytes`, `LIMITS.imageTimeoutMs`, renamed from the Steem-only names). The worker must be redeployed
  (`wrangler deploy`) for the route to exist.
- `uploadBlurtImage()` (`blurt/BlurtKeychain.js`) tries the host, then `DEFAULT_BLURT_IMAGE_RELAY` when the browser
  can't reach it, as Steem's upload does.
- The same distribution also timed out because Keychain's second window (signing the picture) opened behind the
  browser; the Blurt user guide now says a Signed Claim asks for two approvals and that the second may be hidden.
  Its "Others find it" bullet now describes Nexus.
- docs/Protocol.md, docs/Privacy.md and the worker's README updated.
- Tests: `server/rendezvous-worker/worker.test.js` forwards a Blurt upload to images.blurt.blog with CORS headers,
  refuses a Steem path and another origin, and honours `BLURT_IMAGE_HOST`; `tests/BlurtImageUpload.test.js` uploads
  through the relay when the host can't be reached and names both failures when neither can.

## Blurt pictures go to img-upload.blurt.blog (unnumbered, 2026-10-05)

Blurt posts still went without their picture after the relay was deployed: `images.blurt.blog`, the host ForkBuild
uploaded to, doesn't exist (the browser couldn't resolve it, and the relay got Cloudflare's error 1016, "origin DNS
error"). It was never checked, since the development environment can't reach Blurt hosts.

- Uploads now go to `https://img-upload.blurt.blog`, blurt.blog's own `$STM_Config.upload_image` as read from its
  front end on 2026-10-05, with the same request Blurt's front end makes (`<host>/<account>/<signature>`, a `file`
  field, `{ url }` back): `DEFAULT_BLURT_IMAGE_HOST` in `blurt/BlurtKeychain.js`, and the worker's `/blurt-image`
  default host. The worker must be redeployed.
- The Blurt repository's deployment config (`SDC_UPLOAD_IMAGE_URL=https://blurt.blog/imagesup`) is out of date:
  that address answers 404, and allows only `https://blurt.blog` as an origin.
- Checked from ForkBuild's site on 2026-10-05: `img-upload.blurt.blog` accepts the upload straight from the browser
  (`via: 'host'`) and answers `{ ok, message, url }`, the picture at `https://img.blurt.blog/blurtimage/<account>/…`.
  The relay stays as the fallback for browsers that can't reach it.
- The console warning for a notice without its picture names the chain it was for, not always Steem.
- docs/Protocol.md, docs/Privacy.md (and its translations' host name) and the worker's README updated.
- Tests: `tests/BlurtImageUpload.test.js` checks the host; `server/rendezvous-worker/worker.test.js` forwards to
  `https://img-upload.blurt.blog/<account>/<signature>`.

## Descriptions may be formatted, and Blurt posts show them whole (unnumbered, 2026-10-05)

A build's description was cut to 300 characters and squashed into one line in its Blurt post, a limit inherited from
Steem's notices, which are short previews in replies. On Blurt the post is its author's own, rewarded post, and a
long description read as one block of text everywhere.

- A description may use a small part of Markdown (`core/document/DescriptionMarkup.js`): blank lines between paragraphs, a
  line break within one, `#`–`###` headings, `- ` or `* ` bullet lists, `**bold**` and `*italic*`, with `\` escaping
  a mark. Nothing else is markup; a description without any reads as before.
- The app shows the formatting in the Document Information panel and World View's location browser, through
  `ui/components/FormattedDescription.js`, which draws elements around plain text and never inserts HTML.
  Repository card snippets, the compact panel's tooltip and Steem's one-line preview show the words only
  (`descriptionPlainText()`).
- Blurt posts (`core/networks/BlurtPost.js`) show the description whole, cut with "…" only past
  `BLURT_POST_DESCRIPTION_MAX` (2,000 characters of text), since every byte costs a bandwidth fee, on every edit of
  the build post too. The formatting is written as Markdown (`###` for headings); every piece of text is made safe as
  before, through `steemNoticeClean()` and `steemNoticeEscape()`, split out of `steemNoticeText()` in
  `core/networks/SteemContentManifest.js` so text can be escaped without being trimmed. A line that would read as a numbered
  list stays text.
- The Document Properties dialog says which formatting a description can use, in every language.
- docs/Protocol.md ("Proposed: Blurt Substrate"), the Editor guide (Document Properties) and the Blurt user guide
  updated.
- Tests: `tests/DescriptionMarkup.test.js` (blocks, bold and italic, escapes, plain text);
  `tests/FormattedDescriptionBrowser.test.js` (elements, and HTML and links staying text);
  `tests/BlurtPoster.test.js` (the Markdown, safety and the cut); `tests/SteemPublicationNotice.test.js` (the
  one-line preview).

## Steem notices show the formatted description too (unnumbered, 2026-10-05)

After descriptions gained their formatting, a Signed Claim's Steem notice still showed the 300-character one-line
preview, while the same build's Blurt post showed the whole formatted description.

- The description writer moved from `core/networks/BlurtPost.js` to `core/networks/SteemContentManifest.js` as
  `steemNoticeDescription()`, and Steem's card uses it too: the description whole, with its formatting, cut with "…"
  only past `STEEM_NOTICE_DESCRIPTION_MAX`, now 2,000 characters (`BLURT_POST_DESCRIPTION_MAX` is the same limit).
  Steem charges Resource Credits rather than fees, and the reply already carries the build's data.
- docs/Protocol.md (the Steem card and the Blurt body), the Editor guide and the Steem part of the Evidence & Storage
  guide updated, in every language.
- Tests: `tests/SteemPublicationNotice.test.js` keeps a formatted description's Markdown and cuts at 2,000
  characters.

## Builds have tags, which their Blurt posts list (unnumbered, 2026-10-05)

A build post on Blurt carried only ForkBuild's own tags (`forkbuild`, `forkbuild-<family>`), so people browsing Blurt
by tag never came across builds.

- A build may have up to five tags of its own (`DocumentMetadata.tags`), saved only when it has some so older
  documents keep their content hash, kept by forks like the description, and set in Document Properties.
- `core/document/BuildTags.js` makes a tag (lowercase `a–z`, `0–9` and inner hyphens, 2 to 24 characters, starting with a
  letter, accents dropped) and refuses any starting with `forkbuild`, so none can pass as a family tag. It also
  suggests tags: the title's words, then the description's most frequent, without common words in the app's
  Latin-script languages; other scripts give none.
- When a build has no tags, Document Properties fills its Tags field with suggestions, so they are seen and kept,
  changed or cleared before anything is posted; buttons add the suggestions not yet used. The Document Information
  panel lists the tags. Text in all eight languages.
- Blurt build posts list the build's tags after ForkBuild's own, which stay first because the chain's tag listing
  (the fallback when no node serves Nexus) indexes only a post's first five. The tags come with a Signed Claim's
  card (`SteemPublicationNoticeCard.js`), so a post with only a Snapshot has none.
- docs/Protocol.md ("Proposed: Blurt Substrate"), the Editor guide and the Blurt user guide updated, in every
  language.
- Tests: `tests/BuildTags.test.js` (tags, suggestions, the metadata field, forks); `tests/BlurtPoster.test.js`
  (order, and refusing ForkBuild's own); `tests/SteemPublicationNotice.test.js` (the card carries them);
  `tests/MetadataEditorTagsBrowser.test.js` (the dialog fills, shows, adds and saves them).

## A Signed Claim's Blurt reply no longer repeats its card (unnumbered, 2026-10-05)

The reply holding a Signed Claim on Blurt showed the same card as the build post right above it, picture and whole
description included, so the description was paid for twice. That card comes from Steem, where the claim's reply
stands alone in a content thread.

- `blurtContentNotice()` (`core/networks/BlurtPost.js`) now writes one line for a Signed Claim's manifest: the build's title
  and the "see it in 3D" link. The build post keeps the card.
- docs/Protocol.md ("Proposed: Blurt Substrate", content) updated.
- Tests: `tests/BlurtContentStore.test.js` checks the reply names the build and links to it without the card, and
  the build post shows the card.

## Release 1.3.0 (unnumbered, 2026-10-06)

**Version 1.3.0 is released.** Everything since 1.2.0 ships under its own version number. It is a minor release: it
adds features (Blurt as an Experimental substrate, French and Korean, sea, swimming and underwater life, Repository
network discovery, titled shares, Distribute for claims, names and comments, timber-framing bricks, build tags and
formatted descriptions, and the daily visitor count) and fixes (mirrored compass and turns, vehicle wheels and
riders, rotated brick collision, Explore's camera framing), with no security fix. `PROTOCOL_VERSION` is unchanged;
the protocol gains additive parts (the Blurt substrate, `contentTitle` in shares, `DocumentMetadata.tags`).

- Blurt was tried against live nodes and a real Blurt Keychain, the rendezvous worker was redeployed with the
  `/blurt-image` relay, and `scripts/check-network-defaults.mjs` was run from outside the development environment.
  docs/Protocol.md's "Proposed: Blurt Substrate" now says so; Blurt stays Experimental.
- `package.json`, `package-lock.json` and `core/app/version.js` say 1.3.0.
- The release tag `v1.3.0` is on the merge of #1367, so 1.3.0 also ships Vue 3.5.43 (from 3.4.31, vendored by
  `scripts/vendor.mjs`); the release notes say so under Fixes.
- `docs/ReleaseNotes-1.3.md` is new: what's new, fixes, privacy (the visitor count), upgrading from 1.2.0 (what
  1.2.0 does with the new bricks, tags, formatted descriptions, titled shares and swimmers, and redeploying a
  self-hosted worker) and known limitations. `docs/ReleaseNotes-1.2.md` points to it, and the README names 1.3.0
  and links all four.

## Comments can stay off every network (unnumbered, 2026-10-06)

Every comment was published to one network (Nostr, Arweave, Steem or Blurt), so someone with no account on any of
them had no way to comment without a network post. The comment network picker now offers **Local & peers only**:
the comment is saved on this device and announced to connected peers, and published nowhere.

- `LOCAL_AND_PEERS_ONLY` (`'peers'`) in `PublicationCommentaryDistributor.js`: the distributor still announces to
  peers, then stops before choosing a network, whether the value was picked per comment or came from the default.
  Unknown values still fall back to Nostr as before. The saved Announcement / Discovery preference is unchanged
  and can't be set to it: that preference also decides where Snapshots, claims and place names go.
- `CommentaryDistributionPicker.js` gains the option, a hint saying only peers connected right now receive the
  comment (the peer exchange is announce-only), and `commentarySavedText()`, the line after posting,
  which says a peers-only comment wasn't published to any network instead of naming one.
- The Repository's comment form (`PublicationCommentarySection.js`) used its own copy of the picker's select and
  hints; it now uses the picker, so every comment form offers the same choices.
- Three new messages, in every language; "How comments travel" and the Distribution table in the user guide, in
  every language; docs/Architecture.md ("Publication Commentary").
- Tests: `tests/WorldViewCommentaryDistribution.test.js` (peers-only announces and publishes nowhere, picked or
  saved; the hint; the label and status line); `tests/PublicationCommentaryDistributionProviderSelector.test.js`
  follows the Repository form to the shared picker.

## A default network for comments (unnumbered, 2026-10-07)

**Local & peers only** could only be picked per comment: every comment form started on the Announcement / Discovery
provider, which can't be "none" because Snapshots, claims and place names are always announced on a network. So
someone with no network account had to switch the picker on every comment.

- The Announcement / Discovery Provider page gains a **Comments** section: **Same as the Announcement / Discovery
  provider above** (the default, nothing saved), a network, or **Local & peers only**, with its own Save. Like the
  rest of the page, it takes effect the next time the app loads.
- `core/publication/CommentaryDistributionProvider.js` holds the comment vocabulary (`LOCAL_AND_PEERS_ONLY` moves here from
  `PublicationCommentaryDistributor.js`, which re-exports it) and `resolveCommentaryDistributionProvider()`: the
  comment default when one is saved, else the Announcement / Discovery preference.
- `storage/CommentaryDistributionPreferenceStore.js` keeps it under `commentary-distribution-preference`, separate
  from the role preferences; device backups restore it with the network settings. An unknown stored value reads as
  nothing saved.
- `ui/main.js` provides `defaultCommentaryDistributionProvider` and uses it as the distributor's fallback. The
  Repository's comment form injects it; World View passes it to My Shared World and the World Encounter panels as a
  new `defaultCommentaryDistributionProvider` prop, so their publication distribution pickers still start on
  Announcement / Discovery.
- Three new messages in every language; "Announcement / Discovery Provider" (Network Settings) and "How comments
  travel" in the user guide, in every language; docs/Architecture.md.
- Tests: `tests/CommentaryDistributionDefault.test.js` (the fallback, the store, the distributor's fallback, the
  settings section, and each comment form's starting choice). Four older Repository comment tests now seed the form
  through the renamed injection.

## Distribute a comment after posting it (unnumbered, 2026-10-07)

A comment went to a network only when it was posted. Someone who posted with **Local & peers only**, then made an
account on a network, had no way to put the comment there, and nothing said where a comment had gone.

- **Under each of your own comments**, in all four comment lists (the Repository's, My Shared World's and both World
  Encounter panels'), `ui/components/CommentaryNetworkDistribution.js` says which networks this device sent it to, or
  that it hasn't sent it to any yet, and offers **Distribute**: a network picker (the shared picker without Local &
  peers only, Steem and Blurt account hints included), **Send** and **Cancel**. It shows only for the signed-in
  author, because only the author can sign the comment for a network. A network the comment already went to from
  this device is marked and can't be sent to again. The result is shown: "Sent to Arweave.", the app's own refusal,
  or the network's error with server names removed (`sanitizeDistributionErrorMessage()`).
- `createSavedPublicationCommentaryDistributor()` (`PublicationCommentaryDistributor.js`) sends one saved comment to
  one network and waits: it resolves the logged entry, and rejects with a `UserFacingError` naming the network when
  it isn't set up on this device or declines. Posting still never waits.
- `PublicationCommentaryDistributionLog` (`own-commentary-distributions`, backed up with your publications) keeps
  one entry per comment and network. Posting now records the network once it accepts the comment, and the component
  listens, so a network that answers late still shows.
- `ui/main.js` gains `publicationCommentarySubstrateFor()`, shared by posting and Distribute. A known network that
  isn't set up on this device (Steem or Blurt without a runtime) now gets nothing instead of silently going to Nostr,
  so the log never names a network the comment didn't go to. An unknown value still means Nostr.
- Thirteen new messages, in every language; "How comments travel" and the Distribution table in the user guide, in
  every language; docs/Architecture.md; docs/Privacy.md (the new record on the device).
- Tests: `tests/CommentaryNetworkDistribution.test.js` (the log, posting's record, Distribute with the real
  exchange signing, including refusing someone else's comment, and the component).

## Comments on other people's publications (unnumbered, 2026-10-07)

Commenting on a publication someone else published failed with "AddPublicationCommentaryUseCase: not authorized to
comment on publication …", whatever network was chosen. The Repository and World View list publications found from
peers, links and the networks next to this device's own, but `CanCommentOnPublicationUseCase` was given
`LocalDiscoveryProvider`, which holds only this device's own publications (`forkbuild-publications`). The user guide
already said any signed-in identity can comment on any publication that resolves.

- `CreatePublicationCommentaryUseCase.execute(identityProvider, { decentralizedDiscoveryProvider })` authorizes
  against `CompositeDiscoveryProvider([LocalDiscoveryProvider, decentralizedDiscoveryProvider])`. `ui/main.js` now
  creates `decentralizedPublicationDiscoveryProvider` before `composeIdentityAndPeers()` and passes it in; its index
  is still rebuilt from the catalog right after, and the check reads it on each comment.
- `CreateWorldViewUseCase` authorizes comments against `publicationActionDiscoveryProvider`, the merged provider its
  other publication actions already use. Fork-policy checks keep the narrower provider.
- The `publication.commented` notification still reads only this device's own publications: it tells their
  publisher, and someone else's publisher is on another device.
- Tests: `tests/CommentOnDiscoveredPublication.test.js` runs the real composition (fails before this change). Five
  older tests that read the composition's source now expect the merged provider.

## Cross-check Blurt's Nexus against the tag (unnumbered, 2026-10-07)

When a node served Nexus, Blurt discovery read nothing else, so one indexer alone decided what was found. Nexus
leaves out posts it counts as muted or grayed, and a node's Nexus can lag or be filtered by its operator; a build
post it left out was never seen, and nothing said so.

- `application/blurt/BlurtDiscoveryReader.js` now reads the chain's own tag listing (the tags plugin, last 7 days)
  on every read, beside Nexus. A build post the tag lists and Nexus doesn't is reported in the read's new
  `nexusMissed`, and its author's history is read, since Nexus may have missed their older, paid-out posts too
  (at most 100 authors, newest post first, so a Nexus that lists nothing costs no more than reading without it).
  Authors the tag shows are remembered, as Nexus results already were.
- Usually Nexus misses nothing, so the cost is the tag listing alone: one or two requests, cached for 30 seconds as
  before. Without Nexus, reading is unchanged (the tag, then every remembered author's history).
- A read where Nexus answers and the tag listing can't be read still counts as read; the tag is listed in
  `sourcesUnavailable`.
- docs/Protocol.md ("Proposed: Blurt Substrate", "Reading"); "Blurt" in Network Settings in the user guide, in
  every language.
- Tests: `tests/BlurtDiscoveryReader.test.js` (a Nexus that never lists one author: that author's recent and
  paid-out posts are both found, the missed post is reported, and only that history is read; the cap on missed
  authors; Nexus answering while the tag can't be read). The existing Nexus test now expects the tag listing to be read and no history.

## A third default node for Steem and Blurt, and a substrate/role matrix test (unnumbered, 2026-10-07)

Steem and Blurt each defaulted to two API nodes, so reading had nothing left to fall over to when both were down.
Nothing checked which substrate serves which of the three roles either: the capability matrix 0.9.292 drew was a
test removed with the other source-text audits, and the table people quote has only been written from memory since.

- Defaults: Steem adds `https://steemd.steemworld.org`, Blurt adds `https://rpc.drakernoise.com` (seen serving
  Nexus with paid-out posts, 2026-10-05). Each list is now three operators, tried in order. Neither new node could be
  reached from the development environment; run `node scripts/check-network-defaults.mjs` before a release.
- Reading only. The anchor verifiers ask every node they are given and need all that answer to agree, which is why
  Steem was kept at two nodes (2026-09-26). With nothing saved they now ask only the first two defaults
  (`DEFAULT_STEEM_PROOF_NODES`, `DEFAULT_BLURT_PROOF_NODES`, through `steemProofNodesFor()`/`blurtProofNodesFor()`
  in each reading configuration); any other list, such as one someone saved, even the defaults reordered, is asked
  as it is, as before.
- `tests/SubstrateRoleMatrix.test.js` builds the matrix from the real providers: Proof & Anchoring from the
  registries `ui/main/composeAnchoring.js` fills (verifier and evidence view for Bitcoin, Base, Arweave, Steem and
  Blurt; the shared publisher registry for all but Base, which has its own wallet pipeline), Content from a
  `SnapshotPlacementStoreRegistry` holding each substrate's `ContentStore`, and Announcement & Discovery, which has
  no keyed registry, by publishing a Snapshot announcement on Nostr, Arweave, Steem and Blurt and finding it again
  through that substrate's query service. It then checks the expected table (Arweave, Steem and Blurt serve all
  three roles; Nostr discovery; IPFS content; Bitcoin and Base anchoring) and that every role has at least three
  substrates.
- `tests/DefaultApiNodes.test.js`: three default operators per chain, reading falls over through all three, the
  verifier asks two with the defaults and any other list as it is.
- docs/Protocol.md (Steem "Reading" and "Verifying", Blurt "Reading" and "Anchoring"), docs/Privacy.md, and Network
  Settings and the privacy page in the user guide, in every language.

## A keyed registry for Announcement & Discovery (unnumbered, 2026-10-07)

Content and Proof & Anchoring each pick a provider through a keyed registry (`SnapshotPlacementStoreRegistry` by
`storage`, `ExternalProofVerifierRegistry` by `anchorType`). Announcement & Discovery had none: the saved
preference did choose the default network, but every place that announced picked its publisher with its own
`if` chain, the four provider keys were written out in four places, and the role resolver's discovery slot was an
inert placeholder. Announcing a Snapshot on Steem or Blurt on a device without that runtime failed with an internal
error ("a discoveryPublisher with a publish() method is required").

- `core/publication/AnnouncementDiscoveryProvider.js`: the provider keys (`nostr`, `arweave`, `steem`, `blurt`), the default
  (`nostr`) and `announcementDiscoveryProviderOrDefault()`. The boot-time preference, the Announcement / Discovery
  settings page, the Publications page's two pickers and the comment networks
  (`COMMENTARY_DISTRIBUTION_PROVIDER_KEYS`) all read it.
- `application/discovery/AnnouncementDiscoveryProviderRegistry.js`, keyed by provider key. A substrate is registered
  kind by kind (`snapshotDiscoveryPublisher`, `placeNamingDiscoveryPublisher`), a kind the device can't do is left
  out, and `requireServiceFor()` names a substrate that isn't set up with a readable error. Its `get()` returns null
  for an unregistered key, so `RoleAwareProviderResolver` takes it as its `discoveryRegistry` like the other two.
- `composePublicationDistribution()` creates it with each substrate's Snapshot publisher and returns it;
  `composeSnapshotDiscovery()` adds the place-naming publishers. `resolveSnapshotDiscoveryPublisher()` and
  `distributePlaceNamingClaimCommand` read it instead of their `if` chains; a Snapshot distribution to a substrate
  not set up now says "Steem isn't set up on this device…" as place naming already did. The two messages move from
  `placeNaming.*` to `announcementDiscovery.*`, unchanged in every language.
- Unchanged: publication and comment distribution, which choose through their own runtime compositions; and the
  preferred-creation coordinators, which resolve only their own role and keep their inert discovery slot.
- docs/Architecture.md ("Distribution: independent choices, one dialog").
- Tests: `tests/AnnouncementDiscoveryProviderRegistry.test.js` (the keys, registering kind by kind, "not set up",
  the role resolver, and the real `composePublicationDistribution()`/`composeSnapshotDiscovery()` filling one
  registry and announcing through it).

## The build fails on esbuild warnings (unnumbered, 2026-10-07)

Three components returned `t` twice from `setup()`: `ui/components/NewPassphraseFields.js`, `ui/App.js` and
`ui/views/LanguageSettingsView.js`. The duplicate keys did no harm, but esbuild warned about each on every
`npm run build`, and nothing noticed: the build printed the warnings and published anyway.

- The three components return `t` once.
- `scripts/build.mjs` throws when esbuild reports any warning for the JavaScript or the stylesheet, after esbuild
  has printed them. `npm run test:bundle` builds the site, so CI now fails on a new warning instead of letting it
  through.

## Experimental anchor types one by one, and the Publications page's untranslated text (unnumbered, 2026-10-08)

**Each anchor type now carries its own Experimental badge, so one can graduate without the rest; and the
Publications page no longer shows English text in other languages.** An audit of the page's Experimental parts found
the Proof / Anchoring block could only be Experimental as a whole, which blocks graduating Arweave anchoring on its
own; four labels written straight into the templates; an English "(Experimental)" added to storage options in every
language; and a user guide that said the Bitcoin pipeline never adds evidence, which it has done since it was wired to
`publishBroadcastedAnchor()`.

- `EXPERIMENTAL_ANCHOR_TYPES`, `isExperimentalAnchorType()` and `everyAnchorTypeExperimental()` in
  `ui/views/decentralizedPublications/presentation.js`. Each one-click anchor card, and the preferred provider's line,
  is badged by its type; the block's own badge shows only while every type it offers (Bitcoin and Base included when
  their wallets are set up) is Experimental. Every type still is, so nothing looks different yet.
- Translated: "Current possession:" (Snapshot Acquisition), "Publication:" and "Snapshot: available" (Local Snapshot)
  and "Publication:" (Decentralization), through `publications.currentPossession`, `publicationKnowledge`,
  `snapshotKnowledge` and `availableLower`; `storageTypeOptionLabel()` uses `publications.experimentalOption`. Snapshot
  State's local possession line passes its message through `displayText()`, as the others do.
- `publications.experimental2` and `experimental3`, the same word as `publications.experimental`, are gone.
- `docs/user/11-EvidenceAndStorage.md`, "What the pipeline doesn't do", in every language: a successful broadcast adds
  the transaction to the evidence list as a new, unverified anchor.
- `docs/Architecture.md` and `docs/DeveloperFAQ.md`: marking a storage or anchor type Experimental.
- Tests: `tests/PublicationsPageExperimentalParts.test.js` (anchor types and the block-wide rule) and
  `tests/PublicationsPageLayoutBrowser.test.js` (the Steem card's badge, and the preferred provider's).

## The Snapshot tab is a regular feature: one "Which peers have it?" (unnumbered, 2026-10-08)

**A card's Snapshot tab no longer has Experimental parts. Its four Experimental sections become two: "Which peers
have it?" and "Attempts this visit".** The audit of the Publications page's Experimental parts found the tab's peer
sections rest on the same peer exchange as Get Snapshot from Peer, which had already graduated, and are well tested;
what held them back was the page: two sections that both asked peers whether they hold the bytes (one peer, then
several), a Snapshot Acquisition summary and a Snapshot State summary that repeated the local check's answer three
times, and a Snapshot State placements line already shown on the Placements tab.

- "Which peers have it?" replaces Peer Snapshot Possession and Peer Snapshot Possession Comparison. Every connected
  peer is listed ticked (`peerPossessionUncheckedPeerIds` remembers only the ones unticked, so a peer that connects
  later starts ticked), **Ask Selected Peers** asks the ticked ones through `observePeers()`, and each row that
  answered Available keeps its own **Get Snapshot from *peer***. The list asked is still one the person sees and
  chooses, as "Peer Possession Observations Describe What Peers Report" requires. **Show Answers from This Visit**
  is the old observation history.
- "Attempts this visit" replaces Snapshot Acquisition, below the peer sections, and shows only once something was
  tried. It drops "Current possession", which the local check already shows; the hint that points to the ways to
  bring bytes in now sits under that check's result.
- Removed: Snapshot State, the single-peer check (`checkSnapshotPossessionWithPeer()` and its view functions) and
  `application/snapshot/SnapshotStateInspectionView.js` with its test, which nothing else used. The possession
  modules stay: the comparison and the detail view still use them.
- Messages: new `publications.whichPeersHaveIt`, `whichPeersHaveItHint`, `askSelectedPeers`,
  `askSelectedPeersAgain`, `asking`, `attemptsThisVisit`, `showAnswersThisVisit` and `hideAnswersThisVisit` in every
  language; fourteen keys only the removed sections used are gone.
- docs/Protocol.md: "Snapshot possession exchange" describes the `forkbuild:snapshot-possession` payloads, which
  were only named in the protocol table.
- Docs: `docs/user/09-PublicationsAndEvidence.md` in every language ("Which peers have it?", "Attempts this visit",
  the hint under the check, and the Snapshot tab in the list of regular features) and the README.
- Tests: `tests/PublicationsSnapshotPeersBrowser.test.js` (no badge on the tab, every peer ticked, only ticked
  peers asked, the button only for a peer that said yes and asking that peer alone, the attempts and the answers of
  this visit).
  `tests/SortOptionsByLabel.test.js` now expects one peer picker, and the new list, also through the sorted
  `retrievalPeerOptions`.

## Arweave anchoring and the Decentralization & Evidence tab are regular features (unnumbered, 2026-10-08)

**Anchoring on Arweave graduates, and so does a card's Decentralization & Evidence tab; the Proof / Anchoring
Provider page is no longer Experimental as a whole.** Arweave anchors are signed by the same wallet signer
(`arweaveHostSigner`) and posted to and read from the same gateway (`POST /tx`, `GET /<id>`) as Arweave storage,
which graduated on 2026-09-28; what is specific to anchoring, the payload and the proof check, has its own tests
(`tests/ArweaveAnchorProviderImplementation.test.js`). The tab's Decentralization summary, Synchronize with Peers and
Replica Knowledge, and the External Evidence list with Discover from Peers, rest on the anchor and placement peer
exchanges and the knowledge store the rest of the page already uses. What stays Experimental there is per anchor type
(Bitcoin, Base, Steem, Blurt) and the Bitcoin and Base wallet steps.

- `EXPERIMENTAL_ANCHOR_TYPES` no longer lists `arweave`. With Arweave offered, the Proof / Anchoring block loses its
  block-wide badge (`everyAnchorTypeExperimental()`), its Arweave card is unmarked, and Steem and Blurt keep theirs.
- The Decentralization & Evidence tab loses its **Exp.** badge. In its evidence list each anchor of an Experimental
  type is badged; the Bitcoin transaction, Base transaction and Base review cards are badged.
- `/settings/anchor-provider` loses `meta: { experimental: true }`, and Network Settings its badge. The options say
  which are Experimental, as Steem and Blurt already did: Bitcoin is now **Bitcoin (Experimental; anchored through its
  wallet steps)** (`anchorProviderSettingsView.bitcoinExperimental`, in every language).
- Docs, in every language: guide 09 (the intro, the Proof / Anchoring row, the Distribution note, the Details table and
  Decentralization at a glance), 10 (the Proof / Anchoring Provider row and section) and 11 (the intro, External
  Evidence and Creating evidence), and the user guide's README; the README and docs/Architecture.md.
- Tests: `tests/PublicationsArweaveAnchoringBrowser.test.js` (the block and the Arweave card unmarked, Steem marked;
  the tab unmarked, its summary shown, an Arweave anchor unmarked and a Steem one marked in the evidence list);
  `tests/PublicationsPageExperimentalParts.test.js`, `tests/PublicationsPageLayoutBrowser.test.js` and
  `tests/NetworkSettingsSharedForms.test.js` follow.
- Not done: no Arweave anchor was made on the live network from the development environment, which can't reach
  arweave.net. Make one with Wander before the next release.

## A saved remote pinning service, and History that survives a reload (unnumbered, 2026-10-08)

**A card's History tab now reads the Publication Observation Archive, so it shows what earlier visits recorded; and
IPFS (Remote Pinning) uses one service saved under Content Provider, so it works as a preferred storage.** History
read only what the page held in memory and was empty after every reload, though the archive keeps each fact as it
happens. Remote pinning kept nothing at all (docs/principles/publication.md, 0.8.68): every Distribute dialog and
every card asked for the endpoint, credential and field names again, and a saved IPFS (Remote Pinning) preference
always ended in "Preferred provider not found".

- History: `application/publication/observationArchive/PublicationArchiveTimeline.js` picks one publication out of
  the archive by what the archive binds facts to (IPFS records by content hash, Bitcoin by anchor id from this
  device's Bitcoin Anchor Publication records and the card's evidence list, Base by the transactions of this
  device's Base Anchor Publication records) and hands it to `describePublicationObservationTimeline()`, which now
  takes standalone `bitcoin.broadcasts` so a re-broadcast doesn't repeat confirmations. It now includes Base. The tab
  says when nothing is recorded (`publications.historyEmpty`), and its hint (`publications.historyHint`, replacing
  `publications.everyIpfsAndBitcoinObservation`) says it is kept across visits. `useCrossDomainObservationTimeline()`
  no longer reads the in-memory wizard state.
- Saved service: `core/networks/IpfsRemotePinningSettings.js` (endpoint, optional request and response field) and
  `storage/IpfsRemotePinningSettingsStore.js` (key `ipfs-remote-pinning-settings`, backed up with the settings by
  Your Data). It has no place for a credential. Content Provider gains a Remote Pinning Service section (Experimental):
  Save, Forget Service, and a token field whose value only goes to the tab-lifetime
  `IpfsRemotePublishingCredentialMemory`.
- Every remote-pinning form starts on it, with this visit's token (`remotePinningDraftFromSettings()` in
  `application/ipfs/IpfsRemotePinningDraft.js`): the Editor's and World View's Distribute dialogs, the own-publication
  panel and the Publications card, which starts configured.
- Preference: `PreferredSnapshotPlacementCreationCoordinator` takes an optional `remotePinning` path and offers
  `remote-pinning` among preferable storages. With a service saved it places through
  `application/ipfs/SavedRemotePinningContentStore.js`, which reads the saved service and token on each upload and
  records an ordinary `ipfs` placement, through its own `CreateExternalSnapshotPlacementUseCase` sharing the
  catalog, knowledge store and peer exchange; it is not in the shared registry, so no new storage card or snapshot
  storage appears. With none saved it says so (`placementCreation.remotePinningNotSetUp`) and uploads nothing.
- The principle is amended, not dropped: the credential is still never saved. docs/principles/publication.md and
  history/0.8.md say so.
- Docs, in every language: guides 09 (History), 10 (Content Provider, the new section), 11 (Using a preferred
  provider, Configuring a remote pinning provider) and Distribution, and the privacy page; docs/Privacy.md.
- Tests: `tests/PublicationArchiveTimeline.test.js`, `tests/RemotePinningSavedService.test.js` and
  `tests/PublicationsHistoryAndRemotePinningBrowser.test.js`.
- Not done: the Placements & IPFS and History tabs keep their **Exp.** badges; graduating them is a separate step.

## The Placements & IPFS and History tabs are regular features (unnumbered, 2026-10-08)

The last step of graduating the Publications page's tabs: all four of a card's tabs are now regular, and the
**Exp.** tab badge is gone.

- Placements & IPFS: the Snapshot Placements list (Show Placements, Inspect, Resolve, Materialize, Use Preferred
  Provider, placement relationships) is regular. Only the IPFS Publishing section inside the tab keeps an
  **Experimental** badge on its title, since it uploads through a remote pinning service.
- History: the tab reads the durable Observation Archive (done in the previous step) and is regular. A neutral hint
  at its top (`publications.historySources`) says that remote IPFS pinning and Bitcoin and Base anchoring, which add
  to its list, are Experimental, with the badge; each is still marked where it is made.
- `publications.exp` and `publications.experimentalMayChangeOrBe`, used only by the tab badges, are removed;
  `publications.partsMarked` no longer names the tabs.
- Docs, in every language: guides 09 (the page's Experimental list and the Details table), 11 (the intro and
  Snapshot Placements), the user guide index, README.md and DeveloperFAQ.md.
- Tests: `tests/PublicationsPageLayoutBrowser.test.js` now asserts that no detail tab is marked, and
  `tests/PublicationsHistoryAndRemotePinningBrowser.test.js` that History names its Experimental sources and that on
  Placements & IPFS only IPFS Publishing is badged.
- Left Experimental on the page: anchoring other than Arweave, the wallets and their Bitcoin and Base steps, Steem,
  Blurt, remote IPFS pinning, and the Wallet, Archive & Publisher Tools panel.

## A Home page that shows what ForkBuild is, and ready-made builds to start from (unnumbered, 2026-10-08)

**Home now shows a slowly turning 3D village, says plainly what ForkBuild is for, and opens a ready-made house in the
Editor in one click; six ready-made builds below it each open as the visitor's own copy. The site gains link-preview
tags, a share image and a web app manifest.** Home was a title, a sentence about "interchangeable publishing
providers" and a button to an empty Editor, so a first visit showed nothing built and gave nothing to start from, and
a link to the site previewed as a bare "ForkBuild". Home is the page most visits open, so it should show the product
and get a newcomer to a first build quickly.

- Home (`ui/views/HomeView.js`): a headline and lead about building, remixing and exploring; **Try it now: start with
  a house** (`/editor?start=village:house`), **Start from scratch** and **Explore builds**; a note that no account is
  needed and nothing leaves the device until the visitor shares it; **Start from a ready-made build**, a card per
  featured structure with its thumbnail and **Remix**; four reasons (build, remix, explore, own); a footer linking
  the user guide in the shown language and the source. Styles are in `css/main/home.css`; on narrow screens the
  village comes first.
- Featured builds: `application/home/FeaturedBuilds.js` lists them (`village:house`, `village:cottage`,
  `village:mill`, `village:watchtower`, `village:bridge`, `village:small_chapel`), finds the structure a `start` query
  names (`findStarterStructure()`), and lays four of them out for the showcase without overlap
  (`composeShowcase()`, new bricks, the library's untouched).
- The Editor takes `?start=<structure id>`: it forks that built-in structure into a new document through
  `EditorSession.forkStructure()`, as the Build Library's Fork does, says so (`editor.startedFromBuild`) or that the
  build wasn't found (`editor.starterNotFound`), and goes back to plain `/editor`, as `?fork=` and `?load=` do.
- The showcase: `renderer/ShowcaseTurntableRenderer.js` draws bricks on a patch of grass with the shared Lights and
  BuildingRenderer meshes, and turns the camera on animation frames (one turn every 40 seconds). It draws one still
  frame for `prefers-reduced-motion`. `ui/components/home/HomeShowcase.js` turns it only while it is on screen, and
  shows the ForkBuild cube where WebGL can't draw. It and `ui/components/home/HomeFeaturedBuilds.js` (thumbnails from
  a LibraryPreviewService kept for the page's lifetime in `ui/components/home/homeLibrary.js`) load with
  `defineAsyncComponent()` after Home renders, so Three.js and the brick libraries stay out of the first load, which
  grows by about 7 KiB.
- Forking a structure keeps each brick's color (`application/editor/ForkStructureUseCase.js`). It used to drop it, so
  forks of the Tool Shed and the Stable lost their roof-colored cubes. Placing a structure into a document
  (`StructureCompositionTransform`) still drops color; that is a separate fix.
- Site metadata in `index.html`: a title and `description`, Open Graph and Twitter card tags with
  `assets/social/forkbuild-card.png` (1200 × 630, drawn from the showcase), `theme-color`, an apple-touch icon, and
  `manifest.webmanifest` with PNG icons in `assets/icons/` (192, 512, a maskable 512). `og:url` and `og:image` name
  the official site; docs/Deployment.md, "Link previews and installing", says how a copy elsewhere changes them.
  There is no service worker.
- Messages: `homeView.*` rewritten in every language (the four old keys removed, 24 added) and the two `editor.*`
  messages, following each language's conventions in docs/Translating.md.
- Docs: the Getting Started guide, in every language, describes Home's ways in; docs/Architecture.md,
  docs/StructureLibrary.md, docs/Deployment.md and README.md.
- Tests: `tests/FeaturedBuilds.test.js` (the featured ids, the `start` lookup, the showcase layout, colors surviving
  a fork), `tests/HomeViewBrowser.test.js` (Home's links and cards in real Vue with the shipped CSS, and the
  turntable drawing, turning and holding still for reduced motion), and `tests/run-bundle.mjs`, which now checks the
  published `index.html` keeps its preview tags and manifest and that Home's main button opens the house in the
  published Editor.
- Not done: the top navigation is unchanged; first-visit guidance in the Editor; previews for individual builds'
  links, which a hash-routed static site can't give.

## Ready-made builds everywhere a newcomer starts: showcase builds, New, and the Repository (unnumbered, 2026-10-08)

**ForkBuild now ships three larger showcase builds (a castle, a harbor island and a village square), and offers six
ready-made builds wherever someone new starts: on Home, at the top of the Repository, in My Worlds while nothing has
been visited, and in the Editor's New, beside an empty plot. Each opens as the person's own copy, framed whole.** On
a first visit the Repository said "No publications yet", My Worlds "You haven't visited any Worlds yet", and New
opened an empty plot, so a newcomer met nothing to look at or start from unless the networks happened to answer.
Built-in content shipped with the site is always there, needs no network and no signature, and is an ordinary
document the moment it is opened.

- `core/library/ShowcaseLibrary.js`: `showcase:castle` (16 × 16 curtain walls of block_2x2 with stone-colored
  battlements, four towers with hipped roofs, an arched gate, a keep with a door and windows), `showcase:harbor_island`
  (sand and grass terraces of colored block_2x2, a striped lighthouse with a lit lantern, the Village cottage, a dock
  of wooden plates on cube pilings, a moored sailboat) and `showcase:village_square` (a 20 × 20 plaza of slab_4x4
  with the Village house, small chapel, cottage, well, market stall and market). Category `showcase`; registered by
  `CreateStructureRegistryUseCase` after the Village library, so the Build Library's Structures tab lists them too.
  The square and the island copy Village bricks into place; nothing is shared with the Village library.
- `application/home/FeaturedBuilds.js`: the featured list is now the three showcase builds, then the Village house,
  mill and bridge. `STARTER_STRUCTURE_ID` (Home's main button) is still the house.
- `ui/components/featured/FeaturedBuilds.js` (moved from `ui/components/home/HomeFeaturedBuilds.js`, with
  `featuredLibrary.js` from `homeLibrary.js`): the cards, as a grid (Home) or one sideways-scrolling row
  (`layout="row"`). The Repository shows them above the catalog in a `<details>` that folds away; My Worlds below
  its empty-state message. Both load them with `defineAsyncComponent()`.
- The Editor's New (`ui/components/NewDocumentDialog.js`): **Empty plot** or one of the six builds. When the open
  document has unsaved changes it names it and says either choice closes it. The Toolbar's New now emits
  `new-document` for the Editor to open the dialog, instead of opening an empty document itself; Escape, Cancel or a
  click outside closes it, and the Editor's shortcuts are off while it is open.
- `EditorSession.frameDocument()` (`application/editorSession/selectionEditingMethods.js`) frames the camera on the
  whole open document with the thumbnail framing from `core/catalog/PreviewCameraFraming.js` at the Editor's field of view.
  The Editor calls it after opening a ready-made build from `?start=` or New; before, the fixed camera put a large
  build like the castle all round it.
- Messages, in every language: `featuredBuilds.*` (the four card and heading messages moved from `homeView.*`),
  `newDocumentDialog.*`, `library.category.showcase` and `library.showcase.*` names and descriptions.
- Docs, in every language: guides 01 (Home's cards), 02 (New, and the showcase builds in the Structures tab), 03 (My
  Worlds) and 04 (a "Ready-made builds" section in the Repository); docs/StructureLibrary.md, docs/Architecture.md
  and README.md.
- Tests: `tests/ShowcaseLibrary.test.js` (registered, named, on the ground, what each holds, Village bricks copied
  not shared), `tests/EditorFrameDocument.test.js`, `tests/NewDocumentDialogBrowser.test.js`, and
  `tests/run-bundle.mjs`, which now opens the castle from New and checks the Repository's six cards in the published
  build. `tests/VillageLibraryExpansion.test.js`, `tests/ForkableStructureLibrary.test.js` and
  `tests/BuildLibraryUX.test.js` count the Village's own twenty structures and five categories; their per-structure
  checks (geometry, serialization, rendering, fork, copy) now run over the showcase builds too.
- Not done: walking through a ready-made build in World View. World View shows Publications, which are signed and
  placed; a built-in build reaches it once someone opens a copy, publishes it and places it.

## A link that carries its build, Save picture, and counting the share funnel (unnumbered, 2026-10-08)

**A build can now be shared the moment it is published: Share… and Copy link offer a link that carries the signed
Shared World and the build itself, so no wallet, account, network or server is needed. Save picture downloads a
1200 × 630 PNG of the build to post beside it. Three fixed counter paths record a share link made, a shared link
opened, and a build opened from one copied into the Editor.** Until now a link existed only once a build was
distributed to Arweave, IPFS, Steem or Blurt, each needing a wallet, a Keychain account or a node of one's own, so
for most people the "fork it, share it" loop ended at Publish. Links shared by builders are the one way in that
costs nothing, and the counter could not tell whether any were made or opened.

- `application/publication/sharing/PublicationLinkPayload.js`: the payload, `"1"` + base64url(deflate-raw(JSON
  `{ claim, build }`)), made and read with `CompressionStream`; at most 12,000 characters offered (the showcase
  castle's 127 bricks take about 3,700, so about 500 bricks fit), at most 4 MB unpacked when read. docs/Protocol.md,
  "Link-only shares".
- `core/app/ForkBuildAppLinks.js`: `linkOnlyPublicationViewPath()` / `linkOnlyPublicationViewUrl()`, route
  `#/s/:payload` (ui/router/index.js) on the same `PublicationLinkView`.
- `application/publication/OpenPublicationLink.js`: `openPublicationLink({ linkOnly })` takes the claim and build
  from the link, verifies the claim with the World discovery verifier, keeps the build only if it matches the
  claim's hash, and admits it as before; nothing is read from a network and no placement is searched for.
- `application/publication/PublicationShareLink.js`: `prepareLinkOnlyShare()` reads the build from the local content
  store and makes the link, or says why not (unsigned, not on this device, too large); `describePublicationShare()`
  offers the network link once distributed, as the shorter one, and the link-only one before. The component
  (`ui/components/PublicationShareLink.js`) takes the Publication, adds **Save picture**, and is now in the Editor's
  post-publish notice as well as World View's **My Shared World**.
- `renderer/BuildPicture.js`: the build drawn by `DocumentThumbnailRenderer` at 1200 × 630, with a strip naming it
  and "Remix it on ForkBuild"; the WebGL context is released before it returns.
- `core/app/VisitorCount.js` `FunnelEvent` and `application/settings/FunnelEventCounter.js`: `/e/share-link`,
  `/e/opened-shared-link` and `/e/remix-from-link`, each a fixed path sent like the daily count, under its setting,
  Global Privacy Control, Do Not Track and the official-site rule. Which builds were opened from a link is kept in
  the page's memory only. `ui/counterHit.js` sends both kinds of hit. docs/Privacy.md, the Your Data page's
  message and guide 13 say so, in every language.
- Messages in every language: `share.linkOnly*`, `share.savePicture`, `share.picture*`,
  `publicationLink.label.link`, `publicationLink.damaged`, and `visitorCount.intro`.
- Docs: guide 04 has a new "Sharing a link" section, in every language; docs/Privacy.md (and its translations),
  docs/Protocol.md, docs/Architecture.md and docs/Deployment.md.
- Tests: `tests/LinkOnlyShare.test.js` (a published castle shares and opens with no network; a changed claim or a
  swapped build is refused; damaged, foreign-version and oversized payloads decode to nothing; what Share offers
  when), `tests/FunnelEventCounter.test.js`, `tests/PublicationShareLinkBrowser.test.js` (the component in real Vue:
  the link, Copy link counted, Save picture's PNG), and `tests/run-bundle.mjs`, which now opens a link-only share in
  the published build and lands in World View on it. `tests/ForkFailureUXConvergenceAudit.test.js` gives the
  extracted fork handler its new collaborator.
- Not done: link previews with a picture for each build (a hash-routed static site can't serve them; the next step
  is the rendezvous worker serving `/b/<id>`), a turntable GIF, and glTF/STL export. Discord (2,000 characters a
  message) and Telegram (4,096) refuse a link as long as the castle's; there a distributed build's network link is
  the one to paste.

## A guided first build, logging in at Publish, and a shorter top bar (unnumbered, 2026-10-08)

**The Editor now walks a newcomer through a first build in five steps (place a brick, stack one on another, drop
in a structure, save, publish and share a link), ticking each off as it is done and celebrating the finish.
Publishing asks to log in, or to create an identity on the spot, instead of quietly publishing unsigned. The top
bar shows Home, Editor, Repository and My Worlds, with every other page grouped under More.** A first visit met a
blank Editor with no goal, sixteen links in the header, and identities, passphrases and three kinds of sharing
before anything social worked; a creation published while logged out had no author and, since the link-only share,
no link either.

- `core/challenge/FirstBuildChecklist.js`: the steps, which edits complete which (a `place-brick` whose bottom is off the
  ground stacks; `place-structure`, or `paste-bricks` as composing from the Build Library makes, drops in a
  structure), and lenient progress (`{ completed, dismissed, celebrated }`). `describeCommand()` now carries a placed
  brick's definition and position.
- `application/onboarding/FirstBuildChecklistTracker.js` and `FirstBuildChecklistStore.js` (key
  `first-build-guide`): follow `EditorSession#onCommandActivity()` (executed edits only, so undo, redo and
  collaborators' edits never count), a save and a shared link; a device with saved documents the first time the guide
  would show starts with it hidden.
- `ui/components/FirstBuildGuide.js` and `css/main/first-build-guide.css`: a card at the bottom left of the viewport
  (top left, folded to a small button, on a phone), the next step's hint, **Hide guide**, and a finish with confetti
  (none for reduced motion) offering **See other builds** or **Keep building**. `ui.firstBuildGuide` in the command
  palette brings it back. `PublicationShareLink` emits `shared`.
- Logging in at Publish: the Toolbar's Publish opens `LoginModal` with `purpose="publish"` (why it is asked, and
  **Publish unsigned**) when no identity is logged in and unlocked, and publishes once one is.
- The header (`ui/App.js`): Home, Editor, Repository, My Worlds and **More**, which groups You (My Avatar, My
  Identities, Your Data), People (Peers, Following, Conversations), Network (Publications, Network Settings) and App
  (Language, About); it closes on a choice, Escape or a click outside, and is marked while one of its pages is open.
  On a phone, Menu lays the groups out open.
- Messages in every language: `firstBuild.*`, `app.nav.more`, `app.nav.group.*`, `app.nav.label`,
  `loginModal.signInToPublish`, `loginModal.publishWhy`, `loginModal.publishUnsigned`, `editorAction.ui.firstBuildGuide`.
- Docs, in every language: guide 01 (the top bar and More, logging in at Publish, the guide), 02 (a new "Your first
  build" section) and 04 (Publish asking to log in); docs/Architecture.md and README.md.
- Tests: `tests/FirstBuildChecklist.test.js` (which real commands complete which steps, progress, the tracker with a
  save and a share, experienced devices), `tests/FirstBuildGuideBrowser.test.js` (the card with the shipped CSS:
  steps, hint, folding, hiding, the finish), and `tests/run-bundle.mjs`, which now checks a first visit in the
  published build: the four pages and More (and a phone's Menu), the guide folding, hiding for good and coming back
  from the palette, and Publish asking to log in, then publishing signed with a link ready, whose Copy link ticks off
  sharing.
- Not done: the Editor's own panels are unchanged (the guide points into them rather than reshaping them), and the
  guide doesn't yet highlight the control each hint names.

## Link previews for builds shared in a link (unnumbered, 2026-10-08)

**A build shared with Share… or Copy link now shows its title, its author and a picture of it when the link is
pasted into a chat app, an email or a post.** The link-only share keeps the build in the address's fragment, which
never reaches a server, so a pasted link showed nothing at all, and a hash-routed static site can't serve
per-build tags. Share now points at the rendezvous worker's `/b/<payload>`, which serves the preview and sends
people on to the app's `#/s/<payload>`.

- `server/rendezvous-worker/buildPreview.js`, routed from `worker.js`: `GET /b/<payload>` answers a page with Open
  Graph and Twitter card tags and a `refresh` to `APP_URL#/s/<payload>` (no script; `default-src 'none'`). The
  title, author and brick count are shown only when the claim's Ed25519 signature verifies (the worker's existing
  check, against the did:key the claim names, over the Publication's signing descriptor) and the build's SHA-256
  matches the hash it signed; anything else, including a damaged or other-version payload, gets a plain "A shared
  build" card with the site's picture, and still goes on to the app.
- `GET /b/<payload>/preview.png`: the build drawn in the worker without a browser. Each brick is flat-shaded boxes,
  a wedge (slopes, stairs) or a pyramid (hip roofs), from `BRICK_SHAPES`, which mirrors the Core library; seen from
  above at an angle, over a ground square and a banded sky; 600 × 315; an indexed-color PNG of a few kilobytes,
  encoded with `CompressionStream`. Drawing one takes a few milliseconds of CPU (triangles filled by exact row spans,
  depth stepped without division), and it is kept in Cloudflare's edge cache, since a payload never changes. Builds
  of more than 4,000 bricks get the site's picture.
- `core/app/ForkBuildAppLinks.js`: `FORKBUILD_LINK_PREVIEW_URL`, `linkPreviewUrl()` and `payloadFromLinkPreviewUrl()`;
  `prepareLinkOnlyShare()` offers the preview link (`previewUrl: null` gives the app's own `#/s/` link). `#/s/`
  links keep working.
- `wrangler.toml` gains `APP_URL`. The worker must be redeployed before the app that shares `/b/` links: an older
  one answers them with its plain "is running" text.
- Privacy: opening such a link, or a site previewing it, sends it, and so the build, to the rendezvous server, which
  keeps nothing; Cloudflare may log the addresses. docs/Privacy.md (and its translations) and guide 04, in every
  language, say so; docs/Protocol.md, docs/Architecture.md, docs/Deployment.md, the worker's README and README.md.
- Tests: `tests/LinkPreview.test.js` (the worker's shapes match the Core library; a real signed castle through the
  worker's own `fetch`: its title, description, picture and redirect; the PNG's size and pixels; escaping and
  `APP_URL`; forged, changed, unsigned, damaged and other-version links getting the plain card; any bricks drawing).
- Not done: previews for links to distributed builds (`#/view/…`), which would need the worker to read Steem, Blurt,
  Arweave or IPFS; and a picture with text on it (the worker has no fonts).

## A shared link opens on the build, ready to remix (unnumbered, 2026-10-08)

**A shared link now opens on the build itself, with one big Edit a Copy, and remixing a build that arrived by link
works.** A link dropped a first-time visitor into the full World View, dimmed behind "Nothing nearby yet", with Edit
a Copy only in the inspection panel of a build they first had to click on. Worse, that copy failed: a build opened
from a link, or found in the World, is kept in the content store by its hash, not as a document of this device, so
ForkDocumentUseCase found nothing and showed "Fork Unavailable". And a new build has no license, which allows no
copies, so most shared builds could not have been remixed anyway.

- `ui/views/PublicationLinkView.js`: once the link opens, the build's own screen: the build turning
  (`ui/components/featured/BuildTurntable.js`, now shared with Home's showcase, over
  `renderer/ShowcaseTurntableRenderer.js`; its bricks read by `application/publication/sharing/ReadSharedBuild.js`
  and checked against the signed hash), its title and maker, "Remixed from …" and "Remixed N times", the license,
  **Edit a Copy** (no account; `/editor?fork=…&publication=…` with a new `EditorEntryReason.SHARED_LINK_EDIT_COPY`
  context, so the Editor frames the whole copy and offers Back to World) and **Walk around it in the World**. A
  build whose license allows no copies says so and offers only the walk. Failures read as before. On a phone the
  build comes first and Edit a Copy spans the screen.
- `core/publication/RemixLineage.js`: `countRemixes()` (distinct published documents naming a build as their parent) and
  `describeRemixSource()` (the parent's newest Publication this device knows, else the credit in the remix's
  license, which a link-only share carries). The Repository's cards and list use them too: "Remixed from "…" by …"
  replaces "↳ Fork of …", and "Remixed N times" replaces "N forks", now counted once per remixed build.
- `application/document/ForkDocumentUseCase.js`: with no local document, a Publication's build is read from the
  content store World Publications are kept in (wired in `CreatePersistenceUseCase`), used only when it matches the
  signed hash, and never past the license. `executeWhenLoaded()` and `isWaitingForStorage()` let the Editor wait for
  a build still on disk (IndexedDB) instead of failing. The Editor's fork handling is otherwise unchanged.
- `ui/components/RemixPermissionDialog.js`, from the Toolbar's Publish: the first publish of a build with no license
  asks **Let others remix it?**: CC BY 4.0, All Rights Reserved, or Not now (publishes nothing). The answer is saved
  as the license, so it is asked once.
- Principles: "A Remix Count Credits And Invites Remixing; It Is Still Only A Count" changes 0.8.105 so the remix
  count may be shown as an invitation and credit (never a score, rank or sort order; reference counts unchanged);
  "A Build May Be Remixed Only Because Its Maker Said So" records the publish-time question.
- Messages in every language (`publicationLink.*`, `remix.*`, `remixPermission.*`; the old `publicationCard.forkOf`,
  `forkCount`, `unknown` and `publicationList.forkOf`, `unknown` are gone). Guides 04, 11 and Distribution in every
  language, Architecture, README.
- Tests: `RemixLineage`, `ForkSharedBuild` (a copy from bytes kept by hash, with credit; changed bytes, another
  document, no Publication and a no-copies license refused; waiting for a build on disk; the turntable's read),
  `PublicationLinkViewBrowser` (the screen, its lineage and count, Edit a Copy's route, the no-copies case, a
  failed link); `run-bundle` publishes through the new question, opens the published house's link in a fresh
  browser and makes a copy there, and checks the screen on a phone. The browser test runner's import map gains
  `vue-router`.
- Not done: the count only knows remixes this device has found, so a first-time visitor usually sees none until
  network discovery has run; the screen doesn't look for remixes on the networks itself.

## Install ForkBuild, use it offline, and get notified on your device (unnumbered, 2026-10-08)

**The published site installs as an app, opens with no connection, and can show your notifications through your
device; your builds being remixed is a new notification.** Nothing brought a person back once the tab was closed: no
install, nothing offline, and notifications only in the 🔔 panel. Web push would need a server holding a subscription
per device, which ForkBuild doesn't have, so notifications stay on the device and show while ForkBuild is open in the
background or as an installed app.

- Offline: `scripts/build.mjs` writes `sw.js` from `ui/pwa/serviceWorker.js`, with a version (a hash of the page and
  the file list) and the files to keep on install: the page, the bundle except its translations, the manifest and
  icons (228 files, about 4.6 MB). The page is network-first with a kept fallback, the content-named bundle
  cache-first, the rest of the origin network-first; other origins are untouched. The page passes on the files it
  loaded before the worker took charge, so the language in use is kept. `index.html` names the worker in a `<meta>`
  tag that `ui/pwa/serviceWorkerClient.js` registers; the unbundled repository has neither. CSP: `worker-src 'self'`.
- Updates: a new worker waits; `ui/components/pwa/AppUpdateBanner.js` says **A new version of ForkBuild is ready**,
  and **Reload** tells it to take over and reloads once it has. Old files are deleted only then.
- Install: `ui/pwa/installPrompt.js`, watched from `ui/start.js` so an early `beforeinstallprompt` isn't missed;
  `ui/components/pwa/InstallAppButton.js` on Home (with "Opens like an app and works offline.") and under More → App,
  or Safari's Share → Add to Home Screen hint on an iPhone or iPad; hidden once installed. `appinstalled` counts
  `/e/installed` under the visitor count's rules.
- Notifications on this device: `core/social/DeviceNotifications.js` (the setting, its state with the browser's permission,
  which events to show), `application/notification/DeviceNotificationRelay.js` (reads the store, takes what is there
  at start or on a change of identity as seen, shows new ones only while the page is hidden and turned on, at most
  three at once, never throws), `DeviceNotificationSettingsStore`, and `ui/components/DeviceNotificationSetting.js`
  (**Notify me on this device** / **Turn off**, blocked and unsupported states) in the 🔔 panel's new slot. Checked
  after each admission and every 20 seconds; shown through the service worker where there is one (clicking focuses
  or opens ForkBuild at the build), else with `new Notification`.
- `application/publication/RemixedBuildNotifier.js`: a verified Publication by someone else (not blocked) that names
  as its parent a build this device has a Publication of signed by the signed-in identity saves a
  `publication.remixed` notification, deduplicated by the remix's id.
- `ui/notifications/notificationText.js` puts the three kinds into words ("… published something new", "… remixed
  your build", "New comment on your build"), for the panel (a new `describeNotification` prop; unknown kinds keep
  their old names) and the device.
- Principles: "A Notification Leaves The Page Only Because Its Reader Asked, And Only On This Device" and "An
  Offline Copy Holds The App, Never Your Data". Privacy (the kept files, the setting, `/e/installed`, a new
  "Notifications on this device" section), Deployment ("Installing and working offline", the CSP table),
  Architecture, README, guides 01, 03, 04, 07, 09 and the FAQ, in every language.
- Tests: `DeviceNotifications` (the setting, the selection, the relay's every rule, the remix notifier's checks),
  `InstallPrompt`, `FunnelEventCounter`; `run-bundle` checks the published worker and meta tag, that the first visit
  keeps every file, that Home and a ready-made build in the Editor open offline, that a changed `sw.js` shows the
  update banner and Reload starts it, and that the 🔔 panel turns notifications on and off with permission granted.
- Not done: nothing shows while ForkBuild is closed (that needs web push and a server); Periodic Background Sync,
  which only Chromium has for installed apps, isn't used.

## Download a build as a 3D model: glTF, STL for printing, OBJ (unnumbered, 2026-10-08)

**A build can leave ForkBuild as a 3D model**: for Blender, game engines and model viewers, and for 3D printers.
Builds could travel only as links and pictures, which reach nobody in the 3D-printing, Blender or game-modding
communities, and give no reason to search for "design and 3D-print a brick model in the browser".

- `core/building/BuildModelFormats.js` (pure, no Three.js): `writeGlb()` (glTF 2.0 binary, one node and mesh, one primitive
  of triangles per color, POSITION with its bounds and NORMAL, matte materials converted to linear light, the credit in
  `asset.copyright` and `asset.extras`), `writeStl()` (binary, Z up, `STL_MILLIMETRES_PER_UNIT` = 10 so a model is
  1:100, centred and standing on the bed, facet normals from the vertices, the credit in the header), `writeObj()` (one
  group per color, vertex colors, normals, the credit as comments). `describeBuildCredit()` writes the one-line credit.
- `renderer/BuildMeshExtraction.js`: bricks to triangles with ThreeBrickFactory's own geometry, moved and turned as
  drawn, grouped by color.
- `application/export/BuildModelExport.js`: `collectModelBricks()` (the build's bricks and, one level deep, the bricks
  of each placed structure on this device, where WorldRenderer draws them; the rest counted), `writeBuildModel()`
  (refuses an empty build in words), `buildModelFileName()` (`forkbuild-<title>.<format>`).
- The Editor's toolbar gains **3D model** (`ModelExportDialog`: glTF, For 3D printing, OBJ, each saying what it is
  for); the message names the file and says when placed structures weren't on this device. A shared build's page
  offers **Download it as a 3D model: glTF · STL (3D printing) · OBJ** when its license allows copies, reading the
  build with the new `readSharedBuildDocument()`.
- Principle: "A Model Leaves With Its Credit, And Only As Its License Allows". Guides 02, 04 and the FAQ in every
  language, Architecture, README; messages in every language.
- Tests: `BuildModelExport` (triangles where bricks stand, turned bricks, placements turned and moved, a missing
  placement counted; the glTF container, chunks, primitives, bounds, linear colors and credit; STL header, size, Z up,
  millimetres, on the bed, centred, winding kept; OBJ vertices, colors, normals, faces across groups; file names;
  an empty build refused), `BuildModelLoadersBrowser` (the showcase castle read back by Three.js's own GLTFLoader,
  STLLoader and OBJLoader: every triangle, its colors, its credit), and `run-bundle` downloads the castle as `.glb`
  from the Editor and a shared castle as `.stl` from its page.
- Not done: merging bricks into one watertight solid (slicers join overlapping shells themselves), textures, and
  exporting animals, residents or terrain.

## Embed a build in a web page (unnumbered, 2026-10-08)

**A build can be shown, turning, inside someone else's page.** A shared link gets one click from the people who see
it; an embed keeps showing the build to every reader of a blog post, a Nostr or Blurt post's site, or a launch
article, for as long as it is up, with a way into ForkBuild beside it.

- `embed.html`, a page of its own beside `index.html` (`ui/embed/embedBoot.js`, `ui/embed/EmbedView.js`,
  `css/embed.css`): `embed.html#<payload>`, the link-only share's payload in the fragment. It starts nothing of the
  app (no storage, peers, relays or networks), chooses the browser's language, checks the payload as opening the link
  does and shows the build on a `BuildTurntable` (now `draggable`: a sideways drag turns it, through
  `ShowcaseTurntableRenderer.turnBy()`), with its title, maker and **Remix on ForkBuild** (**Open in ForkBuild** when
  its license allows no copies), which opens `#/s/<payload>` in a new tab. A damaged, unsigned, forged or changed
  build says so. Its own Content Security Policy: `index.html`'s, with `connect-src 'self'` and `worker-src 'none'`.
- `application/publication/sharing/OpenEmbeddedBuild.js`: decode, verify with the World discovery verifier, check the
  build against the signed hash, deserialize; keeps and admits nothing.
- `core/app/ForkBuildAppLinks.js`: `embedUrl()`, `payloadFromEmbedHash()`, `embedCode()` (640 × 480, escaped title, no
  referrer, lazy). `prepareLinkOnlyShare()` also returns the payload; `copyEmbedCode()`.
- The share strip gains **Embed** for a build that fits in a link: the `<iframe>` code, **Copy embed code** and where
  to paste it.
- The rendezvous worker answers oEmbed: `GET /oembed?url=<its /b/ link>` gives a `rich` answer with the same
  `<iframe>` (within `maxwidth`/`maxheight`), title, author and thumbnail, for a build that checks out; the `/b/`
  page names it. The worker must be redeployed for it.
- `scripts/build.mjs` bundles `embed.html` from its own entry and stylesheet, sharing the app's chunks. The service
  worker keeps `embed.html` as itself: before, opening it on the site was cached as the app's page, so the app opened
  as the embed when offline.
- Three fixed counter paths, `/e/embed-code`, `/e/embed-view` and `/e/embed-open`. The embed can't read the
  **Count this browser** setting (it opens no storage, and browsers partition storage in other sites' frames), so
  those two follow only GPC, DNT and the official-site rule.
- Privacy (and its translations), guide 04 (a new "Embedding a build in a web page") in every language, Protocol,
  Architecture, Deployment ("Embeds", and `frame-ancestors` must leave `embed.html` out), the worker README, README;
  messages in every language.
- Tests: `EmbeddedBuild` (the code, copying it, a signed build opening with every brick, changed, forged, unsigned and
  damaged ones refused), `EmbedViewBrowser`, `PublicationShareLinkBrowser` (Embed), `LinkPreview` (oEmbed: discovery,
  the same code as the app, sizes, 404s and 501), `FunnelEventCounter`, `ContentSecurityPolicy` (`embed.html`), and
  `run-bundle` embeds the castle in another origin's page, drags it, opens it in ForkBuild, fits a 320 × 240 frame,
  and opens the app offline right after an embed was visited on the site.
- Not done: embedding a build too large for a link (from its network link), Twitter's player card (which needs X's
  approval), and a per-build choice not to be embeddable: a build shared in a link is already public.

## Weekly build challenge (unnumbered, 2026-10-08)

**Every week there is a theme to build, a way in, and a page of what people made.** Builders get a reason to come
back each week, newcomers get a concrete first thing to make, and a launch post has a call to action ("this week's
challenge ends Sunday"). Nothing new runs on a server: the week, its theme and its tag are worked out from the date.

- `core/challenge/BuildChallenge.js`: weeks run Monday 00:00 UTC to the next; eight themes (lighthouse, bridge, tiny home,
  castle gate, windmill, market day, tower, quiet place) take turns from the week of 2026-10-12, each with a built-in
  starting structure and ideas. A week's tag is `<theme>-<yyyymmdd>` (its Monday), a valid build tag, so an entry is
  simply a build carrying it. `challengeAt()`, `challengeById()`, `challengeForTag()`, `withChallengeTag()`.
- Joining: Home's card (**Join the challenge**), the challenge page, and the first choice in the Editor's **New**
  fork the starting structure as a ready-made build does and put the week's tag first in its tags
  (`/editor?start=<id>&challenge=<Monday>`). An ended week can't be joined.
- `/challenge` and `/challenge/<Monday>` (`ui/views/ChallengeView.js`, **Challenge** in the top bar): the theme, how
  to enter, the entries with remix counts, ideas to start from, and last week's. Entries are the Publications this
  device knows whose published snapshot carries the tag, plus those found on the networks under it.
- Finding others' entries: a Publication's Nostr and Arweave announcements now also carry `forkbuild-tag:<tag>` for
  each build tag (`buildTagsFor`, read from the snapshot published on this device; `core/publication/NarrowDiscoveryTags.js`).
  The page asks Nostr and Arweave for the week's tag (`application/challenge/ChallengeEntryDiscovery.js`, a
  `RepositoryNetworkDiscovery` on that tag, which now also reports the ids it already knew) and logs what it finds
  per tag (`ChallengeEntryLog`, `challenge-entries:<tag>`, backed up with downloaded data). Steem and Blurt don't
  carry the narrow tag.
- An entry's share text names the challenge and its tag. One more fixed counter path, `/e/challenge-join`.
- Privacy (tags in announcements, the new query, the log, the counter path), Protocol, AnnouncementIndex,
  Architecture; guides 01 and 04 in every language; messages in every language.
- Tests: `BuildChallenge`, `ChallengeEntries` (announced tags on Nostr, multi-relay and Arweave; snapshot tags; the log;
  discovery under the week's tag), `ChallengeViewBrowser`, `NewDocumentDialogBrowser`, `HomeViewBrowser`,
  `PublicationShareLinkBrowser` (share text), `FunnelEventCounter`, and `run-bundle` joins from Home in the published
  build.
- Not done: entries shared only as a link, or only on Steem or Blurt, aren't found by others; no voting or winners
  (the page only lists, newest first); themes are a fixed list in code, so a new one ships with a release; no
  notification when a new week starts.

## Launch kit and launch-channel counts (unnumbered, 2026-10-08)

**Everything needed to take ForkBuild to Show HN, Product Hunt, Reddit, itch.io, its own networks and teachers, and to
tell afterwards which of them brought people.** The landing page, ready-made builds, guided first build, free share
links, previews, remix landing, installable app, 3D export, embeds and weekly challenge are in place; what was missing
was the posts themselves and a way to read their results.

- `docs/launch/`: the plan (order and timing, a pre-launch checklist, known issues to say up front, what to read on
  the counter afterwards), drafts for Show HN, Product Hunt, Reddit (r/threejs, r/WebGL, r/SideProject), itch.io
  (with a one-button launcher page, `itch/index.html`, since the app can't run inside itch's frame), Nostr, Steem and
  Blurt, and teachers (what can and can't be claimed, with no review against children's-privacy law), and a press
  kit.
- `scripts/press-kit.mjs` takes the press screenshots in a real browser with no network (Home on a desktop and a
  phone, the castle, harbor island and village square in the Editor, the challenge; Product Hunt's 1270 × 760);
  `docs/launch/press/` holds them.
- Launch-channel counts: a visit through `?ref=<channel>` (`hn`, `producthunt`, `reddit`, `itch`, `nostr`, `steem`,
  `blurt`, `edu`, `github`; `core/app/LaunchChannel.js`) is counted once as `/r/<channel>`, under the funnel events'
  rules (`application/settings/CountLaunchChannel.js`, from `ui/start.js`); the app then takes `ref` out of the
  address. Any other value is ignored.
- README: a **Try it now** link and a screenshot at the top, and the tagline the posts use.
- Privacy (and its translations).
- Tests: `LaunchChannel`.
- Not done, and not code: the posts themselves, the GitHub repository's description and topics (Settings), and
  seeding the challenge with real entries; see the checklist in `docs/launch/README.md`.

## Builds whose Signed Claim is on IPFS are found on the networks (unnumbered, 2026-10-08)

**Fix.** A Publication distributed with IPFS storage announces `ipfs://<cid>` as where its Signed Claim is. The
Repository's search of the networks and the weekly challenge read announced claims through the World Encounter
material sources, which had readers for Arweave, Steem and Blurt only, so an `ipfs://` claim went to the Arweave
reader and was never admitted: the first challenge entry, distributed to Nostr with Pinata pinning, was listed on the
device that published it and nowhere else. Links (`#/view/ipfs/…`) were unaffected; they use their own retriever.

- `composeWorldEncounterMaterialSources()` takes an `ipfsMaterialResolver` and sends `ipfs://` to it;
  `composeWorldDiscovery()` passes the same reader links use (`buildIpfsWorldEncounterMaterialResolver()`, the
  configured IPFS gateways, failing over in order).
- Tests: `IpfsClaimNetworkDiscovery` (the Repository and the challenge each admit an IPFS-stored claim, read from IPFS
  and never asked of Arweave).

## IPFS gateways that answer the site come first (unnumbered, 2026-10-08)

**Fix.** With IPFS-stored claims now read by the Repository and the challenge, the first challenge entry, a Signed
Claim pinned with Pinata, still wasn't found: from the site, `ipfs.io` and `dweb.link` refused it with 403 and no CORS
header, and `4everland.io` didn't answer, each waited out in turn. Checked live from the site, `ipfs.filebase.io` and
`gateway.pinata.cloud` served it.

- Default IPFS gateways, in order: `ipfs.filebase.io`, `gateway.pinata.cloud` (new), `ipfs.io`, `dweb.link`,
  `4everland.io`. A list a person saved keeps its own order until **Reset to Defaults**.
- The network searches wait 10 s per gateway (`DISCOVERY_CLAIM_IPFS_TIMEOUT_MS`), not a link's 30 s, so one gateway
  that never answers doesn't hold up every claim.
- Guide 10 (IPFS Gateway) and Privacy, in every language.

## Challenge entries distributed to Blurt are found (unnumbered, 2026-10-08)

**A build distributed only to Blurt now counts as a challenge entry for everyone, not only on its maker's device.**
Blurt has no narrow tags like Nostr's and Arweave's, but ForkBuild's Blurt build post already lists the build's own
tags (`json_metadata.tags`), the week's tag among them.

- `parseBlurtBuildPost()` keeps those tags (ForkBuild's own left out); the Blurt discovery reader passes them with each
  announcement.
- `BlurtPublicationDiscoveryQueryService.searchEnvelopes()` answers a build-tag discovery tag (`forkbuild-tag:<tag>`,
  `buildTagOfDiscoveryTag()`) with the publication announcements whose post lists that tag; the shared tag still finds
  them all.
- The challenge asks Nostr, Arweave and Blurt (`buildTagQueryServices`). The page and guide 04 say so, in every
  language; Privacy lists Blurt nodes for the challenge page; Protocol, AnnouncementIndex, Architecture.
- Tests: `BlurtChallengeEntries` (tags read back from a real build post; a fake chain answered by the real reader and
  query service).
- Not done: Steem, whose announcements are replies in monthly threads.

## Challenge entries announced on Steem are found (unnumbered, 2026-10-08)

**A build announced only on Steem now counts as a challenge entry for everyone.** Steem can't be searched for replies
by tag, but it needn't be: the app already reads every reply in the month's publication thread, as the Repository
does. What was missing was the tags themselves; a Steem announcement carried only its envelope.

- `steemDiscoveryAnnouncementOperations()` takes `tags` and writes a publication's build tags to
  `json_metadata.forkbuild.tags` (ForkBuild's own metadata, not Steem's `tags`, which mean nothing on a reply);
  `parseSteemDiscoveryAnnouncement()` reads them back. The announcer passes them through; the publisher reads them from
  the snapshot published on this device (`buildTagsFor`, as Nostr's and Arweave's do).
- `SteemPublicationDiscoveryQueryService.searchEnvelopes()` answers `forkbuild-tag:<tag>` with the replies listing it;
  the challenge asks Nostr, Arweave, Steem and Blurt.
- Page text and guide 04 in every language (with the date before which Steem announcements list no tags); Privacy
  lists Steem nodes for the challenge page; Protocol ("Announcing"), AnnouncementIndex, Architecture.
- Tests: `SteemChallengeEntries`.
- Not done: builds announced on Steem before this list no tags and aren't found; distributing one again would.

## A slow IPFS gateway no longer fails a build load (unnumbered, 2026-10-09)

**A build published to IPFS now opens even when the first gateway in the list is slow to find it.** Gateways were
tried strictly one after another, five seconds each: one that hangs on a CID it hasn't cached used up its whole wait
before the next was asked, and the gateway that had the build (6 s, in a real case) never got the time it needed.

- `IpfsGatewayFailoverContentStore` starts the next gateway alongside one that has been silent for `startNextAfterMs`
  (3 s by default), as well as on its failure; whichever answers first wins. A gateway answering promptly still ends
  the read before any other is contacted.
- Builds (Snapshot content) give each gateway 30 s instead of 5 s.
- Tests: `IpfsGatewayReadFailover` section L.

## Copy to another device by QR code (unnumbered, 2026-10-09)

**Builds no longer live in one browser unless you move a file.** Your Data → Copy to another device shows a one-off
QR code and link. Scanning it with a phone, or opening the link in another browser, copies everything ForkBuild keeps
on this device there: builds, structures, identities and settings. The other device lists what arrived and adds it
only when asked, keeping everything it already has.

- `core/app/QrCode.js`: a QR Code encoder (byte mode, versions 1–40, mask by penalty), checked module for module against
  an independent encoder for every version and level; `ui/components/QrCodeImage.js` draws it as SVG.
- `core/identity/DevicePairingCode.js`: the code is one base64url segment after `#/pair/` holding a one-off Ed25519 public key
  and a 32-byte secret.
- `identity/EphemeralIdentityProvider.js`: an in-memory signing identity, so pairing never uses (or needs unlocked)
  the person's own identity and the rendezvous servers never learn it.
- `application/devicePairing/DevicePairing.js`: the showing device publishes a WebRTC offer under the one-off key
  through the app's rendezvous servers; the other device finds it by the code, answers through the mailbox, and both
  one-off keys authenticate the connection. The showing device sends its backup (`DeviceBackupUseCase`), encrypted
  with the secret, in parts over `forkbuild:device-pairing`; the other device opens it with the code and merges it
  (`RestoreMode.MERGE`). A code serves one device for 10 minutes.
- Pages `/settings/data/pair` and `/pair/:code`; an entry on Your Data; messages in every language; guide 13, FAQ,
  Privacy (the rendezvous server row) and README.
- Tests: `QrCode` (golden symbols from the independent encoder), `DevicePairing` (two devices over real WebRTC and an
  in-memory rendezvous network: copy and merge, one device per code, a wrong secret, failures),
  `DevicePairingViewBrowser`.
- Not done: the device grants (`authorizeDevice`) stay unused: both devices hold the same identities instead.
  No in-app camera scanner; the phone's own camera opens the link. A device holding more than about 48 MB (the peer
  layer's 64 MB transfer limit, in base64) can't be copied this way and fails as a dropped connection; a backup
  file still works.

## Pillars, and the Experimental tools behind a switch (unnumbered, 2026-10-10)

**ForkBuild now says what it is for, in one place, and a newcomer no longer meets the Experimental tools.** A
creative-direction review of 1.3.0 found four visions competing in the app: an open protocol (VISION.md and the About
page), a creative builder (the Home page), an exploration game and a publishing system. The Home page had already
chosen the builder; this makes that the project's choice. Pillar served: all three, by keeping the first ten minutes
about building.

- `docs/Pillars.md`: the fantasy ("Build a little place. Anyone can remix it. Walk inside it with friends."), three
  pillars, the filter every feature passes, the words players see, the tone, what ForkBuild is not, and how each pillar
  is measured. README, VISION.md, Principles.md and CONTRIBUTING point to it; CONTRIBUTING asks each roadmap entry to
  name its pillar.
- VISION.md leads with the game; the engine and protocol are how it's built. The About page says the same, in every
  language.
- The menu's **Network** group is now **Advanced** (`app.nav.group.advanced`).
- **Show experimental tools** on Network Settings (`ExperimentalToolsSettingsStore`, `ExperimentalToolsSetting`), off
  until turned on and kept in the backup's Network settings. While it is off, Network Settings leaves out the Bitcoin
  Endpoint page and the Publications page leaves out its Wallet, Archive & Publisher Tools, whose intro points to
  Network Settings instead. A card's step that needs a wallet observed first still opens the panel for that visit.
  Every route still opens by its address.
- Guides 01, 09 and 10 and README, in every language.
- Tests: `ExperimentalToolsSettingBrowser`.
- Not done, from the same review: folding Distribute into Publish, a page of your own builds (My Worlds lists Worlds
  visited), the Builder's release (a larger brick kit, family trees, building on a plot in a World, builder stamps),
  and archiving the reconciliation and publisher leaderboard pages.

## The Builder's release: fifty bricks, family trees, Build here and stamps (unnumbered, 2026-10-10)

**Building gets as much as everything else.** The review behind docs/Pillars.md found the brick kit the thinnest
system in the game, remixing credited but never shown as a family, World View with no way back into building, and no
credit for building at all. This answers its second recommendation. Pillars served: building feels joyful (the kit,
the palette), every build has a family tree (family trees), and your work lives in a world (Build here, stamps).

- **Fifty bricks.** Thirty-three new core bricks (docs/BrickIDs.md): half cubes, 1x2 and 1x4 bricks, small and round
  plates, round bricks and pillars, more walls, a short beam and a log, a shallow and an inverted slope, gable and cone
  roofs and a ridge cap, a wide stair and a ladder, framed and round windows and a fence you can see through, a double
  door, shutters, a small arch, a chimney, a barrel, a bench, and a `nature` category (bush, pine, rock, lawn) with its
  own Build Library section. Each is one geometry in renderer/ThreeBrickFactory.js at exactly its declared size; the
  shallow slope and wide stair are walked as drawn (core/building/WalkableSurface.js); the link-preview worker draws them; all
  are named in every language. Two Village structures, Garden Cottage and Round Tower, use them, so every core brick
  still has a ready-made example.
- **Village colours.** core/building/VillagePalette.js: sixteen colours offered as swatches beside the colour picker in the
  Build Library and the Selection Inspector (ui/components/VillagePaletteSwatches.js).
- **Family trees.** core/publication/RemixFamily.js follows `parentDocumentId` back to the original and down through the remixes
  this device knows of, within limits it counts rather than hides. A shared link shows the tree
  (ui/components/remix/RemixFamilyTree.js); the challenge page shows one tree per chain of entries.
- **Build here.** World View's Build here opens the Editor on a new build for the spot the avatar stands on
  (core/world/BuildPlot.js, application/plot/BuildPlotStore.js, backed up with Worlds visited). The Editor says so in a
  banner, and publishing places the build on that spot (application/plot/BuildPlotPlacementStrategy.js, which
  PublishDocumentUseCase now asks with the document's id); after publishing the banner offers Go and see it. A plot is
  the builder's own note and claims no land.
- **Stamps.** core/catalog/BuilderStamps.js names six facts and their thresholds (builds published, remixes by others, builds
  remixed, challenges entered, the largest build's bricks, builds on a plot), gathered on this device by
  application/stamps/BuilderStampFacts.js. Home shows those earned, and nothing before the first. Facts, never points,
  levels or ranks (docs/principles/achievements.md).
- Guides 01 to 04 and the guide index, in every language; README, Architecture, BrickLibrary, BrickIDs,
  StructureLibrary, CapabilityMatrix, Privacy and Pillars.
- Tests: `BuildersKit`, `VillagePaletteBrowser`, `RemixFamily`, `RemixFamilyTreeBrowser`, `BuildPlot`,
  `BuildPlotBannerBrowser`, `BuilderStamps`, `BuilderStampsBrowser`; the structure and brick counts in
  `VillageLibraryExpansion`, `ForkableStructureLibrary`, `BuildLibraryUX` and `ExpandedBrickVocabulary`.
- Not done: tilting bricks about the other axes, which changes the document format and needs its own protocol change;
  and showing a week's challenge entries together as a walkable World.
- Upgrading: builds that use the new bricks can't be fully drawn by 1.3.0, as with any new brick.

## Tilting bricks onto their other sides (unnumbered, 2026-10-10)

**Any brick can lie on another side.** Bricks turned only about the vertical, so a post couldn't lie down as a beam,
a wall couldn't become a floor and a slope couldn't hang upside down as an overhang; the Brace was added only because a
diagonal couldn't be built any other way. Pillar served: building feels joyful.

- **Model.** core/building/BrickOrientation.js: a brick's `tilt` is a quarter turn about its own width axis, 0, 90, 180 or 270,
  applied before its `rotation`, so its orientation is Ry(rotation) · Rx(tilt) (a Three.js Euler of order `YXZ`).
  Every orientation a turn and a tilt make stays on the grid. A tilt of 90 or 270 swaps height and depth, which
  `orientedSize()` gives to everything that sizes a brick: SpatialBounds, SelectionBoundsService, AvatarCollision's
  `brickAabb()`, the avatar's step and movement constraints, and PlacementPositionService's resting height and
  stacking. A tilted ramp or stair is walked as the flat top of its box (`walkableSurfaceKindFor(id, tilt)`).
- **Format.** Written only when set: `tilt` on a Brick's JSON, `tilts` (one per brick) on a brick table whose bricks
  include a tilted one, and `tilt` on a `place-brick` command. Every untilted document keeps its bytes, content hash and
  blueprint fingerprint (BlueprintFingerprint and BlueprintSimilarity add a tilt to a brick's key only when set).
  DocumentValidator, `brickTableErrors()` and BlueprintImportValidator refuse any other tilt. `PROTOCOL_VERSION` is
  unchanged: an older copy ignores the field and draws those bricks upright (docs/Protocol.md, "Brick Tilt").
- **Copies.** Placing, pasting, duplicating, repeating, deleting and undoing, structures, their composition and forks,
  blueprints and the ready-made builds all carry the tilt.
- **Drawing.** BrickRenderer describes a `rotationX`; BrickInstanceRegistry builds each instance's matrix from the
  Euler; WorldRenderer's structure placements, the placement, structure and composition previews and claimed-build
  ghosts set it (renderer/applyBrickOrientation.js); BuildMeshExtraction exports it to glTF, STL and OBJ; the
  link-preview worker reads `tilts` and tilts each brick before turning it.
- **Editing.** `T` (Shift+T the other way) tilts the brick about to be placed. With bricks selected, **Tilt** (`T`,
  `transform.tilt`; `transform.tiltBack`) lays each on its next side where it stands, its bottom kept at the same
  height, as one undo step: TiltBrickCommand carries the new tilt and position, so collaborators replay the same brick.
  Tilt is on the Selection panel, the touch bar and in the Command Palette; a placed structure turns but doesn't tilt.
  It plays the rotate sound. Every language.
- Guide 02 and the Controls Reference in every language; Protocol, Architecture, BrickLibrary, README, Pillars.
- Tests: `BrickTilt` (orientation, format and hashes, bounds and collision, placing, tilting a selection and undo,
  copies, drawing and export); `EditorSidebarLayoutBrowser` lists Tilt among the selection's everyday actions. Checked
  in the real Editor: a post placed tilted and one tilted after placing are saved with `tilts` and rest on the ground.
- Upgrading: builds with tilted bricks show those bricks upright in 1.3.0 and earlier.

## Counting what says whether building lands (unnumbered, 2026-10-10)

**The launch week can now say how much people build, whether they come back, and whether builds are remixed.** The
launch counters said who arrived, who joined the challenge and who shared a link, but not whether a published build
held twelve bricks or four hundred, whether anyone published a second, or whether copies were finished. Those are the
numbers that say whether the Builder's release changed anything. Pillar served: all three, by measuring them
(docs/Pillars.md, "Measuring it").

- **What is counted.** The first time a build is published from a browser, the visitor counter hears its brick range,
  one of five fixed paths named by its lowest count (`/e/publish-bricks-0`, `-1`, `-10`, `-50`, `-200`); `/e/second-build`
  when it is that browser's second build, which happens once; and `/e/remix-published` when it is a copy of a build the
  browser didn't publish. Publishing a build again sends nothing, so the ranges add up to the builds published.
- **How.** `publishedBuildEvents()` and `publishedBrickRangeEvent()` in core/app/VisitorCount.js decide from the
  Publication, its bricks (`worldBrickCount()` in core/catalog/BuilderStamps.js, structure placements aside, as the stamps
  count) and the browser's own published builds (LocalDiscoveryProvider), which it already keeps; nothing new is
  stored. `FunnelEventCounter#publishedBuild()` sends them under the daily count's rules: the official site only,
  never with Global Privacy Control or Do Not Track, never with **Count this browser** off. Counted after a publish
  from the Editor and from World View.
- Privacy (and in every language), the **Your Data** text in every language, the launch kit's "Measuring it" and
  Pillars.
- Tests: `FunnelEventCounter` publishes real builds and checks each path, that a republish and a copy of one's own
  build add nothing, and that no title or id is sent.
- Not done: telling apart a builder who comes back on another day from one who publishes two builds in one sitting;
  the counter keeps totals only and can't join paths into one person's.

## The leaderboards and reconciliation retired (unnumbered, 2026-10-10)

**ForkBuild no longer has leaderboards, publisher rankings or the reconciliation pages.** They ranked publishers and
reconciled signed claims about those rankings, which contradicts "no points, levels or rankings of people"
(docs/Pillars.md, "What we are not making") and served no player; since 1.3.0 they sat behind **Show experimental
tools**. Pillar served: building feels joyful, by taking a scoreboard out of a builder. Recommendation 3 of the
creative-direction review (docs/Pillars.md, "Where this came from").

- **Pages.** `/leaderboard`, `/publisher-leaderboard`, `/publisher-snapshot-claim`, `/reconciliation-workspace`,
  `/reconciliation-leaderboard` and `/evidence-export-comparison` are gone; an old link to one opens Home
  (ui/router/index.js). The Publications page's Archive Tools no longer link to them. Their CSS and their 219
  messages in every language went with them.
- **Code.** Everything only those pages reached: application/leaderboard/, application/claimSnapshotReconciliation/,
  ui/components/reconciliation/, the publisher achievement profile, badge and statistics views, and achievement
  evidence export, exchange, merge and fingerprint (most already unused); 107 modules, about 27,000 lines. Achievements
  themselves stay on the Publications page.
- **Signed claims.** core/PublisherLeaderboardSnapshotClaim.js and `LocalAuthorizationVerifier#verifyPublisherLeaderboardSnapshotClaim()`
  are removed; nothing signs or accepts such a claim now. The signature purpose `publisher-leaderboard-snapshot-claim`
  stays in core/publication/Signature.js, retired, so the string is never reused.
- **The observation archive keeps schema 10.** Its leaderboard claim, reconciliation decision and revalidation
  observation collections are gone from the model, the difference, the replacement review, the inspection and the
  import count. On reading, each must still be a list (as schema 10 has always required) and is dropped; on writing,
  each is an empty list. So an archive saved with them still loads and imports with every other fact, an older copy
  of ForkBuild still reads what this one writes, and an archive that never had them keeps its fingerprint. Bumping the
  schema would have emptied every saved archive, since another schemaVersion loads as an empty one.
- docs/principles/achievements.md is now "Achievements and credit"; its 14 ranking and reconciliation rules move under
  "Retired", kept so old citations resolve. Guide 12 is "Archive & Achievements" (file name kept for links), with a
  short "Retired" section, and guides 09 and the guide index follow, in every language; README, Architecture,
  Pillars and Translating too.
- Tests: 99 test files of the removed code are removed with it. `PublicationObservationArchive` Section G loads an
  archive saved with leaderboard claims and decisions, keeps its other facts, drops those, saves exactly as an archive
  that never had them, and still refuses a retired collection that is missing or not a list. The archive fingerprint
  vectors are unchanged. Checked in the real app: each old address opens Home, from a fresh load and from in-app
  navigation, and the Publications page opens with no errors.
- Not done: Publisher Associations stay on the Publications page; with the publisher cards gone they only label
  publications, and folding or removing them is a separate call.

## Publisher Associations retired (unnumbered, 2026-10-10)

**The Publications page no longer has Publisher Associations.** They let a person label their Bitcoin and Base
publication records with a self-declared publisher name, for the publisher leaderboard and the publisher achievement
cards. Those went in "The leaderboards and reconciliation retired" above, and nothing else read the labels: a second,
unverified name beside the signing identity that already says who made a build. Pillar served: your work is yours,
under one identity. Finishes that entry's "Not done".

- **Card and code.** The Publisher Associations card in References & Achievements, `usePublisherAssociations`, and
  application/publisher/'s association modules (CreatePublisherPublicationAssociationRecordUseCase,
  PublisherAssociationView, PublisherIdentityRecord, PublisherPublicationAssociationRecord and its history and history
  view): 7 modules, about 630 lines, and 22 messages in every language. Publishing (CreatePublisherUseCase) is untouched.
- **The observation archive keeps schema 10.** `publisherPublicationAssociationRecords` and its provenance join the
  retired collections (LEGACY_FIELDS): read as lists and dropped, written empty. They are gone from the model, the
  difference, the replacement review, the inspection and the import count. An archive saved with labels loads and
  imports with every other fact; the labels are dropped. An archive that never had any keeps its fingerprint.
- Guide 12 loses its Publisher Identity section and its "Retired" section says so; guides 09 and the guide index
  follow, in every language. The Wallet, Archive & Publisher Tools panel keeps its name for now.
- Tests: `PublisherPublicationAssociationRecord` is removed with its code. `PublicationObservationArchive` Section G
  now also loads an archive saved with a publisher association and drops it, and refuses one whose association
  collection is not a list. The archive fingerprint vectors are unchanged.

## "Wallet & Archive Tools" (unnumbered, 2026-10-10)

**The Publications page's tools panel is now called Wallet & Archive Tools.** It was "Wallet, Archive & Publisher
Tools", but with the publisher leaderboards and Publisher Associations retired it holds no publisher tools: its tabs
are Blockchain Anchoring, Archive Tools and References & Achievements. Pillar served: none directly; the words players
see should match what's there (docs/Pillars.md, "Words").

- The message `publications.walletArchivePublisherTools` is `publications.walletArchiveTools`, in every language
  (Wallet- & Archivwerkzeuge, Herramientas de billetera y archivo, Outils de portefeuille et d’archives, Alat Dompet &
  Arsip, ウォレット・アーカイブ用ツール, 지갑 및 아카이브 도구, Ferramentas de carteira e arquivo). The page's intro, the
  Experimental note and the Network Settings hint no longer mention publisher tools.
- Guides 09 to 12 in every language, README, Pillars and Protocol; the setting's comment and two browser tests that
  find the panel by its name.

## No new networks, and how one is added (unnumbered, 2026-10-10)

**docs/Pillars.md now says no new network or chain joins until the building numbers move, and how one is added when
it does.** The creative-direction review's third recommendation asked for the freeze; talking it through added the
shape that makes networks optional without narrowing what players can find. Pillar served: your work is yours, and
lives in a world (every copy still finds builds on every substrate).

- **Readers and writers.** A network's reader (finding its announcements, fetching what is stored there, checking
  its proofs) runs in every copy, whatever a player switched on, so discovery searches every substrate; adding one is
  a project decision, the Privacy page names its servers, it gives up on its own without holding up the others, and it
  needn't load before the first screen. A network's writer (publishing, announcing, storing, anchoring, wallets and
  their settings) is a plugin a player switches on, nothing outside it names the network, and ForkBuild works with
  none.
- Today Nostr, Arweave, Steem and Blurt are the substrates discovery searches; Bitcoin and Base hold anchor proofs
  only. CONTRIBUTING points a change that adds or reworks a network to the rule.
- Not done: splitting the existing networks. Bitcoin's and Base's wallet pipelines become plugins first, with their
  proof checks loaded when an anchor needs one; then Steem's and Blurt's writers, with their readers loaded when the
  background sync first runs. Whether those writers are on by default waits for the launch numbers.

## Bitcoin's and Base's wallets as plugins (unnumbered, 2026-10-10)

**Bitcoin's and Base's wallet steps are now network writers: plugins this device builds only when switched on.** Until
now the Publications page built both wallet pipelines (about 13,500 lines in 114 modules) for anyone who opened it,
even with the Experimental tools hidden. This is the first network split as docs/Pillars.md "Networks: readers and
writers" describes. Pillar served: your work is yours (one identity; a chain is something a player adds, not the core).

- **Switches.** core/publication/NetworkWriters.js names the writers (`bitcoin`, `base`); NetworkWriterSettingsStore keeps which are
  on (`network-writer-settings`, off until switched on, in the backup's Network settings). Network Settings lists
  **Wallets**, with **Bitcoin wallet** and **Base wallet**, under Show experimental tools
  (ui/components/NetworkWritersSetting.js). Every language.
- **Readers stay for everyone.** ui/main/composeAnchoring.js builds every network's anchor reader: proof checks and
  evidence views for Arweave, Steem, Blurt, Bitcoin and Base, and Bitcoin's confirmation and reconcile (about 2,200
  lines for Bitcoin and Base). They load with the Publications page, as before, never at startup; loading them only
  when an anchor needs checking wasn't worth the extra machinery at that size.
- **Writers as plugins.** ui/main/plugins/composeBitcoinWallet.js (the PSBT pipeline, funding, broadcast and
  confirmation, and the one-shot Bitcoin publisher, which now joins the shared registry only with its writer) and
  composeBaseWallet.js (the Base wallet, plan, sign, finalize, broadcast and inclusion). ui/main/NetworkWriterLoader.js
  imports and builds the ones switched on once the `anchoring` group is built, and one switched on later at once; each
  is built once, and a failed one is tried again.
- **The Publications page** offers a wallet's steps only while its switch is on, read when the page opens
  (ui/views/decentralizedPublications/networkWriterServices.js), and its Blockchain Anchoring tab points to Network
  Settings while one is off. With Bitcoin's switched off, the Proof / Anchoring Provider page no longer lists Bitcoin;
  a saved Bitcoin preference reports its provider missing, as any missing provider does.
- Guides 10 and 11 in every language, Architecture, Pillars.
- Tests: `NetworkWriters` (the switches, the readers with no wallet built, each plugin's services, the loader, and that
  only the plugins reach the wallet modules); `NetworkWritersBrowser` (the switches on Network Settings, and each
  wallet's card on the Publications page only while its switch is on); `SubstrateRoleMatrix` composes Bitcoin's plugin
  before Bitcoin creates anchors; `InitialLoadModuleGraph` keeps the plugins out of the first load.
- Upgrading: someone who used a Bitcoin or Base wallet switches it on once under Network Settings → Wallets.
- Not done: the Publications page's wallet cards still live in its templates and composables, which name Bitcoin and
  Base; moving them into the plugins is a later step. Steem's and Blurt's writers come next.


## Steem's and Blurt's writers as switches (unnumbered, 2026-10-10)

**Posting to Steem and Blurt is now a writer each device switches on.** Until now every copy offered both networks in
every publish, comment, place-name, storage and anchor picker, and a new player met two chains and their Keychains
before building anything. This finishes the split docs/Pillars.md "Networks: readers and writers" describes, after
Bitcoin's and Base's wallets. Pillar served: your work is yours (a chain is something a player adds, not the core).

- **Switches.** core/publication/NetworkWriters.js adds `steem` and `blurt`, and says which networks can be written to
  (`isWritable`, `writableKeys`). NetworkWriterSettingsStore takes defaults: Steem's and Blurt's start on where an account
  to post as is already saved, so a device that posted before keeps posting (adopted once as the app starts, so
  clearing the account later doesn't switch it off); a switch saves only itself. Each network's
  settings page has **Post to Steem (Blurt) from this device** under **Posting**, with the account form shown only
  while it is on (ui/components/networkWriters/NetworkWriterSwitch.js). Every language.
- **Readers stay for everyone.** Discovery of builds, Snapshots, place names and comments, reading links, resolving
  stored Snapshots and checking anchors all run whatever the switch says.
- **Enforced where it posts.** The Steem announcer and the Blurt poster refuse while the switch is off, saying where to
  switch it on; every Steem and Blurt write (announcements, comments, content storage, anchors) goes through them.
  A notice's picture isn't uploaded either.
- **Offered only while on.** The storage registry and the anchor publisher registry follow the switch live
  (ui/main/followNetworkWriterSwitches.js), so the publish dialogs' storage choices, the Publications page and the
  Proof / Anchoring page follow too; the network pickers (Editor and World View dialogs, the Publications page,
  comments, place names, the Announcement / Discovery page) list Steem and Blurt only while on
  (ui/components/networkWriters/useWritableNetworks.js). A saved default naming a switched-off network seeds Nostr.
- **Not a plugin.** Unlike the wallets, these writers share their readers' runtime (one RPC client; the content store
  reads and writes), and are about 1,900 lines with their readers, so nothing is loaded later: the switch decides what is
  offered and whether anything posts.
- Guide 10 in every language, Architecture, Pillars.
- Tests: `NetworkWriters` (the switches and their defaults, which networks are writable, the anchor registry following
  the switch), `SteemAnnouncer` and `BlurtPoster` (nothing posted while off), the bundled site (a new visitor's Steem
  page and preferred network, switching on, and a device with a Blurt account starting on).


## First-impression polish (unnumbered, 2026-10-11)

**What a newcomer meets first now looks finished and speaks the player's words.** A creative-direction review of the
1.3 line found that the starter house, the first thing Home's main button opens, had its chimney floating above the
roof, that the Editor named it "Forked from village:house", and that the tagline above Home's title still said "Build.
Fork. Share. Evolve." although docs/Pillars.md says remix and own your work. Pillar served: building feels joyful (a
newcomer's first build starts from something that looks right), with every build has a family tree (credit named in
its words).

- **Nothing floats on a hipped roof.** A core:roof_hip is a pyramid, so a brick set on its box stands in mid-air over
  the slope. House's and Large House's chimneys were green cubes set that way; they are now core:chimney bricks rising
  through the roof. Village Hall's cupola balanced on one cap's peak; it now rises from inside the roof, in the walls'
  colour, under its own cap. `StructureRoofSupport` checks every built-in structure.
- **A Mill with sails.** The Mill was three grey blocks with a cap; it is now a sandstone tower with four cream sails
  on timber stocks round a hub, laid out as a pinwheel. Its description says so in every language.
- **A warmer Home village.** Home's turning village shows the Garden Cottage, built from the Builder's kit, instead of
  the grey Watchtower.
- **Credit by name.** The Editor's header says "Remixed from House" (the structure's name in the chosen language)
  rather than its id, and a personal blueprint by a short id (`parentStructureName`, filled in by EditorView).
- **The player's words** (docs/Pillars.md, "Words"), in every language: Home's tagline is "Remix anything. Own your
  work." (`homeView.tagline`, which replaces `homeView.buildForkShareEvolve`), and package.json's description matches;
  the Repository's **Fork** buttons say **Remix**; "Forked from" is "Remixed from"; the Editor's Recent menu and import
  speak of builds, not documents; the fork notices say "your own copy"; World View's status says **✎ Editing your
  copy**; after Publish the Editor says what to do next (share the link, or Distribute) instead of "Shared World
  published successfully."; and the challenge's "How to enter" no longer names four networks or "Document
  Properties", but where the tag is (✎, by the build's title) and that Distribute is what puts a build on the page.
- The user guide's contents no longer say to log in before placing a first brick, and guides 02, 03, 04, 09, 13 and
  the FAQ quote the new labels, in every language.
- Tests: `StructureRoofSupport` (the check finds the old chimney; no built-in structure has a floating brick; House and
  Large House use chimney bricks); `EditorSidebarLayoutBrowser` (the header names a built-in structure, never its id,
  and anything else by a short id).
- Not done (from the same review): a "walk here with me" link, publishing without first creating a passphrase
  identity, folding Distribute into Publish, a visitor's World View with the protocol panels under Advanced, and more
  challenge themes.


## Walk here with me (unnumbered, 2026-10-11)

**One link brings a friend into the World you're standing in.** The fantasy's last clause, "walk inside it with
friends", had no path a newcomer could take: walking together meant creating an identity, then either swapping a
WebRTC invitation and its reply by hand on the Peers page or joining a public lobby that lists you to strangers. The
creative-direction review of 2026-10-11 called it the weakest pillar. Pillar served: your work is yours, and lives in a
world (a build is a place you visit with friends).

- **The link.** World View's **Walk here with me**, beside **Build here**, opens a dialog with a link (and its QR
  code), who is on the way and who has arrived. A friend who opens it (`#/walk/<code>`, core/social/WalkTogetherCode.js) logs
  in if they haven't, is told that joining shows each side the other's IP address, clicks **Join**, and lands in the
  same World, where the two see each other. One link serves any number of friends for 30 minutes while the host stays
  in World View; **Stop the link** ends it, and friends who joined stay connected.
- **How it connects** (application/walkTogether/WalkTogether.js). The meeting uses one-off keys on a peer session of
  its own (application/peer/OneOffPeerSession.js, now shared with device pairing), so the rendezvous servers never see
  either identity and neither is made discoverable. Over it the host sends its name, the World as a link-only payload
  and an invitation from its own peer session; the guest checks and keeps the World as opening a `#/s/` link does,
  accepts the invitation expecting the host's identity, and sends back its reply. What remains is an ordinary
  authenticated peer connection between the two real identities, so presence, profiles, gestures and vehicles travel
  as for any connected peer, under each side's visibility settings. Nobody is remembered or befriended by it.
- **Only a published World.** A guest can only check a signed, published build, so an unpublished World's dialog says
  to publish it first.
- **Counting it.** `/e/walk-link` when a link is made and `/e/walk-joined` when a friend arrives, under the visitor
  count's rules (docs/Privacy.md, docs/Pillars.md "Measuring it", the launch kit).
- Every language: the dialog, the guest's page, a "walk" purpose for the login dialog, guide 03's new section and the
  Privacy page. docs/Protocol.md ("Walk links") and docs/Architecture.md describe it.
- Tests: `WalkTogether` (two friends join one host through one link over real WebRTC and an in-memory rendezvous
  network, ending up authenticated to each other's real identities; the rendezvous network never sees them; a World
  that doesn't check out connects nobody; an unpublished World, a signed-out host, no rendezvous server, a damaged,
  unknown or expired link, and closing the link); `WalkTogetherBrowser` (the guest's page from log in to World View,
  its failures, and the host's dialog at phone width); `FunnelEventCounter` (the two paths).
- Not done: walking together in the challenge plaza (it has no single World to send); a link that keeps working after
  the host leaves World View; and showing the host which friends' avatars their own visibility settings hide.


## A first publish asks only for a name (unnumbered, 2026-10-11)

**Publishing your first build no longer starts with a passphrase form.** The guided first build's last step, "Publish
and share a link", opened a dialog asking for a display name, a passphrase typed twice, or a ticked opt-out, before
anything could be shared; the creative-direction review of 2026-10-11 named it the funnel's sharpest step, and walk-link
guests met the same form. Pillar served: building feels joyful (a newcomer finishes and shares a first build), with
your work is yours (the build is still signed by a key the player holds).

- **Quick start** (ui/components/LoginModal.js). Opened by Publish or a walk link on a device that holds no identity,
  the dialog asks only for a name: **Publish as …** (or **Walk as …**) creates an identity without a passphrase, logs
  in and goes on. **Protect it with a passphrase now** opens the full form, keeping the name; **Publish unsigned** stays.
  With any identity on the device, or from the header's Login, the dialog is unchanged.
- **The trade, said plainly.** Such an identity is the one **Create without a passphrase** always made: its key is
  unencrypted in this browser and it shows as **⚠ Unprotected** on My Identities, where **Protect with Passphrase**
  adds one. The dialog says the key stays in the browser and can be protected now or later, and after publishing the
  Editor says anyone using this browser could publish as you, with **Add a passphrase**
  (ui/components/ProtectIdentityNote.js). docs/principles/identity.md records the rule.
- Every language: the dialog and the reminder, guide 01's "Logging in" and the Privacy page; README.
- Tests: `LoginModalQuickStartBrowser` (a name and Publish as …, creating no passphrase; the full form one click away
  with the name kept; no quick start when an identity exists or from Login; the reminder only for an identity without
  a passphrase); `WalkTogetherBrowser` follows the walk link's quick start.
- Not done: a reminder outside the Editor (Your Data's backup reminder could carry it), and keeping a quick-start key
  wrapped by a device-bound WebCrypto key, which would protect it from anything that copies the site's storage but
  not from script running in the page, and would not survive a backup restored elsewhere.

## A visitor's World View (unnumbered, 2026-10-11)

**World View opens as a place, not a console.** A friend arriving through a **Walk here with me** link landed in a panel
of coordinates, a "Camera: … · Editing: …" line, Place Names, Claimed Builds, World Encounters and the publication's
network tools; the creative-direction review of 2026-10-11 named it the screen that read most like a debugging console,
and the walk link made it the first screen a guest sees. Pillar served: walking inside it with friends (the guest sees
the build, its maker and what to do), with building feels joyful (**Build here** and **Edit a Copy** lead the panel).

- **A visitor's view by default** (ui/views/WorldView.js and its templates). The coordinates, Search's Location fields
  (ui/components/WorldSearchPanel.js's `showLocation`), the Camera · Editing line,
  Nearby's Place Names, Claimed Builds and World Encounters groups, the Own Publication panel and Move Placement, the
  unloadable-Worlds list and the avatar diagnostics show only with **Show advanced tools**, the last thing in the panel.
  The compass, place names, Search, Locations, Map, Places, avatar controls and the build's Save and Publish stay.
- **Remembered per device** (application/settings/WorldViewDetailStore.js, provided as `worldViewDetailStore`); a
  damaged entry, a storage error or no store at all is a visitor's view. Discovery behind the hidden panels keeps
  running, except the World Encounters canvas, which runs only while shown.
- **Edit a Copy of the World you're in.** When the active build isn't yours, the panel's top row offers **Edit a
  Copy**, through the same handoff as the Inspection panel's.
- **The plaza is a place with no entries** (core/library/PlazaSquare.js). Visiting a challenge plaza stands a paved
  square of sandstone slabs in the open middle, with a well, three benches, four lamp posts and bushes, drawn and solid
  like an exhibit and gone when the visitor leaves; every brick stays inside the open middle and the arrival spot is
  clear.
- Every language: the switch and its hint; guide 03 ("A visitor's view, and Advanced", and a pointer on each Advanced
  section); docs/Architecture.md; the Privacy page lists the new setting.
- Tests: `WorldViewDetailStore` (the default, the saved choice, damage and storage errors);
  `PlazaSquare` (known bricks, inside the open middle whichever way they turn, a clear middle, one building);
  `WorldViewPanelLayoutBrowser` (a visitor's Nearby without the network groups; no Camera · Editing line and no
  coordinates until Advanced).
- Not done: residents asking about builds ("Someone should build a bridge here"), and a plaza square that changes with
  the week's theme.

## Publish sends it where it goes (unnumbered, 2026-10-11)

**Distribute is folded into Publish.** Publishing kept a build on the device and offered **Distribute** as a second
step every time; docs/Pillars.md ("Infrastructure, kept out of sight") asked for one verb, Publish, with one choice
inside it, and the creative-direction review of 2026-10-11 named the separate step as friction at the peak moment.
Pillar served: your work is yours (it reaches the open networks in the same step), with building feels joyful (one
click from a finished build to one anyone can find).

- **Where it goes, chosen once** (ui/views/editorView/usePostPublishDistribution.js, `rememberDestination`). After
  Publish, the Editor's notice offers **Choose where it goes**, which opens the old dialog as **Where it goes**
  (ui/components/EditorDistributionDialog.js, `forPublish`), with **Send** and **Send here every time I publish**,
  ticked by default. A send that works with it ticked is kept (application/settings/PublishDestinationStore.js); each
  signed Publish after that sends there by itself, and the notice says sending, sent, or what failed, with **Try
  again** and **Change where it goes**. Unticking forgets the choice at once.
- **Not sent by itself:** an unsigned build; a destination whose network writer has been switched off since, or whose
  storage this device no longer offers; remote pinning, whose token lasts only for the visit (never kept); and an
  authorship claim's notice, which stays **Distribute**. Nostr and Arweave still sign through the browser's extension
  or wallet, so every send asks the person to approve it; nothing is sent while nobody is looking.
- **The village's stray green cubes** (core/library/VillageLibrary.js). The Well's stone ring, the Market Stall's
  counter and the Fence Segment's posts were core:cube at its default green; they are stone and oak now, and the
  plaza square no longer recolors its well.
- Every language: the notice, the dialog's title, lead, Send, the box and its hint; guide 04 ("Where it goes —
  sending a build as you publish"), the Distribution overview, the Privacy page and docs/Architecture.md; Pillars.
- Tests: `PublishSendsWhereItGoes` (nothing sent until chosen; a working send kept and the next publish sending there
  by itself; a failed send reported with the build still published; unsigned builds, an unticked box, a switched-off
  network and authorship claims sending nothing; remote pinning never kept; the store's validation);
  `WhereItGoesDialogBrowser` (the dialog's title, Send and box, and the authorship claim's unchanged dialog);
  `VillageLibraryExpansion` gains "no Village cube is left at the default green".
- Not done: an app-held Nostr key, so publishing could reach Nostr without a browser extension; the World View and
  Publications page Distribute buttons, which stay under Advanced.

## Residents wonder what's missing (unnumbered, 2026-10-11)

**The world now gives reasons to build.** A World Resident only ever told you what was around; the creative-direction
review of 2026-10-11 found that, apart from Build here, nothing in World View led back to building, and suggested
residents ask about builds without becoming quest-givers. Pillar served: your work lives in a world (it "connects the
world back to building, so exploring gives you reasons to build"), with building feels joyful (one click from a thought
to a ready-made start on that spot).

- **What the ground lacks** (core/world/ResidentWish.js, pure). Looking out to 40 m, a resident finds a river (a bridge over
  it), still water (a dock on it), dry high ground (a lookout), or else open, dry ground 14 m past its home on the far
  side from its World (a well, pavilion, market stall or cottage, chosen by the ground's 50 m cell). A spot with a build,
  structure or loaded World within 10 m has nothing to wish for. Same ground, same thought, for everyone.
- **When it says so** (application/worldNavigation/residentMethods.js). Every third conversation, and whenever it has
  nothing else to say, it says the wish instead of its usual remarks, as one statement with where the spot is: "Nobody
  has ever built a bridge over the river about 30 m to the east."
- **Build there** (ui/components/ResidentSpeechActions.js). While it is said, a **Build a bridge there** (dock,
  lookout…) button sits where the Focus buttons do. It opens the Editor on a plot for that spot in the resident's World
  (`/editor?plot=…&start=village:bridge`, core/world/BuildPlot.js) whose new build starts as a copy of the Village structure
  (ui/views/editorView/useBuildPlot.js); publishing stands it there, as Build here does.
- **Never a quest:** nothing is stored, tracked, checked or rewarded, and the resident is the same whether or not
  anyone builds it. docs/principles/vehicles.md gains "A Resident May Wonder What's Missing, Never Ask For It".
- Every language: the seven wishes, their buttons and the button's hint; guide 06 (Residents) and the Controls
  reference.
- Tests: `ResidentWish` (every starter is a Village structure; river, still water, high ground and open ground each
  give their wish at a real spot of the default World; the same inputs give the same wish; a built spot gives none;
  statements, labels and the every-third-time cadence); `ResidentTalk` (a session's resident wonders aloud only on
  wish turns, in one sentence, offering a Village structure on a spot in its own World); `BuildPlotStarter` (a plot
  link naming a structure starts from a copy of it; without one, or when it can't be copied, the build starts empty);
  `WorldViewPanelLayoutBrowser` (the Build there button).
- Not done: wishes drawn from what the World's own builds are (a village with no chapel), and a wish that changes with
  the week's challenge theme.

## Half a year of themes, and families to start from (unnumbered, 2026-10-11)

**More challenge themes, and shelves that are never empty.** The weekly challenge had eight themes, so they came round
every two months, and "Lighthouse" and "Tower" both started from the Watchtower; a new player found "0 publications"
in the Repository and "0 entries" on the challenge page, with nothing showing what a family of remixes looks like. The
creative-direction review of 2026-10-11 asked for 26 or more themes, each with its own starter, and a curated set for
empty shelves. Pillar served: remixing is how you play (the families show it before anyone has published), with
building feels joyful (a fresh theme every week for half a year).

- **26 themes** (core/challenge/BuildChallenge.js). Eighteen join the eight: village well, harbor, barn, garden, workshop,
  fortress, bandstand, front porch, stables, round tower, island, harvest store, village hall, grand house, walls and
  fences, village square, silo and family home, each starting from a build of its own (no two themes share a starter),
  with three ideas. Lighthouse now starts from a real lighthouse. **Weeks before CHALLENGE_EPOCH keep the eight-theme
  turn** they ran with, so the week of 5 October is still `chapel-20261005` and its entries still carry its tag; weeks
  0–7 are as they were, and the ninth week brings the ninth theme instead of the first again.
- **The collection library** (core/library/CollectionLibrary.js, `collection:*`): seven ready-made builds made as
  real remix chains, each its parent's bricks with more added — the House → House with a Porch → House with a Garden
  and House with a Tower; the Watchtower → Lighthouse → Lighthouse and Keeper's Cottage; the Mill → Mill and Granary
  → Farmstead. Who came from whom lives beside the library (COLLECTION_REMIXED_FROM), never in a Structure. They are in
  the Build Library under *collection* and start four themes.
- **How remixes grow** (ui/components/featured/CollectionFamilies.js): the three families as trees, each name opening
  a copy in the Editor, in the Repository's ready-made shelf and on any challenge week with no entries. They are the
  app's own examples and are never shown as anyone's publications.
- Every language: the 18 themes' titles and briefs, the seven builds' names and descriptions, the category and the
  families' title and lead; guide 04 (Ready-made builds, The weekly build challenge); docs/Architecture.md.
- Tests: `BuildChallenge` (past weeks keep their themes and tags, 26 themes, the ninth week's theme, distinct
  starters); `CollectionLibrary` (registered, named, on the ground; each keeps every brick of its parent and adds to
  it; the three families; every theme's starter and ideas exist and have words); `CollectionFamiliesBrowser` (nested
  trees of links into the Editor); `ChallengeViewBrowser` (an empty week shows the families); `BuildLibraryUX` (the
  collection category follows showcase).
- Not done: thumbnails in the family trees, and families made from the community's own remixes once there are some.

## Numbers to reach, and a guide in two parts (unnumbered, 2026-10-11)

**The counters now have targets, and the user guide separates playing from the machinery.** docs/Pillars.md said "no
new networks until the building numbers move" without saying what moving meant, so the gate could never clearly pass
or fail; and the user guide's "Start here (read in order)" was 13 chapters, four of them about infrastructure. The
creative-direction review of 2026-10-11 asked for numeric targets and for the guide to be split into Play and
Advanced. Pillar served: all three (each now has a number to reach), with the guide's Play half serving building feels
joyful (a newcomer reads only what playing needs).

- **Targets** (core/app/LaunchTargets.js, pure): seven, each a pillar's question as a number over one week, with the fewest
  it must be counted from before it means anything — the median published build at 10 bricks or more and second builds
  at 20% of builds (both from 50 builds); links opened per link made at 100% (from 20 links), copies per opened link at
  10% (from 50 opens), remixes per build at 15% (from 50 builds); friends arrived per walk link at 50% and plaza visits
  per challenge join at 25% (each from 20). Each is met, missed, or too few to say.
- **The gate on new networks** opens only when both building targets are met; docs/Pillars.md now says so, with the
  table of targets under "The numbers to reach" and what a missed one points at.
- **The scorecard** (`node scripts/launch-scorecard.mjs`): reads a week's counts as GoatCounter's CSV export (counted
  a row per hit), a JSON object or plain `path total` lines, and prints each target by pillar and the gate.
  docs/launch/README.md says how.
- **The user guide in two parts** (docs/user/README.md and its seven translations): **Play (read in order)** — Getting
  Started, The Editor, World View, Publishing & Forking, Avatars & Presence, Your Data — and **Advanced** — Identity &
  Login, Peer Connections & Friends, Chat & Conversations, Publications & External Evidence, Network Settings, Evidence
  & Storage, Archive & Achievements — with a line saying what each half is for. The World View and Publishing entries
  now describe what a player does there (Build here, Walk here with me, residents; choosing where builds go, the
  challenge and family trees) rather than the network tools now under Advanced. No page moved, so no link broke.
- Tests: `LaunchTargets` (every target reads paths the app counts; the median build; met, missed and too few; the gate;
  JSON, GoatCounter export and plain counts; the scorecard's grouping and gate line).
- Not done: a banner on each Advanced chapter saying it is optional, rewriting VISION.md's engine half for
  contributors, and renaming chapter 12 now that it has no leaderboards.


## Step inside: doors and arches you can walk through (unnumbered, 2026-10-11)

**You can walk into what you build.** The fantasy's third beat is "walk inside it with friends", but a creative-direction
audit (docs/reviews/CreativeDirection-2026-10-11.md, finding 1) found nobody could: every brick collided as its one
box, so a door panel filled the gap left for it and an arch, drawn with an opening, was a solid block. The starter house
on Home also had its entry stair turned sideways, its tread higher than the door's floor. Pillar served: your work
lives in a world ("makes a build more worth visiting"), with building feels joyful (the doorway you place works).

- **What a brick collides as** (core/building/BrickPassage.js, pure). One box for every brick but two: a standing door collides as
  nothing, and a standing core:arch as its two jambs and a lintel cut into twelve strips that follow its curve without
  ever cutting into the masonry. Tilted onto its side, either is one box again. `AvatarMovementConstraint` pushes these
  boxes (broad phase and step exclusion still ask about the whole brick), so residents, whose obstacles come from it,
  walk through doorways too.
- **A doorway's floor** (`passageFloorAt()`). Over a door or an arch's opening, `AvatarStepConstraint` takes a top out of
  a step's reach as a roof, not as a wall too high to climb, and the avatar stands on the passage's floor.
- **The doorway arch** (`ARCH_OPENINGS`). core:arch's opening now reaches the ground (no sill) and rises to 1.9 under a
  flattened curve: 1.8 of headroom up to 0.5 from its middle, so a walking avatar (0.7 × 1.8) gets through with 0.15 of
  play either side. renderer/ThreeBrickFactory.js draws the arch from the same numbers, so what is drawn and what
  collides can't drift apart; its size, and every brick's position, are unchanged. core:arch_small keeps its sill and
  semicircle: at 1.5 tall it is a window.
- **Doors swing** (core/building/DoorSwing.js, renderer/DoorSwingAnimator.js). In World View a door swings open, away from whoever
  comes within 1.6 m, in a third of a second, keeps opening the same way while they pass, and shuts behind them. The
  local avatar, the remote avatars and the residents open doors, for a World's own bricks (instances, swung about their
  hinge in renderer/BrickInstanceRegistry.js) and for a structure placement's (meshes). Drawing only: nothing is stored
  or sent, the build still holds a shut door, and the Editor never swings one.
- **The ready-made builds' entrances.** The House and the Large House get a doorstep level with their floor in place of
  the sideways stair; the Garden Cottage's threshold stone is level with its floor, since one 0.25 higher brought a
  visitor's head up against the wall over its double door (the stone it was, a half cube, now sits beside the path).
- Docs: guide 06 (Walking your avatar), in every language; docs/Architecture.md; docs/BrickLibrary.md.
- Tests: `StepInside` (doors collide as nothing and other bricks as before; the doorway arch lets an avatar through
  0.15 either side of its middle and is solid where drawn; the small arch stops one; turned arches; a doorway's floor;
  the mesh's opening matches; doors swing away, don't flap back, shut, and keep their hinge; World View swings a World's
  doors and a placement's; with the real movement pipeline, an avatar walks through all 20 ground-floor doorways in the
  ready-made builds, both ways).
- Not done: doors set into solid towers (the Silo, the Watchtower, the Lighthouse, the castle's keep) still have nothing
  behind them, and the Stable's stalls are half a step deep; giving them insides is content work. A door is passable
  whether or not anyone is near, so someone walking faster than it swings passes through it as it opens.

## Walk inside it (unnumbered, 2026-10-11)

**Publishing ends at your build's door.** Doors and arches became walkable the same day ("Step inside"), but nothing
led a new builder there: the guided first build stopped at sharing a link, and World View opened on a framing of the
whole build, with a Welcome panel over it. The creative-direction audit's "Step inside" release asked for a sixth
step, **Walk inside it**, and a button after Publish that opens World View at the build's door. Pillar served: your
work lives in a world (the first session now reaches all three beats of the fantasy: build, share, walk inside), with
building feels joyful (the guide ends inside what you made).

- **Where you arrive** (core/world/BuildEntrance.js, pure). The build's ground-level doors, and doorway arches an avatar fits
  through, are candidates. Which side is outside comes from where an avatar can walk: a plan of the build on a 0.25
  grid (0.5 for big builds), every doorway shut, flooded from the edge. A door needs room to stand on both sides of
  it, so doors set into solid towers (the Silo, the Watchtower, the Lighthouse) and the Stable's shallow stalls aren't
  ways in. A door that leads in beats a free-standing arch or gate, a door beats an arch, then the lowest, then the
  one nearest the middle. You stand 2.5 in front of it (2 or 1.5 if that isn't clear), facing it; a build with no way
  in is arrived at 2.5 in front of its -z side. `hasWalkedInside()`: past the doorway by 0.6, within the build.
- **Walk inside it** (ui/views/editorView/useWalkInside.js). After a successful Publish, beside the link: **Walk
  inside it**, or **Walk around it** for a build with no door, opening `/world/:id?arrive=door`, for as long as the
  published build is the one open.
- **Arriving** (application/worldNavigation/arrivalMethods.js). `arriveAtEntrance()` focuses the build, puts the
  avatar at the spot facing the door and the camera 5 behind and 2.5 above them, looking at it; for a build still
  loading it finishes in `_loadWorld()`. The arrival skips the automatic Welcome panel and wins over the World's
  remembered camera position. World View says "Here's the door. Walk in with W, or the joystick."
- **The sixth step** (core/challenge/FirstBuildChecklist.js, `walk-inside`). ui/views/worldView/useArrival.js follows
  `arrivalState()` on World View's existing 100 ms presence tick (no new timer) and ticks it off when the avatar walks
  in ("You're inside! Have a look around.", or a celebration when it finishes the guide); with no avatar, arriving is
  enough. While it's next and the build is published, the guide's hint has a Walk inside it button. A guide whose
  finish was already seen stays away now that it has six steps.
- Every language: the buttons, the step and its hint, the finish's text and World View's three messages; guides 01, 02
  and 04 (a new "Walk inside it" section); docs/Architecture.md; the README.
- Tests: `WalkInside` (the starter house's front door; the Garden Cottage entered from its garden; doors into nothing
  and buildings without doors arrived at from the front; inside means through the door; from where you arrive,
  walking ahead with the real movement pipeline goes inside, in all 15 ready-made builds with a door; World View's
  arrival, a build still loading, and no avatar); `FirstBuildChecklist` (six steps, walking inside last, an old finish
  stays away); `FirstBuildGuideBrowser` (the walk hint and its button); the bundled site's first visit (Publish → Walk
  inside it → the house's door → W → inside, ticked off in the Editor's guide).
- Not done: arriving at a structure placement's door (only a World's own bricks are searched), and choosing among
  several doors.

## Make it yours (unnumbered, 2026-10-11)

**Building is counted, and the challenge asks for it.** The creative-direction audit
(docs/reviews/CreativeDirection-2026-10-11.md, findings 2, 5 and 6) found that the building target could be met
without building: it counted every brick, so the starter house (26) published untouched landed at 10+, and Join opened
a finished structure, so a week's entries could all be the stock lighthouse. Residents wondered what the ground lacked
but never noticed when someone built it. Pillar served: building feels joyful (the count and the challenge ask for the
builder's own bricks), with every build has a family tree (remix weeks).

- **Placed bricks** (core/building/PlacedBricks.js, application/document/ReadyMadeBricksStore.js). A device-local record, per
  World id, of a build's ready-made bricks: everything when it starts as a forked structure
  (`EditorSession#forkStructure()`) or a copy of a build (`noteReadyMadeStart()` after `?fork=`), plus each Build Library
  structure pasted in (`PasteBricksCommand#isLibraryStructure`, noted as it executes). Bricks are compared by
  signature (definition, position to 0.001, turn, tilt, colour), never id: a ready-made brick moved, turned or
  recoloured is the builder's; one deleted counts for nothing. A build with no record is all its builder's.
- **The count** (core/app/VisitorCount.js). A build's first publish also sends `/e/publish-placed-0`, `-1`, `-10`, `-50` or
  `-200`, from the Editor and from World View. core/app/LaunchTargets.js gains `median-placed` (10 or more), and the gate
  on new networks now reads it with `second-build`; `median-build` stays as a reading. docs/Pillars.md,
  docs/launch/README.md and docs/Privacy.md (the new event and the local record) say so.
- **Join opens an empty plot** (ui/views/EditorView.js). `/editor?challenge=<Monday>` (Home's and the challenge page's
  Join, and the Editor's New) opens a new build named after the theme, tagged for the week, with the theme's starter
  and ideas pinned at the top of the Build Library's Structures (BuildLibraryPanel's `pinnedStructures`, which opens
  the tab) for as long as that build is open. An idea picked on the challenge page still opens as a copy.
- **Twists.** Every theme has one line that makes the week's entries differ ("Make it wide enough for the hay wagon
  to cross.", "Use only three colours."), shown under the brief on Home's card and the challenge page.
- **Remix weeks** (core/challenge/BuildChallenge.js). From CHALLENGE_EPOCH, every fourth week (2 November 2026, then every four)
  is a remix week, tag `remix-<yyyymmdd>`, `remixOf` the week before; the themes keep their turn round it, and weeks
  before the epoch are as they were. Its Join goes to its page, which lists last week's entries (searching the
  networks for both tags); Remix on one opens `/editor?fork=…&challenge=<Monday>`, tagged once the copy opens. With
  no entries last week, the example remix families are offered.
- **Residents notice** (core/world/ResidentWish.js, `residentWishFulfilledNear()`). On a wish turn, once a build, structure or
  loaded World stands within 10 m of the spot a resident would wonder about, it says so instead, as a fact: "“Ana's
  Well” stands about 14 m to the east, just where I always thought a well would go." With a title, a Focus on it;
  never a reward, and nothing is kept.
- Every language: the twists, the remix week, the challenge's new steps and labels, and the residents' new remarks;
  guides 04 (the challenge, with remix weeks) and 06 (residents); docs/Architecture.md; the README.
- Tests: `MakeItYours` (signatures; placed counts for the starter house, moved, added and deleted bricks; the store;
  the Editor noting a forked structure, a library paste and a copy, and not a paste of one's own; the placed range
  events; residents noticing a build where they wondered, by title or not); `BuildChallenge` (remix weeks, the turn
  round them, the pinned ideas); `LaunchTargets` (the placed median, and ready-made builds keeping the gate shut);
  `ResidentTalk` (a session's resident noticing a loaded World at its wish spot, with a Focus); `ChallengeViewBrowser`
  (Join's empty plot, the twist, and a remix week's entries to remix, with the clock set to each kind of week);
  `HomeViewBrowser`; `ForkFailureUXConvergenceAudit` (the fork handler's new `afterForkOpened()`); the bundled site
  (Join opens an empty plot with the ideas pinned; the plaza flow, in a themed week).
- The record is backed up and restored with everything else (Your Data), so a build carried to another device keeps
  telling its ready-made bricks from its builder's.
- Not done: a challenge plot's pinned structures after the page reloads (they are offered while the plot stays open),
  and a remix week's entries remixed from builds shared only by link (only entries found under last week's tag are
  listed).

## Build with me (unnumbered, 2026-10-11)

**One link opens your build in a friend's Editor, and you build it together, live.** "With friends" meant visiting:
the multiplayer a building game is remembered for is building together, and ForkBuild had the pieces (a command
protocol, edit authorization at one gate, remote operations applied in the Editor) but no path to them. The
creative-direction review of 2026-10-11 (finding 3, Release C) called it the biggest untapped asset. Pillar served:
your work is yours, and lives in a world (a build is a place you make with friends).

- **The link** (ui/views/editorView/useBuildTogether.js). **Build with me**, under the build's name in the Editor's
  sidebar, opens the walk dialog in its own words (WalkTogetherDialog, kind `build`) with a `#/build/<code>` link and
  its QR code. A friend who opens it logs in if they haven't (a "build" purpose for the login dialog), clicks **Join**
  (ui/views/WalkTogetherJoinView.js, `meta.building`), and their Editor opens on the host's build. It must be the
  host's own build; one begun before logging in becomes theirs (`DocumentMetadata#claimOwner()`, only for a build
  that records no owner at all).
- **How it connects.** The meeting is Walk here with me's (`createBuildHost`/`createBuildGuest`, its own protocol),
  but the welcome names the build instead of carrying it. Over the ordinary connection it leaves,
  application/buildTogether/BuildTogetherSession.js: the guest's Editor asks for the build; the host answers only
  guests who joined through its link, with the Document and the operations it already reflects; the guest opens it
  only when it is the host's own (its owner is the identity the connection proved). Edits then travel as the Editor's
  command protocol: the host accepts a guest's for that one build through `resolveWorldEditGrant`, a session fact
  asked per operation at the WorldAuthorizationService gate, never stored or signed, ended by **Stop**, another build
  or leaving the Editor; and relays each guest's to the others (`shouldRelay`), since each is connected to the host
  alone.
- **Seeing each other.** A strip over the view (ui/components/walkTogether/BuildTogetherStrip.js) lists who is
  building, each in a colour from their identity, and each Editor draws the others' pointer and selected bricks in that
  colour (renderer/CoBuilderRenderer.js). Presence is ephemeral and never part of the build.
- **Undo pauses while sharing** (`EditorSession#setSharedEditing`): no replica propagates Undo, so one person's would
  take back a step in an order only their copy knows. The strip says so.
- **Two-way editing in the Editor, fixed.** The Editor's replication had only been exercised one way. A collaborator's
  operation, applied through the local history, was broadcast again as this replica's own (`isLocal` now leaves it
  out of propagation and recovery); this replica's own operations weren't in its causal graph, so a collaborator's
  next operation, which follows one of ours, was deferred for ever (they are recorded now); and a copy opened from a
  co-builder had no way to treat the operations it already reflects as applied (`openSharedDocument()` and the
  deferral boundary's baseline).
- **Walk here with me, fixed too.** Its link asked the rendezvous servers to keep one standing offer for 30 minutes,
  and the reference server refuses any over 15: each offer now lasts at most 10 minutes and is replaced shortly before
  it ends, while the link lasts.
- **Counting it.** `/e/build-link` when a link is made and `/e/build-joined` when a friend joins, and a `build-joined`
  target of 50% (docs/Pillars.md, the launch kit, docs/Privacy.md).
- Every language: the button, dialog, strip, guest's page and messages; guide 02's new section, the guide's index and
  the Privacy page. docs/Protocol.md ("Build links") and docs/Architecture.md describe it; README.
- Tests: `BuildWithMe` (a host and two guests on real Editor sessions and a real peer stack: the build reaches a guest
  only once allowed, with edits made before they came; edits travel both ways, each applied once, the host's following
  a guest's; an uninvited peer can neither edit nor fetch it; guests see each other's edits through the host;
  presence, relayed and cleaned; Undo paused; Stop; a build claiming someone else as owner is refused; claiming an
  unowned build); `WalkTogether` (a build link over real WebRTC names the build and both identities; a walk guest finds
  no welcome there; offers shorter than the server's limit, renewed so the link outlasts it); `BuildWithMeBrowser`
  (the build link's page, the host's dialog, joins, strip and Stop, another build stopping it, someone else's build,
  an unowned one, and a guest's arrival and the host stopping, at phone width).
- Not done: Undo while sharing (it needs an inverse operation every replica applies); a guest joining another
  guest's link; crediting co-builders in the family tree when the build is published (the review's Release C, item
  3); and a host's other devices accepting a guest's edits (the permission lives on the device that made the link).

## Credit co-builders (unnumbered, 2026-10-11)

**A build made together says who built it.** Build with me let friends build one build live, but the result named
only its author: the friends' bricks vanished into someone else's credit, and the family tree, the place a build's
story is told, couldn't tell it. The creative-direction review of 2026-10-11 (Release C, item 3) asked that a shared
build credit both builders. Pillars served: every build has a family tree, and your work is yours.

- **Recorded as they build** (core/catalog/BuiltWith.js, `DocumentMetadata#creditBuilder()`). When the host's Editor accepts
  a friend's edit (`BuildTogetherSession#noteEdit()`, on the command protocol's received operations), that friend is
  credited on the build: the name they built under and their identity, at most 12, never the author, in the order
  they first built. Joining without building credits nobody. The Editor says so the first time ("Kim is credited on
  this build"), and the build's panel shows **Built with**. Stored only when there are some, so other builds keep
  their content hash.
- **Signed by the author** (publisher/Publication.js). Publishing copies the credits onto the Publication, in its
  signed payload only when present, as `placementPolicy` is, so every older signature holds. It is the author's
  claim: a co-builder added or taken away afterwards breaks the signature. The link-preview worker mirrors the same
  signing fields.
- **Shown where a build is credited.** The shared link's page ("Built with Kim and Sam" under "by Ana"), the family
  tree ("Harbor by Ana, built with Kim", for every member that credits friends) and the Editor's build panel, in each
  language's own list form.
- **Copies.** A copy someone else makes starts with no credits; the credit stays with the build they built. The
  author's own copy (an import) keeps them.
- **Said before joining.** The page a Build with me link opens says that a published build credits whoever built in
  it, by name and identity; docs/Privacy.md says it too.
- **Counting it.** `/e/publish-together` the first time a build is published crediting friends, which may be after
  its first publish, and a `published-together` reading of 30% per friend joined (docs/Pillars.md, the launch kit).
- Every language: the credits, the join page's note, guide 02's Build with me section and the Privacy page.
  docs/Protocol.md and docs/Architecture.md describe it; README.
- Tests: `CreditCoBuilders` (the list's rules; the build keeping credits and storing nothing when there are none;
  copies; the Publication signing them, verifying when read back, and failing when one is added or removed; a build
  made alone signing exactly what it always did; the link preview checking a co-built build's signature; the family
  tree; the counter, once per build); `BuildWithMe` (a guest's accepted edit credits them on the host's build, in
  order, and an uninvited peer's refused edit credits nobody); `PublicationLinkViewBrowser`, `CreditCoBuildersBrowser`
  and `BuildWithMeBrowser` (the share page, the family tree, the build panel and the join page's note).
- Not done: crediting guests in each other's copies (a guest's own copy credits nobody, since edits relayed by the
  host arrive under the host's identity); a guest's own list of builds they helped make; and linking a credited name
  to that person's profile.

## Co-builders' pages, copies and the builds they helped make (unnumbered, 2026-10-11)

**A credit now reaches every copy, leads to its person, and stays with them.** Credit co-builders named friends on
the host's build, but a guest's own copy credited nobody (guests' edits reach each other under the host's identity),
a credited name went nowhere, and a guest had no way to find the builds they had helped make. Pillars served: your
work is yours, and every build has a family tree.

- **Every copy credits everyone** (application/buildTogether/BuildTogetherSession.js). The host sends the build's
  credits to its co-builders each time they change (`credits`), and each guest's copy adopts them
  (`DocumentMetadata#adoptBuiltWith()`), taking them from its host alone, for the build it opened from them.
- **Builds you helped make** (application/buildTogether/HelpedBuildsStore.js, helpedBuilds.js). When the credits a
  guest receives name their identity, the device notes the build: title, author and when, per identity, backed up
  with the documents. My Worlds lists them with the builds found published crediting you (only credits whose author's
  signature verifies), each opening its World once published, or the saved copy in the Editor before then.
- **A builder's page** (`#/builder/<identity>`, ui/views/BuilderView.js). One person by the identity that signs, not
  the typed name the Repository's author pages go by (application/buildTogether/builderProfile.js): the builds their
  identity signed, the builds others credit them on, Follow, and on your own page the builds you helped make.
- **Names that lead somewhere** (ui/components/remix/BuiltWithNames.js). Credited names on the shared link's page
  and in the Editor's build panel, and a shared build's author, link to that person's page; the phrase keeps each
  language's own list form.
- Every language: the pages and the list; guide 02's Build with me section and the Privacy page. docs/Protocol.md
  (`credits`) and docs/Architecture.md describe it; README.
- Tests: `BuildWithMe` (every copy follows the host's credits, the guest included, and each guest's device notes the
  build); `CoBuilderPages` (the store; a builder's verified builds and credits, a forged credit counting for nothing;
  the merged list; names as links; a copy taking credits only from its host, for its build);
  `CoBuilderPagesBrowser` (a builder's page, your own page and My Worlds from real signed Publications, at phone
  width); `PublicationLinkViewBrowser` and `CreditCoBuildersBrowser` (the links).
- Not done: the family tree's names as links (each line already links to its build), and the builds you helped make
  on another of your devices, until they are published or the record is copied there (Your Data).

## Family-tree names as links, and the builds you helped make on all your devices (unnumbered, 2026-10-11)

**Every name in a family tree leads to its person, and the builds you helped make follow you.** The family tree linked
each line to its build but no name to anyone, and the builds you helped make showed only on the device that built
them. Worse, a device of yours authorized under another identity never noted them at all: credits name the identity
your devices share, and it looked only for its own key. Pillars served: every build has a family tree, and your work is
yours.

- **Family tree** (ui/components/remix/RemixFamilyTree.js). Each line is now its message with parts: the title links to
  the build (this build's stays bold), the author's name to their page only when the member's Publication's signature
  verifies (never an identity a copy merely claims), and each credited name to theirs (BuiltWithNames).
- **Kept under the identity your devices share** (ui/views/EditorView.js, ui/composables/useBuilderData.js). A guest's
  Editor recognises credits naming that identity or its own key, and notes the build under the shared identity; your
  page is yours on any of your devices, and a list noted under a device's key before this is still read.
- **On each of your devices** (application/buildTogether/HelpedBuildsSyncUseCase.js, `forkbuild:helped-builds`).
  When another device of yours connects (a connection resolving to the same identity, as conversation sync decides),
  each gives the other its list, and each build noted while it stays connected goes to it. Entries keep their newest
  note (`HelpedBuildsStore#merge()`); a merged list is never sent on; another identity's list, or another person's
  device, is ignored. Your Data's backup and copy carry the list for devices never connected at the same time.
- Every language: guide 02's Build with me section and the Privacy page (the list now goes between your own devices);
  `remixFamily.titleOnly` for a line with neither author nor credits. docs/Protocol.md and docs/Architecture.md
  describe it.
- Tests: `HelpedBuildsSync` (two of my devices exchange lists on connecting, newer notes win, a build noted later
  reaches the other; someone else's device gets and gives nothing; another identity's list or nonsense is ignored; no
  echo); `RemixFamilyTreeBrowser` and `CreditCoBuildersBrowser` (titles link to builds, a signed build's author to
  their page, an unsigned one's to nowhere, credited names to theirs); `CoBuilderPagesBrowser` (another device acting
  for your identity knows your page and lists the builds you helped make).
- Not done: a device of yours that is never connected at the same time as the one that built learns of an unpublished
  build helped make only through Your Data.

## Undo while building together (unnumbered, 2026-10-12)

**Undo works while you build with friends, and only ever takes back your own steps.** Build with me paused Undo and
Redo while sharing: no replica propagated them, so one person's Undo would have taken back a step in an order only
their copy knew. Building without Undo is building scared, and the creative-direction review's Release C left it as
the one gap in building together. Pillar served: your work is yours (and so is taking it back).

- **An Undo is an operation** (application/commands/SharedUndoCommands.js). While sharing, Undo sends
  `undo-operation` and Redo `redo-operation`, each naming the step it takes back by id, on the ordinary command
  protocol: authorized, ordered, deferred and relayed like any edit. Each replica finds that step in its own history
  (`findOperation` in the command context) and runs the step's own `undo()` (or `execute()`): the same commands'
  own reversal the conflict resolver already relies on, so nothing new is merged, and reordering one works as it does
  for any command.
- **Only your own steps.** EditorSession keeps the steps this replica made (`isLocal`), at most 200, which Undo goes
  back through and Redo forward; a new step clears Redo's. Who made each operation is noted as it arrives, before it
  is applied (the identity its connection proved), so every replica refuses an Undo whose author didn't make its step,
  and the host doesn't relay one (`shouldRelay` now gets the command and its author;
  `EditorSession#acceptsSharedStep()`).
- **Skipped the same everywhere.** A step that would change nothing (a friend deleted the brick you placed) is
  skipped on every replica, so a Redo can't bring back what someone else removed; the Editor says "That step can't be
  undone any more". A skipped one is still sent, so the operations that follow it keep their order.
- **Starts again when someone joins.** A newcomer's copy never had the steps made before they came, so when the host
  allows someone, everyone's Undo starts from there (`undo-reset` on `forkbuild:build-together-sync`, from the host
  alone), and anyone who lost steps by it is told. Undo and Redo name your step as ever; in the history, a shared one reads
  "Take Back …" or "Put Back …".
- **Replay and sound.** `CommandHistory#replay()` gives replayed shared steps the steps replayed before them, and one
  skipped where it was made says so in the history (`skipped`), so the Operation Timeline replays a shared session
  exactly. A co-builder's Undo sounds like Undo.
- Every language: the strip's note, the reset and skip messages, the step labels; guide 02's Undo and Build with me
  sections. docs/Protocol.md and docs/Architecture.md describe it; README.
- Tests: `SharedUndo` (the commands: back and forth, reversing either, only the author's, an unknown step, a step
  that would change nothing; the wire form through the registry; a replay ending where the build did; sounds);
  `BuildWithMe` (a host and two guests on real Editors: a guest's Undo and Redo change every copy, another's step
  stays theirs, the host's steps from before a guest joined are no longer Undo's; a forged Undo of a friend's step is
  refused by its own copy and not relayed; a step a friend deleted since is skipped everywhere; someone joining resets
  everyone's Undo; alone again, Undo is the Editor's own); `BuildWithMeBrowser` (the strip's note).
- Not done: undoing a step from before the latest join, which would need the newcomer to have every earlier step;
  and Redo of a step whose brick a friend has since moved puts it back where you had it.

## Find each other (unnumbered, 2026-10-12)

**Anyone can find a build, with no link, wallet or extension, and builds stand together in a village.** The
creative-direction audit of 2026-10-12 (docs/reviews/CreativeDirection-2026-10-12.md, findings 1, 2 and 5) found the
multiplayer half of the fantasy resting on things a newcomer doesn't have: a build reached anyone without its link only
through Nostr, Arweave, Steem or Blurt, each needing a browser wallet or extension, so the Repository, the challenge,
the plaza and remix counts never saw it; builds landed by hash on a 2,560-unit grid, about 0.24 neighbours in view at
50 builds; and the menu and first-contact pages still spoke the protocol's words. This is its Release D. Pillars
served: every build has a family tree (anyone can find something to remix) and your work lives in a world (it has
neighbours, and there is somewhere to walk).

- **Who can find it?** (ui/components/FindabilityDialog.js, application/settings/FindabilityStore.js). Asked once per
  device, after the remix question and before the first sign-in at Publish: **Everyone** or **Only people I send the
  link to**. With Everyone, each signed publish is also sent to everyone and the notice says "Sending it to
  everyone…", then "Published! Anyone can find it now…", or that it didn't reach everyone yet, with **Try again**
  (ui/views/editorView/useBuildNoteSend.js). Kept to its link, the notice offers **Let everyone find it**; after a send,
  **Only by link from now on**. The wallet networks' dialog stays, as **More networks** once a build went to everyone.
- **Build notes** (core/publication/BuildNote.js, docs/Protocol.md "Build notes"). A NIP-78 event (kind 30078, `d` =
  `forkbuild-build:<publication>`, `t` = `forkbuild-build` and each `forkbuild-tag:<tag>`) whose content is the
  link-only payload a shared link carries, the signed claim and the build's bytes, up to 48,000 characters (about
  2,000 bricks), plus the publisher's signed placement. Sent to every relay under Network Settings
  (application/buildNotes/PublishBuildNoteUseCase.js), each relay on its own.
- **A carrier key** (nostr/AppNostrSigner.js, application/buildNotes/CarrierKeyStore.js). A secp256k1 key the device
  makes the first time it sends, shaped like NIP-07's `window.nostr` so nostr/NostrInjectedProviderPublisher.js signs
  with it unchanged; vendored noble-curves' BIP-340 Schnorr signs, and NIP-01 ids are SHA-256 of the serialized event.
  It is not an identity and is trusted for nothing: the builder's own signature inside the payload is what readers
  check. It and the choice are backed up with Your Data's settings.
- **Finding them** (application/buildNotes/BuildNoteDiscovery.js, WithBuildNotes.js, ui/main/composeBuildNotes.js).
  Explore's and an author's page's search, and the challenge's and its plaza's, now ask the relays for build notes
  beside the other networks, each search on its own. The newest note per Publication whose Nostr signature checks out
  is opened exactly as a link-only share (`openPublicationLink({ linkOnly })`) after checking the claim inside names
  the Publication the note does; its placement goes to AdoptPublisherPlacementUseCase, which keeps only one the
  publisher signed; a challenge entry is logged under a week only when the signed build carries the tag. At most 40
  opened per visit; one that fails isn't tried again that visit. The signer, codec and link opener load only when a
  note is sent or opened, never with the first screen.
- **Builds settle together** (core/challenge/BuildSettlement.js, application/placement/SettledPlacementStrategy.js). A publish
  places a build, after a Build here plot, where an earlier publish of it already stands (republishing never moves
  a build); beside the build it remixes, on a ring 18 or 36 units round it, where this device knows that build to
  stand (its placement, else its grid spot); else in the village round the challenge plaza, rings from 90 units out,
  each walked from a slot the Publication id chooses, skipping water, rock, rivers and the plaza's clearing; else the
  grid as before. PublishDocumentUseCase passes `parentDocumentId` to the strategy. World View's publish settles the
  same way.
- **Walk, and a village on the first day** (ui/router/index.js `/walk`, ui/App.js, ui/views/worldView/useChallengePlaza.js).
  **Walk** in the main menu opens this week's plaza, highlighted on any plaza. While a week has fewer than six
  entries, the six ready-made builds stand round the square after them, each with **Navigate** and **Remix**
  (application/home/FeaturedBuilds.js `structureWorld()`). The plaza also runs Explore's search, so others' builds
  settle into view, and no "quiet corner" Welcome panel opens over it (`skipArrivalWelcomes()`).
- **The player's words.** The menu says Build · Explore · Challenge · Walk; the Repository is Explore; Home's
  reasons, the challenge's How to enter, About, the shared link's errors, copy failures, sharing's reasons, the
  Editor's info panel and Explore's search messages say build, remix and send instead of Shared World, fork,
  document, creation and Distribute. tests/WordsTable.test.js fails when one of those words returns to the menu,
  Home, the Editor, a shared link, Explore, the challenge or Publish's dialogs.
- **Counting it.** `/e/publish-found` when a publish was sent to everyone, `/e/publish-link-only` when it was kept to
  its link (core/app/VisitorCount.js).
- Every language: the dialog, the notice, the plaza's ready-made builds, the menu and every reworded message; the
  Privacy page (what is sent, the carrier key, the relays contacted, the counts). Guides 03 and 04 ("Who can find
  it?", "Where a build stands", the plaza and Walk) in English, their translations marked out of date. Pillars ("one
  choice inside Publish", build notes and the network gate, the Words table), docs/Protocol.md, README.
- Tests: `BuildNotes` (NIP-01 ids against node's own SHA-256, signatures and tampering; the carrier key kept and a
  damaged one replaced; the note's format and limits; Alice's build sent to two relays of three and found by Bob,
  who never had her link, kept by hash, admitted and its placement offered, then known; a challenge entry logged under
  its week only; republishing keeps one note; a changed build, a swapped Publication and a broken signature refused;
  unsigned, missing, too large and refused builds reported; the searches adding together and surviving each other's
  failure; the choice remembered and backed up); `BuildSettlement` (sixty builds round the plaza on good ground,
  never sharing a spot, the first twenty on the first ring, the same id the same spot; a remix beside its source, a
  found source by its grid spot, an unknown one in the village; republishing in place; a full village and a broken
  index falling back to the grid); `WordsTable`. Checked in the real app in Chromium with two browsers and a relay
  between them: the dialog, the send to three relays with the house's village spot, Bob finding Ana's house in
  Explore, and Walk opening the plaza with the ready-made builds.
- Not done: guides 03 and 04's translations; notes aren't read in the background sync, only when Explore, an author's
  page, the challenge or its plaza opens; unpublishing a build doesn't withdraw its note (relays keep what they are
  sent, as the Privacy page says); a remix of a build this device has never seen joins the village rather than its
  source's street; residents in the starter village (Release E).

## A room worth entering (unnumbered, 2026-10-12)

**Walk into a build and you see the room you're in, and the starter house is a room worth seeing.** The
creative-direction audit of 2026-10-12 (docs/reviews/CreativeDirection-2026-10-12.md, findings 3, 4, 5 and 6) found
that walking in through a door, which worked since "Step inside", reached a room nobody could see: the camera stayed
outside, in the wall; the House was about three bricks across and empty; nobody lived anywhere a newcomer went; and
the moment after Publish read as a form. This is its Release E. Pillars served: your work lives in a world (a build is
somewhere to be), with building feels joyful (furniture, and a room to put it in).

- **Seeing inside** (core/building/IndoorView.js, pure). Under a ceiling (a box above the head, within 7 of the feet) the build
  is every box connected to that ceiling, and everything of it higher than just above the head (`CUT_ABOVE_FEET`,
  2.1, or the ceiling if lower) is cut away. The indoor camera stands behind and above, looking down into the room
  through the cut; when a wall is in the way it tries steeper, nearer stands (`INDOOR_CAMERA_STANDS`) up to almost
  overhead, and only then is pulled in front of the wall (`clearCameraPosition()`), boxes counting only up to the cut.
  application/worldNavigation/avatarPresenceMethods.js (`_followIndoors()`) applies it for the free camera following
  the avatar and for Third Person through the one camera write path; Bird's-Eye keeps its framing and gets the cut;
  First Person gets neither. The boxes come from a box query with no step exclusion, so roof slopes count
  (localAvatarMethods.js `_indoorBoxesNear()`, out to 20). Riding, you're never indoors.
- **The cutaway** (renderer/CutawayClipping.js). Five shared clipping planes, clipping only where all agree
  (`clipIntersection`): above the cut and inside the build's footprint. World View's instanced brick material, its
  structure placements' meshes and the plaza's exhibits use them; the WebGL renderer has local clipping on. Moving the
  planes recompiles nothing, and with no cutaway the height plane is far above the sky. Only drawing changes:
  collision, picking and the build are untouched. The session tells the renderer only when the cutaway changes.
- **Furniture** (core/library/CoreLibrary.js, renderer/ThreeBrickFactory.js `boxesGeometry()`). core:table, core:bed,
  core:hearth and core:shelf, decorative and tagged `furniture`, each a few boxes joined into one geometry drawn at
  exactly its declared size; the link-preview worker draws them too. Fifty-four bricks.
- **The House, rebuilt** (core/library/VillageLibrary.js). Six across instead of four: nine floor plates, walls with a
  door, a front window and windows on every side, a 3×3 hipped roof, a chimney over a hearth on the north wall, a
  table with a bench, a bed along the west wall, a shelf on the east wall and a barrel by the door, with room to walk
  round them. The House family (porch, garden, tower) moved out to fit.
- **Lived in** (core/building/ReadyMadeHome.js). A copy of a ready-made home (a Structure tagged `dwelling`) starts with one
  World Resident whose home is 2.5 beside the spot in front of its door, clear of the doorway
  (application/editor/ForkStructureUseCase.js); its author is `ready-made`, and the builder removes it with R like any
  resident. The plaza's ready-made exhibits are lived in the same way, and residents are read from the plaza's
  exhibits as well as loaded Worlds (residentMethods.js).
- **Settling clear of trees** (core/challenge/BuildSettlement.js). A spot needs no tree within 7 (`SETTLEMENT_TREE_CLEARANCE`):
  checking the real app found a World tree in front of a settled house's door.
- **A calmer panel** (ui/views/WorldView.js, templates/avatarSection.js). What a visitor came to do comes first, on its
  own row: Build here, **Walk here with me** (the primary one) and Edit a Copy; then Home, Locations, the online count,
  Lobby and ?. The four avatar switches, on for everyone, fold under **Avatar settings**; the camera choice stays.
- **One celebration after Publish** (ui/components/PublicationShareLink.js `compact`, Toolbar.js, EditorView.js). The
  notice is one sentence, **Walk inside it** first, then what the send to everyone offers; the share row is **Copy
  link**, with the link itself, its hint, **Save picture** and **Embed** under **More ways to share**. Publishing also
  saves, so a build just published no longer reads Draft and Unsaved changes.
- Every language: the four bricks, the House's description, Avatar settings and More ways to share. Guides 02 and 03
  (furniture, publishing saves, the panel, "Inside a build", the ready-made residents) in English, their translations
  marked out of date; docs/BrickLibrary.md, docs/BrickIDs.md, README.
- Tests: `IndoorView` (the geometry; a camera stopping in front of a wall and a wall cut below the line of sight being
  none; the build found from its roof and not its neighbour; inside the House at four spots and four headings the cut
  just above the head and the camera above it seeing the avatar; every ready-made home seen from inside; the clipping
  planes clipping the roof and not the room or the neighbour; the House six across, furnished, walked into; a copy of a
  home lived in, beside its door, a mill not, the plaza's house lived in, the resident saved). `BuildersKit` (fifty-four),
  `BuildSettlement` (no tree where a build settles), `WalkInside` and `ShowcaseLibrary` (the House's new door and
  floor), the bundled site (the compact share, the link under More ways to share, no Draft after Publish, and walking
  into the new House). Checked in the real app in Chromium: the roof cut away with Ana in a furnished room, from the
  free camera, Third Person and Bird's-Eye, and the House's resident beside its door.
- Not done: a cut that follows the avatar between storeys of a taller build (it cuts above whoever stands inside, from
  their floor); window glass and the cut walls' tops drawn as open shells; the other ready-made homes furnished; a
  HUD laid over the view in place of the side panel, which this release only reorders.

## Make it yours, in the village (unnumbered, 2026-10-12)

**The village at the plaza is a place, Try it now hands over a house to finish, and the first click places a brick.**
The second creative-direction audit of 2026-10-12 (docs/reviews/CreativeDirection-2026-10-12b.md, findings 1 to 5)
found the village a stage set (the square and the ready-made builds existed only on `/plaza/…`, while a published
house settled 90 units away in an empty field), Home's main button opening a finished House that could be published
untouched, Place showing "click to place" while a click placed nothing until a brick was picked, every pitched roof a
grid of small caps, and a click in World View opening the engine's inspection panel. This is its Release F. It takes
the audit's recommendations on two open questions: the plaza is a place, and Try it now hands over a job. Pillars
served: building feels joyful (a first click that works, a job, roofs that read as roofs), and your work lives in a
world (a village it stands in from its first day).

- **The village stands for everyone** (core/challenge/StarterVillage.js, ui/views/worldView/useStarterVillage.js). The square
  (core/library/PlazaSquare.js) and the six ready-made builds stand round `PLAZA_CENTER` in every World View, wherever
  it opens, laid out like the plaza's exhibits round the open square (`starterVillageLayout()`), drawn and walked into
  through the exhibits' path (`showPlazaExhibit()`), never placed, signed or stored. They reach about 40 from the
  middle, inside `PLAZA_VILLAGE_RADIUS` (48), where nothing settles; trees keep out to `PLAZA_CLEARING_RADIUS`, now 66.
  The village's first ring (core/challenge/BuildSettlement.js, `VILLAGE_FIRST_RING_RADIUS`) is pulled in from 90 to 56, so the
  first published house stands beside a ready-made build and in sight of the square. Builds already published keep
  their signed placements.
- **An entry stands in one place** (ui/views/worldView/useChallengePlaza.js). On the plaza, an entry whose placement
  this device knows stands only where it settled; any other is shown, as an exhibit, on the spot `settleInVillage()`
  gives it, clear of known placements and the entries before it, rather than on a ring of its own round the square.
  The panel lists the entries and, always, the village's ready-made builds; the ready-made "fillers" while a week has
  few entries are gone, since the ready-made builds now always stand.
- **Try it now: a house to finish** (core/challenge/StarterJob.js, ui/components/StarterJobCard.js). Home's main button opens
  `/editor?start=village:house&job=roof`: the House without its roof and chimney, walls up and room furnished (and
  visible from the Editor's camera), with a **Your job: give it a roof** card at the top of the sidebar. **Pick the
  roof** chooses Hip Roof 6x6, turns Place on and sets a placement guide (EditorContext `placementGuide`,
  `starterJobGuide()`): while that brick is placed and the pointer is on the house (a brick hit within 5 of the roof's
  spot, by the brick's own position), its ghost goes to where the finished House has its roof, so a click on a wall
  puts the roof on, as checking it in the real app showed a click from the Editor's camera lands on the front wall's
  face, not the floor. The guide goes once the job is done or another build opens. Once any roof brick stands, the card says **It's yours now!** and
  suggests what else to add. The roof is the builder's own brick, so the publish counts it (core/building/PlacedBricks.js).
- **Nothing of your own yet?** (ui/components/Toolbar.js). Publishing a build started from something ready-made with
  no brick of the builder's in it asks once per build per visit: **Keep building** or **Publish anyway**.
- **Place places** (application/tools/PlacementTool.js `activate()`). Place with no brick chosen loads the Cube (the
  Build Library shows it chosen), so the hint's "click to place" is true from the first click; a brick already chosen
  is kept. The first-build guide's hint says so.
- **A brick on top rests on what's under it** (core/building/BrickResting.js). Stacking on a brick's top face lifts the new
  brick until nothing its footprint overlaps is in its way, turned footprints included, so a 6x6 roof dropped on the
  middle of a house's floor rests on its walls, and a beam across two posts on the posts. A turn (R) works the resting
  height out again.
- **Roofs that span** (core/library/CoreLibrary.js, renderer/ThreeBrickFactory.js `hippedRoofGeometry()`).
  core:roof_hip_4x4, core:roof_hip_4x6 and core:roof_hip_6x6 (four slopes of one pitch to a ridge along the longer
  side) and core:roof_gable_2x4: fifty-eight bricks. The House, Large House, Barn, Granary, Market, Pavilion and Village
  Hall, and the castle's keep, are roofed with one instead of a grid of caps; the Large House's chimney comes down to its
  slope; the well (and so the plaza's square) gets a little gable. The link-preview worker draws them.
- **A visitor's click selects nothing** (application/worldNavigation/selectionMethods.js `pick({ builds })`,
  ui/views/worldView/useViewportInput.js). Without Show advanced tools, a click in World View picks only another
  avatar; bricks, placements and the ground are picked, and Inspection opens, only with Advanced on.
- **Words.** tests/WordsTable.test.js covers World View as a visitor sees it (worldView, its Search, Focus, Map,
  Locations and presence panels, and the starter job), with the brick inspection's one key exempt; nine messages
  were reworded (History's tooltip, Locations' "documents", Edit a Copy's "independent copy of this document", a
  build's signed check).
- Every language: the job card, the publish question, the four roofs, the well, the plaza's two leads, the first
  brick's hint and the reworded World View messages. Guides 02, 03 and 04 in English (Try it now, Place starting
  with a cube and resting on top, the village standing for everyone, an entry in one place, the visitor's click),
  their translations marked out of date; docs/BrickLibrary.md, docs/BrickIDs.md, Pillars.
- Tests: `StarterJob` (the job and its unfinished House, the roof resting at the library House's height and finishing
  the job as the builder's own brick, the tool placing it from a click on the floor, resting on a table and on turned
  footprints, Place loading the Cube through the ToolManager and placing on the first click); `StarterVillage` (six
  builds, deterministic, apart, off the square, inside the village radius, on dry level treeless ground, the first
  eight published builds on the first ring beside a ready-made one); `VisitorClick`; `BuildSettlement`,
  `StructureRoofSupport` (spanning roofs, nothing floating), `ShowcaseLibrary`, `BuildersKit`, `LinkPreview`; the
  bundled site with a real mouse: Try it now's job card, Pick the roof and one click on the house finishing it; a new
  build's Place placing a cube on the first click and stacking a second; the publish question's Keep building.
- Not done: the Editor's camera still opens from above (with the roof off, the room is in view); World View's HUD and
  the phone's collapsed plaza panel; the passphrase nudge moved out of the celebration; the inspection's "Author" line
  reading the builder's name (it is advanced-only now); the launch order, a playtest and the orphaned systems, which
  are the owner's.

## A brick lands under the pointer (unnumbered, 2026-10-12)

**In the Editor, a brick is placed where the pointer is, and drawn there.** Checking Release F in the real app found
that in a new build a cube appeared about 110 pixels above the cursor, and a click a little above it, on what looked
like its top, missed it (the Place-and-stack check in the bundled-site test had to aim about 120 pixels higher to stack
one). The cause: the Editor draws its build lifted onto the terrain under the build's origin (renderer/WorldRenderer.js
samples the terrain at the World's offset, (0, 0), about 2.7 units up in the default World), while the ground under the
pointer was picked on the plane `y = 0` (renderer/PickingService.js). The ray met that plane behind the point the
pointer was over, and the brick placed there was then drawn lifted, far up the screen. Pillar served: building feels
joyful (the first verb works where you point).

- **One floor** (renderer/EditorFloor.js `editorFloorHeight()`): the terrain height under the build's origin, the
  height its bricks and structure placements are already drawn at.
- **The ground is picked on it** (renderer/PickingService.js, a `groundHeight` option;
  application/world/RenderWorldUseCase.js passes the floor). The picked point keeps the scene's own coordinates (its y
  the floor's height); the tools read only its x and z, and Build with me's pointers, already in scene coordinates,
  now meet the ground where it is drawn. World View's picking is unchanged.
- **Every ghost stands on it.** A brick's ghost already did (renderer/PreviewRenderer.js, now through the same
  function). A structure's and a composition's ghosts (StructurePreviewRenderer, CompositionPreviewRenderer) sampled
  the terrain under the ghost instead, so they rose and sank over the hills while what they placed stood on the floor;
  they now stand where it will.
- docs/principles/terrain.md says picking undoes the same offset.
- Tests: `EditorFloor` (the floor; with a camera like the Editor's opening view, the ground picked on the floor and a
  cube placed from it drawn with its foot under the pointer at three pointer positions, where picking at `y = 0` drew
  it 40 pixels or more above; the three ghosts on the floor over a hill). It fails without the fix. The bundled site's
  Place-and-stack check now stacks with a click at most 40 pixels above the first.

## Calmer screens, a measured village (unnumbered, 2026-10-12)

**The World and the build get the screen back, and the village's purpose gets a number.** What was left of findings
1, 2, 5 and 6 of the second creative-direction audit of 2026-10-12 (docs/reviews/CreativeDirection-2026-10-12b.md),
with World View's controls laid over the view as the first audit of that day asked. Pillars served: your work lives in
a world (a phone sees it; the village is measured), and building feels joyful (the room under the roof can be seen and
built in).

- **World View's controls over the view** (ui/views/worldView/templates/hudSection.js). Build here, **Walk here with
  me** and Edit a Copy moved from a row in the side panel to a bar at the bottom of the World, centred on a desktop,
  bottom left on a phone (clear of the sound control) and above the touch pad, the Walk toggle and the raised sound
  control on a touch screen.
- **A phone sees the plaza** (ui/views/WorldView.js). The panel starts closed on a phone, the plaza too (it used to open
  there and cover about 85% of the screen); with it closed, the plaza is one line over the World, **Plaza: … · N
  builds**, which opens it.
- **One bar after Publish** (css/main/spatial-panels.css, ui/views/EditorView.js). The notice, Walk inside it, Copy
  link and More ways to share flow on one line, Dismiss last, instead of three stacked bars. The passphrase reminder
  waits for the next publish when the identity was made during this visit (a first publish's quick start); from the
  second publish, or for an identity that was already there, it shows as before.
- **A File menu** (ui/components/Toolbar.js). Save, Publish and New first; Export, 3D model and Import under **File**,
  placed on the page under its button so a phone's sideways-scrolling toolbar doesn't clip it. New is on a phone's
  screen again.
- **See inside** (core/building/IndoorView.js `seeInsideCutaway()`, application/editorSession/selectionEditingMethods.js
  `setSeeInside()`, application/world/RenderWorldUseCase.js). The Editor uses World View's cutaway planes
  (renderer/CutawayClipping.js): the whole build cut away above where a person on its lowest floor would be cut
  indoors, kept fitted as it changes. Picking passes over what is cut away (renderer/PickingService.js,
  `cutawayClipping`), in the Editor and, indoors, in World View, so a click goes into the room that shows.
- **The camera frames the build where it is drawn** (frameDocument()). It already opened at a three-quarter angle,
  but aimed at the build's own coordinates, below the Editor's floor (renderer/EditorFloor.js); it now adds the floor.
- **One name for whose a build is** (core/catalog/BuildCredit.js). The hover card's "by …" and the inspection's Author read the
  Publication's signed author, else whoever placed the build (the placement's Owner), else the name in the build,
  else "anonymous": no more "Author anonymous" beside "Owner Ana".
- **Measuring the village** (core/app/VisitorCount.js `WORLD_VISIT` and `WORLD_NEIGHBOUR`, core/world/NeighbourSight.js,
  ui/views/worldView/useNeighbourCount.js). `/e/world-visit` when World View opens; `/e/world-neighbour` once a visit
  when a build stands in view (loaded, or the plaza's entries) that this device didn't publish and can't edit. The
  village's ready-made builds are drawn, never loaded, so they don't count. A launch target (core/app/LaunchTargets.js,
  `neighbours`): half of visits, once there are fifty. docs/Privacy.md and its translations say what is sent.
- Every language: File, See inside, the bar's label and the plaza's line. Guides 02 (File, See inside, one bar) and 03
  (the bar, a phone's panel and plaza line, one name) in English, their translations marked out of date; Pillars.
- Tests: `CalmerScreens` (one name; a neighbour; the counts and the target; See inside cutting the House's roof and
  not its table, on and off, and the camera on the floor; a click passing a cut-away roof to the floor). The bundled
  site: the File menu's 3D model; See inside on and off; one bar after Publish with no passphrase reminder for a new
  identity, and the reminder on the next publish; World View's bar holding Walk here with me and Build here, and the
  panel not; Walk on a phone opening with the panel closed and the plaza's line opening it.
- Not done: a cut that follows the player between storeys; the HUD's own compact layout for very small screens beyond
  wrapping; showing the neighbour count anywhere but the scorecard.

## The side systems, kept and watched (unnumbered, 2026-10-12)

**Kept, and counted, so they are judged on use.** The creative-direction reviews of 2026-10-11 and 2026-10-12 asked the
project owner to decide each of the systems that serve no pillar directly. The owner kept them all, to be looked at
again if hardly anyone uses one (docs/Pillars.md, "The side systems").

- **Seven counts** (core/app/VisitorCount.js; application/settings/FunnelEventCounter.js `countOnce()`), each at most once a
  page load, under the visitor count's rules (official site only, the setting, Do Not Track and Global Privacy
  Control): `/e/swam` (into the water), `/e/animal-caught`, `/e/animal-decorated` (G), `/e/inventory-used` (an animal
  caught or a vehicle stored), `/e/chat-sent`, `/e/voice-call` (made or answered) and `/e/lobby-joined`. None says what
  was caught, said, called or joined.
- **Where they're heard.** Swimming, catching and carrying from World View's avatar tick (core/app/SideSystemUse.js, pure:
  what changed between two moments, the first moment of a visit using nothing; ui/views/worldView/useSideSystemCount.js);
  decorating from the session (`onAnimalDecorated()` in application/worldNavigation/worldContentMethods.js); chat and
  voice in ui/views/ChatView.js; the lobby in ui/components/PublicLobbyPanel.js.
- **Watched on the scorecard** (core/app/LaunchTargets.js `SIDE_SYSTEMS`, `evaluateSideSystems()`; scripts/launch-scorecard.mjs).
  The share of visits that used each, out of World View visits (`/e/world-visit`) for the World View ones and daily
  visits (`/`, which the scorecard now reads too) for chat, voice and the lobby; flagged rarely used under 2% once 50 or
  100 visits are counted. Not targets: nothing gates on them.
- docs/Privacy.md and its seven translations, stamped up to date; Pillars records the decision.
- Tests: `SideSystems` (the snapshot and what changed; each count's fixed path, once a page load, off when turned off
  or elsewhere; the decoration listener; the scorecard's shares and flags).
- Not done: a count of how much each is used beyond once a page load; the side systems' guide pages, which are
  unchanged.

## Every entry in the village (unnumbered, 2026-10-12)

**A week's entry placed far from the square is shown in the village while the plaza is visited.** This week's only
entry, The Islet Lighthouse, was published before builds settled in the village ("Find each other"), so its signed spot
is on the old grid, hundreds of units from the square. Since "Make it yours, in the village" the plaza showed an entry
whose placement this device knows only at that placement, assuming World View draws it there; World View draws placed
builds only within its streaming radius (150) of the camera, so the plaza said "1 entry stands here" and showed it
nowhere near (**Navigate** went to it). Pillar served: your work lives in a world (entrants expect to see their entries
in the village).

- core/challenge/PlazaEntrySpots.js `plazaEntrySpots()` (pure, from ui/views/worldView/useChallengePlaza.js): an entry placed
  within `PLAZA_IN_VIEW_RADIUS` (120, the first four village rings) of the middle stands there; one placed further
  away, or not known to be placed, is shown as an exhibit on the spot it would settle on in the village, clear of the
  placements and the entries before it. Its own spot never moves.
- Guide 04 ("The challenge plaza") in English.
- Tests: `PlazaEntrySpots` (a grid spot out of World View's reach of the square and a village spot within it; the Islet
  Lighthouse case shown on the first ring with its own spot untouched; placed in the village standing there, far and
  unknown ones shown, none sharing a spot, deterministic).

## Day and night in World View (unnumbered, 2026-10-12)

**World View's sky now turns from day to night and back every 40 minutes, and windows and lanterns light up after
dark.** A World that is always noon has no evenings to visit it in, and a lighthouse or a lamp post built in it has
nothing to do. Pillar served: your work lives in a world. A player notices that a build looks different in the
evening, with its windows lit, and the world gives them a reason to build: a lantern on the dock, lit windows, a
lighthouse that shows the way in ("connects the world back to building"). The first ten minutes stay as easy: night is
a blue, moonlit night that is never too dark to see, the Editor and every picture of a build stay in daylight, there
is nothing to learn, and **Always day** sits next to **Show advanced tools** for anyone who would rather not have it.
It doesn't lead a release: the creative-direction review's launch blockers (a wallet, a crowd, a place to meet) are
still the next release's subject, and this is World View polish beside them.

- **One sky for everyone, from the clock** (core/nature/DayCycle.js). `skyLookAt(seconds)` gives the background, hemisphere
  and sun (moon) colors and intensities and a glow strength for any moment: dawn, day for about half the cycle, dusk,
  a little over a fifth in full night, dawn, each blending into the next. It is the wall clock, the same clock
  wildlife wanders by, so everyone at a build sees the same sky without anything being sent or stored. 40 minutes,
  not 24 hours, so nobody's evenings always fall in its night.
- **World View only** (application/worldNavigation/dayCycleMethods.js, `Renderer#setSkyLook()`,
  `Lights#applyLook()`). The session hands the render facade the sky every frame; while it holds, the same frozen look
  comes back and nothing is redone. Under water the haze stays and surfacing returns to the current sky, not noon.
  The Editor, thumbnails, the Home turntable and link previews keep DAY, which is what the renderer starts with.
- **What shines** (core/nature/NightGlow.js, `BrickDefinition#nightGlow`). Glowing belongs to a brick type, not a brick, so
  documents and the protocol are unchanged. core:window_small and core:window_large glow with warm lamplight whatever
  their glass (the framed and round windows have holes, and don't); the new **Lantern** shines in its own color.
  Instanced bricks carry their light in an `instanceGlow` attribute beside the selection highlight, scaled by one
  uniform (`BrickInstanceRegistry#setNightGlow()`); standalone meshes (structure placements, the plaza and its
  exhibits, claimed builds) get the same shader addition over the renderer's uniform
  (renderer/NightGlowMaterial.js), added to the emissive light so selection highlighting still owns
  `material.emissive`.
- **The Lantern** (core:lantern, the fifty-ninth core brick): an eight-sided glass lantern, 0.75 × 1 × 0.75, in
  Details. The built-in lighthouses (collection:lighthouse, Harbor Island's) and the challenge plaza's lamp posts use
  it instead of a plain yellow brick, and the Village Dock gains one at its far end.
- **Crickets at night** (`ambientMixAtNight()` in core/app/AmbientSoundscape.js). Birds fall to a tenth and crickets rise,
  on land more than over open water; World View's sound resamples when night deepens or lifts by 0.05.
- **Always day** (application/settings/WorldViewSkyStore.js, `world-view-sky`): a per-device choice at the bottom of
  World View's panel, which keeps DAY and daytime sound. The Privacy page lists it.
- Every language: the setting and its hint, the Lantern's name and description; guide 03's new Day and night section,
  guide 02's brick count and the Privacy page. docs/Architecture.md ("Day and night"), docs/BrickLibrary.md,
  docs/BrickIDs.md and the README describe it.
- Tests: `DayAndNight` (the cycle from the clock, its order, gradual changes and night's floor; what glows and in
  what light; instanced bricks keeping their light through swaps and growth; birds and crickets, and resampling as
  night falls; the session following the clock and Always day; the store); `BrickInstanceRenderingBrowser` and
  `NightGlowMaterialBrowser` (real WebGL: a lantern is dark by day and lit at night in its own color, ordinary bricks
  stay dark, a selection highlight comes and goes without putting it out); the brick-count tests and the Village
  vocabulary test count the Lantern.
- Not done: glowing bricks light nothing around them (no point lights, no bloom pass, which the renderer has avoided);
  there is no sun or moon disc moving across the sky; the Editor can't preview a build at night.

## A sun and a moon in World View (unnumbered, 2026-10-12)

**The sun and the moon now cross World View's sky, rising in the east and setting in the west, and the light on builds
comes from them.** Day and night changed the sky's color, but nothing in it moved, and a build was lit from the same
side at noon and at midnight. Pillar served: your work lives in a world, one where a build's east wall catches the
morning and its west wall the evening. Nothing to learn and nothing to set: **Always day** keeps broad day's sun where
the light always stood.

- **Where they are, from the clock** (`skyBodiesAt()` in core/nature/DayCycle.js). One arc from east (+x) to west (-x)
  leaning 50° south, so neither climbs above 40°: World View's camera looks at most about 30° up, and a higher sun
  would be out of sight most of the day. The sun is up from just before dawn until it sets in the dusk, the moon from
  late in the dusk until just after dawn; while both are low in the sky the light sweeps steadily back over the
  south from the one setting to the one rising, and it never comes from lower than about 14.5°.
- **Drawn far off** (renderer/SkyBodies.js, `Renderer#setSkyBodies()`, `Lights#setDirection()`): an unlit, fog-free
  disc each, the sun with a soft halo and orange near the horizon, placed every frame at 0.8 of the camera's far
  plane in its direction, so it hangs in the sky however far you walk; builds and hills cover it, and under water
  neither shows. The scene casts no shadows, so moving the light costs nothing. Made only when World View first asks,
  so the Editor and thumbnails are unchanged.
- Guide 03's Day and night section in every language, docs/Architecture.md and the README describe it.
- Tests: `DayAndNight` (sunrise in the east, midday in the south, sunset in the west and the moon by night; the sun
  only moving west; the light never low and turning gradually through both handovers; the discs placed round the
  camera, facing it, hidden under water and removed on dispose; the light aimed from them; the session handing them
  over every frame, and Always day's still sun).
- Not done: the moon has no phases, there are no stars, and nothing casts a shadow.

## The sun and the moon follow the compass (unnumbered, 2026-10-12)

**The sun now rises where World View's compass says East and sets where it says West.** The first version put east
at +x and south at +z, but the compass (core/world/CompassHeading.js) has North at +z, so East is -x: watching the sun set,
the compass read East. Pillar served: your work lives in a world whose directions agree with each other.

- `arcDirection()` in core/nature/DayCycle.js mirrors the arc: east -x, south -z, west +x. The light follows, so it is the
  compass's east walls that catch the morning.
- **Always day** (`DAY_SKY_BODIES`) is now the sun standing still partway through the morning, low in the
  south-east and in view, instead of the Editor's fixed light direction, which lay in the compass's north-west. The
  Editor and thumbnails keep that direction (renderer/Lights.js), unchanged.
- docs/Architecture.md corrects the camera's reach: about 30° above the horizon in First Person and about 15° in
  Third Person, which looks down at the avatar, so there the sun is in view only near sunrise and sunset.
- Tests: `DayAndNight` checks the sun's and the moon's directions with the compass itself (`compassLabelBetween()`,
  `compassBearingFromYaw()`): E at sunrise, S at midday, W at sunset, always in the compass's southern half, and the
  sun's bearing only growing through the day; the earlier arc fails it at sunrise.
- Not done: the sun climbs out of a Third Person view for most of the day; a lower arc for the discs, with the light
  kept higher, would keep it in view.

## Shadows from the sun and the moon (unnumbered, 2026-10-12)

**The sun and the moon now cast shadows in World View: yours, the trees', the animals' and every build's.** A sun
that moves across the sky but leaves nothing on the ground makes builds look pasted on; with shadows a tower's falls
long across the square at evening and short at noon, and a build sits in its world. Pillar served: your work lives in
a world. The first ten minutes stay as easy: nothing to learn or set, and **Shadows** sits next to **Always day** for
anyone whose device would rather not draw them.

- **One shadow map round you** (renderer/SunShadows.js). The directional light that already follows the sun and the
  moon casts them over a square 45 m each way round the camera's target, 2048² and PCF-soft, moved in whole texels
  across the light so edges don't shimmer; nothing farther off casts one, so the cost doesn't grow with the world.
- **Who casts, who receives** (renderer/ShadowRoles.js), set where meshes are made: bricks (instanced and standalone)
  and trees cast and receive, avatars, vehicles and animals cast, the ground receives; water, life under water,
  markers and the sun and moon do neither. The Editor and thumbnails never turn shadows on, so they are unchanged.
- **Fading through the handover** (`lightStrength` in core/nature/DayCycle.js, `Lights#setDirection()`). While the sun hands
  the sky to the moon and back, the light's direction sweeps over the southern sky; its strength now eases to nothing
  halfway and back, half of it spread as fill, so shadows fade out and in instead of swinging across the ground, and
  moonlit shadows are fainter because moonlight is.
- **Shadows** (application/settings/WorldViewShadowStore.js, `world-view-shadows`): a per-device choice under Always
  day, on by default unless the main pointer is a finger (phones, tablets), whose GPUs feel a second pass over the
  scene most. The Privacy page lists it.
- Every language: the setting and its hint; guide 03's Day and night section and the Privacy page. docs/Architecture.md
  and the README describe it.
- Tests: `DayAndNight` (the strength whole with one body up, easing to nothing through each handover and back; the
  fill taking up what the light gives; the light shining on its focus; the store's defaults, choices and damage; the
  session handing the choice to the renderer, made before or after World View opens); `SunShadowsBrowser` (real
  WebGL: an instanced and a standalone brick shadow the ground only while shadows are on, open ground looks the same
  either way, a handed-over light casts none, the shaders compile beside the night glow, and the square follows its
  focus in whole texels).
- Measured in headless Chromium's software renderer at the plaza, shadows halve the frame rate (11.5 to 5.5 fps), and
  neither the map's size nor its filtering changes that: the cost is drawing the casters again. A GPU feels far less
  of it, which is why phones start with it off.
- Not done: shadows stop 45 m away (no cascades); glowing lanterns cast no light or shadows of their own; clouds.

## Stars and the Milky Way in World View (unnumbered, 2026-10-12)

**At night the stars come out over World View, with the Milky Way across them, and the whole sky wheels slowly from
east to west.** A moonlit night with an empty sky felt unfinished; a night worth staying up in is one more reason to
walk a build after dark. Pillar served: your work lives in a world. Nothing to learn or set, and it costs one more
draw of small points, so there is no setting; Always day shows none.

- **One sky for everyone** (core/nature/StarField.js): 1500 stars from a fixed seed, evenly over the sphere, many faint and
  few bright, a few blue-white or warm; 1600 fainter ones and a soft glow in the Milky Way's band, which crosses the
  sky at a slant.
- **Turning with the day** (`skyTurn` in `skyBodiesAt()`, `turnSky()`): once round a day round a pole due north and
  50° up, so the celestial equator is the sun's and the moon's arc and stars rise and set with them, by the compass.
- **Drawn far off** (renderer/StarSky.js): one `Points` and one ribbon, additive, drawn first so the moon, builds and
  hills cover them; placed round the camera every frame, out from deep dusk to dawn, twinkling, thinner towards the
  horizon, hidden under water. World View only.
- Guide 03's Day and night section in every language, docs/Architecture.md and the README describe it.
- Tests: `NightSky` (the field fixed and complete, spread evenly, a few bright stars, the Milky Way's stars in its
  band and its glow round its middle; the pole due north and still; a star on the equator rising in the east, high in
  the south and setting in the west, on the sun's arc; one turn a day from the clock; the renderer hidden by day, in an
  orange dusk and under water, out at night, round the camera and turned with the sky); `NightSkyBrowser` (real WebGL:
  the shaders compile, stars light the night sky and none by day, and anything in front hides them).
- Not done: constellations, shooting stars, the moon's phases.


## A guest walks, in a village-coloured shell (unnumbered, 2026-10-13)

**Someone with no name walks World View as a guest, and everything round the 3D view is light and warm.** The third
creative-direction audit of 2026-10-12 (docs/reviews/CreativeDirection-2026-10-12c.md) found **Walk** in the main menu
giving a newcomer a camera and *"Log in and create an avatar (My Avatar) to appear here"* rather than a body (finding
1), and the app's near-black developer chrome at odds with the small, sunny village it frames (finding 4). The owner
took both recommendations, and confirmed the name ForkBuild. Pillars served: your work lives in a world (walking it
needs nothing first), and building feels joyful (the screens round a build look like where it lives).

- **A guest's avatar** (application/avatar/GuestAvatar.js). With nobody logged in, World View builds one in the
  default look, held in memory and stored nowhere, whose presence and profile visibility both say no, so nothing about
  it reaches a peer; its ride, which had no gate of its own, checks too (`_publishLocalVehicle()`). It walks, swims,
  rides, catches and talks to residents like any avatar, and is "You" on its own screen. It adds, removes and
  decorates nothing, because those are signed changes to a World: their prompts aren't offered, and their calls refuse
  before anything is copied.
- **Choosing a name where you stand** (`WorldNavigationSession#adoptLocalAvatar()`, `localAvatarPlacement()`;
  ui/views/worldView/useLocalAvatarOwner.js). Logging in while World View is open, as **Walk here with me** asks a
  guest to, swaps the guest's avatar for the named one at the same spot and facing, with walking and following kept,
  so the friends who join see it; logging out turns it back into a guest. CreateWorldViewUseCase's
  `localAvatarWiring()` builds either, and the peer channels read the visibility of whichever is current. The same
  owner again (a lock or an unlock) keeps its avatar, whose sequence peers already know.
- **The panel says so**: *"You're walking as a guest: only you can see yourself here. Choose a name (when you publish,
  or with Walk here with me) and friends can see you too."*, in every language.
- **Counted**: `/e/guest-walk` (core/app/VisitorCount.js, `FunnelEventCounter#walkedAsGuest()`), once a page load, when a
  guest has walked more than a step from where they arrived; no target yet. The Privacy page lists it, and says a
  guest's avatar is kept and sent nowhere.
- **The look** (css/main/theme.css; docs/Pillars.md, "Look"). The colours are named once: warm paper grounds
  (`--paper` #f6efe2, `--surface` #fffcf6 and the raised, hover and pressed steps), warm lines, dark brown inks from
  `--ink-strong` to `--ink-faint`, and a meadow green `--accent` (#357f52) with white words. Every stylesheet,
  including the embed's, and the few inline styles in components were moved to them: the common colours by name, the
  rest by what they paint (a dark tint became a light tint of its hue, light words dark words of theirs, black shadows
  soft brown ones), with white or dark words on a coloured button kept. A plain `.action-btn` now has its own ground
  and edge, the active one is green, and a link nobody styles is green too. The page's theme colour and the installed
  app's background follow.
- The user guide's "Walking your avatar" and the FAQ's "WASD doesn't move my avatar", in every language: walking is on
  from the start, with or without a name, and what a guest can and can't do.
- Tests: `GuestWalking` (a guest's avatar has the default look, isn't stored and is advertised to nobody; it walks and
  a replica on the same channel sees nothing; a name takes over where it stood, keeps walking and is seen, and logging
  out makes a guest again; a guest adds, removes and decorates nothing, and is refused before anything is copied; the
  count, once a page load); `VillageLook` (every ink at 4.5:1 or more on the page and its panels, white on both
  greens; the grounds light and warm; no stylesheet back on the dark greys); `WorldViewPanelLayoutBrowser` (a guest
  has every avatar control and the guest line, a named avatar none); the bundled site (Home's page light and warm, its
  words dark, Try it now green with white words; the plaza walked as a guest after an unsigned publish).
- Not done: the header's **Login** still says Login rather than the player's name; bricks have no texture or edge yet;
  music; a dark version of the look for those who want one.

## Your name in the header (unnumbered, 2026-10-13)

**The header says Choose a name, or the player's name, never Login or Logout.** ForkBuild has no accounts, Home says
"No account", and since "A guest walks" nobody needs a name to walk; the header's **Login** and **Logout** were the
last place every screen spoke of an account ("Not done" in "A guest walks, in a village-coloured shell"). Pillar
served: building feels joyful, through a first ten minutes that never asks for an account.

- **With no name** (ui/components/UserWidget.js): **Choose a name** opens the short name-only dialog Publish already
  uses (LoginModal's quick start, `purpose: 'name'`): *Choose your name*, what it is for, a name, **Continue as …**,
  and **Protect it with a passphrase now** for the full form. A device that already holds names lists them instead.
- **With a name**: a chip with its first letter and the name. Its menu holds My Avatar, My Identities, Your Data and
  **Switch name** (`purpose: 'switch'`), which lists the names this device holds, makes a new one, or **Go on without a
  name**, the old Logout. A locked name shows a lock, and **Unlock** comes first in its menu. The menu closes on a
  click elsewhere, Escape or a new page.
- **The name dialog speaks of names wherever it opens**: Publish, a walk or build link and Build with me now title it
  as their quick start does (*Choose a name to publish under* …), and its parts read *Or make a new name*, *Your name*
  and **Use this name**, not *Create new identity* and *Create & Log In*. The passphrase hints, shared with My
  Identities, keep their words. Eleven messages it no longer shows are gone from every language.
- **Log in said nowhere a newcomer reads**: the first-build guide's Share hint, World View's and My Avatar's hints,
  Unlock, and the walk and build links' buttons and refusal now say *choose a name*. The Words table in docs/Pillars.md
  gains the row, and tests/WordsTable.test.js fails when log in, log out or sign in comes back to the menu, Home, the
  Editor, a shared link, Explore, the challenge, World View, the header, a walk or build link or My Avatar.
- Every language: the new messages and the reworded ones; guides 01, 05 and 06 say Choose a name and Switch name.
- Tests: `HeaderNameBrowser` (real Vue and CSS: Choose a name asks only for a name and the header then shows it with its
  first letter; the menu's four items, closed by a click elsewhere; Switch name to another name, and Go on without a
  name ending the session; a locked name unlocked from its menu; Login or Logout never on screen);
  `LoginModalQuickStartBrowser` (the full form titled as its quick start); `WordsTable`.
- Not done: the avatar's own colour on the chip (its profile is read only by My Avatar and World View today);
  "identity" on My Identities and in the passphrase hints.

## Bricks that look like what they are made of (unnumbered, 2026-10-13)

**Every brick now has a soft dark line along its edges, a slight shade of its own, and the grain of what it is made
of.** A wall of flat-coloured boxes read as one panel, and a house as a toy; the third creative-direction audit of
2026-10-12 (docs/reviews/CreativeDirection-2026-10-12c.md, finding 4) named the bricks themselves the biggest gain left
for the look, and docs/Pillars.md's "Look" left them undecided. Pillar served: building feels joyful (what you build
looks hand-built, and every screenshot and shared picture with it).

- **What a brick is made of** (core/building/BrickSurface.js): bricks, arches, chimneys, hearths, pillars and steps are laid in
  masonry courses; walls are plastered; beams, posts, logs, doors, shutters, fences and furniture are wood; roofs and
  slopes are tiled; windows are glass; bushes, pines and lawns are leaves; the rock is rough stone; anything else
  (plates, round bricks, the lantern, a community library's bricks) is plain. The plain blocks (cube, half cube, 2×2
  block, slab) are read by their colour: the village's grass and leaf greens are grass, pale sand and plaster colours
  are smooth, dark brown is timber, and the rest, the cube's own mint green included, is laid in courses. Each surface
  has its roughness, so glass catches a highlight and stone none.
- **Drawn by the shader** (renderer/BrickSurfaceMaterial.js): `withBrickBounds()` gives a geometry its bounding box as
  two attributes; `applyBrickSurface()` patches a material to multiply its colour by an edge line (where a point is
  near two of the box's faces), a per-brick shade from where it stands, and its surface's grain, all from the brick's
  object-space position: no image files, no reliance on UVs, the same look however a brick is turned or placed. The
  brick's colour still decides its colour.
- **Everywhere bricks are drawn**: instanced chunks are keyed by surface too, one material per surface (a cube painted
  grass green moves to the grass material), the cutaway reaching each; standalone meshes (plaza exhibits, placements,
  previews, thumbnails, the Home turntable) get theirs from ThreeBrickFactory; `makeNightGlowing()` now goes on top of
  a material's surface instead of replacing it. Exported 3D models take the bare geometry and are unchanged.
- Docs: Pillars' "Look", docs/Architecture.md and the README.
- Tests: `BrickSurface` (every core brick has a surface and a roughness; the plain blocks by colour, the cube's own
  green not grass; bounds on a geometry; a material's surface, its own program, under the night glow; standalone and
  instanced bricks drawn with theirs, one draw per kind and surface, a recoloured cube changing material, the cutaway
  on every surface, an export's geometry bare); `BrickSurfaceBrowser` (real WebGL: a brick's edge drawn darker than its
  face, its grain close to its colour, and every surface's shader compiling and linking, instanced and standalone,
  beside the night glow).
- Not done: studs or bevelled geometry; a per-brick choice of surface (it follows the brick's kind and, for the plain
  blocks, its colour); music.

## Music under the building (unnumbered, 2026-10-13)

**Why.** ForkBuild had wind, birds, footsteps and edit sounds, but no music; the third creative-direction audit of
2026-10-12 (docs/reviews/CreativeDirection-2026-10-12c.md) and docs/Pillars.md's "Look" left it undecided. A quiet,
unhurried tune is what gives an afternoon of building its mood. Pillar served: building feels joyful.

- **The score** (core/app/MusicScore.js): pure and seeded, so nothing is downloaded, stored or sent. A phrase is four bars
  over a chord progression: a soft pad holding the chord, a bass on the bar, and a melody of chord tones and passing
  notes, kept within reach (never shrill, never muddy). Three moods: the Editor's (C major, a little lively), World
  View's by day (F major, warm and unhurried) and by night (A minor, slow, low and sparse). Every piece of eight
  phrases ends with two of silence, so the music comes and goes and the world's own sounds come through.
- **The player** (audio/MusicPlayer.js): a music-box melody (a sine with a quiet octave), a warm pad (two detuned
  triangles through a low-pass) and a round sine bass, scheduled a phrase at a time on the audio clock so timing never
  depends on a timer, a little below the ambience at the same volume. It fades in and out.
- **When it plays** (audio/WebAudioSoundscapeProvider.js): only while music is chosen, sound is on, audio is unlocked
  by a gesture and the page is shown; each visit draws its own seed, so the tune never repeats exactly. World View
  turns to the night's tune after dark (`musicMoodFor()`), at the next phrase.
- **The choice** (core/app/SoundSettings.js, application/settings/SoundPreference.js): `music`, on by default, kept with
  mute, volume and 3D in 'sound-settings'; an older saved choice reads as on. A **♪ Music** button beside the volume
  slider in both views turns it off or on; the **Sound** button and `M` mute it with everything else.
- Docs: Pillars' "Look", Privacy, docs/Architecture.md, and the sound sections of the World View and Editor guides in
  every language.
- Tests: `MusicScore` (the same notes for the same seed, every note in key and within its phrase, the melody in reach,
  rests ending each piece, the moods' tempo and density, `musicMoodFor()`, the setting's default and keeping, World
  View and the Editor handing choice and mood to the provider); `MusicBrowser` (a real OfflineAudioContext: every mood
  heard, never clipping, silent while off; the provider playing only while chosen, unmuted, unlocked and shown).
- Not done: a dark version of the look; music for other places (a plaza's own tune, a resident's song).

## The village after dark (unnumbered, 2026-10-13)

**Why.** The app went light and warm to match the village, but someone whose device is set to dark mode still got a
bright page, at night, beside a dark 3D view; docs/Pillars.md's "Look" left a dark version undecided. Pillar served:
building feels joyful (comfortable at any hour, on any device).

- **The look after dark** (css/main/theme.css): the same village lamp-lit: dark warm wood for the grounds (`--paper`
  #1c1712 up to `--surface-pressed`), cream inks, the same meadow-green buttons with a lighter green for links and
  what is on, and every other name given a dark value beside its light one. The browser's own controls follow
  (`color-scheme: dark`), and so does its bar (`theme-color` per scheme).
- **Every colour a name**: the stylesheets' own colours became names first, so the dark look reaches every page:
  inks, tints and edges per meaning (amber for a warning or something pending, red for an error, green for done, blue
  for information; purple, indigo, teal and rose for kinds of things), and the paper glass over the 3D view, faint
  lines and shadows as RGB triplets at any strength. Saturated buttons and markers with white words keep their colour
  in both looks.
- **Auto, Light or Dark** (core/app/LookSettings.js, application/settings/LookSettingsStore.js, ui/look.js,
  ui/components/LookChoice.js): under More → App, beside Language; Auto, the default, follows the device; the choice
  applies at once, needs no reload, and is applied before the app loads next time. Kept on this device only
  (`look-settings`).
- The 3D view keeps its own sky: day and night there belong to the World.
- Docs: Pillars' "Look", Privacy, docs/Architecture.md ("UI"), and Getting Started's menu in every language.
- Tests: `VillageLook` (the dark block names every colour, the same for the device's dark mode and a chosen Dark;
  every ink at 4.5:1 or more on the page, its panels and its tints in both looks; the dark grounds dark and warm; no
  stylesheet writing a dark colour, painting a pale ground or using the paper, line or shadow colour of its own, nor a
  name theme.css lacks); `LookSettings` (Auto by default, lenient reading, only the choice stored); `DarkLookBrowser`
  (the shipped CSS in a real browser: Dark turns the page, panels, controls and bar dark, Light keeps them light, Auto
  follows the device, and the picker applies and keeps a choice).
- Not done: a dark sky for the Home turntable and the build pictures (they show the village by day); music for other
  places.

## A user guide for the menu as it is (unnumbered, 2026-10-13)

**Why.** A technical writer's audit of the user guide
(docs/reviews/UserGuide-2026-10-13.md) found it complete and accurate about behaviour but unfriendly to a newcomer:
it still sent people to **Editor**, **Repository** and **Login**, which the menu renamed on 2026-10-12, Getting Started
reached the first brick only after self-hosting and login, and World View put its advanced network panels ahead of
**Edit a Copy**, **Build here** and **Walk here with me**. Pillar served: building feels joyful (the first ten minutes
of reading match the first ten minutes of playing).

- **The menu's own words**: Build, Explore, Walk, **Choose a name**, **Publish unsigned** and the **Can't make a copy**
  dialog on the newcomer pages; **More → …** for pages that aren't in the top bar; a FAQ entry for where the old names
  went.
- **Getting Started** opens with a four-step short version (Try it now, Pick the roof, Publish, Walk inside it), a
  table of the top bar and More's four groups, and the first brick before naming; self-hosting moves to a final
  section for developers.
- **World View** gains a short-version table and gathers everything **Show advanced tools** reveals into one final
  **Advanced tools** section, with headings unchanged so every link still works; its densest visitor passages are
  rewritten in shorter sentences, and Sound starts with its controls.
- **README** gains an "I want to…" table; the FAQ's sharing and wallet answers now agree with **Who can find it?**;
  one broken Privacy link and the Editor's File menu list are fixed.
- The 77 translations of the 11 changed pages carry the out-of-date banner until a translation pass.
- Not done: pictures of the screens, renaming "Publishing & Forking" and "Identity & Login", splitting World View in
  two, and the same prose pass for the rest of World View, Residents and distribution.

## The user guide's fixes, in every language (unnumbered, 2026-10-13)

**Why.** "A user guide for the menu as it is" changed the English of 11 user-guide pages, so their 77 translations
carried the out-of-date banner: a German, Spanish, French, Indonesian, Japanese, Korean or Brazilian Portuguese reader
met the old menu (Editor, Repository, Login) on exactly the pages a newcomer reads first. Pillar served: building feels
joyful (the first ten minutes read the same in every language the app ships).

- **Every changed page, in all seven languages**, using each language's own words from `ui/i18n/messages/`: Getting
  Started rewritten (the short version, the top bar and More's groups, the first brick before a name, Running your
  own copy at the end); the guide's index with its "I want to…" table; World View with its short version, the
  advanced panels gathered under one Advanced tools section and the plainer visitor passages; the FAQ's new "Getting
  around" answers and the sharing, naming and wallet answers; Explore, Choose a name, Publish unsigned and **Can't
  make a copy** in Publishing & Forking; More → … in Identity, Avatars, Peers and Chat; the File menu in the Editor.
- World View's notification button is now said to sit beside your name (or **Choose a name**), not Login, in English
  and every translation.
- Two stray, empty language-link blocks in the Korean Getting Started, World View and FAQ are gone.
- Every translation is stamped with scripts/check-doc-translations.mjs, which also checks each link and the heading
  it points to.

## Pictures of the main screens, in every language (unnumbered, 2026-10-13)

**Why.** The user-guide audit (docs/reviews/UserGuide-2026-10-13.md, open item 2) found the guide had no pictures:
a newcomer reading "the panel on the left" or "the bar at the top" had to imagine the screen. One picture each of
Home, the Editor and World View does more for a first read than any rewrite, but only if each language shows its
own screens and they can be retaken when the screens change. Pillar served: building feels joyful (the first ten
minutes of reading look like the first ten minutes of playing).

- **scripts/user-guide-screenshots.mjs** takes Home, the Editor with Home's "Try it now" house, and World View at
  the challenge plaza, in a real browser from this checkout with no network, once per shipped language (the browser
  asks for that language), into `docs/user/img/<code>/` as 1280 × 800 JPEGs (about 85 KB each, 2.3 MB for all
  eight). The clock starts at the same mid-morning on the same Tuesday every run, so the challenge and the daylight
  never change between runs, and it waits for a passing message to go.
- **Getting Started, The Editor and World View** show them, in every language, each with alt text and a one-line
  caption in that language.
- **tests/UserGuideScreenshots.test.js**: every shipped language has the pictures, every picture a guide page names
  exists, and a translation shows its own language's pictures.
- docs/Translating.md ("Pictures") and CONTRIBUTING.md say when and how to retake them.
- Not done: the dark look, a phone-sized picture, and pictures for the other pages.

## Two guide pages named in the player's words (unnumbered, 2026-10-13)

**Why.** The user-guide audit (docs/reviews/UserGuide-2026-10-13.md, open item 3) found two page titles in the words
Pillars' "Words" says not to show a newcomer: "Publishing & Forking" (say remix) and "Identity & Login" (there is no
account; say Choose a name). They are the titles the guide's index, Getting Started and the FAQ send a newcomer to.
Pillar served: building feels joyful (the guide speaks the app's language).

- **Publishing & Remixing** and **Your Name & Identity**, in English and in all seven translations (Veröffentlichen
  & Remixen, Publicar y remezclar, Publier et remixer, Penerbitan & Remix, 公開とリミックス, 게시와 리믹스, Publicar e
  remixar; Ihr Name & Ihre Identität, Su nombre y su identidad, Votre nom et votre identité, Nama & Identitas Anda,
  名前とアイデンティティ, 이름과 신원, Seu nome e sua identidade). "Identity" stays, as on My Identities.
- Every link that names either page says the new title; each page's opening paragraph now leads with remixing and
  with your name, and the remix page says some messages still call a remix a *fork*.
- The file names stay `04-PublishingAndForking.md` and `05-IdentityAndLogin.md`: the translation tooling, a test and
  links from outside the guide point at them, and a renamed file on GitHub leaves no redirect behind.
- Two more stray, empty language-link blocks in Korean pages are gone. Every translation is re-stamped.
- Not done: headings inside the remix page that still say "fork" (Forking: make it your own, How to fork, When a fork
  can't complete); changing them changes their anchors, which other pages and translations link to.

## World View split into a visitor's page and its advanced tools (unnumbered, 2026-10-14)

**Why.** The user-guide audit (docs/reviews/UserGuide-2026-10-13.md, open items 4 and 6) found World View still 1,278
lines, twice any other page, with half of it describing panels that only show with **Show advanced tools** on, and
its prose the densest in the guide (about 25 words a sentence, one sentence in seven over 40). A visitor who opens it
wants to walk, look around, copy something and bring friends. Pillar served: building feels joyful (the page a
newcomer reads after their first build is about what they can see and do).

- **docs/user/03-WorldView.md** is now the visitor's page (580 lines): opening World View, the visitor's view, moving
  around and what's around you, inside a build, day and night, sound, orientation and notifications, Explore / Map /
  Places, Info, Edit a Copy, Build here, Walk here with me, the challenge plaza, landmarks, My Worlds, finding worlds,
  save and publish, history.
- **docs/user/WorldViewAdvancedTools.md** (new, 520 lines) has everything behind the advanced toggle, opening with a
  table of what each tool is for: inspecting, Camera vs. Editing, About this build and Placement (with why anyone's
  build can be placed, why two can share a spot, and placing vs forking), Documents Here, World Encounters with the
  Distribute dialog, Discover Shared World, Nearby Place Names, Claimed Builds, and My Shared World with its
  placements and Diagnostic Tools. Section titles are unchanged, so links keep their anchors on the new page.
- Both pages are rewritten in shorter sentences: about 16 words a sentence, and one in fifty over 40 words.
- Corrections found on the way: the compass no longer "sits next to your camera coordinates" (those show only with
  advanced tools on); the panel a click opens is **About this build**, with **Focus**, **Move** and **Remove from
  World** under Placement; faint see-through builds are explained on the visitor's page, since a visitor sees them.
- Links from the index, the FAQ, Publishing & Remixing, Publications & External Evidence and Distributing Your Work
  point at the new page, as do the comments in core/world/BuildPlot.js and core/challenge/BuildSettlement.js. The index lists the new
  page under Advanced.
- **All seven translations** have both pages, in each language's own words from `ui/i18n/messages/`; each keeps its
  translated section titles, so its links keep working. Every translation is stamped.
- Not done: the residents section of Avatars & Presence and the Distribution walkthrough have not had the same
  plain-language pass.

## Residents and Distributing Your Work in plain language (unnumbered, 2026-10-14)

**Why.** The user-guide audit (docs/reviews/UserGuide-2026-10-13.md, open item 6) left two passages without the
plain-language pass World View had: the residents section of Avatars & Presence (about 26 words a sentence, one in
seven over 40) and the walkthrough in Distributing Your Work, which still sent readers to the Repository, the page
the menu now calls Explore. Pillar served: building feels joyful (residents are what makes a ready-made home feel
lived in, and the page should be as easy to read as they are to meet).

- **Residents** is regrouped under short lead-ins: adding and removing one, how they move, how they notice you,
  talking to one (with the Focus button), ideas for the neighbourhood, and what a resident knows. About 17 words a
  sentence. The heading and its anchor are unchanged.
- **Distributing Your Work**: a plainer opening, the publish-and-share paragraph split in two, the walkthrough as six
  numbered steps, and "Checking it worked" grouped by where you look. It now says **Explore** where it said the
  Repository (the build's card, other people's search, Unpublish, where comments are posted). About 15 words a
  sentence.
- **All seven translations** carry the same changes in each language's own words; the resident's example sayings
  are kept word for word from each translation, since they quote the app. Every translation is stamped.
- Korean bold or italic that GitHub didn't close (a closing marker after punctuation with a particle straight after
  it, such as `**←/→**로`) is fixed on the Avatars & Presence page.

## Choose a name and Explore in the advanced messages too (unnumbered, 2026-10-14)

**Why.** The user-guide audit (docs/reviews/UserGuide-2026-10-13.md, open item 5) found the app still saying "Sign
in" on commentary, Peers, Following, Conversations and Chat, "Browse the Repository" on My Worlds and "Repository" in
a distribution result: messages outside the namespaces tests/WordsTable.test.js checked. There is no account and no
Repository any more (docs/Pillars.md, "Words"), so a player who met **Choose a name** and **Explore** everywhere else
met the old words on these screens. Pillar served: building feels joyful (the app speaks one language).

- 30 messages, in English and all seven languages: "Sign in to …" is now "Choose a name to …" (with "or pick one on
  My Identities" where the message links there); "Repository" is **Explore**; My Identities' "Authenticated / Not
  signed in" is "In use / Not in use"; the distribution result's row is "Your build", beside its **Explore**
  button; a locked name "can still be used". Walk-here and build-together invitations said "Logging in takes a
  moment"; they now say choosing a name does.
- tests/WordsTable.test.js now checks every message, not only a newcomer's screens, for sign in, log in and
  Repository (placeholders aside).
- The user guide's World View and Publications & External Evidence quote the new **Open Explore** and the note to
  choose a name, in every language.
- Not done: developer errors from application/ that say "sign in" (plain Errors named after their use case), and the
  guide's own prose on the advanced pages (Publications & External Evidence, Peer Connections, Network Settings,
  Your Name & Identity), which still said the Repository or logged in (since done: "The guide says Explore and
  your name").

## The guide says Explore and your name (unnumbered, 2026-10-14)

**Why.** After the advanced messages changed ("Choose a name and Explore in the advanced messages too"), the guide's
own prose still called the catalogue "the Repository" and spoke of being logged in or signing in, on Publications &
External Evidence, Peer Connections, Network Settings, Your Name & Identity, Your Data and the privacy notice. A
player reading it met words the app no longer uses (docs/Pillars.md, "Words"). Pillar served: building feels joyful
(the guide and the app speak one language).

- English and all seven languages: "the Repository" is **Explore** (Publishing & Remixing's section is now
  "Explore", and Publications' "A build from Explore, decentralized"; links follow the new anchors); "logged in",
  "signed in" and "log out" say which name you're using, or to choose a name. The vault section compares locked
  with having no name; revoking an identity "does not stop you using it".
- The privacy notice (docs/Privacy.md and its translations) says Explore and "which name you were using".
- Kept: the FAQ entry for returning players and the history note in Publishing & Remixing, which say what the
  Repository and Login were; the file name 05-IdentityAndLogin.md; "session" where it means a visit.

## Release 1.4.0 (unnumbered, 2026-10-14)

**Version 1.4.0 is released.** Everything since 1.3.0 ships under its own version number; until now the published
site ran it as 1.3.0, and Steem and Blurt posts said `forkbuild/1.3.0`. It is a minor release: it adds features (the
Home page and ready-made builds, the guided first build, fifty bricks and tilting, link-only shares with previews,
embeds and 3D models, build notes and the village, the weekly challenge, Walk here with me, Build with me and
co-builder credits, day and night, music, the light and dark looks, the installable app and Copy to another device),
retires the leaderboards, the reconciliation pages and Publisher Associations, turns the network writers into
switches, and fixes what the "Fix" entries above name, with no security fix. `PROTOCOL_VERSION` is unchanged; the
protocol gains additive parts (Brick Tilt, link-only shares, build notes, walk and build links, `builtWith`, the
Snapshot possession exchange).

- `package.json`, `package-lock.json` and `core/app/version.js` say 1.4.0.
- `docs/ReleaseNotes-1.4.md` is new: what's new, removed, changed and fixed, privacy (the new counts, build notes and
  their carrier key, link previews, walking and building together), upgrading from 1.3.0 (switching a wallet back on,
  redeploying a self-hosted worker, and what 1.3.0 does with co-built Publications, which it refuses since their
  signed payload carries `builtWith`, the new bricks, tilts and the new links) and known limitations (long share
  links first). `docs/ReleaseNotes-1.3.md` points to it, and the README names 1.4.0 and links all five.

## Short links for builds sent to everyone (unnumbered, 2026-10-14)

**A build sent to everyone is shared by a link of about 90 characters.** The link that carries its build is about
3,700 characters for the ready-made castle and up to 12,000, and Discord (2,000) and Telegram (4,096) refuse it,
so the viral loop leaked where builders talk (docs/reviews/Growth-2026-10-13.md, item 1). A build sent to everyone
already sits on the public Nostr relays as a build note ("Find each other"), so a short link names the note instead of
carrying the build. The owner chose the audit's recommendation for its decision 1: only builds sent to everyone get one;
nothing new is stored anywhere. Pillar served: every build has a family tree (a link that can be pasted anywhere gets
opened and remixed).

- **The link** (core/app/ForkBuildAppLinks.js `noteLinkUrl()`): the rendezvous worker's `/n/<publication id>`, and
  `#/n/<publication id>` in the app (ui/router/index.js, `/n/:noteId`). `<publication id>` is the note's `d` tag id.
- **The worker** (server/rendezvous-worker/noteLink.js; buildPreview.js `resolveSharedBuild()`): asks the relays in
  `NOSTR_RELAYS` (the app's three defaults when unset) for `{"kinds":[30078],"#d":["forkbuild-build:<id>"],"limit":10}`
  over WebSockets it opens itself, 4 s per relay, and tries the payloads newest first through `/b/`'s own checks until
  one carries a build its builder signed under that id. Then the same page, picture and oEmbed as `/b/`, sending people
  on to `#/n/<id>`. A found build's page and picture are kept in the edge cache for a day; the plain card for a missing
  one only a minute. The notes' Nostr signatures aren't checked there: anyone can send a note under any id, and only the
  builder's signature decides. `decodeLinkPayload()` takes a note's larger limit (48,000).
- **The app** (application/buildNotes/BuildNoteDiscovery.js `findLinkOnly()`; ui/views/PublicationLinkView.js): asks
  every relay under Network Settings for the build's notes, drops those whose Nostr signature fails or whose claim names
  another build, and opens them newest first as link-only shares until one checks out. None: "This build couldn't be
  found on the relays right now", with **Try again**.
- **Who gets one** (application/buildNotes/FindableBuildsStore.js, `findable-builds`, backed up with Publications): a
  Publication this device knows is on the relays: its own once a relay took the note (PublishBuildNoteUseCase's
  `onSent`), or one it opened from a note in Explore or the challenge (BuildNoteDiscovery's `onOpened`). The share strip
  (ui/components/PublicationShareLink.js) follows the store, so right after Publish the long link turns short once the
  note is out. Order: a distributed build's network link, then the short link, then the link that carries the build
  (`ShareLinkKind.SHORT`, application/publication/PublicationShareLink.js `shortShareUrl()`). A build too large for its
  own link (12,000) but within a note (48,000, about 2,000 bricks) is now shareable by link. Embed and Save picture still
  use the build itself.
- **Counting it.** `/e/share-link-short` beside `/e/share-link` when the link shared was short (core/app/VisitorCount.js,
  `sharedShortLink()`); docs/launch/README.md says how to read it.
- Every language: the short link's hint and the not-found message; guide 04's "Sharing a link" and the Privacy page
  (the local record, the count, the worker's and the app's relay requests, and what a short link holds), stamped up to
  date. docs/Protocol.md ("Short links"), docs/Architecture.md, docs/Deployment.md, the worker's README and
  `wrangler.toml` (`NOSTR_RELAYS`).
- Tests: `ShortLinks` (the link; the worker's reading agreeing with core/publication/BuildNote.js; its relay client over a
  Worker-style WebSocket, with EOSE, a silent relay and a refusal; the /n/ page, picture and oEmbed for a real signed
  castle, a newer note carrying another build or a retitled claim passed over, none found, bad ids, a 1,500-brick build
  past /b/'s limit; the store, sending and opening noting builds; what the share offers; the count),
  `PublicationLinkViewBrowser` (a short link: none found then Try again, a forged newest note passed over) and
  `PublicationShareLinkBrowser` (the link turning short once the note is out, counted as short).
- Upgrading: redeploy the rendezvous worker before this app is published, or short links answer with its plain "is
  running" text. A self-hosted worker may set `NOSTR_RELAYS` to the relays its app uses.
- Not done: builds kept to their link (the audit's decision 1, deferred: it would store builds on the worker); builds
  sent to everyone before this change, which this device never noted, until they are published again; short links for
  builds others distributed but this device never opened from a note; a short link stops working if no relay
  keeps the note, and nothing re-sends notes yet.

## Where newcomers stop: the first steps counted (unnumbered, 2026-10-14)

A week of the public counter showed visits but no `/e/…` path at all, and nothing between arriving and publishing was
counted: a visitor who left Home, one who opened the Editor and got lost, and one who built but didn't publish all
looked the same. Pillar: **Building** (do people who arrive start a build?).

- **Counted** (core/app/VisitorCount.js, `EDITOR_OPEN`, `STARTER_OPEN`, `EDITOR_EDIT`; application/settings/
  FunnelEventCounter.js `openedEditor()`, `openedStarter()`, `editedInEditor()`), at most once a page load each, under
  the other counts' rules (the official site, **Count this browser**, Global Privacy Control, Do Not Track):
  `/e/editor-open` when the Editor opens, whichever way in; `/e/starter-open` when a ready-made build opens in it as
  the visitor's own copy from a `?start=` link (Home's main button, a challenge); `/e/editor-edit` on the visitor's
  first edit there (ui/views/EditorView.js, through `EditorSession#onCommandActivity()`: an executed command, so an
  undo or redo isn't one, and a collaborator's edits arriving from peers are left out). Nothing about the build or the
  edit is part of the path. No target yet.
- **Reading them** (core/app/LaunchTargets.js `FIRST_STEPS`, `evaluateFirstSteps()`): the scorecard
  (scripts/launch-scorecard.mjs) now starts with FIRST STEPS, each step's total and its share of the daily visits,
  ending with the builds published. docs/launch/README.md says what each drop points at; docs/Pillars.md lists them.
- The Privacy page, in every language: the counts, and their row in "Servers ForkBuild contacts", stamped up to date.
- Tests: `FunnelEventCounter` (each a fixed path, once a page load, not when the count is off, and one not sent isn't
  taken as counted), `LaunchTargets` (the steps read counted paths, in order, against the daily visits; the scorecard
  starts with them). Checked by hand on the unbundled site served as the official one: Home's main button sends
  `/e/editor-open` and `/e/starter-open`, the first brick placed `/e/editor-edit`, and opening the Editor again in the
  same page load nothing more.
- Not done: which way into the Editor a visit took beyond `?start=` (New, a plot, a fork) isn't told apart; how long a
  first edit took; Publish opened but abandoned.

## A logo that looks like the game (unnumbered, 2026-10-14)

The logo was a green cube with a Git branch cut into its top, on a near-black tile. Since the shell turned to warm
paper (docs/Pillars.md, "Look"), it was the last thing that looked like a developer's tool: black on a cream page and
in a light tab, a branch symbol where the app says remix, and at tab size a box with tape across it, a parcel. The
branch's ends also ran off the cube's top, so it read as split rather than built. Pillar: **Every build has a family
tree** (the first thing anyone sees says *build a little place, anyone can remix it*).

- **The logo** (assets/icons/logo.svg on paper, assets/icons/logo-mark.svg without): a little house, plaster walls, a
  terracotta roof and a meadow-green door, with a copy of it behind in greens, the remix. Drawn like the bricks, with a
  soft dark line (`--ink`) along every edge, in the theme's colours.
- **The small logo** (favicon.svg): two houses don't survive 16 px, so the tab shows one green brick with a stud, on
  paper, its outline heavy enough to read at that size.
- **Where it shows:** beside ForkBuild in the header (ui/App.js), in the manifest (its SVG icon is now logo.svg; the
  tab keeps favicon.svg), the PNG and maskable icons, and the link-preview card, now on paper with Home's own words and
  line ("Remix anything. Own your work.") in place of "Build. Fork. Share. Evolve." The service worker keeps both
  logo SVGs with the app shell, so the header has its logo offline.
- **Made by** `node scripts/brand-icons.mjs` (new): the PNG icons and the card from logo-mark.svg, the card's
  picture taken from Home's turning village in this checkout. The press kit's pictures and the guide's were retaken.
- docs/Pillars.md ("Look"), docs/Deployment.md and docs/launch/PressKit.md (a Logo section) say what each file is.
- Not done: the turning village's fallback picture, when 3D can't start, is still favicon.svg.

## Lakes that ripple and a sea that swells (unnumbered, 2026-10-14)

World View's lakes and sea were flat sheets that never moved, the one still thing in a world where animals wander,
fish swim and the sky turns. Pillar: **Your work is yours, and lives in a world** (the world around a build is worth
walking to).

- **The waves** (core/nature/WaterWaves.js, new): a pure function of world (x, z), time and how much the water is sea
  (`waterWaveAt()`). Each wave is a travelling sine whose speed follows from its wavelength as on deep water (longer
  runs faster), slowed alike by `WAVE_PACE`. A lake has barely any swell and a fine wind ripple; the sea a long swell,
  a cross swell and a choppier ripple. `SWELL` waves move the surface itself; `RIPPLE` waves, shorter than the water
  grid's 3.3-unit spacing could hold, only tilt the light.
- **Lake to sea** (core/nature/Hydrology.js `seaShareAt()`, new): the 0-to-1 share of sea the surface colour already eased
  by, now named and also carried by every water vertex, so the waves blend from lake to sea across a coast with no
  seam, as the colour does.
- **Drawn** (renderer/WaterWaveMaterial.js, new): the water tiles' materials (renderer/WaterTileMesh.js) are patched
  to lift each vertex by the swell and tilt its normal, and, on the lit top, tilt each pixel by the ripples, fading
  them out from 12 to 40 units off so distant water doesn't shimmer as a moiré. The shader is written from
  core/nature/WaterWaves.js's own constants. Positions are taken in world space, so neighbouring tiles move their shared
  edge alike. The top is a little glossier (roughness 0.4) so the sun glints off the ripples; the underside a diver
  sees follows the swell. One shared time uniform, advanced once a frame by renderer/Renderer.js from
  `performance.now()` (not the wall clock, so it keeps float precision in the shader for days), moves all the water:
  no per-tile work on the CPU.
- **Visual only.** Swimming, wading, boats, fish and the underwater view all keep the one flat `LAKE_SURFACE_HEIGHT`.
  The swell never passes `MAX_SWELL_HEIGHT` (0.2 units at sea, under 0.03 on a lake), low enough not to show as an
  avatar floating above the water, and far less than the 4 units dry vertices sink, so none rises through the ground.
- The World View guide's **Water** paragraph says so, in every language.
- Tests: `WaterWaves` (pure, bounded by `MAX_SWELL_HEIGHT`, moving, the sea taller and choppier than a lake,
  blending without a step, slopes that are the height's true derivatives, longer waves faster, every swell long
  enough for the grid, `seaShareAt()` agreeing with where the sea is, every water vertex of a real tile carrying its
  own sea share), `WaterWavesBrowser` (real WebGL: a strip of sea drawn exactly where the core puts the surface at
  three moments; the lit top steady at one time and shifting as time moves; the underside drawing from below; every
  variant compiling). Checked by eye on a rendered coast and lake.
- Not done: rivers still don't flow (they are a ground tint, not water; the next step); foam where waves meet the
  shore; boats and swimmers bobbing with the swell.

## Rivers that run (unnumbered, 2026-10-14)

Lakes rippled and the sea swelled, but a river was still only a blue tint on the ground, and it vanished wherever its
channel crossed a steeper stretch. Pillar: **Your work is yours, and lives in a world** (the world around a build is
worth walking to).

- **Which way, and how fast** (core/nature/RiverFlow.js, new): `riverFlowAt()`, a pure function of place, gives the water's
  velocity. A river here is a channel laid over the terrain with no source or mouth, so downstream is read from the
  ground: the water runs along the channel (core/nature/Hydrology.js `riverChannelTangentAt()`, new) the way the ground falls
  over `FLOW_BASELINE` (15 units) either side, faster the steeper, up to `MAX_RIVER_SPEED` (1.2 units a second) at a
  1% fall. Where a stretch levels out the water slows smoothly to still and runs the other way past the low point, two
  runs meeting in a dip; the speed passes through zero there, so the current never jumps. `riverWaterAt()` says how
  much water covers a place: full over most of the channel, easing out across its banks (from
  `riverProximityAt()`, new, which the ground tint now shares).
- **The water** (renderer/RiverTileMesh.js, new): a thin sheet 0.08 units over the ground, in the water tile
  (renderer/WaterTileMesh.js `buildWaterTile()`, new, the lake or sea and the river together, so no new streaming
  ring). The river is about six units wide and the ground has a vertex every 3.3, so the sheet has four cells to each
  ground cell. It follows the ground MESH's own triangles (`groundMeshHeightAt()`), not the terrain function, so the
  true terrain can't poke through between the ground's vertices or leave the water floating; its cells are cut along
  the ground's diagonal, so every water triangle sits inside one ground triangle. Its normals come from world
  positions alone, so tiles meet without a crease in the light; a polygon offset keeps it from flickering against the
  ground far off. Tiles far from any channel skip the search.
- **The current** (renderer/RiverFlowMaterial.js, new): a soft noise pattern drifted along each vertex's velocity
  with the usual two-phase flow map (two copies 0.8 s apart on a 1.6 s cycle, each faded out as it resets),
  streaked along the channel's direction (not the current's, which turns about in a dip and left a seam there),
  tilting the light and lightening the crests, faded out 18 to 60 units off. It reads the same time the lakes' waves
  do.
- **Rivers cross SOIL too.** `isRiverAt()` allowed only GRASS, so a fifth of every channel, its steeper stretches,
  had no river; with running water the gaps read as a broken river. It now allows GRASS or SOIL (never ROCK, WATER or
  highland). Everything that reads it (trees and animals kept off rivers, vehicles, residents, the plaza, the river's
  sound) follows along that extra ground. docs/principles/terrain.md notes the river now has water.
- **Visual only**, like the waves: the height field is untouched, and walking, wading and swimming are as before.
- The World View guide's **Water** paragraph says rivers run downhill, in every language.
- Tests: `RiverFlow` (water covers the channel and only the channel, fading at the banks without a step; the tangent
  runs along the river; the current runs along it, downhill, as fast as the fall says and never past the limit; it is
  smooth and deterministic; the bed keeps its tint; `groundMeshHeightAt()` matches a real terrain tile's triangles;
  a real river tile lies just over the drawn ground, carries the current, channel and coverage at each vertex, faces
  up and meets its neighbour without a step; dry tiles carry nothing), `RiverFlowBrowser` (real WebGL: the shader
  compiles; the pattern drifts downstream and, with the current turned about, the other way), and `Hydrology` and
  `AvatarWaterInteractionProductBoundaryAudit` now allow a river on SOIL. Checked by eye on rendered rivers, one
  reaching a lake.
- Not done: rivers aren't carved into the ground (the bed is the terrain's own surface); no foam or rapids; a
  river doesn't slow a wading avatar.

## Carved river beds, foam, wading in rivers and riding the swell (unnumbered, 2026-10-15)

Rivers ran, lakes rippled and the sea swelled, but a river was a sheet of water lying on flat ground, an avatar walked
through it as through grass, water met every shore without a trace, and a swimmer sat still on a moving sea. Pillar:
**Your work is yours, and lives in a world** (the world around a build is worth walking to).

- **Carved beds** (core/nature/TerrainHeightField.js `riverBedDepthAt()`, new): a river runs in a shallow bowl cut along its
  channel, `RIVER_BED_DEPTH` (0.6) deep on the centreline and easing to nothing at the banks, so the ground has no
  edge. `terrainHeightAt()` is now the land with its beds; `baseTerrainHeightAt()` (new) is the land before them, and
  everything that CLASSIFIES ground reads it (core/nature/TerrainSurface.js, core/nature/TerrainEcology.js, core/nature/Hydrology.js's
  rivers, core/nature/RiverFlow.js's fall), so a bed's own banks never turn to rock nor its floor to a lake, and every
  place is classified exactly as before. The bed fades out, smoothly, before every limit a river has (the water line,
  highland, rock-steep ground), so wherever there is a bed there is a river, and nothing kept off rivers stands in
  one. Its floor never comes down to `WATER_LEVEL`. The channel field moved, bit for bit, to core/nature/RiverChannel.js
  (new), and `WATER_LEVEL`, `HIGHLAND_ELEVATION` and `ROCK_SLOPE` to TerrainHeightField (TerrainSurface re-exports
  the first two), so the height field can cut beds without importing what reads it.
- **Ground fine enough to show them** (renderer/TerrainTileMesh.js `tileHasRiverDetail()`, `RIVER_SUBDIVISIONS`): a
  bed is narrower than two ground cells, so a tile a river runs through is built four times finer each way. Its edge
  against an ordinary tile lies on that tile's own edge, so the two meet without a crack. Its ground colour is laid
  from the ordinary grid's points over the same triangles an ordinary tile draws, and only the river tint
  (core/nature/Hydrology.js `riverTintAt()`, new) is sampled at every point, so it looks like its neighbours away from the
  river and stays cheap to build: about 4 ms a tile on average with its river, against about 2.7 before.
  `isRiverAt()` now tests the channel, its cheapest condition, first.
- **The water fills the bed** (core/nature/RiverFlow.js `riverSurfaceHeightAt()`, `riverWaterDepthAt()`): `RIVER_FILL` (0.8)
  of the way up, just below the banks. renderer/RiverTileMesh.js now lays its sheet on the fine ground's own grid at
  that surface, above the bed at every vertex.
- **Wading in rivers** (application/avatar/AvatarWaterConstraint.js): a river slows an avatar by the water in its bed,
  by the same rule as wading into a lake (at most 0.48 deep, so up to about a third slower). It has no surface for
  swimming; no river is deep enough to swim. A synthetic ground in a test has no real rivers unless it is given some.
- **Foam.** At a shore (renderer/WaterWaveMaterial.js): each lake and sea vertex carries how deep the ground lies
  below the still surface (`aShoreDepth`, negative on dry ground); within 0.35 of it, plus the swell there, the water
  foams in a broken, drifting pattern, so the foam line laps up and down the beach; less of it on a lake. On a river
  (renderer/RiverFlowMaterial.js): where the river falls steeply (core/nature/RiverFlow.js `riverRapidsAt()`, from 3.5% to
  5%, about a tenth of a river's length) the crests of its current break white, a steady share of foam standing in
  far off.
- **Riding the swell** (renderer/AvatarVisual.js `setFloat()`, renderer/Renderer.js `waterSwellAt()`): a swimmer at
  the surface, yours or another player's, rises and falls with the very swell the water draws, each frame, where it
  is drawn; presence keeps the still level, and the camera doesn't bob.
- docs/principles/terrain.md notes rivers now cut beds; docs/Architecture.md's terrain layers and wading say so; the
  World View guide's **Water** paragraph, in every language, says rivers run in their beds, where foam gathers,
  that an avatar wades into a river, and that a swimmer rides the swell.
- Tests: `RiverFlow` (beds only where rivers run, smooth, never to the water line, the ground the land less the bed;
  the water fills it below the banks; rapids only where steep, and only some; a river tile built fine, its water at
  the river's surface and its own depth over the carved ground at each vertex, carrying current, channel, rapids and
  coverage; a fine tile meeting an ordinary one without a crack), `RiverWadingAndBobbing` (a river slows by its
  depth, as a lake does, and never makes an avatar swim; a synthetic ground has only the rivers it is given; the drawn
  avatar rides the swell over its presence), `WaterWavesBrowser` (shallow water at a shore foams and deep water does
  not; the renderer reports the swell it draws, and it moves), `RiverFlowBrowser` (rapids are lighter, with foam on
  their crests); `TerrainSurfaceColor` measures slope on the land before beds, as classification does. Checked by eye
  on rendered rivers, rapids and a coast; turning either foam off fails its test.
- Not done: boats (there are none to bob; the showcase sailboat is bricks); released animals floating on deep water
  don't bob; a river's current doesn't carry anything; residents and animals wade through rivers at full speed.

## Rivers that don't just stop: white water over rock, cascades, springs and ponds (unnumbered, 2026-10-15)

Following rivers showed most of them stopping on dry land. Measured over 8,000 × 8,000 units, 656 river ends were on
land against 184 at a lake or the sea; 90% of those were a river vanishing across a patch of rock-steep ground and
reappearing within 60 units, and nearly all the rest were where a channel met highland, with the water running away
from it. Pillar: **Your work is yours, and lives in a world** (the world around a build is worth walking to).

- **Over rock** (core/nature/Hydrology.js `isRiverAt()`): a river now runs on any ground but standing water, below highland.
  Its bed is carved there too, and the steep water already breaks white (core/nature/RiverFlow.js `riverRapidsAt()`).
  Everything that reads `isRiverAt()` (trees, animals, vehicles, residents, the plaza, the river's sound) follows.
- **The bed, in one place** (core/nature/RiverBed.js, new): the channel's bowl, now joined by cascades and pools, moved out of
  core/nature/TerrainHeightField.js, which hands it the land (the base height function, the water line, highland) so it
  imports neither the height field nor what reads it. TerrainHeightField keeps `terrainHeightAt()`,
  `riverBedDepthAt()` and gains `riverBedAt()`, `riverPoolAt()`, `riverPoolReachAt()`, `riverChannelFallAt()` and
  `riverSurfaceHeightAt()`.
- **Cascades**: where a river falls more than 4.5% over 15 units either way (fully by 5.5%; the steepest twentieth of
  this world's rivers, about 3% of their length), its bed is cut into a staircase following the land's own contours
  every 0.4 units of height: a flat pool, then a drop. Each drop is as short as it can be while no steeper than 0.4,
  and the step cut falls off fast towards the banks (and the bowl is shallower over a cascade), so nowhere in a
  cascade or pool is steeper than 0.69, inside the walkable 0.75. The water lies flat in each pool and pours over each
  drop, white (`drop`), calmer in the pools. This world has no cliffs, so these are a river's own little falls, not
  tall waterfalls.
- **Springs and ponds**: where a channel meets highland it ends in a round pool 5 units across its middle, 0.7 deep,
  centred where the centreline crosses `HIGHLAND_ELEVATION`. When the river runs away from it, it is a spring: its
  water spreads outward from the centre (`riverFlowAt()`). When the river runs into it, a still pond. About 200
  springs and 30 ponds in the same area.
- **Result**: in the same sample, every river that ends on land now ends in its pool; none just stops.
- docs/principles/terrain.md and docs/Architecture.md say so; the World View guide's **Water** paragraph, in every
  language, says rivers rise at springs, cascade down the steepest ground and sometimes end in a pond.
- Tests: `RiverEnds` (no river just stops on land; rivers run over rock in beds; a cascade's pool floors lie on its
  steps and every drop pours white; the steepest step in any cascade or pool is walkable; rivers start at springs that
  spread outward and a few end in ponds lying nearly still; pools sit at the highland edge), and `RiverFlow`,
  `Hydrology` and `RiverWadingAndBobbing` updated for rivers over rock, pools above highland, and water standing over a
  cascade's steps. Checked by eye on a rendered cascade (with and without water) and a spring.
- Not done: tall waterfalls (they would need cliffs, a change to the land itself); a spring's welling is the current's
  drift, with no bubbles or sound of its own; a river that runs along the highland edge for a while gets a wider margin
  of pool along it.

## Round pools, and springs that bubble (unnumbered, 2026-10-15)

The pools rivers end in at the highland edge were laid out by the distance straight up the slope from the edge, so
where a channel ran alongside the edge every point of it seemed to be at an end, and the pool smeared along the whole
stretch: in an 8,000 × 8,000 sample a fifth of pools (79 of 386) were over 30 units long, the longest 86, against
about 10 for a round one. And a spring, though its water spread outward, looked and sounded like any other river.
Pillar: **Your work is yours, and lives in a world** (the world around a build is worth walking to).

- **Round pools** (core/nature/RiverBed.js `poolAt()`): a pool forms only where the channel heads into the highland, fading
  in as the cosine between the channel and straight uphill rises from 0.35 to 0.6 (`crossing`), and its distance
  past the edge is measured along the channel, so the pool is round about the river and centred on it. The slope it
  is laid out by is read 4 units either way, so the land's finest bumps don't make a grazing channel flicker in and
  out of having a pool. In the same sample, pools over 30 units long fell from 79 to 14, the longest from 86 to 62
  (those left are a channel weaving in and out along the edge: a short chain of round pools, one at each crossing,
  not one smeared pool). River ends on land still end in a pool, but for one channel that runs exactly along the
  edge without ever crossing it squarely.
- **Springs that look like springs** (core/nature/RiverFlow.js `riverSpringAt()`, new: how strongly the water wells up,
  and where the spring's centre is): each river vertex carries it (`aSpring`, renderer/RiverTileMesh.js), and the
  river's shader (renderer/RiverFlowMaterial.js) spreads rings outward from the centre, 1.4 units apart at 0.6 units a
  second, fading out by 4.5 units, lightening the crests and tilting the light outward, with a few bubbles breaking
  the surface in the middle. A still pond has none.
- **And sound like them** (core/app/AmbientSoundscape.js `AMBIENT_LAYER.SPRING`, audio/WebAudioSoundscapeProvider.js):
  the loudest spring found underfoot or within 12 m, by its strength and nearness to its centre (heard within 16 m),
  plays short rising "plips", one to three at a time, more often the nearer you are. The bubbles are scheduled only
  while a spring is heard, so away from springs nothing runs.
- docs/Architecture.md's soundscape and the World View guide's **Water** paragraph, in every language ("bubbling
  springs"), say so.
- Tests: `RiverEnds` (pools are round about the river: walking along the edge from a pool's centre, the pool ends
  within its radius; and a spring's water spreads outward where the channel meets the edge squarely),
  `RiverFlowBrowser` (real WebGL: a spring rings still water and the rings spread outward; reversing them fails),
  `AmbientSoundscape` (a spring is heard at its centre, less further off, silent far off, and almost nowhere else),
  `WebAudioSoundscapeProvider` (bubbles are scheduled only while a spring is near, each round schedules the next, and
  they are audible). Checked by eye on a rendered spring.
- Not done: a channel that runs exactly along the highland edge without ever heading into it ends without a pool
  (one such end in the sample).

## Clouds and overcast skies (unnumbered, 2026-10-15)

World View's sky turned from day to night and back, but it was always clear. Now clouds come and go, the same for
everyone at the same moment, and now and then the sky turns grey and overcast. This is the first half of weather;
rain, its rings on the water and its sound come next. Pillar: **Your work is yours, and lives in a world** (the world
around a build is worth walking to). It changes nothing for a newcomer: there is nothing to learn, and Always day
keeps the sky clear.

- **A weather clock** (core/nature/Weather.js, new): `weatherAt(seconds)` gives the cloud cover and how overcast it is, from
  the wall clock alone, as the day and night are, so nothing is sent or stored. Spells of 8 minutes each settle on a
  cover from a hash of their number (about 60% fair with a few clouds, 25% cloudy, 15% overcast), and blend into the
  next over 2 minutes.
- **Overcast light** (`overcastLook()`): the sky greys, the sun's light dims and goes pale and some of it comes back
  as fill from above, so shadows soften; never darker than a clear night, and lamps don't come on for clouds.
- **Clouds** (renderer/CloudSky.js, new): a layer 180 m up, drawn on a dome round the camera in front of the sun,
  the moon and the stars and behind everything else, shaped by a small tiling noise texture read at two sizes
  drifting with the wind by the world's clock, covering as much of the sky as the weather says, and coloured by the
  sky: white by day, rosy at dusk, dim at night. With no clouds it isn't drawn.
- **Always day keeps it fair** (application/worldNavigation/dayCycleMethods.js `weather()`): `FAIR_WEATHER`, a clear
  sky. Its hint says so in every language, as does the World View guide (a new paragraph on clouds, in every
  language). docs/Architecture.md's **Day and night** gains **Clouds and overcast**.
- Tests: `Weather` (the same moment gives the same weather; the shares of fair, cloudy and overcast spells; a spell
  holds and changes gradually; overcast greys the sky and dims the sun, never below a clear night; the session hands
  World View the weather and the overcast look, and Always day keeps both fair), `CloudSkyBrowser` (real WebGL: no
  clouds in a clear sky; about as much of the sky clouded as the cover says, more the cloudier, all of it overcast;
  white by day and dim at night; the same moment draws the same clouds, a minute later they have moved, and they
  drift smoothly however late the clock; none below the horizon, none through what is in front, none under water;
  the shader compiles). Checked by eye at day, dusk and night, fair, cloudy and overcast.
- Not done: rain (next); the weather is the same over the whole world, with no fronts passing from place to place.

## Rain (unnumbered, 2026-10-15)

The second half of weather: now and then an overcast sky rains, for a few minutes at a time, the same for everyone
at the same moment. Pillar: **Your work is yours, and lives in a world** (the world around a build is worth walking
to). Nothing to learn, and Always day keeps it dry.

- **When it rains** (core/nature/Weather.js `spellRain()`, and `rain` in every weather): about four overcast spells in five
  rain, one spell in eight in all, each at its own strength. Rain starts only once the clouds have gathered and stops
  before they clear (over a quarter of the 2-minute change each way), so it never rains from a sky that isn't mostly
  overcast.
- **Falling rain** (renderer/RainFall.js, new): 3000 streaks in one draw, in a box round the camera, placed and
  fallen in the vertex shader from fixed numbers and the time and wrapped round the camera, so it goes everywhere at
  no extra cost; as many fall as the rain is strong. Coloured by the sky's light, fainter at night; walls in front hide
  it; none under water.
- **Rings on the water** (renderer/RainRings.js, new, shared by renderer/WaterWaveMaterial.js and
  renderer/RiverFlowMaterial.js): drops land in a grid of cells and rings spread from them, lightening the water and
  tilting its light, more the harder it rains, fading out by 28 m. Renderer hands every water tile one shared
  `rain` value, as it does the waves' time.
- **The sound of rain** (core/app/AmbientSoundscape.js `AMBIENT_LAYER.RAIN`, `ambientMixInRain()`;
  audio/WebAudioSoundscapeProvider.js): a bright, pattering hiss over a soft wash, as loud as the rain is strong,
  wherever you stand; birds and insects mostly fall quiet. WorldSoundscapeService resamples as rain starts, stops or
  changes (`rainLevel`, from the session's weather).
- The World View guide gains a paragraph on rain, in every language; docs/Architecture.md gains **Rain** under
  **Day and night**, and its soundscape the rain layer.
- Tests: `Rain` (one spell in eight rains, only overcast ones; rain waits for the clouds and stops before they clear,
  gradually; heard wherever you stand, quietening birds and insects; the soundscape follows it; the session rains with
  the world and Always day keeps it dry), `RainBrowser` (real WebGL: no streaks in the dry, more the harder it rains,
  falling on from moment to moment, fainter at night, the same far from the origin, hidden behind a wall and under
  water; a shower rings a lake and a river near by, a downpour more, the rings move, none far off; the shaders
  compile), `WebAudioSoundscapeProvider` (rain is audible; World View hands the soundscape the session's rain).
  Checked by eye over a lake, by day and at night.
- Not done: rain falls through roofs (nothing tells it where they are); the ground doesn't look wet; rivers don't
  rise; no thunder or lightning.

## Rain stays outside, and drums on the roof (unnumbered, 2026-10-15)

Rain fell through roofs: walking into a house in First Person while it rained, it rained in the living room. Now
the build you stand in stays dry, and you hear the rain drumming on its roof. Pillar: **Your work is yours, and lives
in a world** (a build is a place to shelter in).

- **The rain stays outside** (renderer/RainFall.js `setShelter()`): the session hands the renderer the build the
  avatar stands in, its footprint and its top (core/building/IndoorView.js's `indoorCutaway()` gains `top`), in every camera
  perspective, only when it changes (application/worldNavigation/avatarPresenceMethods.js `_setRainShelter()`,
  `isSheltered()`; `Renderer#setRainShelter()`). The rain's shader folds away every streak any part of which is inside
  that footprint and below that top, so the room is dry while it still rains outside its windows and doorway.
- **Drumming on the roof** (core/app/AmbientSoundscape.js `AMBIENT_LAYER.ROOF`, `ambientMixInRain(mix, rain,
  sheltered)`; audio/WebAudioSoundscapeProvider.js): under a roof the rain drums on it, duller and closer, and the
  rain outside is heard faintly through the walls. WorldSoundscapeService resamples as you step in or out
  (`sheltered`, from the session).
- The World View guide's rain paragraph says so, in every language; docs/Architecture.md's **Rain** and
  soundscape too.
- Tests: `RainShelter` (a build's shelter reaches its top; the session hands the renderer the shelter in every
  perspective, not again for a step within, and takes it away outside or riding; under a roof rain drums on it and
  the rain outside is faint; the soundscape follows you in and out), `RainBrowser` (real WebGL: under a roof no
  streak falls in the room while it still rains outside; breaking the shelter fails it),
  `WebAudioSoundscapeProvider` (the drumming is audible; World View hands the soundscape whether you are sheltered).
  Checked by eye from inside a room looking out of its doorway.
- Not done: only the build the avatar stands in shelters, and only under a roof within 7 m of its feet (what
  core/building/IndoorView.js counts as indoors); a tree's canopy is open sky.

## Wet ground (unnumbered, 2026-10-15)

In the rain the ground and builds looked as dry as on a sunny day. Now they darken and glisten as they soak up the
rain, and dry off over a few minutes once it stops, the same for everyone at the same moment. Pillar: **Your work is
yours, and lives in a world** (the world around a build is worth walking to). Always day keeps it dry.

- **How wet it is** (core/nature/Weather.js `wetnessAt()`, `rainAt()`, and `wetness` in every weather): the rain followed
  in 5-second steps on a grid fixed in time, soaking in quickly (about a minute, even a light shower) and drying
  slowly (half in under two minutes, nearly in eight); the last steps are kept, so following it frame to frame is
  cheap and every device gets the same answer.
- **Wet surfaces** (renderer/WetSurfaces.js, new): the terrain and every brick, instanced or not, darken by the
  wetness (ground more than bricks, walls less than what faces the sky) and what faces the sky gets a soft sheen.
  One shared value per owner a frame (`Renderer#setWeather()`, `BrickInstanceRegistry#setWetness()`).
- **The room stays dry**: the shelter the session hands over gains the underside of the roof (`ceiling`); below it,
  inside the build's footprint, nothing is wet, while the roof itself is.
- The World View guide's rain paragraph says so, in every language; docs/Architecture.md gains **Wet ground**.
- Tests: `WetGround` (dry after a dry spell; a downpour soaks the ground within a couple of minutes; half dry within
  two, nearly dry in eight; the same however asked, smoothly across spells; the session is wet with the world and
  Always day keeps it dry; the shelter carries the roof's underside; bricks soak with one number),
  `WetSurfacesBrowser` (real WebGL: dry looks exactly as before; soaked ground darker, damp in between; under the
  roof dry, above it and outside wet; a wall darkens less than ground; instanced bricks with their surface soak;
  the shaders compile). Checked by eye, overcast and in sun, dry, drying and soaked.
- Not done: no puddles; trees, rocks and animals don't look wet.

## Gentle storms (unnumbered, 2026-10-15)

The last of the weather: the heaviest downpours now and then become a gentle storm, lightning softly lighting the sky
and thunder rumbling far off a few seconds later, the same for everyone at the same moment. Pillar: **Your work is
yours, and lives in a world** (the world around a build is worth walking to). Always day has none.

- **Storms** (core/nature/Storms.js, new): only rain from 0.75 up storms (about a third of rainy spells). A strike can fall
  in each 30-second slot, never closer than 20 s to the last, about one every 75 s at the height of a storm; each has
  its own distance, setting how bright it is and how soon and loud its thunder.
- **Kept gentle for anyone sensitive to flashing light**: a flash is at most two soft pulses within half a second,
  lifting the sky and its light part of the way, never to white, far under three flashes a second; a device that
  asks for reduced motion sees no flashes at all (`setNoFlashes()`, from `prefers-reduced-motion`), and still hears
  the thunder.
- **Thunder** (`thunderBetween()`; WorldSoundscapeService `weatherClock`, `thunderBetween`;
  audio/WebAudioSoundscapeProvider.js `playThunder()`): a distant, low rumble that swells and rolls away over five
  seconds, quieter the further the strike, never a crack; each strike heard once however the samples fall, and
  only the last minute's after a long gap.
- The World View guide's rain paragraph says so, in every language; docs/Architecture.md gains **Storms**.
- Tests: `Storms` (only the heaviest downpours storm; strikes at least 20 s apart and about every 75 s at the
  height; a flash at most two soft pulses within half a second, never white; thunder once per strike, 2.5 to 7 s
  later, nearer sooner and louder, the same however the time is cut; the session flashes the sky unless asked for
  reduced motion or in Always day, and the soundscape plays each thunder once), `WebAudioSoundscapeProvider`
  (thunder is audible and rolls away). Checked by eye at night and by day.
- Not done: no lightning bolt drawn in the sky, only its light; the weather is the same over the whole world.

## Advanced chapters marked, VISION for contributors (unnumbered, 2026-10-15)

**The last of the creative-direction review's documentation items.** Pillar served: building feels joyful (a newcomer
is told which chapters they can skip), with the project's own direction (contributors read the code's purpose in the
game's terms).

- **Each Advanced chapter says it is optional**: Identity & Login, Peer Connections & Friends, Chat & Conversations,
  Publications & External Evidence, Network Settings, Evidence & Storage and Archive & Achievements open with a note
  that building, sharing, remixing and walking with friends don't need them, linking to the Play chapters. In all
  eight languages.
- **Chapter 12 renamed** from `12-ArchiveAndLeaderboards.md` to `12-ArchiveAndAchievements.md`, matching its title
  since leaderboards were retired, in every language, with every link to it.
- **docs/VISION.md's second half** ("How it's built, for contributors") replaces "engine first … Git for 3D models"
  and the 0.1.46 navigation notes: why a build is a signed document in an open format, the layers and what each holds,
  what a contributor keeps to (the Editor builds and World View is for looking and meeting, changes through the World
  as undoable commands, remixes remember their source, infrastructure out of sight, the player's words), and where to
  start.
- **Who signs** (docs/Pillars.md, "Networks: readers and writers"): writers sign and pay through the player's own
  extension or wallet wherever one exists, and ForkBuild holds no key for those networks; IPFS remote pinning, with no
  extension or wallet, is the exception whose access details ForkBuild holds (address and fields saved, token for the
  visit).

## Sealed exports: Import respects the maker and the license (unnumbered, 2026-10-16)

**Import let anyone take someone else's build as their own.** File → Import kept the maker's name inside the build
but recorded no source, checked no license, and the build could then be edited and published under the importer's
name: an All Rights Reserved build passed through Export and Import came out as the importer's, with no credit and no
place in its family tree. Export wrote plain, unsigned JSON, so the name and license in a file were only claims. Pillar
served: every build has a family tree (credit travels with the work), with your work is yours (a maker decides what
others may do with it).

- **A maker's export is sealed** (core/document/DocumentSeal.js, identity/DocumentSealing.js, new; `SignatureType.DOCUMENT_SEAL`):
  when the identity exporting is the build's author, the file gains a `seal` beside `world` and `metadata`, signed
  over the SHA-256 of the document as written, so changing anything in it, its license included, breaks the seal.
  Someone else's export, or one made signed out or locked, is the plain document as before. Older copies of ForkBuild
  ignore the field, and a build's content hash doesn't change.
- **Whose build an import becomes** (application/document/DocumentImportPolicy.js, new): a file naming no maker, or one
  of this device's identities (or the one it is an authorized device of), or one that credits one of them under
  Built with (as each friend's saved copy from Build with me does), opens as the same build, as before, so moving
  one's own builds between devices still works. Someone else's opens as the importer's copy, the way Edit a Copy
  makes one (the importer is author, it records the build it came from, and its license keeps the maker's name as
  attribution) when the license allows remixes, and is refused when it doesn't (CC BY-ND, All Rights Reserved, none)
  or when its seal doesn't hold. An unsealed file is taken at its word: the maker and terms it names are respected.
- **Export All Builds and its Import** (application/document/DocumentBundle.js) follow the same rules: the maker's
  builds are sealed, and someone else's in a bundle are saved as copies or left out (`remixed`, `refused`).
- **A different license for the copy you give**: the file carries the license the build has when exported, so a
  maker can publish as All Rights Reserved and still export a copy someone may build on.
- **The Editor says what Import did**: "Opened as your own copy of alice's "Monument"", or why it didn't (the maker
  hasn't allowed copies; the build was changed after its maker signed it), and a bundle's summary counts both. Six new
  messages, in every language.
- The Editor guide's File menu, the FAQ's "Can I give my build to someone else?", docs/Protocol.md (the seal and the
  import table) and docs/Architecture.md say so, in every language where the guide is translated.
- Tests: `DocumentSeal` (only the maker's export is sealed and it verifies; someone else's All Rights Reserved, CC
  BY-ND or unlicensed build is refused; a CC0 or CC BY one opens as the importer's copy crediting its maker and
  recording its source; a changed file is refused and nobody else can seal in the maker's name; deleting a seal still
  leaves the maker's terms respected; one's own builds, a device acting for the maker, a build crediting the importer
  under Built with, and files naming no maker open as before; bundles seal and follow the same rules; the Editor reports each outcome).
- Not done: a seal can be deleted, and nothing stops someone copying bricks they can see; what a seal guarantees is
  that nobody else can make a file carrying the maker's name and terms that still verifies. The Editor has no
  look-only mode, so a build whose license allows no copies is refused rather than opened to look at; its published
  link is where to look at it. A friend who joined Build with me but placed no bricks isn't credited on the build, so
  the copy saved on their device follows the rules for someone else's build when restored from a bundle.

## One word for each idea: build, remix (unnumbered, 2026-10-16)

**The app still said "fork" and "document" in places a player reads.** docs/Pillars.md's Words table says *build* and
*remix* (or *make your own copy*), and tests/WordsTable.test.js kept the screens a newcomer meets first in line, but the
rest of the Editor, World View's placement dialogs and Your Data still said "Fork As New Document", "Document
Properties", "Fork of …" or "Imported 2 documents". Pillar served: every build has a family tree (one word, remix, for
what makes it grow), with building feels joyful (a player isn't made to learn three words for one thing).

- **36 messages** say *build*, *remix* or *your own copy* instead of *document* or *fork*, in all eight languages:
  **Build Properties** (was Document Properties), **Remix As New Build** and **Remix to My Structures** on structure
  cards, **Edit Source Build**, **Builds Here**, World Encounter's **Remix**, **Original Builds & Remixes** on an
  author's page, a copy titled **Remix of …** (was Fork of …), Import and Export's counts, history, recovery, the
  placement dialogs, Your Data's backup, and the experimental banner. The title a copy is given by default in
  application/document/DocumentTitles.js says **Remix of** too.
- **The guide names the new labels** wherever it names these buttons and dialogs, in every language, and its links to
  the Editor's **Build Properties** section follow the new heading. docs/Translating.md's glossaries say *remix*
  (and the language's word for a copy) where they said *fork*.
- **tests/WordsTable.test.js covers more screens**: the rest of the Editor, World View's placement dialogs, an
  author's page, Your Data and the experimental banner, so these words don't drift back. "Distribute" in the
  alignment tools (spacing bricks evenly) isn't the publishing word and is left alone.
- **Kept**: *publication* and *snapshot* on the Advanced pages, where they name the signed record and its frozen
  build; ForkBuild's name; code and protocol documents.
- Tests: `WordsTable` (the wider screens), the seven locale tests and the tests that check a copy's title (Remix
  of …), `ExportAllDocumentsAndStructures` (Imported 2 builds).
- Not done: the guide's own prose still says "fork" in places (most of the Publishing & Forking chapter, whose title
  and headings other pages link to), and "document" where it isn't naming a button; that wording pass is its own
  change.

## The guide says build and remix too (unnumbered, 2026-10-16)

**The previous entry left the guide's own prose saying "fork", "document" and "creation".** The in-app text said build
and remix, but the user guide still said "How to fork", "Placing vs forking", "Publishing your creation" and "the source
document", in every language. Pillar served: every build has a family tree (one word for what makes it grow).

- **Every guide page, in all eight languages,** says *build* for what a player makes and *remix* (or *your own copy*)
  for building on someone's build. Headings follow: **Remixing: make it your own**, **How to remix**, **When a remix
  can't complete**, **Placing vs remixing**, **Structures: composing, remixing, and your personal library**,
  **Publishing your build**, **Editing a published build**, **Builds others distributed** and the FAQ's **Why can't
  anyone remix my build?**, with every link to them updated. The chapter's file keeps its name,
  04-PublishingAndForking.md, which no reader sees.
- **Each language's grammar follows the new word**: articles, adjectives and pronouns where Spanish, French and
  Portuguese change gender (documento → construcción, document → construction, bifurcação → remix), German's
  Kreation → Bauwerk, and Korean's particles (문서를 → 작품을).
- **Two examples matched the app again**: the Editor diagram's **Build title**, and World View's "Showing 3 of 3 builds
  you can find".
- **Kept on purpose**: ForkBuild's name, the note that developer documents call a remix a *fork*, the comparison with
  forking in Git, the archive page's JSON document and creation time, and the guide's own name for itself
  (documentation).
- **tests/WordsTable.test.js reads the English guide too**, so "fork", "document" and "creation" don't come back.
- Not done: the translations were written without a native speaker's review.

## Make it yours, then publish (unnumbered, 2026-10-16)

**The launch week's counts showed where newcomers stop.** Of 24 daily visits, 10 opened the Editor and 9 of those
came in through a ready-made build, but only 3 made an edit and none published (`node scripts/launch-scorecard.mjs`).
Only Home's main button left a job to do (the House's roof); every other ready-made build opened with a toast and
nothing asking for a first brick. The roof card that did ask sat in the sidebar, which on a phone is a closed drawer,
and once the roof was on it said "Publish it" without a button for it. Pillar served: building feels joyful (helps a
newcomer finish a first build they're proud of), and every build has a family tree (nothing is remixed until something
is published).

- **Every ready-made build carries the starter card** (`ui/components/StarterJobCard.js`, its stage from
  `starterCardStage()` in `core/challenge/StarterJob.js`): Home's cards, a challenge's ideas and the Editor's **New** as well as
  Home's main button. With no job, it says **Make it yours** and **Pick a tree** picks a tree and turns Place on; one
  brick the builder placed or changed (`core/building/PlacedBricks.js`) moves it on.
- **Then it asks to publish**: **It's yours now!** with **Publish it**, which starts the toolbar's own Publish with
  every question it asks (the remix permission, **Who can find it?** and a name to sign with), and **Keep building**,
  which puts the card away for that build. It goes once the build is published.
- **On a phone the card floats over the 3D view**, above the touch bar, instead of hiding in the sidebar drawer.
- Five new messages, in all eight languages; the guide's "Try it now" section says the same, in every language.
- Tests: `StarterJob` (the stages, and a tree beside each ready-made build counting as the builder's own),
  `StarterJobCardBrowser` (each stage's buttons, and where the card sits floating), and the bundle check (Publish it
  opens Publish's questions; the castle from New asks for a first brick).
- Not done: Publish's own questions are unchanged, so a first publish can still ask three of them; whether that is
  where the next drop is will show in `/e/editor-edit` against the `/e/publish-*` counts. The guide's Editor picture
  (the House with its roof job, on a wide screen) looks as it did, so it wasn't retaken. The translations were written
  without a native speaker's review.

## Three more launch channels: Game Jolt, IndieDB and YouTube (unnumbered, 2026-10-16)

**itch.io brought most of the launch week's tagged visits, so the next places to try are its neighbours.** Game Jolt
takes the same launcher as itch.io, IndieDB lists the project and links out, and the launch clip now has a YouTube
description to link from. Arrivals from any of them read as untagged visits, because `?ref=` only counts a fixed list.
Pillar served: none directly; it is infrastructure for finding where builders come from, kept as small as the
channels before it.

- `gamejolt`, `indiedb` and `youtube` join `core/app/LaunchChannel.js`'s list, each counted once as `/r/<channel>` under
  the visitor count's rules, like the others. Any other value is still ignored and never sent.
- The Privacy page names them, in all eight languages, and the launch kit lists each one's link.
- Tests: `LaunchChannel` (the three are read from `?ref=` and counted as their own fixed paths).

## Make a video: a build for YouTube, Shorts, TikTok and Reels (unnumbered, 2026-10-17)

**A build could travel as a link, an embed, a picture or a 3D model, but not as a video, and video is where people who
have never heard of ForkBuild find things to try.** YouTube and Shorts recommend videos to people who aren't looking for
them, and "watch it come together" is one of the most watched kinds of building video. Every video a builder posts is
one more way into ForkBuild, made and sent by the builder to their own audience, and nothing points that audience back
to the build unless the video says where it is. Pillar served: every build has a family tree (the video credits
everyone who built it, and its description links to the build so a viewer can make their own copy), with building feels
joyful (a time-lapse shows the craft, not just the result). How a player notices: **Make a video** sits beside **Save
picture**, and the file it saves is ready to upload.

- **Make a video** (`ui/components/buildVideo/BuildVideoDialog.js`, new; offered by `PublicationShareLink` wherever Save
  picture is, which in the Editor right after Publish is under **More ways to share**): a **Build time-lapse**, the
  build rising brick by brick from the ground up while the camera turns, or a **Turntable**, one slow turn; **Wide
  (16:9)** for YouTube or **Tall (9:16)** for Shorts, TikTok and Reels.
- **What it shows** (`core/app/BuildVideo.js`, new, pure): one turn every 12 seconds; a time-lapse rises at about 12 bricks
  a second, between 5 and 20 seconds, lowest bricks first and in the order they were placed at each height, then turns
  finished for 3 seconds; every video ends on a 3.5-second end card. The longest video is under half a minute. The
  build's name runs along the bottom with "Made in ForkBuild"; the end card gives the title, who built it and who built
  it with them, "Remix it, free, in your browser", ForkBuild's address and "Link in the description".
- **Recorded on the device** (`renderer/BuildVideoRecorder.js`, new): the bricks drawn as Home's turntable draws them,
  into a canvas recorded with MediaRecorder as it plays, as MP4 where the browser records it and WebM otherwise (YouTube
  takes either), then downloaded. Recording pauses while the tab is hidden, so the video doesn't freeze; it can be
  stopped part way. Its WebGL context is released when it finishes. Nothing is uploaded and nothing new is stored or
  contacted: uploading to YouTube for the builder would need a Google sign-in and a server holding its tokens, which
  "your work is yours" rules out.
- **A title and description to paste**: who built it, everyone who built it with them and the build it remixes, the link
  that opens the build (the same one Copy link gives), ForkBuild's address with `?ref=youtube` so a visit from a video is
  counted under the `youtube` launch channel added the day before, the license, and `#ForkBuild`, the week's challenge
  tag for a challenge entry, and `#Shorts` for a tall video. **Copy title** and **Copy description** copy them.
- **The first ten minutes are unchanged**: nothing new on Home, in the Editor's toolbar or on a shared link; the button
  appears only once a build is published, and right after Publish only under More ways to share.
- 46 new messages, in all eight languages; the guide's Publishing chapter and the Editor's Publish entry describe it in
  every language, and README.md and docs/Architecture.md name it.
- Tests: `BuildVideo` (sizes, timelines and their limits, what each moment shows, the order bricks rise in, the camera
  standing back for a tall frame, file names, the format chosen, whether a browser can record, and the title and
  description with their links and credits), `BuildVideoBrowser` (a tall video of the castle recorded at 720 × 1280,
  progress to the end, stopping part way, and the dialog from a published build's share actions downloading a wide
  1280 × 720 time-lapse and offering a description that credits the builder and links to the build and to ForkBuild).
- Not done: a walk-through filmed in World View (the avatar walking up to the door and inside, at dusk with the lanterns
  lit), which is the video only ForkBuild can make and comes next; a QR code on the end card (the link that carries a
  build is too long for one, and a short link exists only for builds sent to everyone); making a video of someone
  else's build from its shared link; and counting how many videos are made, which would add a counted moment to the
  Privacy page. Rendering is real time, so a video takes as long to make as it lasts. The translations were written
  without a native speaker's review.

## Make a video: a walk-through filmed in World View, with its sounds and music (unnumbered, 2026-10-17)

**The time-lapse and the turntable show a build from outside; only ForkBuild can walk you into one.** The day before's
Make a video left "a walk-through filmed in World View" as the video only ForkBuild can make: the avatar walking up to
the door, the door swinging open, and the room inside, with the birds, the footsteps and the music a visitor hears.
That is the video most likely to stop someone scrolling Shorts. Pillar served: your work is yours, and lives in a world
(a build is shown as a place to walk into, not only a model), with every build has a family tree (the same credits and
remix link as every video). How a player notices: **Walk-through** is the third kind in Make a video.

- **The walk** (`core/app/WalkThroughFilm.js`, new, pure): from the build's entrance (`core/world/BuildEntrance.js`), the avatar
  starts 7, 5.5 or 4 steps back from the door, the farthest with a clear way to it, holds for a second, walks to the
  door and on in (2.2 units, less in a small build, keeping off the far wall), turning to face where it goes, then looks
  slowly all the way round (7 seconds, easing in and out) and the end card fades in. A build with no door is walked up
  to from 5 steps back and looked at. A walk that can't reach a point gives up after 10 seconds and looks round from
  where it got to. Every ready-made build with a door is walked into in about 4 seconds; a film runs about 15.
- **Walked by World View itself** (`application/worldNavigation/walkThroughFilmMethods.js`, new): the session puts the
  avatar at the start, turns it and holds its forward key each render frame, so it walks with World View's own
  movement, collisions, swinging doors, footsteps and third-person camera, which indoors frames the room with the roof
  cut away (`core/building/IndoorView.js`). The person's movement keys do nothing while it films, no camera glide takes the view
  away, and stopping gives the camera its perspective back.
- **Recorded as drawn** (`renderer/WorldFilmRecorder.js`, new): `Renderer` gains an after-render hook
  (`addRenderedFrameListener`, through the render facade's `onRenderedFrame` and the session's), from which each frame
  is copied, cropped from the middle of the view to the video's shape, with the strip and end card now shared with the
  other kinds (`renderer/BuildVideoOverlay.js`). Recording starts with the first frame copied, so a video never opens
  on an empty canvas. Only the 3D view is recorded, never the panels. MP4 with AAC where the browser records it, WebM
  with Opus otherwise.
- **With its sound** (`audio/WebAudioSoundscapeProvider.js`, `startCapture()`/`stopCapture()`, through
  `WorldSoundscapeService`): everything is mixed into one node, heard through the person's volume and recorded at the
  default volume, so a video sounds as a newcomer first hears World View, even while the person has sound muted.
  **With music** (on unless unticked) decides the music in the video, whatever the person's music setting, which comes
  back afterwards.
- **How it's asked for**: Make a video (`BuildVideoDialog`) offers Walk-through where it can open World View (a router
  and the build's document), hands World View the request in memory (`walkThroughFilmRequest.js`, so a reload or a
  bookmark films nothing) and opens `/world/<id>?film=walk`; World View settles for a moment once the build has loaded,
  films it, and shows `WalkThroughFilmPanel`: getting ready, filming with progress and Stop, then the saved video's
  title and description to paste (`BuildVideoSaved`, now shared with the dialog). A share panel inside World View
  starts it in place.
- **A link too long for a description is left out**: a link that carries a large build can pass YouTube's 5,000
  characters (up to 12,000), so `describeBuildVideo()` leaves out a link over 3,500 and Make a video says to publish
  with Who can find it? set to Everyone for a short link. This applies to every kind of video.
- 10 new messages, in all eight languages; the guide's Publishing chapter, README.md and docs/Architecture.md describe
  it in every language where the guide is translated.
- Tests: `WalkThroughFilm` (the plan, each frame's steering, a fence moving the start nearer, a build with no door, the
  real movement pipeline walking all 15 ready-made builds with a door from the start to inside, the session placing,
  walking and stopping the avatar and giving the camera back, and the crop), `WalkThroughFilmBrowser` (World View's
  sound recorded while muted, music following the video's choice and coming back after, a tall video cropped from the
  middle with sound in it, and Make a video handing the request to World View once), `BuildVideo` (the walk-through
  kind, formats with sound, the long link left out), and the bundle check (a published house filmed in World View and
  saved).
- Not done: other camera angles (a first-person walk, or a sweep round the outside before going in); filming someone
  else's build from its shared link; music for the time-lapse and turntable; a tall video takes the middle of a wide
  view, so it is sharper on a tall window; and the film runs in real time with the tab in front. The translations were
  written without a native speaker's review.

## Make a video: music for the time-lapse and turntable, and a walk-through through the avatar's eyes (unnumbered, 2026-10-17)

**Two of the previous entry's "Not done": the time-lapse and turntable were silent, and the walk-through had one
camera.** A silent video loses viewers in the first seconds on YouTube and Shorts, and a walk-through seen through the
avatar's eyes feels like walking in yourself. Pillar served: building feels joyful (a build going up to music), with
your work is yours, and lives in a world (a build entered as if by the viewer). How a player notices: **With music**
under every kind in Make a video, and **Camera** under Walk-through.

- **Music for every kind**: **With music**, on unless unticked, is offered for the time-lapse and the turntable too.
  `audio/MusicRecording.js` (new) plays the same synthesized music as World View and the Editor
  (`audio/MusicPlayer.js`) into a recordable stream in its own AudioContext, made during the click (browsers start
  audio only after one) and never sent to the speakers, so making a video stays silent. A time-lapse has the Editor's
  bright, lively mood; a turntable World View's by day. `recordBuildVideo()` takes it as `soundtrack`: the music
  starts with the recording, from the top of a phrase, pauses while the tab is hidden, and fades away under the end
  card. A video without music has no sound track, as before.
- **Through its eyes**: **Camera** offers **Behind the avatar** (World View's third-person camera, which indoors cuts
  the roof away) or **Through its eyes** (its first-person camera). `core/app/WalkThroughFilm.js` gains
  `WalkThroughCamera`; `startWalkThroughFilm(documentId, { camera })` films from it and gives the camera back its
  perspective after; the request from Make a video carries it.
- 5 new messages, in all eight languages; the guide's Publishing chapter says so in every language, and README.md and
  docs/Architecture.md name it.
- Tests: `BuildVideoBrowser` (music recorded through a turntable from the start, fading away by its end, its track
  left to the music until stopped, no sound track without it, and the dialog's time-lapse having music by default),
  `WalkThroughFilm` (each camera's perspective, and the free camera given back), `WalkThroughFilmBrowser` (the camera
  asked only for a walk-through and handed to World View).
- Not done: a choice of tune or mood; the walk-through's first-person look round sees a small room close up, where
  a step further in would show more; a sweep round the outside before going in. The translations were written without
  a native speaker's review.

## Make a video: a sweep round the outside, and a wider look round small rooms (unnumbered, 2026-10-17)

**The walk-through opened on the avatar's back, and through its eyes a small room was a wall at a time.** The previous
entry left both: a walk-through filmed through the avatar's eyes in the ready-made House saw a window or a corner, and
in a tall video, cropped from the middle of the view, hardly more than a wall. A video that opens on the whole build
before going in also gives a viewer the thing to want before the walk shows what it's like inside. Pillar served:
your work is yours, and lives in a world (a build shown whole, then as a place), with building feels joyful. How a
player notices: **Start with a sweep round the outside** under Walk-through, and a room that shows whole through its
eyes.

- **The sweep** (`core/app/WalkThroughFilm.js`, `planWalkThrough(…, { sweep })`, `sweepFraming()`): the camera circles half
  way round the build in 6 seconds, eased, from far enough back to see it whole (at least 9 units, more for a wide or
  tall build) and above it, looking at its middle, and ends on the side the avatar starts from, behind it; then the
  film cuts to the avatar and walks in as before. The session (`walkThroughFilmMethods.js`) frames the camera itself
  each frame of the sweep, in drawn coordinates on the ground under the build, with no perspective taking it over, and
  turns the chosen one on when it ends. On unless unticked; a film with it runs about 21 seconds.
- **A wider look round through its eyes**: the walk is filmed with an 80° lens instead of World View's 60°
  (`EYES_FIELD_OF_VIEW`, through a new `CameraController` field of view and the render facade's
  `getCameraFov`/`setCameraFov`), as house tours are, and the camera's own comes back when the film ends. The avatar
  also walks on to the most open spot it can reach well in and roughly ahead of the door (at least 2 units in, within
  30° of straight on, at most 4 units away), the farthest from walls and furniture: further in where there is room
  (3.6 units into the castle's courtyard, 3 into the village hall), and never off to the side just past the doorway,
  where the door swings open into the room. Behind the avatar, the walk is as it was.
- 1 new message, in all eight languages; the guide's Publishing chapter, README.md and docs/Architecture.md say so.
- Tests: `WalkThroughFilm` (the sweep's circle, its ending behind the avatar's start, easing and timing; the session
  framing the camera through the sweep and handing over to the camera asked for, with its lens; the first-person spot
  never less open than behind it in any ready-made build and further in the castle; every ready-made build with a door
  walked into from both cameras with the real movement pipeline), `WalkThroughFilmBrowser` (the sweep asked only for a
  walk-through, on by default, and handed to World View).
- Not done: the ready-made House's room has a table in its middle, so through its eyes it stands where it did; the
  wider lens is what shows that room. A tall video still takes the middle of the view. The translations were written
  without a native speaker's review.

## Make a video: a tall walk-through drawn at its own shape (unnumbered, 2026-10-17)

**A tall walk-through was cropped from the middle of a wide view.** World View drew at the shape of the window, and a
9:16 video took a strip from its middle: in a 1280 × 800 window, about 420 pixels across scaled up to 720, seeing about 36°
across where the wide video saw 90°. Indoors that was a wall at a time, and the sweep cut the sides off the build.
Shorts, TikTok and Reels are tall, so the shape most shared was the one worst made. Pillar served: your work is yours,
and lives in a world (a build shown as it is, in the shape it is shared in). How a player notices: a tall walk-through
shows the whole room, and World View shows a tall frame while it films.

- **World View draws at the video's size while it films** (`Renderer#setFrameSize()`, through the render facade's
  `setFrameSize` and the session's `setRenderFrameSize`): exactly 1280 × 720 or 720 × 1280 pixels, the camera's aspect
  to match, and on screen the canvas fitted into the view, centred, with dark bars beside it
  (`.world-viewport--framed`), so what is seen is what is filmed. Clicks in the view still land where they look, since
  picking measures the canvas where it is drawn. When the film ends, is stopped or fails, World View fills the view at
  its own size and pixel ratio again. A wide video, drawn at 1280 × 720, no longer depends on the window's shape
  either; `WorldFilmRecorder`'s crop is now whole-frame, kept for a browser that draws at another size.
- **The sweep stands back for a tall frame** (`planWalkThrough(…, { aspect })`): farther away by
  `videoCameraDistanceScale()`, as the time-lapse and turntable already are, so the build is seen whole across a
  narrow frame.
- The guide's Publishing chapter says so, in every language, and docs/Architecture.md names it.
- Tests: the bundle check (a tall walk-through drawn at 720 × 1280 while it films, in a framed view, and the view filled
  again once the video is saved), `WalkThroughFilm` (the tall sweep standing back by the narrow frame's scale).
- Not done: the Camera buttons in World View's panel don't show the camera the film uses while it films.

## Rain that sounds like rain (unnumbered, 2026-10-17)

**The rain sounded like static.** It was white noise band-passed round 3.8 kHz with an 11 Hz tremolo: measured
over 9 seconds, its kurtosis was 2.9 (Gaussian noise is 3; every moment as loud as the next), both ears heard exactly
the same signal (correlation 1), 43% of its energy was above 6 kHz, and a shower was a downpour turned down. Real rain
is thousands of separate impacts, most faint and a few loud, some of them ringing as the bubble a drop traps in a
puddle rises ("Physically based models for liquid sounds", van den Doel, 2005), and it is all round you. Pillar
served: your work is yours, and lives in a world (a world whose weather you hear). How a player notices: in the rain
you hear drops, a patter you can pick single drops out of in a shower and a roar in a downpour, coming from all
round, the odd plink of a drop in a puddle; under a roof, taps the roof rings with.

- **Drops, not noise** (audio/RainSynth.js): `renderDropBed()` renders a seamless stereo loop of drop impacts, each
  a tick 0.15 to 1.5 ms long through its own one-pole low-pass, bigger (louder) drops longer and duller, with a share
  of them followed by a Minnaert bubble (a damped sine at 1.1 to 4.5 kHz whose pitch rises as it dies away), each ear
  its own drops; `renderDropBank()` renders 48 separate near drops, a third of them ringing; `playDrop()` plays one.
  The textures come from their own fixed seed (`dropRandom()`), so rendering them doesn't shift the random sequence
  every other sound is varied with.
- **The rain** (audio/WebAudioSoundscapeProvider.js `_buildRain()`): a sparse bed (220 drops a second per ear) always,
  and a dense one (2,600, fewer loud drops) whose gain follows the rain's level, so heavier rain fills in between the
  drops rather than only getting louder; both through a high-pass at 380 Hz and a gentle low-pass at 7.5 kHz, swelling
  a little in slow waves, over the soft brown wash as before. Over them, near drops (`_scheduleRainDrops()`): every
  0.25 s the next 0.4 s is scheduled from where the last left off, so a late timer leaves no gap, at exponential
  intervals, up to 40 a second at the heaviest, each a random drop of the bank at a random pitch (0.8 to 1.25), loudness
  and one of five places left to right; only while rain is heard, like a spring's bubbles.
- **The roof** (`_buildRoof()`): its two beating tremolos on noise are replaced by a bed of drop taps through the
  same band round 1.3 kHz, which now rings with each one, over the same low thrum.
- Rendering both takes about 150 ms at 48 kHz, so it happens the first time it rains or a roof drums, not when sound
  first starts (`_ensureRain()`). A downpour and the roof are as loud as before (within a dB); a shower is about 2 dB quieter, its drops sparser.
- Measured the same way afterwards: a downpour's kurtosis is about 11 and a shower's about 25, the ears' correlation
  about 0.1, and about 15% of the energy above 6 kHz, most of it between 500 Hz and 6 kHz.
- docs/Architecture.md's soundscape section says so.
- Tests: `WebAudioSoundscapeProvider` (rain is separate drops, not steady noise, each ear its own, a shower's drops
  standing apart more than a downpour's; near drops are scheduled only while it rains, each round scheduling the next,
  and are heard over the rain only as far ahead as they were scheduled).
- Not done: drops don't change with what they land on (leaves, a road, a lake) or with wind; a roof is the same
  whatever it's built of. Checked by measurement and rendered recordings, not yet by ear in the app.

## Builds have room again; the plaza shows its week alone (unnumbered, 2026-10-17)

**Every build settled round the challenge plaza.** Since "Find each other" (2026-10-12), a published build was
placed in rings round the plaza's square, a remix on a ring round what it remixes. So every week's builds crowded
one square, its best spots went to whoever published first, and an old week's plaza showed newer builds round it:
last week's "Quiet place" plaza stood among this week's lighthouses. The project owner chose the id-keyed grid
instead (docs/reviews/CreativeDirection-2026-10-12.md, finding 2, "Decided afterwards"): builds with room round them,
in a land that feels wide. Pillar served: your work is yours, and lives in a world. How a player notices: a new build
stands on a spot of its own out in the World, and a week's plaza shows that week's entries round the square and
nothing else.

- **Placement** (application/placement/StandingPlacementStrategy.js, replacing SettledPlacementStrategy.js): a Build
  here build goes on its plot (BuildPlotPlacementStrategy, unchanged), a republished build stays where an earlier
  publish of it stands, and anything else, a remix too, takes its spot on the id-keyed grid
  (core/world/DeterministicGridPlacement.js). core/challenge/BuildSettlement.js keeps only the rings, which now lay out the plaza's
  exhibits; `settleBeside()` and the remix rings are gone. Builds placed round the plaza from 2026-10-12 to 2026-10-17
  keep their signed spots.
- **The plaza** (ui/views/worldView/useChallengePlaza.js): only the week's entries take spots round the square, so
  another week's placed build no longer pushes them outward; and while the plaza is visited, placed builds within
  `PLAZA_QUIET_RADIUS` (150, World View's streaming radius) of the middle that aren't the week's entries are left out
  of what streams in (`setPlazaQuiet()`, `_findVisibleDocuments()` in application/worldNavigation/). On screen only:
  no placement is touched, nothing the visitor is working on is left out, and all streams in again on leaving. The
  grid starts 170 from the middle, so no grid placement is ever left out.
- Home's "Explore together" text no longer promises a village round the weekly challenge, in every language.
- docs/user/01, 03 and 04 and docs/Protocol.md say so; their translations carry the out-of-date banner.
- Tests: `BuildSettlement` (a build takes its grid spot, a remix too; republishing keeps a spot, round the plaza
  included; a broken index never stops a publish), `PlazaQuiet` (another week's build near the square is left out
  while the plaza is visited and back after; the week's entries, builds further off and what the visitor works on
  never are).
- Not done: moving a remix beside its source takes **Move…** in the advanced tools, with no one-tap "beside the
  original"; fewer builds see a neighbour (`/e/world-neighbour`) until the World fills up.

## Move to its grid spot (unnumbered, 2026-10-17)

**A build placed round the plaza had no way back to the grid.** Builds published from 2026-10-12 to 2026-10-17 were
placed round the challenge plaza; since "Builds have room again" a build is placed on the id-keyed grid, but moving an
older one there meant knowing its grid spot, worked out from a Publication id the app shows nowhere. Pillar served:
your work is yours (you decide where it stands). How a player notices: **Move Placement** has **Move to its grid
spot**, which fills in the build's grid spot; **Move** takes it there.

- ui/components/PlacementEditorDialog.js: the button fills X, Y and Z with `computeDeterministicGridPosition()` of the
  placement's Publication id, says where that is, and is greyed out once the form is there. Like the nudges it only
  fills the form: **Move** submits it, through the same overlap check and signed move.
- docs/user/WorldViewAdvancedTools.md ("World position") and 04 ("Where a build stands") say so, and to
  **Distribute** afterwards so other devices adopt the new spot; their translations carry the out-of-date banner.
- Tests: `PlacementGridSpotBrowser` (the button fills in the grid spot and Move submits it; nothing moves before Move;
  already there, or with no Publication known, nothing is offered).
- Not done: one placement at a time; no "move all my builds round the plaza" in one go.

## Builders keep their credit and their terms (unnumbered, 2026-10-18)

**A remix could strip its original's credit and terms, and Make a video said nothing about a build's license.** A
remix of a CC BY-NC castle could be set to CC0 or CC BY in **Build Properties**, which also dropped the credit to its
builder; a video of it then named the remixer alone under a license that allows selling. **Make a video** is offered
on anyone's published build but read "your build" and never said what its license asks. Pillar served: your work is
yours. How a player notices: Build Properties on a remix offers only licenses that keep the original's terms and says
whose build it remixes; Make a video says what the license asks if someone else built it; a remix's video credits its
original's builder on the end card and in the description, a non-commercial build's description says it may not be
earned from, and a saved picture names its builder.

- core/document/License.js: `remixLicenseIds()` (CC0 → any; CC BY → not CC0; CC BY-SA → only itself; CC BY-NC → itself, All
  Rights Reserved or none), `derivedFrom()` (the attribution a copy carries, now with `sourceAuthorIdentityId` and
  `sourceLicenseId`) and `relicense()` (keeps the attribution; refuses a license the original's doesn't allow unless
  the original's builder relicenses). ForkDocumentUseCase, ImportDocumentUseCase, ForkPublishedWorldUseCase and World
  View's `_forkForEdit()` stamp it; UpdateDocumentMetadataUseCase and `updateDocumentMetadata()` apply `relicense()`.
- `_forkForEdit()` now makes the forker the copy's `authorIdentityId`, as every other fork does (DocumentCloneService's
  0.2.95 note); it kept the source's.
- ui/components/MetadataEditorDialog.js narrows a remix's license choices and says why; the Editor's document info
  carries `authorIdentityId` for it.
- ui/components/buildVideo/: the license notice before recording (`videoLicenseNoticeKey()`), the end card's
  "remix of a build by …", and the description's "A remix of … by …" and non-commercial line (core/app/BuildVideo.js).
  ui/components/PublicationShareLink.js: Save picture's caption names the builder.
- docs/user/04 ("A remix keeps your credit and your terms", "When someone uses your build in a way its license doesn't
  allow"), docs/Architecture.md and docs/Protocol.md say so; 04's translations carry the out-of-date banner. New
  messages in every language.
- Tests: `RemixLicense` (what a remix may move to; relicensing keeps credit and refuses laundering; the builder of the
  original is free; a fork then Build Properties keeps credit and NC), `BuildVideo` (the original's builder and the
  non-commercial line in the description).
- Not done: no report button: ForkBuild has no moderator to report to, so the guide says what a builder can do
  (ask, keep the signed Publication, the video site's copyright process) and that Block stops connections. No revenue
  sharing or creator programme. Like every license rule here, a changed copy of the app could ignore it, and what
  happens outside ForkBuild (a video on YouTube) isn't ForkBuild's to enforce.


## Moon phases (unnumbered, 2026-10-18)

**The moon was always full.** World View's moon crossed every night as the same pale disc, lighting it the same
way. Now it goes through its eight phases, one a night, over eight of World View's days (5 h 20 min), the same for
everyone at the same moment. Pillar: **Your work is yours, and lives in a world** (the world around a build is worth
coming back to: each visit's night is a little different, a full moon over a lighthouse is worth a picture, a new
moon's sky is the one for the stars). How a player notices: the moon's shape, which side of it is lit, how crisp the
night's shadows are and how many stars show. It changes nothing for a newcomer: there is nothing to learn or tick,
no new words on screen, and Always day has no moon.

- **Phases from the clock** (core/nature/DayCycle.js): `MOON_PHASES`, `MOON_CYCLE_DAYS` and `moonPhaseAt(seconds)`, the
  night's phase, turning as the moon rises; `skyBodiesAt()` carries `moonPhase` and `moonLitFrom`, where the phase's
  sun would light the moon from (waxing lit on its western side, waning on its eastern). The moon still crosses the
  whole night, as before, so the night stays moonlit; only its look and light follow the phase.
- **The moon drawn in its phase** (renderer/SkyBodies.js): a small shader shades the disc as a ball lit from
  `moonLitFrom`, with soft seas and a dark side a little paler than the sky (earthshine), so a new moon is a faint
  silhouette that still hides the stars; a faint halo grows towards full.
- **Moonlight by phase** (`moonlitLook()`, applied in application/worldNavigation/dayCycleMethods.js before
  overcast): NIGHT is a half moon's; a new moon gives less direct light and the fill takes up all of it, so the
  night is never darker than NIGHT, only flatter, with fainter shadows and a deeper sky; a full moon's is brighter
  and more silver. Dusk, dawn and day are untouched.
- **Stars under the moon** (renderer/StarSky.js): fainter the more of the moon is lit, the Milky Way more so; a new
  moon's sky is the starry sky as it always was.
- docs/Architecture.md gains **The moon's phases**; the World View guide gains a paragraph on them, in every
  language.
- Tests: `MoonPhases` (eight phases and how much of each is lit; one a night from the clock, changing only at
  moonrise, round again every eight days; each lit from its sun's side; never darker than NIGHT, under overcast too,
  a full moon brighter, dusk, dawn and day untouched; the session lights each night by its moon; the disc faces the
  viewer and is lit from the right side, its dark side the sky, its halo by phase; the stars fade under a bright
  moon), `MoonPhasesBrowser` (real WebGL: the shader compiles; quarters, a crescent, a gibbous and a full moon lit
  where they should be; a new moon barely paler than the sky). `DayAndNight` and `Storms` now expect the night's
  moonlit look.
- Not done: the moon doesn't rise later each night as the real one does (Option B in the design notes), so in the
  few minutes the sun and the moon are both up at dusk and dawn the moon's lit side needn't face the real sun. No
  label names tonight's phase, and no challenge or achievement uses it yet ("photograph your build under a full
  moon" would be a natural weekly challenge).


## Realistic trees (unnumbered, 2026-10-18)

**Trees were a cylinder under a cone or a ball.** World View's forests were low-poly lollipops, all the same shape,
2.4 to 4.4 m tall next to a 1.6 m eye height. Now each species grows as it does in the wild: firs and spruces with
whorls of drooping branches under sprays of needles, broad-leaved trees forking into limbs and twigs under rounded
crowns of leaves, crooked scrub parting low; conifers about 9.5 m and broadleaves 7.5 m (each scaled 0.7 to 1.3 as
before), scrub 3 m. Close by they show every branch and leaf, sway in the wind and cast dappled shadows; farther off
they turn into simpler shapes. The look stays muted and stylised, so builds remain the focus. Pillar: **Your work
is yours, and lives in a world** (the land round a build is worth walking through and photographing). How a player
notices: forests to walk under, trees taller than a house, leaves moving more as a storm gathers. A newcomer has
nothing to learn; a phone starts with plainer trees, and **Detailed trees** in World View's settings changes it.

- **Forms from a seed** (core/nature/TreeForm.js): `treeForm(species, index)`, four forms per species, each branches (with
  radii and `flex`, how far each point sways, measured along the wood so joints stay joined) and leaf clusters, plus
  the crown they fill; `treeShapeOf(feature)`, which form a tree wears and how it is stretched, leaned and shaded,
  from where it stands. Placement (core/nature/NaturalFeatureField.js) and collision (core/nature/TreeCollisionGeometry.js) are
  unchanged: trunks were sized to stay inside the hitbox, crowns to keep clear of settlement spots.
- **Three levels of detail** (renderer/TreeGeometry.js): near, every branch as a tapered, capped tube and leaves as
  crossed cards with normals pointing out of the crown; mid, trunk and main limbs under solid lumps (tiers of cones
  for conifers); far, one trunk under one crown shape. Each vertex carries `treeWind` (flex, flutter).
- **Painted, not downloaded** (renderer/TreeMaterials.js): a broad-leaf cluster, a needle spray and bark, painted
  pixel by pixel from a seed into mipmapped textures; grey, so each tree's instance colour (the old muted palette)
  gives the hue. The wind is one vertex patch on every tree material and its shadow material: downwind by flex, in
  gusts rolling across the forest, leaves fluttering, made in world space and turned into the tree's own. Leaf
  cards keep their crown normals from either side. Trees get wet in the rain (renderer/WetSurfaces.js).
- **One pool** (renderer/TreeForest.js) replaces renderer/NaturalFeatureTileMesh.js: tiles stream as before but
  only hand their trees to it; one InstancedMesh per form, part and way of drawing, so a forest of 2,000 trees is 40
  to 80 draw calls. `treeLodAt()` by distance from the camera, re-sorted after 2 m or 8°; only trees in a widened
  view get their level, and of the rest, those close enough to shade the view are drawn as casting mid shapes. HIGH:
  near to 45 m (the shadows' reach), mid to 100 m. LOW: no leaf cards, mid to 40 m. Only trees close by cast
  shadows. The first version drew every near tree in full detail, in view or not, and let mid trees cast too: the
  bundled site's filmed walk-through, drawn in software, took half as long again and ran out of time in CI.
- **Wind from the weather**: `Renderer#setWeather()` sets a breeze in fair weather, rising with cloud and rain.
- **This device's choice** (application/settings/WorldViewTreeDetailStore.js, `world-view-tree-detail`): on unless
  the main pointer is coarse, like shadows; `WorldNavigationSession#setDetailedTreesOn()` hands it to the renderer
  (`setTreesDetailed` on the render facade, `Renderer#setTreeDetail()`). The Editor's renderer picks from the
  pointer the same way. New messages `worldView.detailedTrees(Hint)` in every language.
- docs/Architecture.md gains **Trees**; the World View guide gains a paragraph on them, in every language; the
  guide's pictures are retaken (they now also show the rain the 2026-10-15 weather brings at their fixed moment).
- Tests: `Trees` (forms the same every time, one piece, rooted, tapering, tree-sized, inside the hitbox and clear of
  house spots; each tree's shape the same everywhere; every level built, lighter with distance, still at the root,
  wound outwards; leaf textures with gaps and empty corners, bark that tiles; the pool streams, sorts by distance,
  culls only mid and far, keeps draw calls few, re-sorts only on a real move, LOW draws no cards; the choice is
  remembered and reaches the renderer), `TreesBrowser` (real WebGL: every level's shaders compile with wind, rain
  and the shadow pass; leaves let the sky through; still air is still and a gale moves them; wet trees are darker).
- Not done: levels switch without a cross-fade, so a tree changes shape as it crosses 45 m or 100 m; far trees are
  low-poly shapes, not rendered billboards (impostors); no seasons, no falling leaves, no felling or planting.


## Four seasons (unnumbered, 2026-10-18)

**The land never changed.** World View had day and night, the moon's phases and weather, but its grass, fields and
trees looked the same all year. Now the world turns through spring, summer, autumn and winter: blossom and fresh
leaves, then flowers in the grass; lush green, ripening fields and fruit; leaves turning red, orange and yellow and
blowing down; bare trees, and snow that falls and lies. Pillar: **Your work is yours, and lives in a world** (the
land round a build is worth coming back to: the same village in four seasons, a build to photograph under snow).
How a player notices: the woods change colour from one visit to the next, leaves drift down among the trees, snow
settles on the ground and a build's roof. A newcomer has nothing to learn; **Season** in World View's settings keeps
one season on this device.

- **A world year from the clock** (core/nature/Season.js): `WORLD_YEAR_DAYS` 32 of World View's days, `SEASON_DAYS` 8 to a
  season, one to each turn of the moon, so each season starts at dawn on a new moon's day and lasts 5 h 20 min. The
  year doesn't divide a real day, so the seasons go round whatever hour someone plays. `seasonAt()`,
  `seasonLookAt()` (eleven looks blended through the year, taken every thousandth of a day), `seasonLookOf()` (a
  season's middle), `snowShareAt()`. The world's year, not the calendar's: no hemisphere, the same for everyone.
- **Weather by season** (core/nature/Weather.js): each season its own shares of fair, cloudy and overcast spells (the
  year's as before); `precipitationAt()` is what falls, `rainAt()` its rain and `snowAt()` its snow, all snow in
  winter; `snowCoverAt()` follows it from the end of autumn, rising as it snows and melting slowly in winter and
  fast in spring; `weatherAt()` carries `snow` and `snowCover`; `weatherInSeason()` and `fairWeatherIn()` for a kept
  season and Always day. No thunder in snow (core/nature/Storms.js reads `rainAt()`).
- **What grows where** (core/nature/TerrainEcology.js#groundCoverAt()): grass and field shares, carried on every terrain
  vertex as `groundCover`.
- **The land's colours** (renderer/SeasonalSurfaces.js); nothing streamed is rebuilt. The terrain takes a patch
  with shared uniforms (`Renderer#setSeason()`): grass graded and saturated by season and dotted with wild flowers
  in spring and summer; fields from bare soil to green to gold to stubble, keeping their rows. Trees are coloured on
  the CPU into their instance colours (`TreeForest#setSeason()`), each from its species' share of shedding and its
  own numbers, so each turns and blooms on its own: fresh leaves, blossom (pink or white), autumn colours, bare
  crowns twig-brown. Dropping leaves (whole sprays; mid and far crowns thinning to twigs) and fruit specks read a
  per-instance `treeSeason` in a patch compiled in only while the season has them. Conifers stay green; scrub keeps
  some leaves. The tree shadow materials take the same patch, and leaf cards are now cut out by the leaf texture in
  the shadow pass too (before, each card cast a square).
- **Kept cheap for software rendering.** The first version did the trees' colouring in every pixel and carried
  the snow's code in every terrain, tree and brick shader all year; the bundled site's filmed walk-through, drawn in
  SwiftShader, which runs every line whatever the branches say, ran out of time in CI (a still frame took 40% longer
  than before seasons). Now a frame costs a few percent more in summer and spring, 10 to 15% in autumn
  (leaves dropping, and leaves blowing about), and about 15% while it snows (with 1600 flakes rather than 2600).
- **Snow lying** (renderer/WetSurfaces.js): `setSnowCover()`, its code compiled into the shaders only while any lies; on what faces the sky, patches growing into a blanket
  as the cover deepens, the ground fully, trees 0.9, bricks at most 0.45 so a roof keeps its colour; walls clear;
  not in the room the avatar stands in. Through `setWeather()` for the terrain and trees, and
  `BrickInstanceRegistry#setSnowCover()` (the render facade's `setWeather`) for instanced bricks.
- **What drifts down** (renderer/SeasonDrift.js): snowflakes, leaves and petals, as rain is drawn: point sprites in
  a box round the camera, swaying, spinning, carried by the wind, one draw each and only while any fall. Leaves
  and petals fall among trees that shed them (`TreeForest#deciduousNearby`).
- **The sound of the seasons** (core/app/AmbientSoundscape.js#ambientMixInSeason()): more birdsong in spring, summer's
  insects, winter's hush; WorldSoundscapeService samples `season` from the session.
- **This device's choice** (application/settings/WorldViewSeasonStore.js, `world-view-season`): **Season** in World
  View's settings, the world's year or one season kept; `WorldNavigationSession#setKeptSeason()`, `season()`,
  `keptSeason()`. New messages `worldView.season`, `worldView.seasonWorld`, `worldView.seasonSpring/Summer/Autumn/
  Winter` and `worldView.seasonHint` in every language.
- docs/Architecture.md gains **Seasons** and **Snow**; the World View guide gains a section on the seasons, in
  every language; its World View pictures are retaken (their fixed moment falls in winter, so they show snow).
- Tests: `Seasons` (a 32-day year of eight-day seasons, each starting with a new moon; what each season shows,
  changing a little each day all round the year; snow only in winter, the year's weather shares as before; snow
  building up, lying and melting, the same however it is reached; a kept season's rain or snow and Always day's;
  the session follows the world or the kept season and hands it to the renderer; the store; ground cover; the
  sound; the renderer's uniforms; each tree's season, colours and shader flags; snow compiled in only while it lies;
  drifts; the forest dressed for autumn), `SeasonsBrowser` (real WebGL: the shaders
  compile with the shadow pass; no season looks as before; spring's grass greener, autumn's warmer, winter's dull,
  fields ripening; snow on the ground, less on a roof, none on walls or indoors; leaves turning, falling, gone,
  conifers green, fruit; flakes, leaves and petals drawn). `Rain` now counts snow as what falls.
- Not done: ground flowers are dots on the terrain, not instanced plants; the sun's arc and the length of the day
  don't change with the season; lakes and rivers don't freeze, and snow has no depth (it is a colour on the ground,
  not a layer that footprints could mark); fallen leaves don't lie on the ground; no challenge or achievement uses
  the seasons yet ("your build in winter" would be a natural weekly challenge).


## Winter, and the sun through the year (unnumbered, 2026-10-18)

**What the four seasons left out.** After the seasons, the sun still followed the same path all year, lakes stayed
open in the depth of winter, and snow made no sound and kept no trace. Now the sun climbs high on long summer days and
hangs low over short winter ones, lakes freeze hard enough to walk across, snow crunches underfoot and keeps your
footprints for a minute, and the weekly challenge gains themes that belong to a season. Pillar: **Your work is yours,
and lives in a world** (a winter's long shadows across a build, a walk across a frozen lake to a build on the far
shore), and, through the seasonal themes, **Every build has a family tree** (the challenge). A newcomer has nothing to
learn.

- **The sun through the year** (core/nature/DayCycle.js): `seasonalSky()`, `seasonalFraction()`, `EQUINOX_SKY`; the sun's arc
  12° higher at midsummer and lower at midwinter, the moon's the other way; the day up to 5% of the cycle longer or
  shorter, dusk and night moving, dawn fixed. Each season look carries its `sky` (core/nature/Season.js#summerAt()); the
  session hands it to `skyLookAt()`, `skyBodiesAt()` and `moonPhaseAt()`, which with none behave exactly as before.
- **Frozen lakes** (core/nature/Season.js#lakeIceAt(), `isLakeFrozenAt()`; core/nature/Hydrology.js#isLakeAt()): from the world's
  clock only, never a kept season, so everyone agrees where the ice holds. The avatar walks on the ice
  (AvatarWaterConstraint `frozenAt`/`iceTopAt()`, AvatarStepConstraint `floorAt`, AvatarTerrainConstraint `frozenAt`);
  a swimmer caught under new ice swims on to the shore. renderer/WaterWaveMaterial.js `createLakeIce()`/`setLakeIce()`:
  flat, still, opaque, pale blue, duller than water, snow lying on it, compiled in only while there is ice.
- **Snow and ice underfoot** (core/avatar/AvatarSoundCues.js `FOOTSTEP_SURFACE.SNOW`/`ICE`, audio/AvatarSoundSynth.js).
- **Footprints** (core/avatar/Footprints.js, renderer/FootprintTrail.js; this device only, nothing sent or stored).
- **Seasonal challenge themes** (core/challenge/BuildChallenge.js): `season` on garden (spring) and harvest (autumn), and four new
  themes at the end of the list (winter cabin, blossom walk, summer fair, skating pond), so every week already worked
  out keeps its theme and older copies of the app agree until June 2027, when the first comes round; the challenge page
  suggests keeping World View in the theme's season (`challengeSeasonHint()`). New messages for the themes and hints in
  every language.
- **Cost**: measured in software rendering (SwiftShader, as the bundled site's filmed walk-through draws), a frame costs
  the same as before within 3%: the sun path is all CPU, the ice and footprints compile in only when there are any.
- docs/Architecture.md gains **The sun through the year**, **Frozen lakes** and **Snow underfoot and footprints**, and
  its challenge notes the seasonal themes; the World View guide's seasons section gains them, in every language; its
  World View pictures are retaken (their winter moment now has a low sun).
- Tests: `WinterAndSun` (the sun's peak and the day's length by season, the long winter night bounded, the moon riding
  high in winter, the light never low, no season as before, the phase turning only while the moon is down; lakes
  freezing on the world's clock for everyone, kept season or not, never the sea; walking out over a frozen lake level
  and at full speed while open water is swum, and a swimmer under new ice swimming on; snow and ice underfoot;
  footprints every stride, alternate, only on snowy open ground, fading, drawn and forgotten; the ice compiled in only
  while there is some; seasonal themes leaving earlier weeks alone), `WinterBrowser` (real WebGL: a frozen lake pale and
  opaque while the sea stays open, thawed back; footprints pressed in and faded; the shaders compile).
  `BuildChallenge` now counts 30 themes and checks the weeks before them keep theirs; `Storms` passes the season's sky.
- Not done: snow has no depth and footprints aren't seen by others; the ice doesn't crack or creak; vehicles can't
  cross the ice; the seasonal themes wait their turn rather than coming round now.

**The seasonal themes waited until June 2027.** The four seasonal challenge themes had been added at the end of the
list so that no week already worked out changed, which left them over half a year away, and garden and harvest fell
wherever the list put them. Now the six seasonal themes are spread through the list, every fifth theme, so the first,
the winter cabin, runs the week of 16 November 2026 and one comes round every six or seven weeks after, the seasons in
turn. Pillar: **Every build has a family tree** (the challenge). A newcomer has nothing to learn.

- core/challenge/BuildChallenge.js: CHALLENGE_THEMES reordered from its fifth theme on: winter cabin, blossom walk, summer fair,
  harvest, skating pond and garden every fifth, the others in their order between. The weeks up to 9 November 2026
  (lighthouse, bridge, tiny home, the remix week, castle gate) keep their themes and tags; a copy of the app not
  updated by 16 November shows other themes from then on. The weeks before CHALLENGE_EPOCH take theirs from the eight
  original themes by name now, not by place. The rule for the list is now that a theme that has already run is never
  moved, rather than that themes are only added at the end.
- docs/Architecture.md's challenge notes and the publishing guide's **Seasonal themes**, in every language, say how
  often a seasonal theme comes round.
- Tests: `BuildChallenge` checks the weeks up to 9 November keep their themes, that every fifth themed week and only
  those has a season, and the dates of the first six; `WinterAndSun` that the first seasonal week is 16 November.

**A long description was hard to read in World View's left panel.** The About this build panel showed a build's whole
description as one of its label/value rows: beside the "Description" label, in about 140 pixels of a 280-pixel panel,
at the details' small muted size, so a formatted description ran 15 to 20 characters a line and pushed the license,
status and **Edit Metadata** far down. Now the panel leads with the build's name and the start of its description, the
panel's full width, and a longer description ends in **Read more**, which opens all of it in a reading sheet beside the
panel, wide enough to read, with the World still in view. Pillar: **Your work is yours, and lives in a world** (what a
builder wrote about their build reads well where people meet it). A newcomer has nothing to learn: a short description looks as before.

- core/document/DescriptionMarkup.js `previewDescription()`: the description's start for a narrow panel, its first two blocks
  (a leading heading, then up to the next section's heading) within about 180 characters, the block that runs past
  them cut at a word with "…", and whether anything was left out. ui/components/FormattedDescription.js draws it with
  `preview`.
- ui/components/DocumentInfoPanel.js: the full form shows the name and the start of the description first, with no
  Title or Description label (their messages are gone), and **Read more** only when there is more, emitting
  `read-description`.
- ui/components/DescriptionReaderSheet.js, opened by WorldView (`descriptionReaderDocumentId`): beside the left panel
  on a wide screen, up to 38rem wide with a 65-character measure and 1rem type, clear of the navigation HUD when there's
  room; a sheet up from the bottom below 720 pixels. It's a non-modal dialog: focus moves to the text and comes back
  to **Read more**, keys pressed while reading scroll it and never move the avatar or fly Home, **Esc** or **✕**
  closes it, and inspecting another build (or none) closes it too. Its owner can **Edit Metadata** from it.
- New messages `documentInfo.readMore`, `documentInfo.readMoreLabel`, `descriptionReader.by` and
  `descriptionReader.close` in every language; the advanced tools guide's About this build says how a long description
  reads, in every language.
- Tests: `DescriptionMarkup` (the start: short ones whole, two blocks at most, a heading leading it and the next one
  ending it, cut at a word without a stop before "…", within the budget with its formatting, a long list's first
  items, a heading alone), `DescriptionReaderBrowser` (real CSS: the panel's name and start, not beside a label, Read
  more only when there's more; the sheet beside the 280-pixel panel, its width and type, all of the description,
  focus in and back, keys kept from the World, Escape, Edit Metadata).

**A build's comments could only be read and written in Explore.** World View's About this build panel showed what a
build is, but its comments, the conversation around it, were only on its card in Explore, or in World View's My
Shared World and World Encounter panels for builds reached that way. Now a build inspected in World View that has a
Publication shows **💬 Comments (n)** (or **Leave a comment**) under its description, and opens them in the reading
sheet, under the description, to read and add to. Pillar: **Your work is yours, and lives in a world** (people talk
about a build where they meet it). A newcomer has nothing new to learn: it's the same comment box as in Explore.

- ui/components/DescriptionReaderSheet.js: a Comments section under the description, drawn by Explore's own
  `PublicationCommentarySection`, for a build with a Publication; it also opens for a build with comments but no
  description, and `section: 'comments'` opens it scrolled to them. Escape in the comment box only leaves the box, so
  a draft isn't lost; Escape again closes the sheet.
- ui/components/DocumentInfoPanel.js: a `commentCount` prop; when given, a **💬 Comments (n)** line under the
  description emits `read-comments`.
- ui/views/WorldView.js: the inspected build's Publication (`getPublicationForDocument()`) and comment count, re-read
  with its details; WorldView provides its session-backed comment commands to the sheet, so a comment is saved and
  distributed like its other panels' and the count is re-read after a post.
- The sheet now ends above the bar of actions at the foot of the view, which drew over its bottom.
- New messages `documentInfo.comments`, `documentInfo.commentFirst` and `descriptionReader.comments` in every
  language; docs/Architecture.md's Publication Commentary and the advanced tools guide's About this build, in every
  language, say where World View shows a build's comments.
- Tests: `DescriptionReaderBrowser` (the comments line only with a Publication, inviting the first or counting them,
  and opening them; the sheet's comments under the description, opened scrolled to them, posted to the build's
  Publication through the provided commands and listed, Escape in the box keeping the draft, a build with no
  description still showing its comments and one without a Publication none).
- Not done: comments still name their author by identity key, as in Explore.

**There was no way to say you love a build, and comments named their authors by key.** A comment is a sentence; a
visitor who simply liked a build had nothing lighter to give. And every comment list (Explore, World View, World
Encounters) named its author as a raw `did:key:…`. Now a build has hearts: one tap on **♡** gives this identity's
heart, a signed record sent to connected peers and, as a standard reaction, to Nostr (or to the network chosen under
Settings → Announcement / Discovery → Hearts); another tap takes it back. A build says who loves it, "Loved by you and
11 others", each name a link to their page, and the builder hears of it in the 🔔. Comment authors are named too.
Pillar: **Your work is yours, and lives in a world** (people tell a builder they love what they made, where they meet
it). A newcomer learns one thing: the heart.

- core/publication/PublicationHeart.js (a record per tap; each person's latest one counts, ties settled by `heartId` so every
  device agrees), core/publication/PublicationHeartDistributionEnvelope.js (`forkbuild.publication-heart-distribution`, signed
  over every field with the new `publication-heart-distribution` signature type;
  `LocalAuthorizationVerifier#verifyPublicationHeartDistributionEnvelope()`), storage/PublicationHeartStore.js.
- Hearts ride the comment carriers rather than a protocol of their own: `withHeartRouting()` sends a heart envelope
  to the heart store, by its `kind`, wherever comments are read (peers, Arweave, Steem, Blurt, the background sync).
  A copy of ForkBuild without hearts reads one as a malformed comment and skips it, so it never shows an empty
  comment. On Nostr a heart is a kind-7 ❤️ reaction and taking it back a kind-5 deletion request for this device's
  reactions, each carrying the signed record in a `forkbuild` tag (application/nostr/NostrPublicationHeartDistribution.js);
  ForkBuild goes by the records alone. docs/Protocol.md gains **Publication Hearts**.
- One tap (`SetPublicationHeartUseCase`, kept first) then `createPublicationHeartDistributor()`: peers, then the network
  `HeartDistributionPreferenceStore` names, Nostr unless changed, read on every tap. The settings page's new **Hearts**
  section says what each network costs: nothing on Nostr; on Arweave, Steem and Blurt a transaction or post to approve,
  paid on Arweave and Blurt, and never a vote.
- `PublicationHeartNotificationBridge`: a new heart from someone else on your build, still their latest word, adds a
  **… loves your build** entry to the 🔔 (`publication.hearted`); a heart taken back tells no one.
- ui/components/BuildHeart.js in World View's About this build panel (which also asks the networks for that build's
  hearts) and reading sheet, and on Explore's cards and (compact) rows: ♡/♥ with the count, "Loved by you, alice and
  …", the whole list a click away, and an explanation that a heart is public before the first one is sent. Never a
  "0", never a sort order or a rank (docs/principles/achievements.md).
- Names: application/publication/identityNames.js (this device's own name, else the name of the newest build whose
  signature verifies as theirs, else a signed credit's name, else the name the record carries) and
  ui/components/IdentityName.js, used for hearts and for comment authors in Explore, My Shared World and both World
  Encounter panels; the identity shows on hover.
- New messages in every language; docs/Privacy.md, docs/Architecture.md, the publishing guide's new **Hearts** and the
  advanced tools guide, in every language.
- Tests: `PublicationHearts` (latest record wins, ties; signed over every field, forgeries and edits refused; one tap
  and its no-op; routed with comments but never one, and skipped by a copy without hearts; the builder's
  notification; Nostr reaction and deletion request, fan-out and reading; the distributor's networks and
  replacements; the setting's default; names), `BuildHeartBrowser` (the first heart explained, given and taken back;
  who, you first, by name; compact; signed out; comment authors named).
- Not done: hearts on a build's earlier Publications aren't added to a republished one's; the count isn't checked
  against the networks on every Explore card, only in World View and when a card's comments are opened.


## A build that looks like someone else's is pointed out at publish (unnumbered, 2026-10-19)

**Nothing told a builder their build looked like someone else's.** All Rights Reserved stops Edit a Copy and Import,
but nothing stops a build being rebuilt by eye, and nothing told someone who had started from another person's build
that Edit a Copy is how to credit them. A builder who found their All Rights Reserved house rebuilt under another
name had nowhere to start. Pillar served: your work is yours (credit travels with the work). How a player notices:
pressing Publish in the Editor on a build that looks a lot like someone else's, among the builds this device has seen, says which,
whose and how much is the same, and that Edit a Copy credits them, or, when their license allows no copies, to ask
first. **Keep building** waits; **It's my own, publish** publishes. It is asked once a visit and never blocks.

- core/catalog/BuildSimilarity.js (new, pure): `buildShape()` (one point per definition and position; turn and colour left
  out, since a rebuild by eye turns symmetric bricks and recolours), `compareBuildShapes()` (the two lined up over four
  quarter turns by offsets voted for by pairs of same-kind bricks, rarest kinds first, bounded; scored as shared over
  all distinct bricks), `similarityUpperBound()` (from counts per kind, to skip builds that can't match),
  `MIN_COMPARED_BRICKS` (20) and `SIMILAR_BUILD_THRESHOLD` (0.6). core/building/BlueprintSimilarity.js is unchanged: it compares
  structures in place for lineage suggestions.
- core/building/PlacedBricks.js: `placedBricks()`, the bricks `countPlacedBricks()` counts, so only the builder's own bricks are
  compared and two builds started from the same ready-made house don't look alike.
- application/publication/SimilarBuildFinder.js (new): the Repository's Publications (this device's and those
  admitted from peers and networks) whose bytes are in the publication content store and match their signed hash,
  each read once a visit. Left out: any identity on this device or credited under Built with, the build's own
  Publications, its original, its remixes, other remixes of its original, and builds published after its first
  Publication. Up to three, most alike first, one per build; it stops after 1.5 seconds with what it has.
- ui/components/SimilarBuildDialog.js (new) and ui/components/Toolbar.js: the check runs after "nothing of your own
  yet" and before the license question; Publish is disabled while it looks, and a failed check publishes as before.
  ui/main.js provides the finder. New `similarBuild.*` messages in every language.
- docs/user/04 ("When your build looks like someone else's") in every language, and docs/Architecture.md.
- Tests: `BuildSimilarity` (a copy moved, raised or turned lines up; colour and brick turns left out; a rebuild with
  changes; a different build of the same bricks; the upper bound; edge cases), `SimilarBuildFinder` (found; the
  builder's own builds and remix family left out; later builds left out; bytes absent, altered or unreadable; too few
  own bricks and ready-made bricks; three at most, most alike and earliest first, one per build; time budget, one
  read per build, failures), `SimilarBuildPublishBrowser` (shown before publishing with title, builder, percentage and
  terms; Keep building, once a visit, It's my own; nothing alike or a failed check publishes; Publish waits).
- Not done: only builds whose bytes are on this device are compared, so finding nothing proves nothing; there is no
  network-wide index to ask. A copy rebuilt as a mirror image, or from different bricks, isn't recognised. A builder
  is not told when someone else publishes a build like theirs; a "similar builds published earlier" list on a build's
  page would be the next step. World View's Publish, which skips the Editor's other publish questions too, doesn't
  check. Like every hint here, a changed copy of the app can skip it.
**A locked name was told to choose a name.** Giving a heart with a name whose key had locked itself said "Choose a
name first to give a heart.", though the name was right there in the header; the person had to work out alone that it
needed unlocking. `resolveSigningIdentityId()` answers "who can sign?" with an id or null, so every action that asks
it heard null for no name, a locked name and a revoked one alike, and said "choose a name". Some reads went quietly
wrong the same way while locked: your own heart showed as not given, whom you follow came back empty, and no
notification arrived. Signing past those checks (chat, blocking) failed with the provider's developer English. Now a
locked name is told so, by name, with an **Unlock** button beside the message, a revoked one is told to switch names,
and reading what is your own no longer needs an unlock. Pillar: **Your work is yours, and lives in a world** (the name
your work goes under stays yours, and the app says plainly what it needs). A newcomer learns nothing new: the Unlock
button is the header's own.

- identity/SigningReadiness.js: `signingReadiness()` says READY, NO_NAME, LOCKED or REVOKED, with the name in use even
  when it can't sign; `requireSigningIdentityId()` throws the action's own "choose a name" message only with no name,
  `refusal.nameLocked` ("Your name "{name}" is locked…") or `refusal.nameRevoked` otherwise, each carrying a
  `remedy` (core/app/UserFacingError.js gains it). `currentIdentityId()` is the name in use, for reading.
- The refusals for a heart, a landmark, decoration, region or resident, following, a blueprint claim or lineage, a
  delegation, a comment, the lobby and being discoverable all go through it; walking together fails with
  `nameLocked`/`nameRevoked` (`WalkTogether#signingFailure()`). LocalIdentityProvider's own locked, revoked and
  no-session refusals are UserFacingErrors with the same messages and remedies, the English kept as their detail.
- Reads use `currentIdentityId()`: your hearts (`getPublicationHeartsCommand`), whom you follow (`FollowUseCase`, whose
  Follow button now shows while locked and asks to unlock), your notifications, heart, follow and remix notifications,
  your builds' credit, and your own name for hearts and comments.
- UI: ui/components/SigningRemedyButton.js (Unlock, Choose a name or Switch name, through App.js's new `nameRemedy`,
  which the header's UserWidget answers with its own dialog) beside a heart's or a follow's refusal;
  ui/components/NameNeededNotice.js in place of the four comment boxes, following lock changes; LoginModal opened to
  walk, build or publish goes straight to the passphrase of a locked name in use. FollowButton shows a refusal's
  translated text rather than its key.
- Words: the lock and lobby messages say "name", not "identity" (`refusal.thisIdentityIsProtectedEnter`,
  `refusal.signInAndUnlockYour`, `refusal.theRendezvousServerCouldNot`, `peerConnections.unlockYourIdentityOn`,
  `peerConnections.yourIdentityIsLockedUnlock`); `refusal.unlockYourIdentityToBe` gives way to
  `refusal.chooseANameToBeDiscoverable` plus the locked and revoked messages. In every language, with the identity
  guide's locked vault and the FAQ's locked entry.
- Tests: `SigningReadiness` (no name, ready, locked, revoked; signing while locked; a heart while locked asks to
  unlock; a locked name still sees whom it follows), `BuildHeartBrowser` (a locked heart offers Unlock; the comment
  box notice through no name, locked and unlocked), `HeaderNameBrowser` (Unlock beside a refusal opens the header's
  prompt; Walk with me with a locked name asks for its passphrase).
- Not done: a document begun while locked still records no author; the My Identities page keeps saying "identity".


## A build's page lists similar builds published earlier (unnumbered, 2026-10-20)

**A builder had no way to find a copy of their build.** Publish now points out a build that looks like someone
else's, but only to the person publishing it, who can publish anyway; the builder whose house was rebuilt under
another name was never told, and a visitor couldn't see where a build might have come from. Pillar served: every
build has a family tree, and your work is yours (credit travels with the work). How a player notices: a build's page,
under its family tree, lists **Similar builds published earlier**: builds by other people, published before it, that
look a lot like it, among those this device has seen, each with its builder, how much is the same and when it was
published, and a plain note that looking alike doesn't mean anyone copied. A builder who opens a look-alike's page
finds their own build listed there when it came first.

- application/publication/SimilarBuildFinder.js: `findEarlier(publication)` compares the build a Publication signed,
  every brick of it (only the builder's device knows which bricks were placed or ready-made), with builds published
  strictly before it by its signed `publishedAt`, leaving out the identity that signed it and those credited under
  Built with (whoever is looking, so a builder sees their own build on a copy's page). Both it and `find()` now share
  one candidate filter, and both leave out the whole remix family, every build connected through
  `parentDocumentId` however distant, where `find()` left out only the original, the remixes and their siblings.
- ui/components/remix/SimilarEarlierBuilds.js (new) in ui/views/PublicationLinkView.js, under RemixFamilyTree: found
  after the build opens; nothing alike, or a failed look, shows no section. A title opens where the Repository would
  open it; a builder's name links to their page only when the Publication's signature checks out. New
  `similarEarlier.*` messages in every language.
- docs/user/04 ("Similar builds published earlier") in every language, and docs/Architecture.md.
- Tests: `SimilarBuildFinder` (the whole remix family left out; a page lists the earlier look-alike, the viewer's own
  builds included; nothing later; its own builder's and Built with's left out; no date, bytes not here, too small),
  `PublicationLinkViewBrowser` (the section under the family tree with title, builder, percentage, date and the note,
  through the real finder; only the earlier copy listed; nothing alike or a failed look shows nothing).
- Not done: World View's About this build panel and the Repository's cards don't list look-alikes; a builder isn't
  notified when a look-alike of their build arrives; every brick counts on a page, so two builds started from the same
  ready-made structure can be listed (the note says so); only builds whose bytes are on this device are compared.


## Look-alikes in World View, and the 🔔 tells a builder of one (unnumbered, 2026-10-20)

**A builder still had to come across a copy of their build to learn of it.** A build's page listed similar builds
published earlier, but only on that page: World View's About this build, where most builds are met, said nothing,
and a builder whose house was rebuilt under another name heard of it only by opening the copy. Pillar served: your
work is yours (credit travels with the work), and a build lives in a world. How a player notices: World View's About
this build panel lists a published build's look-alikes published before it, under its details, as its page does; and
when this device admits a build by someone else that looks a lot like one of yours and came after it, the 🔔 says
**… published a build that looks like yours**, with how much is the same, once per build, opening that build's page,
where yours is listed.

- application/publication/LookAlikeBuildNotifier.js (new): on DecentralizedPublicationDiscoveryProvider#onAdded(), like
  RemixedBuildNotifier. The new build must be verifiably signed by someone else the builder hasn't blocked and didn't
  build it with; it is compared only with the signed-in identity's own builds (`SimilarBuildFinder#findEarlier(…,
  { by })`, new), published before it, outside its remix family; the match must be verifiably signed by them.
  Comparisons run one at a time, so a sync's burst of admissions never reads many builds at once. Event type
  `publication.looks-like-yours`, deduplicated by Publication id (core/social/NotificationDeduplicationPolicy.js); worded in
  ui/notifications/notificationText.js, so the bell's history and device notifications say it.
- ui/views/worldView/useSimilarEarlierBuilds.js (new): About this build's look-alikes, looked up once per Publication
  shown (World View refreshes its panels often), a newer build's dropping an older one's answer; rendered with
  ui/components/remix/SimilarEarlierBuilds.js in a panel under DocumentInfoPanel.
- New `notificationText.looksLikeYours*` messages in every language. docs/user/03 (what the 🔔 tells of), 04 (Similar
  builds published earlier) and WorldViewAdvancedTools (About this build) in every language; docs/Architecture.md.
- Tests: `LookAlikeBuildNotifier` (with the real finder and signed Publications: a later look-alike notifies once, in
  words; unlike, earlier, remixes, built together, own, forged and blocked builds don't; a build claiming to be the
  builder's but not signed by them doesn't count; signed out, failures, one comparison at a time),
  `SimilarBuildFinder` (`by`), `WorldSimilarEarlierBrowser` (the panel; once per Publication however often refreshed;
  a stale answer dropped; failures and unpublished builds show nothing).
- Not done: a build admitted before its bytes reach this device isn't compared, and isn't looked at again when they
  arrive; builds this device already knew at startup aren't (the notifiers subscribe after the rebuild, so old builds
  never notify). Explore's cards still don't show look-alikes.


## A build whose bytes arrive late is still compared (unnumbered, 2026-10-20)

**A look-alike of your build went unnoticed when its bytes came after its listing.** The 🔔's look-alike check ran
once, when a Publication was admitted. Explore's network discovery admits a build's signed record and fetches the build
itself later, so the check found nothing to compare and never looked again: exactly the copies a builder would most
want to hear of, from people they had never met, slipped through. Pillar served: your work is yours (credit travels with
the work). How a player notices: the **… published a build that looks like yours** entry now also arrives when the
look-alike's build reaches this device after its listing did.

- application/snapshot/materialization/StoreSnapshotContentUseCase.js: `onStored(listener)`, called with
  `{ contentHash, outcome }` after each verified store (STORED or ALREADY_AVAILABLE, never HASH_MISMATCH); a failing
  listener never fails the store. With application/peer/PeerContentExchange.js's existing `onContentReceived()`, it
  covers both ways incoming bytes are stored: networks, shared links, build notes, placements and transfer packages
  through the use case, and a connected peer's answer through the exchange.
- application/publication/SimilarBuildFinder.js: `canCompare(publication)`, whether the build's verified bytes are here,
  so "nothing alike" and "not here yet" no longer look the same.
- application/publication/LookAlikeBuildNotifier.js: a build that passes the signer, block and Built with checks but
  can't be compared yet waits by content hash, in memory, at most `MAX_BUILDS_WAITING_FOR_BYTES` (500), the oldest let
  go first; `handleContentStored(contentHash)` compares it when its bytes land, in the same one-at-a-time queue, so
  bytes that land while its own check is still running still reach it; bytes still unreadable then let it go.
- ui/main.js wires `storeSnapshotContentUseCase.onStored()` and `publicationPeerContentExchange.onContentReceived()` to
  the notifier. docs/Architecture.md says so.
- Tests: `StoreSnapshotContentListeners` (heard after STORED and ALREADY_AVAILABLE, never after a mismatch; a failing
  listener; unsubscribe), `SimilarBuildFinder` (`canCompare()`, before and after the bytes arrive),
  `LookAlikeBuildNotifier` (waits once; other bytes change nothing; compared and notifies when its bytes are stored
  through the real use case; unreadable bytes let it go; own and blocked builds never wait; bytes landing mid-check;
  the cap, oldest first).
- Not done: the waiting list is in memory, so builds still waiting when the app closes are not compared on the next
  visit; builds already known at startup still aren't compared. Explore's cards still don't show look-alikes.


## Ready-made structures no longer make builds look alike, and your Explore cards show later look-alikes (unnumbered, 2026-10-20)

**Builds that only shared a ready-made structure were pointed out as look-alikes, and a builder still had to go and
open each copy's page.** On a build's page, in World View and in the 🔔 every brick counted, since only the builder's
own device knows which bricks they placed: two builds that both stand the Build Library's house, moved or turned
differently, could be listed together, a false hint that read like an accusation. And nothing showed a builder, where
they keep their own builds, that copies of them had appeared. Pillar served: your work is yours (credit travels with
the work, and a hint shouldn't wrong anyone). How a player notices: builds that share only ready-made structures are no
longer listed or notified, wherever the structures stand and however they're turned; and on the builds they published
from this device, and only there, their Explore card says **2 builds published after yours look like it**, opening the
list.

- core/catalog/BuildSimilarity.js: `withoutReadyMade(shape, readyMadeShapes)` takes out every copy of each ready-made structure
  of at least `MIN_READY_MADE_POINTS` (6) distinct bricks, largest first (so a house with a porch goes whole), when
  `READY_MADE_COVERAGE` (90%) of it is there, lined up as builds are (any quarter turn, any offset); smaller ones (a
  fence segment) can't be told from bricks placed by hand and stay. `compareBuildShapes()` shares the line-up
  (`bestAlignment()`), which now also says which bricks met. About 3 ms for the village square.
- application/publication/SimilarBuildFinder.js: `readyMadeStructures` (an async loader, asked once; a failed load
  compares as before) is applied to both sides of every comparison, so the build page, World View, the 🔔 and Publish
  all leave ready-made structures out. `findLater(publication)`, the look-alikes published after it. Looks run one at a
  time.
- ui/main.js loads the Build Library's structures with a dynamic import of CreateStructureRegistryUseCase on first use
  (the libraries aren't in the first load), and provides `isOwnPublication` (a Publication this device published, same
  id and content hash).
- ui/components/remix/OwnLookAlikes.js (new), mounted by ui/components/PublicationCard.js, which itself stays the same
  for every build (tests/OtherPublicationCommentaryEntryPoint.test.js keeps the card free of an ownership gate): on a
  build this device published, a quiet line with the count of later look-alikes
  that opens ui/components/remix/SimilarEarlierBuilds.js, now with `titleKey` and `noteKey`, as **Similar builds
  published later**, with a note that only its builder sees it and that it doesn't mean anyone copied. Nobody else's
  card is looked up or labelled: a mark in the list everyone browses would read as an accusation, and a page or panel
  the viewer opens carries the note beside it.
- New `publicationCard.lookAlikes` and `similarLater.*` messages in every language; docs/user/04 (both look-alike
  sections) in every language; docs/Architecture.md.
- Tests: `BuildSimilarity` (a ready-made house taken out however moved or turned; every copy; a copy missing a brick or
  two; not half of one; a build made by hand keeps every brick; a structure too small stays; none given),
  `SimilarBuildFinder` (two builds of the same ready-made house look alike without the library and don't with it, on
  a page too; loaded once; a copy with a ready-made house beside it still matches; a failed load compares as before;
  `findLater()`; looks asked at once), `OwnLookAlikesCardBrowser` (your card's count, opened as the later list with its
  note and links; nobody else's card looked up or labelled; nothing alike or a failed look says nothing).
- Not done: a ready-made structure changed a lot (more than a tenth of it) counts as the builder's own bricks; the
  showcase builds Home offers are Build Library structures too, so they are covered, but builds made from other
  people's published builds by hand are not ready-made. Explore cards show the count only on this device's own
  publications, not on the same builder's builds published from another device.


## Your builds from your other devices, and builds still waiting after a restart (unnumbered, 2026-10-20)

**Two gaps in the look-alike hints.** The owner-only line on Explore cards ("2 builds published after yours look like
it") appeared only on builds this device had published, so the builds you published from your phone showed nothing on
your laptop. And a look-alike whose bytes hadn't arrived when ForkBuild closed was forgotten: its waiting list was kept
in memory only. Pillar served: your work is yours (credit travels with the work). How a player notices: their Explore
cards show later look-alikes for every build signed with their name, from any of their devices; and the 🔔's **…
published a build that looks like yours** also arrives for a build whose bytes came in after a restart.

- application/publication/OwnPublicationCheck.js (new): a Publication is the person's own when this device published
  it (same id and content hash), or when its signature checks out against an identity this device holds a key for,
  or acts for as an authorized device (`deviceAuthorizationUseCase.resolveOwnSocialIdentity()`). Only that key's
  holder could have signed it; a typed name, or a Publication that only names the identity, counts for nothing.
  ui/main.js provides it as `isOwnPublication`; ui/components/remix/OwnLookAlikes.js is unchanged.
- application/publication/LookAlikeWaitingStore.js (new): the waiting list as `{ publicationId, contentHash, since }`,
  under `look-alike-waiting:entries` (backed up with downloaded data); a full or blocked storage only loses it.
- application/publication/LookAlikeBuildNotifier.js: saves the list on each change; `restoreWaiting(findPublication)`
  at startup takes back each build whose Publication this device still has, with the same bytes, that has waited less
  than `MAX_WAITING_FOR_BYTES_MS` (30 days); each is checked at once (its bytes may have arrived) and otherwise waits
  on with its first `since`. Restoring never forgets a build that started waiting in this visit.
- docs/Privacy.md (what stays on your device) and docs/user/04 (whose builds count as your own) in every language;
  docs/Architecture.md.
- Tests: `OwnPublicationCheck` (published here; signed by an identity held here, wherever published; someone else's;
  only claiming your identity; only your name; no identities; any identity given; failures), `LookAlikeWaitingStore`
  (round trip, ids and times only, malformed entries, a broken storage, its backup group), `LookAlikeBuildNotifier`
  (saved with when it started; at the next start compared when its bytes are here and notified, else waits on keeping
  `since`; let go when heard of, after 30 days, when its Publication is gone or names other bytes; a build waiting
  from this visit kept; no store).
- A build checked while nobody is signed in (at startup, before a session is restored) waits instead of being let go,
  and is compared once someone is.
- Not done: a ready-made structure
  changed by more than a tenth still counts as the builder's own bricks; measuring that against the Collection library
  is the next step.


## Ready-made structures changed by their builder (unnumbered, 2026-10-20)

**A changed ready-made structure counted as the builder's own bricks.** Look-alike hints take ready-made structures
from the Build Library out of both builds first, but only when 90% of a structure stood there, so anyone who changed a
fifth of the same house as someone else could be told their builds look alike. Measured with the new script (a
structure changed by 20%: found 18% of the time), the old share was far stricter than it needed to be. Pillar served:
your work is yours (credit travels with the work). How a player notices: fewer "looks very similar to…" hints, Similar
builds published earlier entries and 🔔 look-alike notifications that come only from a ready-made structure both
builders changed.

- core/catalog/BuildSimilarity.js: `readyMadeCoverage(size)` replaces `READY_MADE_COVERAGE`: 80% of a small structure (6 to
  11 bricks), 70% of a medium one (12 to 29), 50% of one of 30 or more, since the larger a pattern the less chance it
  turns up by hand. Only the bricks that match the structure are taken out, so what its builder changed stays theirs.
  `withoutReadyMade()` takes a `coverageFor` option for the script.
- scripts/evaluate-ready-made-detection.mjs (new): seeded, a few minutes; prints a Markdown report (or writes
  it with `--out`) comparing the shipped shares with others: how much of its base each Collection remix keeps; how
  often a structure changed by 5% to 50% (scattered, or in one region) is still found; bricks wrongly taken out of the
  example builds at the repository root, 300 generated hand-built builds and 300 built by hand in a library
  structure's own palette; and, end to end at the 60% threshold, false hints between two builds on the same changed
  structure and real copies still found. With the new shares a structure changed by 20% is found 89% of the time
  (93% when the change is in one region), and no hand-placed brick is taken out in any of those builds; a flat 60%
  starts to.
- docs/Architecture.md; docs/user/04 (changed structures don't count either) in every language.
- Tests: each size class at and just under its share; a structure with 2 in 5 bricks changed loses only its
  unchanged bricks; `readyMadeCoverage()` by size; a `coverageFor` given.
- Not done: the Collection's lighthouse keeps only 64% of the watchtower it was built from, which no share safe for
  hand-built builds catches; builds made by hand from other people's published builds are not ready-made.


## Copies made through My Structures, and the lighthouse (unnumbered, 2026-10-20)

**Bricks saved to My Structures slipped past the look-alike hint at publish.** Placing, or starting a build from, one
of My Structures recorded its bricks as ready-made, as if it came from the Build Library. So someone could save a
selection of another person's build (or import their shared blueprint), place it in a new build, and publish without
the "looks very similar to…" hint. Pillar served: your work is yours (credit travels with the work). How a player
notices: a build put together from someone else's bricks through My Structures is compared at publish like one
rebuilt by hand; the user guide says that a build copied without **Edit a Copy** is what these hints are for.

- An audit of every way bricks move between builds: Edit a Copy (and World View's fork on edit) and importing someone
  else's build file keep the link to the original (`parentDocumentId`), so the family is left out; pasting between
  builds, My Structures (saved or imported blueprints) and importing a file as one's own keep none, so those builds
  are compared. Only My Structures were also hidden from the check at publish.
- application/editor/EditorSession.js: `isReadyMadeStructure(id)` (EditorView: an id in the built-in
  StructureRegistry that no personal structure has) decides whether `forkStructure()` and a structure's paste record
  ready-made bricks; PasteBricksCommand carries `structureId` in memory, set by CopyStructureIntoDocumentUseCase.
- docs/user/04 (a build rebuilt by hand, or from copied or saved bricks, is compared) in every language;
  docs/Architecture.md.
- Tests: My Structures forked and dropped in count as the builder's bricks, while a Build Library well beside it and a
  Build Library house started from stay ready-made; the Collection's lighthouse keeps 7 of the watchtower's 11
  bricks, too few to count as the watchtower (its changes are its builder's), while the lighthouse itself is taken
  out whole, also under a remix of it.
- Not done: a build file imported as one's own when it names no author (or its author was deleted from it) keeps no
  link to where it came from; it is compared, as a copy by hand would be.


## The Build Library finds what you describe (unnumbered, 2026-10-20)

**Search found only names.** The Build Library's search box looked for the whole text typed inside an item's name,
tags or description, so *something to cross the river* found nothing, and neither did *bridge* in another language's
words for it. Considered first: a small language model running on the device (an embedding model of about 23 MB, or a
generative one of 90 MB or more), downloaded on request. A list of player words per item gives most of that for a few
KB, works offline from the first visit, is translated like every other message, and shows whether search by meaning
is worth a download before anyone is asked for one. Pillar served: building feels joyful (a newcomer finds what to
build). How a player notices: describing what they need finds it, in any of the eight languages.

- core/library/LibrarySearch.js (new, pure): the text typed inside an item's text first, as before; when that finds
  nothing, the item's own words (its name, tags and player words) inside what was typed, showing the items with the
  most. A word matches a whole word typed or one up to two letters longer, ignoring accents; in Japanese, Chinese and
  Korean anywhere in the text; words shorter than three letters and a language's ignored words never count.
- ui/components/BuildLibraryPanel.js searches every list on a tab together (built-in, My Structures, recent and
  pinned), so the best matches are the best across all of them. `matches()` and `normalize()` stay as the first rule.
- Messages: `library.<…>.words` for all 32 built-in structures and 41 of the 59 bricks, and `buildLibrary.searchIgnoredWords`, in every
  language; the Structures tab's placeholder says *Search, or say what you need*.
- docs/user/02 (in every language), docs/Architecture.md, docs/Translating.md (how to write the words).
- Tests: the rules on their own; English sentences finding the Bridge, the Well, the Stable, the Chapel, the Castle, the
  Bed, the Lantern and the Pine Tree; in every language, the user guide's examples (crossing a river, sleeping).
- Not done: personal structures have only their own name and tags to be found by; a phrase nobody listed finds
  nothing until a word is added. An optional on-device model stays a later step, if the counters say searches still
  come up empty.


## What a remix changed, and builds described for screen readers (unnumbered, 2026-10-20)

**Credit said who, never what; and a build was a picture a screen reader couldn't read.** A remix's page named the
build it came from but not what its builder added, and the turning picture of a build on its shared link, in an embed
and in the Editor said only its title. Pillars served: every build has a family tree (credit says what each builder
added) and building feels joyful for people who can't see the 3D view. How a player notices: *What changed: Added a
Barn, 2 pieces of furniture, and 12 other bricks* under a remix's Remixed from; **Describe the Build** (`I`) in the
Editor; a screen reader reading what a shared or embedded build is made of.

These were ranked first among the tasks an optional on-device model could help with. Both rest on facts worked out
exactly from the bricks, written as messages in all eight languages, so this needs no model and no download; a small
model's wording, if one is added later, would start from these facts and could be checked against them. The small
models considered (SmolLM2, SmolVLM) are English-only, which these sentences are not.

- core/catalog/BuildDescription.js (new, pure): `describeBricks()` gives a build's brick count, size, the Build Library
  structures standing in it, its parts (windows, doors, roof pieces, stairs and ladders, arches, fences, chimneys,
  furniture, lanterns, trees, bushes, rocks, lawn) besides those structures' own, the bricks that are neither, and up to
  two main colours named after the nearest village palette colour. `describeRemixChanges()` compares a remix with its
  original brick by brick (kind, place, turn and tilt): bricks only in the remix are added (and described the same
  way), only in the original taken away, and in both with another colour repainted.
- core/catalog/BuildSimilarity.js: `findReadyMade()` says which structures `withoutReadyMade()` takes out. A
  structure is named only when 95% of it stands there (the look-alike hint takes out half of a large one), or a House
  would be named as the House with a Porch that holds it.
- core/publication/RemixLineage.js: `remixParentPublication()`, the version of the original published no later than
  the remix.
- application/publication/BuildDescriber.js (new): loads the brick and structure registries once, when first needed;
  `remixChangesOf()` reads the original's bricks as a shared link reads a build's.
- ui/i18n/buildDescriptionText.js (new) and 29 messages in every language; ui/views/PublicationLinkView.js (What
  changed, and the turntable's description), ui/embed/EmbedView.js, ui/components/featured/BuildTurntable.js
  (`description`, read with the label), ui/views/EditorView.js and application/editor/EditorActionRegistry.js
  (Describe the Build, on `I`).
- docs/user/02 (Describe the build), 04 (What changed) and ControlsReference (`I`), in every language;
  docs/Architecture.md.
- Tests: parts and colour names; the House named as the House; a build's structures, parts, size and colours; the
  Collection's own remixes (the porch's bench, the garden's bushes and lawns, the Farmstead's Barn), repainting and
  taking away; the version a remix was made from; the English sentences; every language with every placeholder filled;
  the action on `I`.
- Not done: a remix whose original this device can't read says nothing of what changed; a build moved or turned as a
  whole reads as every brick taken away and added; the family tree doesn't yet say what each member changed; Save
  picture's PNG carries no description.


## Commands in plain words, suggested titles, and what each remix in a family changed (unnumbered, 2026-10-20)

**The tasks ranked third and fourth among those an on-device model could help with, and the family tree's half of
"What changed".** Pillars served: building feels joyful (asking for a change in your own words; a title when you
can't think of one) and every build has a family tree (credit says what each builder added, all the way down).
How a player notices: *paint the roof red* in the command palette paints it; **Suggest a title** in Build
Properties; a line under each remix in a family tree, and under the ready-made families on the challenge page.

As before, no model: every piece is worked out from the bricks and written as messages in all eight languages.

- core/building/PlainCommand.js (new, pure): a query read as paint, delete or select; a part (as
  core/catalog/BuildDescription.js names them), everything or the selection; and, to paint, a village palette colour,
  by its name or everyday words. Words match as the Build Library's search matches them, but only a phrase found
  whole counts and a longer one wins, so *dark grey* is Slate, *grey* is Stone and 黄緑 is Meadow; Brick and Stone come
  last on a tie, so *paint all bricks red* is red. Anything it can't read is no plain command, and the palette lists
  actions as before.
- application/editorSession/selectionEditingMethods.js: `bricksWhere()` and `selectWhere()`. ui/components/
  CommandPalette.js: an optional `plan(query)` whose row comes first, **From your words**, with how many bricks
  (*Paint 4 windows Harbor blue*), disabled with a reason when there are none; ui/views/EditorView.js runs it with
  the existing recolor and delete, one undo step.
- ui/i18n/buildSuggestionText.js (new): up to five titles (the original with what a remix added, the structures in
  it, a place named for its main part, its main colour) and a description (what it has, its colours, and what a remix
  changed). ui/components/MetadataEditorDialog.js: **Suggest a title** (each press the next) and **Suggest a
  description** (fills an empty one, else goes after it). The Editor compares a copy with the structure it started
  from, or the version of the published build it remixes.
- application/publication/BuildDescriber.js: `familyChanges()`, each remix in a family against the member above it,
  at most 30 pairs; ui/components/remix/familyChangesText.js; RemixFamilyTree's `changes` on a build's page and the
  challenge page; CollectionFamilies works its lines out from the structures themselves.
- 76 messages in every language; docs/user/02 (Commands in plain words, Suggest) and 04 (the family tree's lines) in
  every language; docs/Architecture.md.
- Tests: English requests and ones that aren't; each language's own; `selectWhere()`; suggested titles and
  description; every language whole; a family's changes.
- Not done: a plain command can't move, turn or add bricks, or name a structure ("the house"); Suggest doesn't see a
  challenge's theme; a family member whose bricks this device can't read has no line.


## Help from the user guide (unnumbered, 2026-10-21)

**The guide had the answers, but only on GitHub, in a separate tab, and only by reading it.** The fifth task an
on-device model could help with, done without one. Pillar served: building feels joyful (a newcomer stuck on how to
tilt a brick finds out without leaving the app). How a player notices: **Help** under **More**, where *how do I tilt a
brick?* opens on the section about it; in the Editor's command palette, a question offers **Ask the guide**.

- core/help/GuideSearch.js (new, pure): `guideSections()` splits a chapter into sections by heading, as plain text
  with the anchors GitHub gives them (checked against scripts/check-doc-translations.mjs's), leaving out the language
  links and code blocks; `searchGuide()` ranks them. Words match with a short ending either way, one letter off or the
  same first five letters (*colour* finds *color*, *delete* finds *deleting*); Japanese, Chinese and Korean by each pair
  of letters. A word weighs the square of how rare it is, words in more than a sixth of the sections are dropped (the
  rarest kept when all are), and each language's question words (`help.ignoredWords`) are ignored. Each answer carries
  its most telling paragraph.
- application/help/GuideLibrary.js (new): reads the chapters a guide's README links to, once a visit; a chapter that
  can't be read is left out.
- ui/views/HelpView.js (new, `/help?q=…`): the question kept in the address; up to five answers, each with **Show the
  whole section** and a link to its place on GitHub; four examples to try; **Help** in the menu, under More → App.
  ui/views/EditorView.js: the palette's **Ask the guide** row, for a question ending in *?* or words no action matches.
- scripts/build.mjs publishes docs/user's Markdown (4 MB, no pictures), not kept on install: the service worker keeps
  each file once Help reads it, so only the chosen language's is downloaded. tests/run-bundle.mjs: docs/ holds only
  that.
- 19 messages in every language; docs/user/01 (What's next) in every language; docs/Architecture.md,
  docs/Deployment.md, docs/Translating.md.
- Tests: reading Markdown and anchors; searching; in every language, its own examples answered by its own guide's
  sections on moving bricks and on undo; the library.
- Not done: a question worded unlike the guide (*change my name*, when the guide says *Choose a name*) can miss; the
  answer is the guide's own words, never a summary of them.


## Voice building: speak a command (unnumbered, 2026-10-21)

**The first feature that needs a real model.** Saying *paint the roof red* or *undo* in the Editor does it, for people
who find a mouse and keyboard hard, for children who can't type yet, and for anyone with their hands full. Pillar
served: building feels joyful. How a player notices: **🎤 Voice** at the top of the 3D view, and `V`.

Decided with the owner (2026-10-21): Whisper run on the device rather than the browser's own speech recognition (which
sends audio to Google or Apple, and is missing from Firefox); the model from Hugging Face, and the ONNX runtime's 27 MB
WebAssembly engine from jsDelivr, pinned and hash-checked, rather than either committed to the repository. Both are
downloaded only when a player turns voice on, after being told what and from where (about 70 MB once), and named on the
Privacy page.

- application/voice/SpeechRuntime.js (new): loads transformers.js only when voice is turned on; fetches the engine from
  jsDelivr, refuses it unless its SHA-256 is the pinned one, keeps it in Cache Storage and gives it to the runtime as
  bytes (`wasmBinary`), with the engine's loader from vendor/onnxruntime-web/ and `useWasmCache` off, since
  transformers.js would otherwise load that loader from a blob: URL the policy forbids. Whisper tiny, quantized, on
  WebAssembly, one thread; `remove()` deletes the engine and the model.
- ui/voice/recordVoice.js (new): the microphone to mono 16 kHz samples, at most eight seconds, the microphone let go as
  soon as recording stops. core/voice/Transcript.js (new): the model's noise and punctuation cleaned off, the app's
  language as Whisper's, an action said by its exact name.
- ui/views/editorView/useVoiceCommands.js and ui/components/VoicePanel.js (new): asking before the first download,
  progress, listening, what was heard and what was done (a plain command, an action, or **Ask the guide** for a
  question), **Turn voice off** and **Remove the speech model**; the choice to turn voice on is kept on the device.
  application/editor/EditorActionRegistry.js: **Speak a Command** on `V`. See inside and Voice share a small toolbar
  over the 3D view.
- scripts/vendor.mjs: packages taken from their published tarballs by `npm pack` (no install, no install scripts),
  pinned by integrity and each file's SHA-256, which `--check` compares offline: transformers.js's browser build and the
  ONNX runtime's loader. Their npm package would otherwise put sharp and onnxruntime-node in every `npm ci`.
- index.html, scripts/build.mjs: `'wasm-unsafe-eval'` in the app's Content Security Policy (WebAssembly only, never
  `eval`); the embed keeps `script-src 'self'`. The speech library isn't kept on install, only once used; the engine's
  loader is published as it is. tests/ContentSecurityPolicy.test.js and tests/run-bundle.mjs say so.
- 27 messages in every language; docs/user/02 (Speak a command), ControlsReference (`V`) and the Privacy page in every
  language; docs/Architecture.md, docs/Deployment.md.
- Tests: transcripts; the pinned engine matching vendor/; the runtime with stand-ins for the network, the cache and
  the model (the engine fetched once, checked, kept, refused when it isn't the pinned one, given as bytes; Whisper
  loaded as configured; removed); the Editor's voice states; the action on `V`. By hand, in Chromium under the published
  policy: a real ONNX inference on the same engine build, and turning voice on as far as the model download, which this
  sandbox can't reach.
- Not done: recognising real speech was not tried here, since this sandbox can't download the model (tried since, on
  2026-10-21: see "Voice building heard end to end"); Whisper tiny is weakest in the languages it was least trained
  on; recognition runs on the page's own thread, so the Editor pauses for a moment while it works; only the Editor
  listens, not World View.


## Voice in a worker, and in World View (unnumbered, 2026-10-21)

**The two things voice building left undone.** Recognition now runs in a worker, so the 3D view keeps drawing while
the speech model works out what was said, where it used to pause for a second or two. And World View listens too:
*take me to the old mill*, *go home*, *first person*, *sound off*, *talk*. Pillar served: building feels joyful (and
walking a World, hands-free). How a player notices: **🎤 Voice** beside **Home** in World View, and `V`.

- application/voice/speechWorker.js and serveSpeech.js (new): a module worker that answers the page's requests (load,
  transcribe, downloaded, remove) with one SpeechRuntime. application/voice/SpeechWorkerClient.js (new): the same
  methods on the page side; starts the worker on first use, hands the recorded sound over rather than copying it,
  relays the download's progress, and fails what was asked if the worker stops, starting a new one next time.
  `speechSupported()` now also asks for workers. ui/voice/speechRecognizer.js (new): one for the visit, shared by both
  views, so the model loads once.
- scripts/build.mjs: the worker bundled on its own into bundle/voice/ (the speech library with it, so the app's own
  bundle no longer carries it) and named in index.html's `<meta name="forkbuild-speech-worker">`; not kept on install.
- core/voice/WorldVoiceCommand.js and ui/i18n/worldVoiceWords.js (new): what a command spoken in World View asks for,
  read like plain commands in the Editor: a place named in Locations (or a build on a challenge plaza), Home, the four
  camera views, sound off or on, undo, redo, talk to the resident beside you. WorldView.js does it as its buttons
  would and says when it can't (no such place, no avatar for that camera, no resident beside you); anything else
  offers **Ask the guide**. useVoiceCommands.js moved to ui/voice/ for both views; VoicePanel gives World View's own
  examples. `V` in World View (useViewportInput.js).
- 20 messages in every language; docs/user/03 (Say where to go), docs/user/02, ControlsReference (`V`) and the Privacy
  page in every language; docs/Architecture.md, docs/Deployment.md.
- Tests: the worker and its client with a stand-in worker (one runtime for every request, progress relayed, the sound
  handed over, a failure reaching the page, a stopped worker failing what was asked and replaced); commands spoken in
  World View in every language; `V` in World View. By hand, in Chromium: every World View command, through the real
  panel, with the recognizer stood in; and in the published build under its policy, the worker started from the
  bundle, fetched, checked and kept the engine and loaded the speech library, as far as the model download, which
  this sandbox can't reach.
- Not done: recognising real speech still wasn't tried here (tried since, on 2026-10-21: see
  "Voice building heard end to end"); a place is found by the words of its name, so two places
  sharing a word go to the first listed.


## One World clock, and animals that keep away from builds (unnumbered, 2026-10-21)

**Two problems found auditing ForkBuild's game AI.** Everything that moves on its own (deer, rabbits, residents)
is sampled from the clock so that every screen agrees without sending a message, but device clocks are often seconds
apart: two friends walking together saw the same deer in two places. And a wild animal only knew about terrain, so it
could stand inside someone's house, walk through its walls, or, now and then, wade across a river. Pillar served: walk
inside it with friends (the same world on both screens), and a little place feels lived in rather than overrun. How a
player notices: with a friend, the deer you both look at is in the same spot; build over a meadow and its rabbit moves
off.

- core/world/WorldClockAgreement.js (new): a clock sample from a PING and its PONG, the best of a peer's samples (the
  shortest round trip), the median of this clock and every peer's, and easing a change in. A sample over a 2 s round
  trip, or a clock more than 15 minutes off, is ignored.
- application/world/WorldClockUseCase.js (new), `forkbuild:world-clock`: asks each authenticated peer three times on
  connecting, then once a minute; only answers to its own PINGs count. Composed app-wide in
  ui/main/composeIdentityAndPeers.js, provided as `worldClock`, and handed by WorldView.js through
  CreateWorldViewUseCase to the session as its `wildlifeClock`, so the renderer, collision, catching, sounds,
  residents and the seasons all run on it.
- core/nature/WildlifeMotion.js: a waypoint whose walk out from where the animal was placed would cross a river is
  vetoed, and a walk between waypoints that would cross one goes by way of that spot, with a turn there. Each
  segment's walk is cached.
- core/nature/WildlifeDisplacement.js and application/world/WildlifeDisplacement.js (new): an animal whose reachable
  ground touches a brick lower than 2 m is displaced, decided from the loaded Worlds and the plaza's exhibits, bricks
  gathered once per terrain tile every 2 s. AnimalRuntimeInstances#setDisplacement() leaves it out wherever a caught
  animal is left out (never saved as caught); Renderer#setHiddenWildlife() shrinks it out of its tile.
- docs/Protocol.md, docs/Architecture.md, docs/principles/vehicles.md (two new principles), and the Privacy page in
  every language (your clock goes to connected peers).
- Tests: tests/WorldClock.test.js (the pure agreement; two devices seconds apart agreeing, eased in without a jump or
  running backwards; an uneven link; three devices agreeing on the middle clock, a far-off one ignored; unasked PONGs,
  a peer leaving, dispose); tests/WildlifeDisplacement.test.js (the rule, the per-tile cache and refresh, the runtime
  store, a real World built over a deer in a WorldNavigationSession, the tile mesh); tests/WildlifeMotion.test.js (a
  riverside deer that used to wade across, now walking round).
- Not done: peers with different Worlds loaded can disagree about a displaced animal until both have them, as with
  residents; an animal is left out rather than steered round a build; a peer on an older version still shows its own
  clock and its animals' old river crossings.


## Residents find their way, and the World settles down at night (unnumbered, 2026-10-21)

**Two more findings from the game AI audit.** A resident could only go where it could see from home, and the wall
over a door counted as part of the doorway, so a resident in a house never got out, and the Village's garden
cottage's resident spent its day pacing its fenced garden (walking 3% of the time, more than 2 m from home 6%). And
day and night changed the sky but nobody in it. Pillar served: walk inside it with friends (a place that feels lived
in). How a player notices: residents step out of their front doors and stroll down the lane; at dusk they walk home,
and deer and rabbits lie down for the night.

- core/world/ResidentNavigation.js (new): a navigation grid round a resident's home (0.125 m cells over its 6 m
  disc, bricks lower than 1.8 m, trunks and the land, kept per home), shortest ways over it and pulled tight against
  the exact geometry.
- core/world/ResidentMotion.js: ten spots per resident and home; ways from the navigation, with a turn at each corner;
  only spots whose way from home fits half a segment, so every walk fits one (segments now 20 s); home by night.
  `residentStaysHomeAt()` for choosing a new resident's id without building a navigation.
- core/world/ResidentPath.js: `RESIDENT_HEADROOM` (1.8 m): a brick over a resident's head is not in its way.
- application/world/ResidentRuntime.js: builds the navigation from the gathered bricks and trees, and keeps it (and
  every way found in it) while the bricks stay the same.
- core/nature/Nightfall.js (new): the World's night, from the deepening dusk until dawn, later in summer.
- core/nature/WildlifeMotion.js: by night a wild animal's waypoint is its spawn point and it rests
  (`IDLE_ACTION.REST`), lying down at nightfall and getting up at dawn; animals that stay put rest too.
  renderer/AnimalIdle.js draws resting as lying low, breathing.
- docs/user/03 and 06 in every language; docs/Architecture.md; docs/principles/vehicles.md (one new principle).
- Tests: tests/Nightfall.test.js (when night falls; animals back at their spot and lying still the night through,
  never up between segments, continuous into the night and out of it; animals that stay put; how resting looks and
  that it gets up when you come close); tests/ResidentMotion.test.js (out through a door under its lintel, never
  through a wall, not out of a walled-up door or under a low beam; home from nightfall to dawn; walking home at
  dusk); tests/ResidentIntegration.test.js (the Village's ready-made homes with the session's own obstacle gathering:
  never through anything, the garden cottage's resident out and about, the large house's stepping indoors). Fixtures
  that sampled wildlife or residents at a moment that is now night moved to daytime.
- Measured on the Village's ready-made homes, 800 s of daylight each: the garden cottage's resident now walks 13% of
  the time and is more than 2 m from home 87% of it; the large house's goes indoors 10% of the time (never before).
- Not done: an animal that stays put after being released on a build still lies where it stands; residents do not
  open doors (a standing door has no collision, as for avatars); night does not change what a resident says.


## A pinned speech model, a voice heard more surely, and residents posed once a frame (unnumbered, 2026-10-21)

**The last three findings of the game AI audit.** The speech engine was pinned by its SHA-256, but the speech model
itself was taken from Hugging Face's main branch as it stood, unchecked; given silence or noise, Whisper tiny makes
words up (in Japanese and Korean above all, the sign-offs of the videos it was trained on), and every recording went
to it whole, silence included; and the resident runtime posed every resident within reach afresh for each of the
three systems that ask every frame. Pillar served: building feels joyful (voice building that does what was said),
and anyone can remix it (a model nobody can swap under the app).

- application/voice/SpeechModelPins.js and PinnedModelFiles.js (new): the model at one commit, every file transformers.js
  reads held to its SHA-256, downloaded or cached (a bad cached copy is thrown away and fetched again), anything
  unpinned answered as missing; SpeechRuntime gives transformers.js the revision, `env.fetch` and `env.customCache`.
  scripts/pin-speech-model.mjs (new) writes the pins, and `--check` compares them with Hugging Face.
- core/voice/SpeechPreparation.js (new): the silence round what was said cut off, a quiet voice brought up, nothing
  said never sent. core/voice/Transcript.js: `withoutSilenceWords()` drops what the model makes up from silence, in
  all eight languages. ui/voice/useVoiceCommands.js uses both. Japanese: 1人称 and 3人称 (as the model often writes
  them) for the camera views.
- application/world/ResidentRuntime.js: each resident posed once per moment; with a limit, the search stops early.
  core/world/ResidentNavigation.js: an A* search per pair of cells instead of a whole-grid search per source, and a
  heap that makes no garbage. 300 residents in reach: 3.1 ms a frame down to 0.8 ms.
- docs/Architecture.md.
- Tests: tests/PinnedSpeechModel.test.js (pinned bytes handed on, changed ones refused, unpinned files never read,
  the cache checked and cleaned, the runtime's wiring with and without pins, the pins file as the script writes it);
  tests/SpeechPreparation.test.js (silence cut, a quiet voice raised, nothing said, a click, talk from start to end,
  made-up sign-offs in every language and real commands kept); tests/VoiceBuilding.test.js (silence never reaches the
  model, a made-up sign-off is nothing said, 1人称/３人称); tests/ResidentIntegration.test.js (the nearest few found
  early are those of posing everyone; one pose per moment, a fresh copy each).
- Not done: the pins themselves. This change was made where Hugging Face could not be reached, so
  SpeechModelPins.js is still empty and the model loads unchecked, as before, until someone runs
  `node scripts/pin-speech-model.mjs`, commits the result and says a command to check voice still works. Recognising
  real speech was not tried here either.


## The speech model pinned (unnumbered, 2026-10-21)

**What the speech model pinning was waiting for.** `application/voice/SpeechModelPins.js` now names
`onnx-community/whisper-tiny` at commit `ff4177021cc41f7db950912b73ea4fdf7d01d8e7` and the SHA-256 of the seven files
transformers.js reads, so voice building loads that model and no other, and refuses any file, downloaded or cached,
whose bytes differ. Pillar served: anyone can remix it (a model nobody can swap under the app).

- scripts/pin-speech-model.mjs: a file kept in Git LFS (the two weights files) is pinned by its LFS object id, which
  is the SHA-256 of its bytes recorded in the commit, rather than downloaded (Hugging Face serves the weights from a
  separate host); the five small files are downloaded at the commit and hashed. Run with `NODE_USE_ENV_PROXY=1`
  behind a proxy.
- Checked live: the five small files fetched through PinnedModelFiles at the commit match their pins, the optional
  processor_config.json (not in the repository) is answered as missing, and Hugging Face's own X-Linked-ETag for each
  weights file matches its pin.
- A device that already had voice on downloads the model once more: it was kept under the main branch's address, and
  is now asked for at the commit's.
- Not done: the weights were not downloaded here, so a full load of the pinned model in a browser was not tried; say
  a command once after release. (Done on 2026-10-21: see "Voice building heard end to end".)


## Residents see an edit made nearby at once, heights and all (unnumbered, 2026-10-21)

**Finding #1 of the second game AI audit.** A resident kept its navigation while the bricks gathered round its home
every 2 s had the same footprints, but heights were not compared: a brick raised over a resident's head (a lintel
lifted to make a doorway) or lowered into its way changed nothing until something else nearby did. And
`ResidentRuntime#invalidate()` and `WildlifeDisplacement#invalidate()` existed for "this session's own edit" but
nothing called them, so an edit made in World View waited for the timed refresh like anyone else's. Pillar served:
walk inside it with friends (residents that walk round what was just built, not through it).

- application/world/ResidentRuntime.js: `sameBoxes()` compares heights too. `invalidate()` expires every resident's
  gathered bricks instead of forgetting them: the next resident asked about gathers again at once, the rest a turn
  (50 ms) apart as stale ones already were, so a crowd next to a large build never refreshes in one frame, and a
  resident whose bricks did not change keeps its navigation and the ways it found.
- application/world/WildlifeDisplacement.js: `invalidate()` expires tiles the same way.
- application/world/WorldNavigationSession.js: `_worldContentChanged()` invalidates both, on every command run,
  undone or redone in a World this session holds, and after `restoreHistoryAt()`
  (application/worldNavigation/documentHistoryMethods.js). A collaborator's edit is applied straight to the document
  and still waits for the 2 s refresh.
- docs/Architecture.md.
- Tests: tests/ResidentIntegration.test.js (a wall's footprint raised over a resident's head opens a way and lowered
  again closes it; the same bricks keep the same navigation; invalidate() looks again at once even right after a
  timed refresh, one resident per turn, keeping the navigation when nothing changed; an edit in World View, its undo
  and redo invalidate residents and wild animals). tests/WildlifeDisplacement.test.js's "invalidate() takes a fresh
  look at once" holds as before.
- Not done: a resident whose navigation changes mid-walk still jumps to where its new way puts it (finding #2), and a
  displaced animal still vanishes without a fade (finding #3).


## A resident walks to its new way, and an animal shrinks away from a build (unnumbered, 2026-10-21)

**Findings #2 and #3 of the second game AI audit.** Where a resident is is a pure function of the World, so when its
navigation changes under it (a wall built or raised nearby, the World clock corrected) it is wherever the new ways
take it by now, and its body popped there, metres away, between two frames. And a wild animal displaced by a build
was drawn at zero scale from one frame to the next, vanishing in front of the viewer. Pillar served: walk inside it
with friends (a World that looks alive while it is being built in).

- renderer/ResidentFieldRenderer.js: `RESIDENT_GLIDE`. A pose farther than 0.75 m from the last one (a strolling
  resident covers at most 1.65 m a second) starts a glide: the body walks from where it was drawn to the pose over
  0.6 s, kept as an offset from the pose that eases to zero, so it follows the resident walking on its new way, and
  turns the short way round. Past 13 m (twice the wander radius and a metre, so a World moved) it is drawn there at
  once. The gait advances by the ground the body covers, so legs never spin on a jump.
- renderer/WildlifeTileMesh.js: `WILDLIFE_FADE_SECONDS`. A hidden animal shrinks away over 0.6 s of the wildlife
  clock and grows back the same way once the build is gone, eased; how far each is shown is kept per herd. On a
  tile's first frame drawn with what is hidden every animal starts as it is (the pose `buildWildlifeTileMesh()` gives
  a tile it builds at the clock does not count), so streaming tiles in never fades anything, a clock set back
  fades nothing, and a long gap finishes any fade.
- Both are drawing only, for this viewer: the avatar's collision, catching, sounds and every replica use where the
  resident is and whether the animal is displaced from the first frame.
- docs/Architecture.md.
- Tests: tests/ResidentIntegration.test.js (a 3 m jump is still drawn where it was, walking; halfway it is on its way
  and turning; when the glide is over it is exactly at the pose, standing; a World moved is drawn there at once; an
  ordinary step is drawn as it is; end to end, a wall raised under a walking resident never moves its body more than
  the eased glide allows in a frame, and it ends where every replica has it); tests/WildlifeDisplacement.test.js
  (hidden on this frame it has not shrunk; halfway part way gone; a clock set back fades nothing; gone when the fade
  is over; it grows back; the rest of the herd never fades; a tile streamed in, posed at the clock as Renderer builds it or not, draws a hidden animal gone at once).
- Not done: a gliding resident goes straight, so for 0.6 s it may cross the wall that changed its way; while an
  animal fades out it is already left out of collision and catching.


## A place's name heard a little wrong still takes you there, and the speech model reads nothing unpinned (unnumbered, 2026-10-21)

**Two of the remaining findings of the second game AI audit.** Voice in World View found a place only when its name
was heard whole (or with up to two letters more): Whisper tiny writes "the old mil", "the brige" or "the light house"
often enough that "take me to …" missed places that were plainly meant. And `PinnedModelFiles#fetch()` passed any
address outside the model's own straight through to the network, unchecked. Pillar served: building feels joyful
(voice that does what was said), and anyone can remix it (a model nobody can swap under the app).

- core/voice/WorldVoiceCommand.js: `fuzzyPlaceNamed()`, tried only when "go to" was said, nothing else was asked for
  ("go to home" is still Home, however near "Homes" is) and no name is found whole. Each name word of four letters
  or more matches a word heard, or two heard side by side ("light house"), that starts with the same letter and is
  within one edit (two from eight letters; a letter added, dropped or changed, or two neighbours swapped). The words
  of "go to" and the language's ignored words are left out of what was heard, so "show me" never matches a place
  called "Shop". The most name words matched, then the fewest edits, wins; a tie is no place, never a guess. Japanese,
  Chinese and Korean names are found whole or not at all. Instead of giving the model the World's place names as a
  prompt: no change to what the model hears, no risk of it repeating the prompt, and every language at once.
- application/voice/PinnedModelFiles.js: every address that is not a pinned file of the model at the pinned
  revision is answered as missing without being fetched. transformers.js 4.3 asks `env.fetch` for nothing else in
  voice's configuration: its one other asker, the engine cache, is off (`env.useWasmCache = false`), and the rest
  (speaker embeddings, audio by URL) are for features voice does not use. A later version that wants another file
  stops loading until it is pinned too.
- The speech engine stays on `onnxruntime-web@1.31.0-dev.20260914`: transformers.js 4.3.1 itself depends on exactly
  that build, and the engine must match the one it bundles; the latest stable release, 1.30.0, is older. Move with
  transformers.js once it ships against a stable 1.31.
- docs/Architecture.md. The user guide is unchanged: a name said a little wrong now simply works.
- Tests: tests/VoiceBuilding.test.js (a letter dropped, added or changed, two swapped, two edits in a long word, two
  words heard for one; a word too short; another first letter; nothing near; two places equally near is none; a
  second word settles a tie; "show me" is never "Shop"; "go to home" stays Home; a near miss without "go to" is
  nothing); tests/PinnedSpeechModel.test.js (another host, another model and anything else answered as missing and
  never fetched).


## The user guide caught up with the last days' changes (unnumbered, 2026-10-21)

**A technical writer's check of `docs/user/` against the code.** Links and anchors, the translations' stamps, the
Controls Reference's keys and the guide's bold labels were checked against the app; nearly all held. What had fallen
behind, now fixed in English and in all seven translations (each stamped again):

- 01 Getting Started: **Help** was missing from the menu's App group (ui/App.js).
- 03 World View, 06 Avatars & Presence: wild animals keep away from builds (core/nature/WildlifeDisplacement.js), and
  a hidden one can't be caught; the guide didn't say so.
- 06 Avatars & Presence: residents said "nothing is sent between players", but connected players now agree on one
  World clock (core/world/WorldClockAgreement.js); only the time is sent.
- 05 Your Name & Identity: **Declare Successor** / **Revoke**, then **Revoke Identity**, as the buttons say.
- 09 Publications: **Back to Shared World** never existed; **Select Shared World** does.
- Privacy: the speech model, like its engine, is held to one version and each file's SHA-256
  (application/voice/SpeechModelPins.js).
- The guide's pictures, in every language, taken again with scripts/user-guide-screenshots.mjs: they predated the
  🎤 Voice buttons.

Left as it was: a place name heard a little wrong is not described, as the entry above decided.


## Voice starts again with the model pinned (unnumbered, 2026-10-21)

**A fix for voice, which stopped before it started.** With the model pinned, turning voice on failed with `Could not
locate file: ".../onnx-community/whisper-tiny/resolve/main/config.json"`, reported from a device. Hugging Face was
never asked: transformers.js 4.3's `pipeline()` works out which files a model has before it passes the revision on
(`get_pipeline_files()` drops it), so it reads config.json, and asks whether tokenizer_config.json and
preprocessor_config.json exist, at the main branch; `PinnedModelFiles` answered every one of those as missing. The
live check of the pins fetched files at the commit directly, not through `pipeline()`, so it didn't see this. Pillar
served: building feels joyful (voice building that starts).

- application/voice/PinnedModelFiles.js: a pinned path asked for at the main branch is the same file at the pinned
  commit, fetched from and kept under the commit's address and held to its pin like any other, so what main holds
  never matters. A request for a pinned file's first byte (`Range: bytes=0-0`, how transformers.js asks whether a
  file exists and how big it is) is passed on to the commit's address and answered with the file's size only. Any
  other revision, and any unpinned file, is still answered as missing without being fetched.
- tests/PinnedSpeechModel.test.js: the main branch, the size request and the shared cache entry; and Section D, the
  vendored transformers.js's own `pipeline()` against a stand-in Hugging Face that serves the model only at the
  pinned commit: it found the model's files, and fetched nothing anywhere else (before the fix: the reported error,
  with nothing fetched). docs/Architecture.md.
- Not done: recognising real speech is still untried here (this sandbox can't reach Hugging Face); the Node build of
  transformers.js has no WebAssembly backend, so the test ends where the browser would create the model's sessions.
  Since tried: on 2026-10-21 the published build, with the pinned model, did what was meant for twelve of thirteen
  spoken commands, in the Editor and World View (see "Voice building heard end to end").


## A command heard by its sound: "and do that" is undo (unnumbered, 2026-10-21)

**What a player saying "undo" found.** Whisper tiny heard "undo" as "and" and "undo that" as "and do that": the
right sounds, written as other words, so neither World View nor the Editor found a command in them. And "unmute"
written "un mute" turned the sound off, by the "mute" inside it. Pillar served: building feels joyful (voice that
does what was said).

- core/voice/Transcript.js:
  - `soundsExactly()`: all of what was said is one command's phrase, spaces and punctuation aside ("un mute" is
    unmute); it comes before the phrases found inside what was said.
  - `nearestBySound()`, when nothing matched: what was heard and every command's phrases compared without spaces or
    punctuation, accents off, a letter written twice in a row as one, counting edits with a vowel heard as another
    as half. The nearest is taken only when it is at most half an edit away (15% of its length for a long phrase)
    and a whole edit nearer than any other command's phrase. "and do that" is half an edit from "undo that" and two
    from "redo that"; a bare "and" is as near "undo" as "find", so it is nothing; "elite" is not "delete". Not in
    Japanese, Chinese or Korean.
  - `actionSaid()`: the Editor's action by its name, by its other phrasings said exactly, or by its sound.
- core/voice/WorldVoiceCommand.js: both, around the phrases it already found; "go to" said is still a place, never a
  command by sound.
- ui/views/EditorView.js: voice uses `actionSaid()`, with World View's phrasings for undo and redo ("undo that",
  "take that back", "redo that"), among all 43 actions.
- Measured on the real vocabulary before choosing the allowances: in the Editor's 43 actions, "and do that", "and
  do", "select hall" and "tilt" are found; "and", "elite", "dilate", "delete it", "coffee", "past", "till" and
  sentences meant for the guide are not.
- docs/Architecture.md. The user guide is unchanged: commands said as before simply work more often.
- Tests: tests/VoiceBuilding.test.js (by sound, in general and in World View and the Editor, with every case above;
  two commands about as near is none; "un mute", "un-mute" are unmute; "des hacer" is deshacer in Spanish; "go to the
  castle" is still a place not found; without phrasings the Editor only takes an action's name).
- Not done: the model itself. Whisper tiny at q8 is the root of what it mishears; a full-precision encoder or
  whisper-base should hear better, but trying either needs Hugging Face, which this change was made without.

## Walk inside it past the trees, trees that give way to builds, and no builds in lakes (unnumbered, 2026-10-21)

**A fix for Walk inside it, which sometimes never got inside.** The bundled-site test's walk into the published House
timed out about one run in ten, on CI and here (`tests/run-bundle.mjs`, waiting for "You're inside!"). A build takes
its spot on the id-keyed grid, which knows nothing of the World's trees, so a fresh identity's House stood somewhere
new each run. At some spots a tree stood in the way: walking ahead from the arrival spot slid round a trunk in
front of the door and into its jamb, and held there (at plot 1360, 2240: a trunk 1.66 in front of the door and 0.35
to its side), or a trunk stood in the doorway or inside the house, through its floor; with the House on every spot of
the grid from 0 to 2560, 64 of 4,096 never got inside, and now none does. At others the House was published into a
lake (at plot 2440, 1440, 3 m deep), where the avatar swam up to its door and no further: 261 of the grid's 4,096
cells have water more than 1 m deep at the door, about one new build in sixteen. Pillars served: walk inside it with
friends (the guided first build ends inside), and build a little place (no tree grows through it, and it stands on
dry ground).

- core/world/BuildEntrance.js: `findBuildEntrance()` takes round `obstacles` (trunks, in the build's coordinates). A
  spot whose straight walk to just past the doorway touches one is passed over for the next, then for
  `NEAR_STAND_DISTANCES` (1 and 0.75 in front of the door, in front of the trunk); with every way blocked, the usual
  spot. `entranceSearchArea()` says where to gather them. With no obstacles, the same spot as before.
- core/nature/TreeDisplacement.js (new): a tree whose trunk overlaps the footprint of any brick, at any height, is
  not there, the posture wild animals take (core/nature/WildlifeDisplacement.js). application/world/TreeDisplacement.js
  (new) answers it by trunk from the session's solid documents, once per terrain tile, refreshed every 2 s a tile at a
  time and at once after an edit in World View or a World loaded or let go, with a `version()` that moves on when an
  answer already given changes.
- application/world/WorldNavigationSession.js: `_standingTrees()`, asked by the avatar's and ground vehicles' tree
  collision (`AvatarTreeConstraint`'s `standing`), getting off a vehicle, residents' ways (`ResidentRuntime`'s
  `standingTrees`) and the arrival (application/worldNavigation/arrivalMethods.js). renderer/TreeForest.js
  `setHidden()` (through `Renderer#setHiddenTrees()` and the render facade) leaves such a tree undrawn, and sorts the
  trees again when the answer changes.
- core/world/DeterministicGridPlacement.js: a grid cell with water within 8 m of its middle (`isDrySpot()`: no water
  surface, river or lake) is passed over for the cells hashed from `${id}#1`, `${id}#2`, …, up to 64, still a
  function of the id alone. A dry cell of its own is kept, so most ids land where they always did, and placements
  already recorded stand. A Publication with no placement record is shown at the same spot
  (world-layout/LocalWorldLayoutProvider.js), so one whose own cell is wet is now shown on dry ground, and a copy from
  before still shows it in the water. docs/Protocol.md says so.
- Tests: `DeterministicGridPlacement` (new: the lake plot is not dry, 600 ids all land with no water round them, a dry
  cell of its own is kept); `TreeDisplacement` (the rule; the per-tile answers and their version; a real session with a World built over
  a tree: not bumped into, not drawn, and back once the World is gone; the forest leaving it out and bringing it
  back); `WalkInside` (a trunk in front of the door brings the spot in front of it; the real arrival and movement
  pipeline, terrain and water included, with the real trees at the plots where the walk stuck and on a sweep of the
  grid). docs/Architecture.md. The walk into a lake is not reproduced in Node, which doesn't float the avatar as World
  View does; the bundled-site test is what found it.
- Not done: ambient birdsong and where vehicles are parked still read the seed's trees, so a tree under a build can
  still be heard, and keeps a parking spot empty.

## Voice building heard end to end (unnumbered, 2026-10-21)

**The first time real speech went through voice building.** Every voice entry above was made where Hugging Face's
file servers couldn't be reached, so the pinned model had never been loaded in a browser nor heard anyone. With them
reachable, the published build (`node scripts/build.mjs`) ran in headless Chromium with spoken commands made by an
offline text-to-speech voice (Piper, `en_US-lessac-medium`), each with a second of quiet either side. The model's
files and the engine were downloaded with verified TLS and handed to the app at their own addresses, where it held
each to its pin. Pillar served: building feels joyful (voice that does what was said). Nothing in the app changed.

- The pins: `node scripts/pin-speech-model.mjs --check` passes (every file at `ff41770…` has its pinned SHA-256), and
  the engine downloaded from jsDelivr (26,861,777 bytes) has its pinned one.
- Through Chromium's own fake microphone (`--use-file-for-fake-audio-capture`), so `getUserMedia()` ran with the app's
  constraints: *paint the roof red* was heard and painted the House's roof. Turning voice on took about 15 s with the
  files at hand; the result came about 3 s after Stop.
- In one Editor session (the microphone stood in for by a stream of the recording through Web Audio, everything after
  it the app's own): *paint the roof blue* painted it blue; *undo*, heard "And do", undid it (by its sound, the entry
  above); *select all the windows* selected the House's 4; *delete the trees* said there are none in this build; *add
  a door*, heard "at a door", was offered to the guide, which it would have been heard right too: placing a brick is
  not among the plain-word intents (`paint`, `delete`, `select`, core/building/PlainCommand.js).
- In World View on the challenge plaza: *take me to the old mill* went to the Mill, *bird's eye* turned the camera
  to it, *go home* went Home, *sound off* turned the sound off, each heard word for word.
- With pink noise mixed in, *paint the roof blue*, *undo* and *select all the windows* were still heard and done.
- After the first load, each listen was ready in 2 to 5 s and each result came 2 to 4 s after Stop, the 3D view
  drawing throughout.
- Not done: a person's voice, accent and room, a real microphone, and a phone's speed; one person saying a few
  commands on a phone and a laptop is what's left to try. The release notes call voice building experimental.

## Release 1.5.0 (unnumbered, 2026-10-21)

**Version 1.5.0 is released.** Everything since 1.4.0 ships under its own version number; until now the published
site ran it as 1.4.0, and Steem and Blurt posts said `forkbuild/1.4.0`. It is a minor release: it adds features
(running water, weather, the moon's phases, realistic trees and four seasons; residents and animals that share one
World clock and keep out of builds; trees that give way to builds; look-alike hints at publish, on a build's page, in
World View and in the 🔔; sealed exports; hearts; short links; Make a video; commands in plain words, Help, Describe
the Build and voice building), keeps a remix to its original's terms, places no new build under water, removes the
trust-diagnostics banner and code nothing reached, and fixes what the entries above name, with no security fix.
`PROTOCOL_VERSION` is unchanged; the protocol gains additive parts (Publication Hearts, short links, the World clock).

- `package.json`, `package-lock.json` and `core/app/version.js` say 1.5.0; so does the Game Jolt guide's version
  number.
- `docs/ReleaseNotes-1.5.md` is new: what's new, removed, changed and fixed, privacy (hearts, short links, voice
  building's downloads, the clock sent to peers, the new counts), upgrading from 1.4.0 (update before 16 November 2026,
  when 1.4.0's weekly themes part from 1.5.0's; redeploying a self-hosted worker for short links; what 1.4.0 doesn't
  show) and known limitations (voice building experimental, with what its end-to-end try found).
  `docs/ReleaseNotes-1.4.md` points to it, and the README names 1.5.0 and links all six.
- Not done: the cleanup and speed work of 2026-10-20 (the eval-free published bundle, the network runtime loaded
  after Home, Steem's and Blurt's posting code on demand, the trust-diagnostics banner and the unused spatial index,
  streaming session and old collaboration protocol removed) went in without entries here; the release notes cover
  them from their commits.

## Unsaved work offered after a reload, friends who open a link together, and World links to a missing build (unnumbered, 2026-10-22)

**Four fixes from a QA pass over 1.5.0.** Pillars served: build a little place (work left unsaved when the page
closes comes back), walk inside it with friends (two friends opening one Walk here with me link both get in), and
anyone can remix it (a link to a build that isn't here says so instead of waiting for ever).

- **Unsaved work after a reload.** The user guide promised that the Editor offers to restore unsaved changes if the
  page closes before you save, and it didn't: autosave wrote the checkpoint, but each visit to the Editor starts a new
  document, and RecoveryObserver only probes the open one. A build never saved could not even be opened to be asked.
  application/document/FindUnsavedWorkUseCase.js (new) finds the newest checkpoint, for a build other than the open
  one, that CheckRecoveryUseCase still offers; `RecoveryObserver#offer()` puts it on the existing banner, which then
  names the build (`recovery.foundOther`). The Editor asks on a plain open (not for a link, a ready-made build, a
  plot or a challenge); Recover and Discard are the existing handlers, and Discard offers the next.
  persistence/RecoveryStore.js gains `list()` and `loadInfo()`; LocalRecoveryStore's `recovery-info:` record now
  keeps the checkpoint's time and title beside its revision, so choosing reads no checkpoint, and an older record
  falls back to the checkpoint. Choosing New over unsaved changes keeps their checkpoint: it is offered later, and
  Discard throws it away.
- **The 3D view's size.** renderer/Renderer.js resized the canvas only when the window did, so the recovery banner
  closing left a strip of empty page under the view. A ResizeObserver on the view resizes it whenever the view
  changes size, and a hidden view (0 by 0) keeps its last size rather than a NaN aspect.
- **Two friends at once.** A standing offer answers one guest, and the host puts out the next once that guest's
  connection opens (application/walkTogether/WalkTogether.js). A guest who looked in between found nobody and failed
  for good with `notFound`; `WalkTogether.test.js` failed so about once in a busy full run ("Sam joins the build").
  The guest now looks again after `NOT_FOUND_RETRY_DELAYS_MS` (0.75, 1.5 and 3 s; `notFoundRetryDelaysMs` to
  change them), keeping its one retry after a failed connection; a link truly gone is said so about 5 s later than
  before. A guest closed while waiting ends its `start()` at once.
- **A World link to a build that isn't here.** `/world/:id` for a build this device can't place showed "Loading…" for
  ever, and the visit was kept in My Worlds with Continue Exploring. world-layout/LocalWorldLayoutProvider.js
  `getPosition()` gives any unplaced id the origin, so `hasPosition()` (new, on WorldLayoutProvider too) tells them
  apart, and `WorldNavigationSession#isDocumentPlaced()` asks it, its loaded documents and its own copies. World View
  checks it before going to the build: when it can't, the panel says **This build isn't here**, with Explore builds
  and Look around; the build is never made active, so no visit is recorded; and the address isn't swapped for a
  nearby build's. If the build arrives (its announcement syncs in), the next refresh goes to it.
- **A page still downloading.** Most pages load on demand, and until one arrives the page area stays empty: about 2 s
  for the Editor and World View on the published site, longer on a slow connection. ui/pageLoading.js watches the
  router: a navigation still pending after 300 ms shows ui/components/PageLoadingNotice.js, a `role="status"` line
  with a moving bar laid over the top of the page area (still for reduced motion), gone once the page arrives or
  fails (ui/pageLoadFailure.js reports a failure, as before).
- **The Editor's heading.** The Editor had no `<h1>`; it has a visually hidden one naming the build (`editor.heading`).
- Messages: `recovery.foundOther`, `worldView.notHere*`, `app.pageLoading` and `editor.heading`, in every language.
- Tests: `UnsavedWorkOffer` (new: a never-saved build left by a closed page is offered by the next Editor, named, and
  recovers with its bricks; a saved build's later changes until saved; newest first, Discard offers the next, the open
  build left to its own banner; a corrupt checkpoint passed over and removed, an older info record still named);
  `WalkTogether` (a friend who looks between two offers finds the next one, which failed with `notFound` before;
  closing a guest between looks ends it); `WorldLinkPlacement` (new: the layout tells a placed build from one given
  the origin; the session's answer); `PageLoading` (new); the bundled-site test opens the Editor on a slow
  connection, reloads with unsaved bricks, recovers them all, and opens a link to a missing build.
- Not done: under several times the usual load (six copies of `WalkTogether.test.js` at once), real WebRTC
  handshakes still miss their timeouts now and then, as they did before; `tests/run.mjs` runs those files one at a
  time for that reason. A checkpoint is still offered in a second tab while the first is editing that build.

## Four decisions: diorama, remix by default, the week's seasons, a filter that says no (unnumbered, 2026-10-22)

**The owner took the four decisions the creative-direction review of 2026-10-22 asked for**
(docs/reviews/CreativeDirection-2026-10-22.md). The review found the vision coherent and the work drifting from it:
the launch week's counts (24 daily visits, 10 Editor opens, 3 first edits, no build published) pointed at building,
and most of the milestones after them went to the World. Pillar served: all three, by deciding what comes first. How
a player notices: not yet; this records the decisions and the order of work, and the first release they shape is 1.6.

- **The World is a diorama, not a simulation** (docs/Pillars.md, "Look"): near a build, nothing natural stands
  taller than a two-storey build; nature drawn about as simply as the bricks, by default; a clearing round every
  build and the plaza; a page's first World View visit in fair daylight. New World content meets it now; what
  already doesn't (the realistic trees of 2026-10-18 above all) waits for the diorama pass.
- **A first Publish is one sheet, with remixing on** (docs/Pillars.md, "Infrastructure, kept out of sight"): a
  suggested name, **Others may remix it** and **Everyone can find it** already chosen and changeable in place, one
  **Publish** button, no dead end.
- **The seasons follow the challenge week** (docs/Pillars.md, "One clock that matters: the week"), so a seasonal
  theme is shown in its season; day and night keep their 40 minutes.
- **The filter says no** (docs/Pillars.md, "The filter"): a fourth question (which first step or target should it
  move, and what in the counts says so); off the newcomer's path, the owner's explicit yes in the roadmap entry
  until a week of counts can answer it; every change a player can notice has a roadmap entry.
- **docs/NowNextLater.md** (new): at most three items each. Now is 1.6, "First publish" (Publish in one sheet, a
  first job worth doing, a first walk that looks like the game); Next a written playtest, one launch channel for
  builders and a week of counts; Later the diorama pass, seasons on the week, and Pillars.md back to one page.
- **.github/pull_request_template.md** (new): the filter's four questions, and whether the change is in Now, fixes
  something broken or has the owner's yes, and has its roadmap entry.
- The README's documentation list and docs/Roadmap.md point to NowNextLater.md.
- Not done: none of the three product decisions is built yet; until they are, Publish asks its three questions in
  turn, the seasons turn every five hours or so, and the World's trees stay as they are. Nothing checks
  automatically that a commit has a roadmap entry; the pull request template asks instead.

## A first Publish in one sheet (unnumbered, 2026-10-22)

**The launch week's counts went from 3 first edits to no build published, and a first Publish asked three questions
in turn**: *Let others remix it?* (whose **Not now** published nothing), *Who can find it?* and a name. The owner
decided on 2026-10-22 (docs/Pillars.md, "Infrastructure, kept out of sight") that a first Publish is one sheet with
remixing on; it is the first item of 1.6, "First publish", in docs/NowNextLater.md. Pillar served: building feels
joyful (a newcomer gets from a finished build to a published one), and every build has a family tree (a build is
remixable unless its builder says otherwise). How a player notices: one sheet, with a name already filled in, and
one button. Which first step it should move: `/e/editor-edit` → `/e/publish-*`, where the launch week stopped.

- **One sheet** (ui/components/PublishSheet.js, new; the rows, the defaults, the license each choice becomes and a
  suggested name's number in core/publication/PublishSheet.js, new and pure): **Your name**, on a device with no
  name yet, filled in with a suggestion (`publishSheet.suggestedName`, *Builder 427*) that has the focus, selected,
  so typing replaces it; **Others may remix it**, ticked, for a build with no license (CC BY 4.0, or All Rights
  Reserved unticked); **Everyone can find it**, ticked, before this device's first publish (or kept to its link
  unticked). Each says what its choice means as it changes. One button, **Publish as …** (or **Publish**), keeps the
  choices, makes the name with no passphrase, as the quick start always did, and publishes. **Keep building**,
  Escape or a click outside closes it and keeps nothing. **Publish without a name** waits, folded, under
  **Advanced**. Only what is still unknown is shown; with nothing unknown there is no sheet.
- **ui/components/Toolbar.js**: the sheet replaces RemixPermissionDialog and FindabilityDialog (both removed) and the
  name step for a device with no name. The checks before it (nothing of your own yet, look-alikes) are unchanged;
  a name that is locked, or one of several to pick from, is still asked for afterwards (LoginModal), which still
  offers **Publish unsigned** there.
- Messages: eight new (`publishSheet.*`) in every language; the twelve only the two dialogs used are gone.
  `remixPermission.allowDescription`, `.lookOnlyDescription`, `findability.everyoneDescription` and
  `.linkDescription` stay, now on the sheet.
- The user guide (01, 04 and the FAQ), in every language: the sheet instead of the three questions, and **Publish
  without a name** under Advanced. 01's paragraph on recovering unsaved work, out of date in every translation
  since 2026-10-21, is translated with it.
- docs/Pillars.md and docs/NowNextLater.md say it is built; scripts/launch-clip.mjs films the sheet.
- Tests: `PublishSheet` (new: the rows, only what is unknown and the name first; remixing and Everyone on; the
  license each choice becomes; three-digit suggestions), `PublishSheetBrowser` (new, the real Toolbar: one dialog,
  not three; the suggestion focused and published under; remix and Everyone kept; each choice changed in place, an
  empty name refused; Keep building and Escape keep nothing; publishing with no name under Advanced; only the
  unknown rows, and no sheet when nothing is unknown; it fits a phone), and the bundled-site test's four first
  publishes go through the sheet.
- Not done: the look-alike notice can still come before the sheet on a first publish (the review's finding 6). The
  suggested name is a word and a number, not something warmer. The sheet hasn't met players yet: whether it moves
  `/e/publish-*` shows in the counts after release.

## Try it now's job in four steps (unnumbered, 2026-10-22)

**One click finished Try it now's job, so a newcomer's first build held one brick of their own**, against a median
target of ten; the first-build guide then asked them to drop in a structure, which the building numbers leave out;
and two tutors spoke at once on a desktop (docs/reviews/CreativeDirection-2026-10-22.md, finding 1). The second item
of 1.6, "First publish", in docs/NowNextLater.md. Pillar served: building feels joyful (a newcomer finishes a first
build they're proud of, and most of it is theirs). How a player notices: the card walks them through a roof, a
chimney, a path and a garden, one step at a time, and the guide waits until it's done. Which target it should move:
the median of `/e/publish-placed-…` (10 or more), from the 1 a finished roof gave.

- **A chain of four steps** (core/challenge/StarterJob.js): the job (still `job=roof`, so Home's link is unchanged)
  holds `steps`, each with the brick its button picks (and a colour: the path's stones in the doorstep's grey), the
  bricks that count towards it, how many, and where they go. **Give it a roof** (1, where the finished House has
  it), **a chimney** (1, likewise, through the roof above the hearth), **a path to the door** (4 stones, laid in turn
  from the doorstep outwards) and **a garden** (4 of bush, fence, lawn, rock, tree or lantern, anywhere): ten bricks
  of the builder's own. `starterJobProgress()` counts each step's bricks beyond those the job opened with (so the
  doorstep is no stone of the path), never past what it needs, each step on its own (a garden planted first still
  counts; an undo takes a step back); `starterStepGuide()` says where the current step's next brick goes.
  `starterJobGuide()` gave way to it.
- **Anywhere on the house** (application/tools/PlacementTool.js, EditorContext's placement guide): a guide may name
  `around`, the point its radius is measured from, rather than its own spot. The job's steps are measured from the
  House's middle (8), so a tap that lands on the chimney still lays the path's last stone by the door: measured from
  each stone, as the roof's guide was, the fourth missed and stood on the roof, which playing it on a phone showed.
- **On a phone** the floating card stands over the sound control (z-index 21, css/main/first-build-guide.css), which
  a touch screen raises to the card's height and which covered its words.
- **The card** (ui/components/StarterJobCard.js) shows the current step: **Step 2 of 4** with a dot for each step,
  its title and text, how many are in for the path and the garden (*2 of 4 stones laid*), and its **Pick** button;
  **It's yours now!** comes after the fourth, its text no longer listing the chain's own steps.
- **One tutor at a time** (ui/views/EditorView.js): the placement guide follows the current step as bricks go in;
  the toast that repeated the job when the House opened is gone; the first-build guide (ui/components/
  FirstBuildGuide.js, new `quiet`) folds to its small button while the job is open, and opens again as it started
  once it's done (its button still opens it on request).
- **The guide's third step is "Add something of your own"** (core/challenge/FirstBuildChecklist.js, `OWN`): five bricks
  placed one by one this visit (`bricksPlacedByEdit()`, counted by FirstBuildChecklistTracker); a structure dropped
  in or pasted no longer ticks it. A device whose saved progress had "Drop in a structure" keeps the step done.
- Messages: 15 new (`starterJob.step`, each step's title, text, button and count; `firstBuild.step.own`,
  `firstBuild.hint.own`) and `starterJob.doneText` changed, in every language; `starterJob.started` and the two
  "Drop in a structure" messages are gone.
- The user guide, in every language: chapter 01's short version and chapter 02's "Try it now" list the four steps;
  "Your first build" names the new third step and says the card waits folded while a job is open.
  scripts/launch-clip.mjs films the whole job.
- Tests: `StarterJob` (the chain with the real placement tool: the roof and the chimney where the House has them,
  four stones in a line from the doorstep in its grey, half of them tapped on the chimney (which failed before
  `around`), four bushes where they were put, ten bricks of the builder's
  own, an undo taking a step back; what counts towards a step), `FirstBuildChecklist` (structures and pastes place
  none of the builder's own; five bricks tick the third step, undo and redo none; old progress kept),
  `StarterJobCardBrowser` (each step, its dots and count), `FirstBuildGuideBrowser` (quiet while a job is open, open
  again after; the new third step), and the bundled-site test does the whole job with real clicks.
- Not done: only the House has a job; the other ready-made builds still ask for one first brick of the builder's own
  (a tree). Whether ten bricks is the right length for a first job shows in `/e/publish-placed-…` against
  `/e/publish-*` after release: a longer job could cost publishes. The step's finishing has no sound of its own.

## A first walk in daylight, and a clearing round every build (unnumbered, 2026-10-22)

**More than half of first walks arrived at dusk, at night or under cloud, and "Walk inside it" framed the House
behind a tree trunk in a forest** (docs/reviews/CreativeDirection-2026-10-22.md, findings 2 and 4). The third item of
1.6, "First publish", in docs/NowNextLater.md, as docs/Pillars.md's "The World is a diorama, not a simulation" asks:
a first sight in fair light, and room round every build. Pillar served: your work is yours, and lives in a world (the
first walk round a build looks like the game Home promised, and the build is the thing worth looking at). Which
first step it should move: `/e/plaza-visit` and the walk-inside step after a publish; it also keeps the launch clip
and screenshots in daylight.

- **First sight** (core/nature/FirstSight.js, new and pure; application/worldNavigation/dayCycleMethods.js): World View's
  first visit of a page (ui/views/WorldView.js, `startFirstSight()`; none with Always day on) shows Always day's fair
  morning for FIRST_SIGHT_HOLD_SECONDS (60), then eases into the shared sky over FIRST_SIGHT_BLEND_SECONDS (60): the
  sky's light (`blendLooks`) and the weather blend from fair to the shared ones; a sun or moon up in both slides
  between them, one up in only one comes or goes halfway; the light swings. No thunder or lightning meanwhile. It
  ends at once when someone else is in the World (`getKnownRemoteAvatarCount()`), so friends walking together share
  one sky, and never comes back by itself.
- **A clearing round every build** (core/nature/TreeDisplacement.js, `BUILD_CLEARING`, 15 units;
  `isTreeDisplaced(circle, boxes, clearing)`; application/world/TreeDisplacement.js passes it and gathers the bricks
  that far further out): no tree grows within 15 units of any brick of a loaded World or a plaza exhibit, so every
  place that meets trees (drawing, collision, residents' ways, arrival at a door) agrees. The width is worked out in
  tests/BuildClearing.test.js from the trees' own shapes (the widest crown of any form, at the widest scale and
  most lean: 6.6) and the arrival camera (up to 2.5 from the door and ARRIVAL_CAMERA_BACK, now exported, behind):
  7.5 + 6.6 < 15. The plaza already had its own clearing.
- **"Walk inside it" sees the door**: tests/BuildClearing.test.js arrives at the House on 256 plots across the land
  with the real trees and checks no standing tree's crown comes between the camera and the door; with a 3-unit
  clearing it finds trees in the view at once.
- The guide's World View chapter (English) says a build stands in a clearing and what the first visit's sky does;
  its translations were already marked out of date for an earlier change. README and docs/Pillars.md say it is built;
  docs/NowNextLater.md has 1.6's three items done, with its riding-along fixes still to do.
- Tests: `FirstSight` (new: the weight over time; the sky, weather, sun and moon at a weight; in the session, a night
  visit opening in the morning and easing into the night, no rain in the first minute, a friend arriving ending it,
  Always day still day), `BuildClearing` (new: the width from the trees and the camera; which trees give way; the
  arrival sweep).
- Not done: residents walking home at dusk and animals lying down follow the shared clock even while the first sight
  shows the morning. Trees are still the realistic ones of 2026-10-18; bringing them to the bricks' scale is the
  diorama pass in Later. Birdsong and parked vehicles still go by the seed's trees, cleared or not, as before.

## 1.6's loose ends: what Nostr needs, the example builds, your own build, and Publish in green (unnumbered, 2026-10-22)

**The four small fixes that rode along with 1.6, "First publish"** (docs/NowNextLater.md; docs/reviews/
CreativeDirection-2026-10-22.md, findings 5 and 7). Pillar served: none on its own; each takes away something a
newcomer, or someone reading the launch posts, would trip on.

- **What Nostr needs** (docs/launch/README.md's known issues; docs/launch/Communities.md): the known issue said
  "Distributing to Nostr needs a NIP-07 browser extension", which stopped being true for most builds when build notes
  shipped (2026-10-12). It now says letting everyone find a build needs nothing installed, and only posting it under
  your own Nostr account (optional, under **Where it goes**) needs a Nostr extension; the challenge's known issue and
  the Nostr post say entries show when published with **Everyone can find it** on.
- **The example builds** move from the repository root to `examples/`, with a README naming each. The bridge test
  (tests/GroundVehicleBridgeCrossing.test.js) and scripts/evaluate-ready-made-detection.mjs read them there. They were
  never part of the published site.
- **Your own build** (ui/views/WorldView.js, `isOwnBuild`; worldView/templates/hudSection.js): World View's bar
  offered **Edit a Copy** on a build its own builder had just published and walked into, since a published build is
  never editable. It is now left out when the build is yours: one of its publications was signed by the name in use
  (as OwnPublicationPanel decides), or you claimed it to build together (its `authorIdentityId`), following a change
  of name; the builder changes it in the Editor and publishes again.
- **Publish in the meadow green** (css/main/editor.css): the toolbar's Publish was purple and Save the green.
  docs/Pillars.md's Look keeps one meadow green for the thing to press, which is Publish; Save beside it is outlined
  in the green, with the green's ink.
- Tests: the bundled-site test checks that Publish is the green and Save is outlined, and that walking round your own
  published House offers no Edit a Copy.
- Not done: the shared link's page still offers **Edit a Copy** on your own build, where making a copy of it is a
  reasonable thing to want.

## Your own build's link: Keep building, not a copy (unnumbered, 2026-10-22)

**The gap 1.6's loose ends left** (the entry above, "Not done"). Pillar served: making something of your own. A
builder who opens the link to their own build, to check it before sharing it, was offered **Edit a Copy**, the big
button: a remix of themselves, with a "Remixed from" credit to their own name.

- **The shared link's page** (ui/views/PublicationLinkView.js) now tells your own build from anyone else's: a build is
  yours when its publication was signed by one of your identities, the "you" of your builder page
  (ui/composables/useBuilderData.js, `isOwnIdentity`). It offers no copy of it. When the build is saved on this
  device, the big button is **Keep building**, which opens it in the Editor as you saved it (`/editor?load=`, as the
  Repository's Open does), with the walk second. On another device, where the build itself isn't saved, the page says
  to change it on the device you built it on, and the walk is the main button. Anyone else's build reads as before.
- Its words in all eight languages; the user guide's shared link page (04-PublishingAndForking) says so, in all eight.
- Tests: tests/PublicationLinkViewBrowser.test.js opens your own build saved here (Keep building, opening it rather
  than a copy), saved elsewhere (no copy, the hint, the walk as the main button) and someone else's (Edit a Copy, as
  before). The bundled-site test opens the House's link as its builder, after a friend copied it, and keeps building
  it.
- Not done: on another device, your own build can't be changed until it is opened on the device it was built on;
  opening the published build in the Editor as your own, from its link, would close that.

## First person without your own glasses in view (unnumbered, 2026-10-22)

**A black bar bobbing across the first-person view** (the owner's report). Pillar served: walking inside what you
built. First Person puts the camera at your avatar's eyes (core/avatar/CameraPerspective.js), and World View still
drew your avatar there. The head and hair are drawn so they can't be seen from inside, but the glasses are a thin,
almost black box 26 cm ahead of the eye and 2 cm below it (renderer/AvatarRenderer.js); each step lifts the avatar up
to 5 cm (core/avatar/AvatarPoseOffsets.js) while the camera holds its height, so the glasses rose across the eye line
and fell back with every stride. A hat could show the same kind of edge.

- **Your own avatar isn't drawn in first person**, as first-person games do (core/avatar/CameraPerspective.js,
  `drawsOwnAvatar`; application/worldNavigation/localAvatarMethods.js, `_drawLocalAvatar`). What is drawn follows
  **Show My Avatar** and the camera perspective together: switching to First Person leaves it out, leaving First
  Person draws it again if **Show My Avatar** is on, and the setting itself never changes. Nothing reaches presence:
  others still see your avatar.
- The user guide's Camera Perspective (06-AvatarsAndPresence) says so, in all eight languages.
- Tests: tests/CameraPerspective.test.js checks the rule, and that a session leaves your avatar out in first person,
  while walking too, draws it again in third person and the free camera, keeps **Show My Avatar** as set, and sends
  nothing new in presence.

## A call goes with you into World View (unnumbered, 2026-10-23)

**Talking while you walk together, step 1** (the owner's yes, 2026-10-23: "please design and implement the step 1
first"). Pillar served: walking with friends, the first thing World View offers (**Walk here with me**). Text chat and
calls lived only on the Conversations and Chat pages, and a call was worse than missing outside them: its voice
played through an element on the friend's Chat page (ui/views/ChatView.js), so leaving that page for World View kept
the call connected but silent, with no Mute or Hang Up; and an incoming call showed only on that friend's Chat page.

- **The call's voice plays app-wide** (ui/voice/callAudio.js, built with the network runtime in ui/main.js): one
  element follows application/chat/VoiceUseCase.js's one call for the device, so a call is heard on every page. The
  Chat page's speaker choice sets it.
- **A call bar on every page** (ui/components/CallBar.js, under the header in ui/App.js, with the app's other banners
  so it never covers World View's controls): who the call is with, how it stands, **Accept** / **Decline**, **Mute**,
  **Hang Up** (or **Cancel** while it rings), **Open Chat**, and for a moment why a call ended. It steps aside on that
  friend's own Chat page, whose fuller bar keeps the microphone and speaker choices.
- **Call on a friend's avatar** in World View (ui/components/AvatarInfoPanel.js, which stays presentation only;
  ui/voice/useAvatarCall.js decides and places the call): offered when the Chat page would offer it
  (`canCallIdentity`) and no call is on; a refusal says why in World View's own message.
- The call bar loads with the network runtime calls need, so Home's first load gains only the call audio.
- Its words in all eight languages; the user guide's Chat & Conversations (08) says a call goes with you and can start
  from an avatar, in all eight.
- Tests: tests/CallAudio.test.js (the voice plays from answer to hang-up, wherever you are; a refused play or no
  speaker choice changes nothing else) and tests/CallBarBrowser.test.js (a friend's call answered, muted and hung up
  from World View; the bar stepping aside on their Chat page; Cancel and why a call ended; waiting for the network
  runtime; Call on a friend's avatar, and none while a call is on).
- Not done: step 2, saying something as a speech bubble to the people walking with you, and step 3, group voice for
  everyone walking together, which waits until people use talk in the World.

## Say something while you walk together (unnumbered, 2026-10-23)

**Talking while you walk together, step 2** (the owner's yes, 2026-10-23: "Please design and implement the step 2").
Pillar served: walking with friends. Step 1 let a call go with you; a call needs a friend and a microphone, and a
guest you invited with a walk link is often neither. Now anyone who can see your avatar can read what you say.

- **Say**: Enter in World View (not on a focused button) or **💬 Say** opens a short line, up to 140 characters
  (ui/components/WorldSayPanel.js); Enter says it, Escape closes it. It shows in a bubble over your avatar, the
  residents' bubble (renderer/AvatarSpeech.js over renderer/ResidentSpeechBubble.js), for 4 to 10 seconds by its
  length, and in a short log at the bottom left that keeps the last six lines for a minute, each by who said it.
- **Who hears it**: whoever may see your avatar. It travels on its own channel, `forkbuild:avatar-say`
  (application/world/CreateWorldViewUseCase.js), gated by your Presence Visibility as gestures are. With it hidden,
  a line shows only to you and the log says so. A guest with no name, whom nobody can see, is asked for one first.
- **Believed like a gesture**: a line (core/avatar/AvatarSay.js) is signed as its speaker
  (application/avatar/AvatarSaySigning.js, `SignatureType.AVATAR_SAY`) and, on arrival
  (application/avatar/AvatarSayTrustBoundary.js), shown only when well-formed, signed by the avatar's owner when
  signed at all, never from someone blocked, once, and newer than that avatar's last; a line from an avatar not
  present here is let go. At most one line every 0.8 seconds; control and invisible characters are taken out.
- **Nothing kept**: an event, never republished or stored (application/avatar/AvatarSaySyncService.js,
  application/worldNavigation/avatarSayMethods.js), so someone who arrives later never sees what was said before.
- The user guide's Avatars & Presence (06) has "Saying something aloud", in all eight languages; the panel's words
  are in all eight.
- Tests: tests/AvatarSay.test.js (the line's rules; signed by the owner, once, in order, never from someone blocked,
  words changed on the way refused; the session saying, heard or not, hearing others, the log's six lines and its
  minute; a guest asked for a name), tests/WorldSayPanelBrowser.test.js (the log by whom, Say and Escape, why a line
  wasn't said or heard, a guest, Enter opening it but not on a button or in a field), and the bundled-site test,
  where the House's builder says a line after walking in.
- Not done: step 3, group voice for everyone walking together, until people use talk in the World; speaking a
  line instead of typing it, with World View's own voice input.

## "I follow" on the Peers page, pointing to Following (unnumbered, 2026-10-23)

**Two things called Following** (the owner's question and yes, 2026-10-23). The Peers page's People list had a
**Following** filter, and the app has a **Following** page; both read the same follow list
(application/identity/FollowUseCase.js), but the filter only narrows the people you have a connection record with,
while the page lists everyone you follow, with their newest builds. Someone who followed a builder from a build
(**Follow Their Work**) and opened Peers → Following didn't find them there, and could think the follow hadn't
worked.

- **The filter is "I follow"** (ui/views/peerConnections/people.js, `peerConnections.filterFollowed`), reading as a
  tag on your connections rather than a second Following page; a card's **Following** tag stays as it was.
- **With it on, one line says where everyone is**: only people you've connected to are listed here, and everyone you
  follow, with their newest builds, is on **Following**, a link to that page
  (ui/views/peerConnections/templates/peopleSection.js).
- Its words in all eight languages; the user guide's Peer Connections & Friends (07) says so, in all eight.
- Tests: tests/PeersPageLayoutBrowser.test.js (only "I follow" points to the Following page, and links to it).

## Signed Records, and My Builds (unnumbered, 2026-10-23)

**"Publications" didn't hold your publications** (the owner's question and yes, 2026-10-23). Publish is one of the
game's words, and Publications is its noun, so a player who published builds looked for them on the Publications page
and found only some: the page lists signed records (a build shared with **Share with Peers**, authorship of a
structure, a place name, and those peers announced), never a plain Publish.

- **The page is Signed Records** (ui/i18n/messages, `app.nav.publications` and `publications.publications`, in all
  eight languages), and the hints that sent people "to the Publications page" say Signed Records. Its address stays
  `/publications`, so links and bookmarks still work, and the words inside it (a "publication" for each entry) are as
  they were.
- **It opens by saying what it holds, and where your builds are** (ui/views/DecentralizedPublicationsView.js): signed
  records of your work that can travel between devices and networks, and your builds themselves on your page and in
  Explore, both links.
- **My Builds** in **More → You** (ui/App.js) opens your own builder page, the builds the name in use signed
  (ui/composables/useMyBuildsRoute.js, shared with the page's "your page"); with no name, no link.
- The user guide calls the page Signed Records throughout (chapter 09 is "Signed Records & External Evidence"; its two
  headings' anchors follow), says where everything you published is (**More → My Builds** and Explore), and lists My
  Builds in the FAQ, in all eight languages.
- Tests: tests/PublicationsPageLayoutBrowser.test.js (the title, and the opening line's links to your page and
  Explore), tests/MyBuildsRouteBrowser.test.js (your builder page, following a change of name, none without one), and
  the bundled-site test, where the House's builder finds Signed Records in More and opens My Builds to the House.
- Not done: the entries inside the page are still called publications ("Anchor Several Publications", "cataloged
  publications"); calling them records too would be a larger pass over the page's own words.

## Signed Records' entries are records, and removing one is safe (unnumbered, 2026-10-24)

**The rest of the Signed Records rename** (the owner's yes, 2026-10-24: "entries inside Signed Records that are still
called 'publications' should be renamed", and "a line nearby explaining the removal is safe will help").

- **Its entries are records**, in all eight languages: "18 records that can't be used", **Anchor Several Records on
  Steem**, **Show Records**, **Record Lifecycle**, **Record History**, **Record Archive**, **Record References**,
  "Invalid record signature", "Unsupported record kind", "Record created", and the anchor, archive, reference and
  achievement texts around them (120 messages). The settings that described these as "publications (Shared Worlds,
  Blueprint Attributions and place names)" say signed records, and the two that still said "Publication Center" say
  the Signed Records page. **Base Publication Transaction** is **Base Anchor Transaction**. Explore's builds, the
  backup's "publications" and Following keep their words: those are published builds. The file format **Publication
  Snapshot Transfer Package** and the achievement badge names (stored with each achievement) are unchanged.
- **Removing is safe, and the page says so** (ui/views/DecentralizedPublicationsView.js, `publications.removeIsSafe`):
  under "records that can't be used", one line says removing a record never touches your builds, which stay in the
  Editor, in Explore and on **My Builds**, and only this device's copy of the signed record is forgotten.
- Where a gendered language agreed with the old feminine word (German Veröffentlichung, Spanish publicación,
  French publication, Portuguese publicação), the nearby untouched texts now agree with the new masculine one too
  ("Remove All", "Select Unanchored", the old-hash notice).
- The user guide follows, in all eight languages: chapters 09, 10, 11 and 12, README and Distribution call the entries
  records, their renamed headings' anchors and links follow, and 09 says removing a record never touches your builds.
- Tests: tests/PublicationsPageLayoutBrowser.test.js (the group's count and the safe-to-remove line with its link to
  My Builds), and the tests that read these labels in English follow the new words.

## Moving the camera while placing places nothing (unnumbered, 2026-10-27)

**Building: the first brick.** Finding P0-1 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): in Place mode, starting any camera drag placed
a brick where the drag began (left-drag to orbit, right-drag to pan), and while a structure was being placed, one drag
dropped all of its bricks and left Place. Builders turn the camera all the time to see where the next brick goes, so
this cost them stray bricks and Undos from the very first minute.

- **Only a click places** (application/editorSession/pointerInputMethods.js). With the mouse or a pen, while Place is
  on (a brick, a structure being placed, or a placement), a press reaches the tools only once it is released as a
  click: the left button, moved under 6 px. It is then replayed as a hover, press and release at that point, the rule
  touch taps already followed. A right or middle press never places. Hover still reaches the tools as it happens, so
  the ghost keeps following the pointer while the camera turns, and Select keeps acting on the press as before.
- The user guide says so under **Place tool**, in all eight languages.
- Tests: tests/EditorTouchTap.test.js (a click replays at its release point for each placing tool; a left-drag, a
  right or middle click and a cancelled press place nothing; a pen tap places; Select still gets the press at once).
  Checked in the running app too: orbiting and panning in Place mode leave the brick count unchanged, a click still
  places a brick or a whole House, and a drag while placing Cottage keeps it in hand.

## A click on a blocked spot says so, and sounds it (unnumbered, 2026-10-27)

**Building: the first brick.** Finding P1-2 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): a click while the ghost was red (something in
the way) placed nothing and said nothing, so it looked like a missed click and builders clicked again or gave up.

- **Placing tools report a blocked click** (application/tools/PlacementTool.js, StructureCompositionTool.js and
  StructurePlacementTool.js). A click that would have placed but lands where the preview is blocked publishes
  `EditorEvent.PLACEMENT_BLOCKED` with its kind, a brick or a structure (application/editor/EditorContext.js
  `notePlacementBlocked()`, heard through `EditorSession#onPlacementBlocked()`). It changes nothing in the build, and a
  structure stays in hand to try another spot.
- **A message**: *"Something's in the way here. Try another spot, or press R to turn it."*, or *"…tap Rotate…"* on a
  touch screen (ui/views/EditorView.js, `editor.placementBlocked` and `editor.touchPlacementBlocked`, in all eight
  languages).
- **A sound**: a new `blocked` cue, two soft low knocks (core/app/EditorSoundCues.js, audio/EditorSoundSynth.js),
  played by EditorSoundService with the Editor's own mute and volume. It is low and dull where placing is a bright
  snap, so the two are told apart by ear.
- **The Editor's messages can be read again** (ui/components/ActionFeedback.js). The strip they appear in had a fixed
  near-black background under the theme's ink, which is dark in the light theme, so every message, this one included,
  was dark text on a dark strip. It now uses the theme's own surface and ink, in light and dark alike, and wraps inside
  the view on a phone instead of running off both edges. World View's messages use the same strip and are fixed too.
- The user guide says what a blocked click does under **Place tool**, in all eight languages.
- Tests: tests/PlacementPreviewUX.test.js and tests/UnifiedBuildPlacement.test.js (a blocked brick or structure click
  is reported once with its kind, and a click that places reports nothing), tests/StructurePlacement.test.js (the same
  for placing a build), tests/EditorSound.test.js (the service plays `blocked` for either kind, a disposed one plays
  nothing, and every cue has a synthesized sound). Checked in the running app on desktop and an emulated phone: a House
  dropped over a brick places nothing, plays `blocked`, shows the message with the right wording, and stays in hand.

## Placing by touch: see it, then place it (unnumbered, 2026-10-27)

**Building: the first brick, on a phone.** Findings P1-5 and P1-6 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): a finger has no hover, so the first tap
placed the brick or structure at once, before the builder had seen where it would go or which way it faced. Rotate and
Tilt turned a ghost nobody could see. A structure couldn't be put down again without the Esc key. Tilt said a structure
had tilted when it hadn't, and placing a structure said "click … R … Esc" on a phone.

- **Two taps** (application/editorSession/pointerInputMethods.js). While placing, the first tap shows the ghost where
  it would go, and places nothing. A second tap on the ghost places it: close to the tap that showed it with the camera
  unmoved, or anywhere that lands on the ghost's own spot. Pressing near the ghost covers a stacked ghost, where a
  fingertip can hit the ground behind it. A tap anywhere else moves the ghost there. After a brick is placed, the next
  tap shows the next ghost first, so a stack is seen before it lands. Mouse and pen are unchanged: a click still places.
- **Place and Cancel on the touch bar** (ui/components/EditorTouchActionBar.js). While placing, **Place** (puts the
  piece down where its ghost is; off until there is a ghost) and **Cancel** (stops placing, with nothing placed, and
  goes back to Select) take the places of Delete, Multi and Box, which only act on a selection. Starting to place turns
  Box off, so it can't be left on, hidden, to hold the camera still. The bar is narrower while placing than while
  selecting, in every language.
- **Tilt is on only when it does something**: for a brick, not for a structure, so its "Tilted" message is always true.
- **Touch words for touch**: the Place hints, the Rotate and Tilt messages, and a new touch message when a structure is
  picked (`editor.touchPlacingStructure`) say what to tap, not what to click or which key to press, in all eight
  languages.
- The user guide's touch sections (The Editor, and the Controls Reference's Touch screens) say how placing by touch
  works and list Place and Cancel, in all eight languages.
- Tests: tests/EditorTouchTap.test.js (for each placing tool, the first tap only shows the ghost and a second on it
  places it; a tap elsewhere moves the ghost; after a camera drag, only a tap on the ghost's spot places; the next
  ghost after a placement is shown before it lands; Place puts down the ghost, and does nothing without one; Cancel
  puts a structure down and returns to Select; Select still acts on the first tap). Checked in the running app on an
  emulated iPhone 13: tap shows a brick's ghost, Rotate turns it on screen, a tap on it places it, Place places a
  moved ghost, a Tool Shed takes two taps, Cancel ends placing with nothing placed, and Tilt is off for a structure.
- Not done: the touch bar still scrolls sideways in seven languages, as it did before this change. A structure's ghost
  still starts beside the build, sometimes off screen, until the first tap.

## A structure stays in hand, like a brick (unnumbered, 2026-10-27)

**Building: placing more than one.** Finding P1-4 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): after a brick is placed it stays in hand
for the next click, but after a structure from the Build Library was placed the Editor went back to Select. Four trees
or a row of fences took four trips to the library, and on a phone four openings of the Tools drawer. The first-build
guide's "With Place still on, click…" was also wrong after a structure.

- **Placing a structure no longer ends placing** (application/tools/StructureCompositionTool.js). After each placement
  the same structure stays in hand, turned the same way, and its ghost hides until the pointer moves (by touch, until
  the next tap shows it), as bricks and placed builds already did. Escape, the Select tool, or **Cancel** on a touch
  screen stop placing. Each placement is still its own undo step.
- The user guide's *Placing a structure into your build* says so, in all eight languages, and now says that Escape
  goes to the Select tool (it said "whichever tool you were using before", which the Editor never did).
  docs/StructureLibrary.md no longer calls placing a structure one-shot.
- Tests: tests/StructureCompositionPlacement.test.js (placing doesn't switch tools; the structure stays in hand; a
  second click places a second Well with the same turn, as its own undo step) and tests/UnifiedBuildPlacement.test.js
  (a structure stays in hand after placing, the same as a brick). Checked in the running app: on desktop, three clicks
  place a turned Tool Shed twice and keep its turn for the next ghost, and Escape ends placing. On an emulated phone,
  two taps place a Tool Shed, Place places another, and Cancel ends placing.

## A structure rests on what's under it (unnumbered, 2026-10-27)

**Building: putting things together.** Finding P1-3 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): a structure from the Build Library could only
stand on the ground. Pointed at a build to put a shed on its deck or a chimney on its roof, its ghost dropped to the
ground behind the build, turned red, and couldn't be placed, though a single brick stacks where it is pointed.

- **Pointed at the top of a brick, a structure goes there** (application/tools/StructureCompositionTool.js). It goes
  where the pointer is on that top, and rests on the tallest brick under its footprint, by the same rule a wide brick
  rests on its walls (core/building/BrickResting.js, `restingLift()`). Pointed at the ground, or at a brick's side, it
  stands on the ground as before. A turn works out where it rests again. The Editor's brick pick now reports where the
  ray met the brick (renderer/PickingService.js, `point`).
- **The collision check uses turned footprints** (application/editor/StructurePlacementValidator.js; part of finding
  P2-12). A structure being placed is checked by its turned bricks' turned footprints, and so is every brick already
  in the build, so a long structure turned a quarter, or a 1x4 brick turned along z, is no longer tinted red where it
  fits or green where it doesn't. Resting and checking use the same boxes (`boxOfBricks()`), so a structure that rests
  on a build is never shown blocked by the bricks it rests on. A placed build's own box (Place Structure) still
  ignores its turn.
- The user guide's *Placing a structure into your build* says so, in all eight languages, and
  docs/StructureLibrary.md describes it.
- Tests: tests/StructureResting.test.js (a box by turned footprints, and the lift onto what's under it; a structure
  pointed at a deck rests on it where the pointer is, and is placed there as one undo step; half over the edge it
  still rests on the deck; pointed at the ground or a side it stands on the ground; it rests on the tallest brick
  under it, and again after a turn; a turned structure clears a brick the unturned one hits; a turned brick in the
  build is checked along its length). Checked in the running app: a Cottage pointed at the top of a 2x2 block rests
  on it, valid, and is placed with its floor on the block's top.

## The Build Library from the keyboard (unnumbered, 2026-10-27)

**Building, for everyone.** Finding P1-7 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): the Build Library's brick tiles and structure
cards were list items with a click handler, so the keyboard couldn't reach them. Tab stopped only at the two tabs, the
search box and each card's ⋮ button, and a keyboard or switch user couldn't choose a brick or place a structure (WCAG
2.1.1, Keyboard).

- **Every brick tile is a button** (ui/components/BuildLibraryPanel.js), marked pressed when it's the chosen brick, and
  **every structure card has a Place button** (ui/components/StructureLibraryCard.js) named "Place {name}". The ⋮
  menu stays beside it. Enter or Space does what a click does.
- **One Tab stop per list, arrow keys within it** (a roving tabindex), so Tab doesn't walk through 59 bricks or 32
  structures. In the brick grid, Left and Right step along, Up and Down keep the column across sections
  (`gridNeighbor()`), and Home and End go to the ends. In the structures, Up, Down, Home and End move between cards,
  and the ⋮ button is reachable from the card in focus. The Tab stop is the tile last focused, else the chosen brick,
  else the first one shown.
- **Down from the search box goes to the first thing it found**, so typing "roof", then Down, then Enter picks a roof.
- **The colour swatches are one Tab stop too** (ui/components/VillagePaletteSwatches.js, also in the Selection panel),
  with the arrow keys, Home and End along them, so Tab no longer walks through 18 colours to reach the bricks.
- The tiles look as before, with a focus ring like the swatches' (css/main/editor.css). Previews are hidden from
  screen readers inside the buttons, since the name says it all.
- The user guide's *Build Library* says how to use it from the keyboard, in all eight languages.
- Tests: tests/BuildLibraryKeyboardBrowser.test.js (bricks and structure cards are buttons with one Tab stop each; the
  arrow keys, Home and End move between them, and the Tab stop follows; a tile chooses its brick and reads as pressed;
  Down from the search box goes to what it found; a card's button places its structure and says so),
  tests/BuildLibraryUX.test.js (`gridNeighbor()`), and tests/VillagePaletteBrowser.test.js (one Tab stop, and the
  arrow keys). Checked in the running app with a real keyboard: "roof", Down, Right, Enter chooses the Hip Roof and
  turns Place on; on Structures, a search, Down and Enter start placing; from the search box, Tab goes colour, one
  swatch, one brick, and out.

## Floating panels keep clear of the build (unnumbered, 2026-10-27)

**Building, on a phone or a tablet.** Finding P2-11 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): on a touch screen the Sound panel floated in
the middle of the Editor's view. The rule that lifts it clear of World View's walking pad lifted it there too, though
the Editor has no pad, so it covered about half the view's width at mid-height and took taps meant for the build. On a
tablet the touch bar also ran through the First Build Guide's card.

- **On a phone or a touch screen, Sound is one small 🔊 button** among the view's other buttons (ui/components/
  SoundControl.js, `compact`; ui/views/EditorView.js). It sits beside See inside and Voice, below Tools. Tapping it opens
  the Sound and Music toggles beneath it, and a tap anywhere else folds them away. The device's own volume buttons stand
  in for the slider, as they already did on touch. The full panel stays on desktop, and World View is unchanged.
- **The First Build Guide starts above the touch bar on a tablet** (css/main/first-build-guide.css). It is still bottom
  left on desktop and top left on a phone.
- The user guide's *Sound* says where the button is on a phone or a touch screen, in all eight languages.
- Tests: tests/SoundControlCompactBrowser.test.js (folded to one named button; a tap opens the sound and music toggles;
  each works and says so; with sound off there's no music toggle; a tap elsewhere folds it; without `compact` the panel
  is as before). Checked in the running app: on an emulated iPhone 13 and iPad, the old panel's spot now reaches the
  build, and the 🔊 button opens, toggles and folds. On both iPad orientations the guide and the touch bar no longer
  overlap. Desktop keeps the full panel.
- Not done: on desktop the First Build Guide still covers the bottom left of the view until it is folded with **−**.

## A chip says what a click will place (unnumbered, 2026-10-28)

**Building: knowing what's in hand.** Finding P2-10 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): nothing in the view said which brick or
structure a click would place. On a phone the only hint lived in the closed Tools drawer, so after picking a brick
nothing showed that Place was on, which brick it was, or which colour.

- **The holding chip** (ui/components/HoldingChip.js, ui/views/EditorView.js). While Place is on, a chip under the
  view's buttons at the top left shows the brick's or structure's preview and name, and a brick's colour as a dot that
  follows the colour chosen. For a placed build it shows the build's name. Clicking or tapping it opens the Build
  Library to choose something else: on a phone it opens the drawer, and the brick in hand is in view and focused.
  **✕** stops placing, as Escape or the touch bar's Cancel do.
- Choosing a colour is now announced (`EditorEvent.ACTIVE_BRICK_COLOR_CHANGED`, from
  `EditorContext#setActiveBrickColor()`), so the chip follows it. It doesn't announce a new brick, which would reset the
  library's colour.
- Four new messages (`editor.holding`, `editor.holdingName`, `editor.holdingChange`, `editor.stopPlacing`) in all eight
  languages, and the user guide's *Place tool* says what the chip shows and does, in all eight.
- Tests: tests/HoldingChipBrowser.test.js (a colour choice is announced without announcing a new brick; the chip is a
  named group that names what's held, shows its colour and preview, is a button that opens the library, and ✕ stops
  placing; a placed build shows its name alone). Checked in the running app on desktop, an emulated iPhone 13 and an
  iPad: the chip shows only while placing, names the Cube and then the Cottage, its dot follows a swatch, ✕ returns to
  Select, nothing covers it, and on the phone tapping it opens the drawer with the Cube in focus.

## The Build Library comes first when placing (unnumbered, 2026-10-28)

**Building: reaching the bricks.** Finding P2-8 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): at 1366×768 the build's info, *Build with
me* and an empty Selection card sat above the Build Library, so in Place mode the first brick tile was at y = 697 px,
and scrolling down to the bricks took the tool switch, the hint and the library's search out of view.

- **The tool switch and hint stay put** (ui/views/EditorView.js, css/main/editor.css). They sit in a head above the
  sidebar's scroll, so only what's under them scrolls; on a phone the Tools drawer is laid out the same way.
- **The library's tabs and search are pinned** (ui/components/BuildLibraryPanel.js) to the top of the scroll while the
  bricks or structures scroll under them, and a tile reached from the keyboard scrolls in clear of them.
- **The empty Selection card steps aside while placing.** Placing selects nothing, so it only took room from the
  library; it shows again in Select mode, or while placing if something is still selected.
- **Place brings the library up.** Clicking **Place** in the tool switch scrolls the library to the top of the sidebar,
  unless it's already scrolled into. In Place mode at 1366×768 the first brick tile is now at y = 461 px.
- The build info was already folded by default (application/settings/EditorBuildInfoStore.js), so it stays as it was.
- The user guide's layout section says so, in all eight languages.
- Tests: tests/EditorSidebarLibraryBrowser.test.js, with the shipped CSS (only what's under the head scrolls; scrolled
  down, the tool switch doesn't move and the tabs and search stay pinned on top of the tiles; a focused tile scrolled
  out above comes back clear of the pinned head). Checked in the running app at 1366×768 and on an emulated iPhone 13.

## Library previews you can tell apart (unnumbered, 2026-10-28)

**Building: telling pieces apart.** Finding P2-9 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): the Build Library's previews were 32 px and
every piece was scaled to fill its square, so the Cube, Half Cube and Block 2×2 looked almost the same, a Plate 1×1
looked as big as a Plate 2×4, and long structure names were cut off ("Garden Cott…").

- **56 px previews** in the Build Library, for bricks and structures (css/main/editor-sidebar.css).
- **Small bricks look small.** Each brick is framed as if it were at least 1.5 grid units on every side
  (`BRICK_FRAME_SIZE` in application/editor/LibraryPreviewService.js, the new `minSize` of
  core/catalog/PreviewCameraFraming.js), so pieces up to that size keep their sizes relative to each other: a Cube shows
  smaller than a Block 2×2, a Half Cube lower than a Cube. Bigger pieces and structures still fill their frame.
- **Each brick says its size** under its name: width × depth × height in grid units, footprint smaller side first,
  quarters and halves as fractions (core/building/BrickSize.js): the Cube 1×1×1, the Half Cube 1×1×½, the Plate 2×4
  2×4×¼. Other decimals follow the language's own decimal mark.
- **Structure names are whole**, wrapping onto a second line instead of being cut off. Structures stay a one-column
  list rather than a grid, so their names have the room.
- The user guide's *Bricks* entry says so, in all eight languages.
- Tests: tests/BrickSize.test.js (sizes, fractions, the caller's decimal mark, every brick has one);
  tests/PreviewCameraFraming.test.js 11-14 (a minimum frames a cube and a 1×1 plate alike and leaves a bigger box as
  it was); tests/BuildLibraryUX.test.js Section C.6 (bricks are framed at the shared minimum, structures as
  themselves); tests/EditorSidebarLibraryBrowser.test.js 4 (56 px previews, the Half Cube reads 1×1×½, no tile
  overflows, no structure name is cut). Checked in the running app at 1366×768 and on an emulated iPhone 13.

## A placed build is checked as it is turned (unnumbered, 2026-10-28)

**Building: trusting the ghost's colour.** The rest of finding P2-12 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): a structure from the Build Library and the
bricks already in a build were checked by their turned footprints, but a placed build (Place Structure, a saved build
placed by reference) was still checked by its unturned box. A long build turned a quarter could show green over
something it ran into, or red beside something it cleared.

- **`placedWorldBounds(world, registry, rotation)`** (application/editor/StructurePlacementValidator.js): a placed
  build's box in its own space, turned as renderer/WorldRenderer.js draws it (each brick by its own turned footprint,
  the whole turned round the placement's origin). Exact for a quarter turn; for any other angle a little larger than
  the build, never smaller, so the check stays on the safe side.
- **Every check of a placed build uses it:** the build in hand (application/tools/StructurePlacementTool.js, at its R
  turn), the builds already in the world (`StructurePlacementValidator#canPlace`), one dragged with Select
  (application/tools/SelectionTool.js) or moved from the panel (application/editorSession/transformMethods.js), one
  moved or turned with the gizmo, at the turn it would have, and the gizmo's own frame round it
  (application/editor/StructurePlacementGestureService.js).
- **Flush stacking** against a turned build (pointing at its side) works from both turned boxes, so the next build
  sits against it rather than a gap away.
- Turning a placed build from its panel or with R is still not checked; it never was.
- Tests: tests/PlacedBuildTurn.test.js (the turned box at 0, 90, 180, 270, -90 and 45 degrees, a brick turned inside
  the build, a build turning round its own origin; beside a turned build is clear and along it is blocked; Place
  Structure blocked, then clear when turned, then placed turned and the next one flush against it; moving a turned
  build; a gizmo turn into a brick is blocked, and the gizmo frames the turned box).

## The first-build guide steps aside while placing (unnumbered, 2026-10-28)

**Building: room to see the build.** The last part of finding P2-11 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): on desktop and on a tablet the **Your first
build** card covered the bottom left of the 3D view (304×302 px at 1366×768, 12% of the view) until it was folded by
hand, and bricks placed there were hidden behind it.

- **While Place is on** (a brick or a structure), the card shrinks to its title, how far along, and the next step's
  hint (ui/components/FirstBuildGuide.js's new `placing` prop, from ui/views/EditorView.js): 116 px tall, 4.7% of
  the view. The hint stays, since it is what teaches the step being done (*With Place still on, click the top of a
  brick*), and it moves on as steps are ticked off.
- **+** shows every step; asked for, the card stays in full until placing stops. **–** still folds it to its small
  button, and that button opens it in full. Back in Select, it opens in full again.
- One new message (`firstBuild.expand`, "Show every step") in all eight languages, and the user guide's *Your first
  build* says so, in all eight.
- Tests: tests/FirstBuildGuideBrowser.test.js (placing, no step list but the next hint and the count, under half the
  height; a step done while placing moves the hint on; + shows every step until placing stops; – folds and its button
  opens in full); tests/run-bundle.mjs now reads the compact card while placing in the published build. Checked in the
  running app at 1366×768 and on an emulated iPad.

## Undo after removing from My Structures (unnumbered, 2026-10-28)

**Building: not losing your own work.** Finding P2-13 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): **Remove** in a My Structures card's **⋮**
menu deleted the structure at once, with no confirmation and no Undo, so one slip lost a saved build for good.

- **Removing still takes one click**, and an **Undo** notice shows in the Build Library's pinned header ("Removed
  "Shed" from My Structures · Undo", ui/components/BuildLibraryPanel.js), read out as a status. Undo puts the
  structure back as it was: the same id and saved time, so it returns to its place in the list and in recently used
  (ui/views/editorView/useStructureLibrary.js, `LocalStructureLibraryStore#addStructure(structure, { savedAt })`), and
  a message says it is back.
- The removed card takes the focus with it; Undo takes it up, so Enter puts the structure back at once.
- The notice is for the last structure removed, and lapses after 10 seconds, but not while the pointer or the focus
  is on it.
- Three new messages (`editor.structureRestored`, `buildLibrary.undoRemove`, `buildLibrary.undoRemoveLabel`) in all
  eight languages, and the user guide's My Structures table says so, in all eight.
- Tests: tests/StructureRemoveUndo.test.js (one click removes it and offers Undo; Undo restores its place, saved time
  and recent use, says so, and only once; Undo is for the last one removed; it lapses, but not while in use);
  tests/BuildLibraryUndoBrowser.test.js (the notice in the pinned header, read out, naming the structure; the focus
  the removed card took goes to Undo, and focus already elsewhere is left alone; Undo asks for it back). Checked in the
  running app at 1366×768 and on an emulated iPhone 13.

## Place keeps what you're holding (unnumbered, 2026-10-28)

**Building: not losing what's in hand.** The other half of finding P2-13 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): **Place** stays highlighted while a
structure is being placed, but pressing it (or `2`) dropped the structure and switched to bricks without a word.

- **Place, or `2`, while something is being placed keeps it in hand** (`toolForPlace()` in
  application/editor-state/ToolId.js, used by ui/views/EditorView.js's tool switch and shortcut): a brick, a structure
  from the library or a placed build. The button still brings the Build Library up to the top of the sidebar. From
  Select, Place turns on Place as before.
- `PLACING_TOOLS` lives beside the tool ids now, shared by the view and application/editorSession/pointerInputMethods.js.
- The user guide's Tools entry says so, in all eight languages.
- Tests: tests/PlaceKeepsHand.test.js (from Select, Place; while placing a brick, a library structure or a placed
  build, nothing changes). Checked in the running app at 1366×768: holding the Cottage, the button and `2` keep it in
  hand; from Select, `2` takes up the Cube.

## A placed build turns only where it fits (unnumbered, 2026-10-28)

**Building: a turn that doesn't run into things.** The follow-up to finding P2-12 of
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): a placed build (Place Structure) was moved
and placed by its turned box, and the gizmo checked a turn, but turning it from its panel's **Rotate ↻ / ↺**, with `R`
in Select, the touch bar's Rotate, the rotate keys or the panel's exact **Rotation °** field was never checked, so it
could turn into the bricks or builds beside it.

- **Every turn of a placed build is checked at the turn it would have**
  (application/editorSession/transformMethods.js#_rotateStructurePlacement(), and application/tools/SelectionTool.js
  for `R`), by its turned box (`placedWorldBounds()`). A turn that would run into something isn't made: the build stays
  as it was, nothing is added to Undo.
- **A blocked turn is said and heard**, as a blocked placement is: `notePlacementBlocked('turn')` plays the blocked sound
  and shows *Something's in the way of that turn. Move it somewhere clearer first.* (`editor.turnBlocked`, new, in
  all eight languages). The panel's exact transform reports `turnBlocked`, so its "Instance updated" doesn't cover the
  message.
- The user guide's placed-build table says so, in all eight languages.
- Tests: tests/PlacedBuildTurn.test.js 21-28 (a quarter turn into a cube is refused, leaves the build and Undo as they
  were and is said; half a turn clears it and turns; the exact Rotation field reports turnBlocked; `R` into the cube
  is refused and said, every time, and turns once the cube is gone).

## The toolbar says Saving… until a save is stored (unnumbered, 2026-10-28)

**Building: trusting Saved.** Found while making the bundled-site test's save-and-reload step reliable: the toolbar said
**Saved** the moment Save or `Ctrl/Cmd+S` was pressed, but the save reaches the browser's storage a moment later
(storage/IndexedDbStorageBackend.js), so a reload in between found the save not yet stored and offered the build back
as unsaved work.

- **Saving…** now shows from the press until the save is stored (`savesInProgress` in ui/components/saveDocument.js,
  shown by ui/components/Toolbar.js), then **Saved**; a save that fails goes back to **● Unsaved changes**, as before.
  It covers both the Save button and `Ctrl/Cmd+S`, and Publish's own save.
- One new message (`toolbar.saving`) in all eight languages.
- Tests: tests/IndexedDbStorageBackend.test.js (a Save counts as in progress until it is stored, and not after it is
  stored or fails). Checked in the running app with storage slowed down: Saving… after Ctrl+S and after the Save
  button, then Saved once stored.

## Shift+drag lays a row (unnumbered, 2026-10-28)

**Building: walls and paths in one stroke.** From "Beyond the fixes" in
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): walls and paths are what people build most,
and each of their bricks took its own click.

- **Placing a brick, Shift+drag lays a row** of it: from where the ghost was when the press began, along x or z,
  whichever way the drag went further, edge to edge by the brick's turned (and tilted) footprint, at the first brick's
  height, so it runs along the ground or along the top of a wall (core/building/BrickRow.js, at most 64 bricks).
- **One ghost for the whole row**, in the brick's colour, turn and tilt (application/tools/PlacementTool.js, shown by
  renderer/CompositionPreviewRenderer.js, which now paints a ghost brick in its own colour when it has one). Red
  when any of its spots is taken.
- **Letting go places it as one undo step** ("Place N Bricks"); blocked, it places nothing and says so, as a blocked
  click does. **Escape** (or a cancelled pointer) drops it. A Shift+click that doesn't move places one brick.
- While the row is drawn the camera holds still (application/editorSession/pointerInputMethods.js), as for the
  selection box: in Place mode Shift+drag lays a row instead of drawing one; in Select it still draws the box.
- The Place hint says so (`editor.placeHint`), and the user guide's *Place tool*, both in all eight languages.
- Not on touch: a finger has no Shift.
- Tests: tests/BrickRow.test.js (the row's positions; Shift+drag lays a row as one undo step in the brick's colour and
  one Undo takes it away; a turned brick steps by its turned footprint; a row across a taken spot is red and places
  nothing; Escape drops it; a Shift+click places one; the session hands Shift+drag to Place with the camera held, and
  Select still draws a box). Checked in the running app at 1366×768: a Shift+drag shows a five-cube ghost row,
  letting go places five cubes, and one Ctrl+Z takes them away.

## Alt-click picks a brick from the build (unnumbered, 2026-10-28)

**Building: more of what's already there.** From "Beyond the fixes" in
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): to place another brick like one in the build,
a builder had to find it in the library, match its colour among the swatches and turn it the same way by hand.

- **Alt-click (Option-click on a Mac) on a brick in the build takes it up**
  (application/editorSession/pointerInputMethods.js#pickFromScene()): its type, colour (none, when it has its own),
  turn and tilt become what Place places next, and Place comes on, from Select or while placing. It reaches no tool,
  so it never selects or places; on empty ground it picks nothing. Only a plain left Alt-click picks.
- The turn and tilt reach the Place tool through `PlacementTool#setOrientation()`, by way of
  `ToolManager#activeToolInstance`; the brick under the pointer through `InputDispatcher#pickBrickAt()`.
- **It says so**: *Picked up Plate 2x4 from your build: click to place another.* (`editor.brickPicked`, new, in all
  eight languages, on the new `EditorEvent.BRICK_PICKED`), and the holding chip and the Build Library show the brick
  and its colour.
- **The Build Library now follows a colour chosen anywhere** (`PaletteUseCase#onActiveColorChanged()`): its Color box
  and swatches showed only colours chosen in the library, so a picked brick's colour, or a starter job's, never
  showed there.
- The user guide's *Place tool* says so, in all eight languages.
- Not on touch yet: a long press to pick is left for later.
- Tests: tests/PickFromScene.test.js (from Select, Alt-click takes up the brick's type, colour, turn and tilt with
  Place on, says so, and reaches no tool; the next click places a copy, turned and coloured; a brick in its own colour
  leaves no colour chosen; empty ground picks nothing; Ctrl+Alt or another button doesn't pick);
  tests/BuildLibraryKeyboardBrowser.test.js (the Color box follows a colour set elsewhere). Checked in the running app
  at 1366×768: a red Plate 2x4 Alt-clicked from Select turns Place on with the chip showing it and its red dot, the
  message names it, and the next click places another.

## Keys 3 to 9 choose a recent brick (unnumbered, 2026-10-28)

**Building: the bricks in use, a key away.** From "Beyond the fixes" in
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): switching between the few bricks a build is
made of meant going back to the Build Library each time.

- **The number keys 3 to 9 each hold a brick chosen lately**, like a hotbar (core/building/BrickSlots.js): the first
  brick chosen takes 3, the next 4, and so on. A brick keeps its key while it is in use, so the fingers learn where
  it is; once all seven are held, a new brick takes the key of the one used longest ago. Any way of choosing a
  brick counts: a tile, Alt-click, a starter job.
- **Pressing a key chooses its brick, with Place on** (ui/views/EditorView.js), from Select or while placing; an empty
  key, or a key typed into a text field, does nothing.
- **The key shows in the corner of the brick's tile** in the Build Library (`aria-keyshortcuts` too), and the Keyboard
  Shortcuts overlay lists 3–9.
- **Kept on this device** (application/settings/RecentBricksStore.js, `editor-recent-bricks`), like the build info's
  fold; a failed save keeps them until the Editor closes.
- Two new messages (`buildLibrary.brickKey`, `shortcuts.view.recentBrick`) in all eight languages; the user guide's
  *Place tool* and the Controls Reference say so, in all eight.
- Tests: tests/RecentBrickKeys.test.js (keys fill in order and stay put; an eighth brick takes the key used longest
  ago; kept on the device; anything odd read back is made safe; a failed save still keeps them);
  tests/BuildLibraryKeyboardBrowser.test.js (a brick's tile shows its key, and says so to a screen reader). Checked in
  the running app at 1366×768: three bricks chosen take 3, 4 and 5, shown on their tiles; from Select, 5 and 4 choose
  them with Place on; an empty key does nothing; the keys are still there after a reload.

## A long press picks a brick on a touch screen (unnumbered, 2026-10-28)

**Building: the same pick, by finger.** The touch half of "Pick from the scene" in
[the Editor placement audit](../reviews/EditorPlacementUX-2026-10-27.md): Alt-click picks a brick from the build, but a
finger has no Alt.

- **A finger held still on a brick for half a second picks it up** (`LONG_PRESS_MS` in
  application/editorSession/pointerInputMethods.js), as Alt-click does: its type, colour, turn and tilt, with Place on,
  from Select or while placing. Picked, the lift is no tap, so nothing is selected or placed; the phone gives a short
  buzz where it can (`navigator.vibrate`).
- **Everything else stays as it was:** a quick tap is a tap, a drag still turns the camera, a second finger still
  pinches, and a finger held on empty ground picks nothing and its lift is still a tap.
- The Editor's 3D view no longer selects text or opens the system's press-and-hold menu (`-webkit-touch-callout`,
  `user-select` on `.viewport`, css/main/touch-and-compact.css).
- On a touch screen the message says to tap (`editor.touchBrickPicked`, new, in all eight languages), and the user
  guide's *Place tool* says so, in all eight.
- Tests: tests/PickFromScene.test.js 14-20 (a finger down starts the hold; held, it picks the brick with Place on and
  its lift is no tap; a quick tap is a tap; a drag or a second finger calls the hold off; held on empty ground it
  picks nothing and the lift is still a tap). Checked in the running app on an emulated iPhone 13: a long press on
  the cube picks it up (the chip names it and the message shows); one on empty ground does nothing.

## Look-alikes line up builds laid in rows; voice can't get stuck (unnumbered, 2026-10-28)

**Credit, and voice that answers.** Findings 1 and 7 of
[the AI/ML audit](../reviews/AIML-2026-10-28.md): an exact copy of a wall or a floor wasn't always pointed out, and a
command Whisper got stuck on kept voice busy until it ended.

- **A copy of a build laid in rows is lined up exactly** (core/catalog/BuildSimilarity.js): bricks vote for the
  offset by place, spread over each build, and the offsets that line up the builds' lowest and highest corners are
  tried too. An exact copy of a 20 × 20 floor scored 0.55 against itself, below the 0.6 bar, and a 40 × 10 wall
  0.67; both now score 1, whatever order the bricks were placed in, so Publish's "how much is the same" is right.
  scripts/evaluate-ready-made-detection.mjs prints the same report before and after.
- **Whisper writes at most 48 tokens for a command** (`MAX_SPOKEN_TOKENS`, application/voice/SpeechRuntime.js), not
  448: an 11-second clip it repeated itself over took 20 s, and now 5 s. Short commands are heard the same.
- **A transcription still going after 30 seconds is given up** (`TRANSCRIBE_TIMEOUT_MS`,
  application/voice/SpeechWorkerClient.js): its worker is ended, the panel says it took too long
  (`voice.timeout`, new, in all eight languages), and the next press starts again with the model from the cache.
- **Turning voice off while it works lets go of what it hears afterwards** (ui/voice/useVoiceCommands.js), rather
  than showing or doing it.
- Tests: tests/BuildSimilarity.test.js 6a-6d (a wall and two floors alike to themselves, and to a copy turned, moved
  or placed in another order; a floor less a row lined up on the side it kept); tests/VoiceBuilding.test.js (the
  cap is passed to Whisper; a stuck transcription fails as `timeout` and ends its worker, and the next request starts
  a new one; the panel says so and listens again; a result after turning off is let go). Checked in Chromium with
  the pinned whisper-tiny and engine: loaded and transcribed through the real worker, and a fast-read paragraph that
  sent it into a loop took 5.2 s capped against 20.3 s uncapped, with six spoken commands transcribed the same
  either way.

## Look-alikes find extended and mirrored copies, and leave plain builds alone (unnumbered, 2026-10-28)

**Credit that's fair both ways.** Findings 3 and 4 of [the AI/ML audit](../reviews/AIML-2026-10-28.md): a copy
with a garden added, or a mirrored copy, wasn't pointed out, while two plain boxes of cubes, or two tiny homes for
the same challenge, were, and the 🔔 tells a real person so.

- **Mirrored copies are lined up** (core/catalog/BuildSimilarity.js): eight orientations, not four; a mirrored
  line-up wins only when it meets more, so a symmetric build is never called mirrored.
- **A copy with more of its own is pointed out** when 85% of the smaller build stands in the larger
  (`CONTAINED_BUILD_THRESHOLD`), as well as at 60% the same. SimilarBuildFinder skips a build only when neither
  could be reached (`couldBeSimilar()`), and lists the strongest first.
- **What two builds share must say something:** at least 20 bricks of at least four kinds (`MIN_SHARED_KINDS`).
  Walls, floors and blocks of one or two kinds, and the walls and roof two tiny homes share, aren't pointed out.
  Every Build Library structure and example build of 20 bricks or more has five kinds or more.
- **Publish and the lists say which it was:** "86% the same", "100% of its bricks are in yours", "90% of your bricks
  are in it", and ", mirrored" (`lookAlikeShare()`; six new messages and a changed `similarEarlier.detail`, in all
  eight languages). The user guide's *When your build looks like someone else's* says so, in all eight.
- **Measured:** scripts/evaluate-look-alikes.mjs (new, about two minutes) compares the bars on builds made apart and
  on copies; the generators it shares with scripts/evaluate-ready-made-detection.mjs moved to
  scripts/lookAlikeBuilds.mjs. False hints: plain boxes 34% → 0%, walls and floors 6% → 0%, same-challenge tiny homes
  17% → 1%. Copies found: with 70% more of their own 0% → 99%, mirrored 46% → 99%; exact 100% → 99%, 20% changed
  95% → 88%, and a 70% part of a build 100% → 85% (the price of four kinds; three kinds kept them but pointed out
  tiny homes one time in twelve). Exact copies of plain builds are no longer pointed out, by design.
- Tests: tests/BuildSimilarity.test.js 12a-12l and 13a-13i (mirrored, extended and partial copies and what is said
  of them; plain walls and a three-kind build not pointed out; the bars can be changed; couldBeSimilar() never rules
  out a match); tests/SimilarBuildFinder.test.js and tests/LookAlikeBuildNotifier.test.js (their cottages gain a
  window, since walls and a door alone are now too plain); tests/SimilarBuildPublishBrowser.test.js (a contained,
  mirrored match reads "100% of its bricks are in yours, mirrored").

## A copy can't come first by its date alone (unnumbered, 2026-10-28)

**Credit that a date can't take.** Finding 2 of [the AI/ML audit](../reviews/AIML-2026-10-28.md): the look-alike
hints decided which build came first by the date each was signed with, which its builder sets. A copy signed with an
earlier date was listed on the original's page as **published earlier**, and its builder never heard of it.

- **Dates are backed by when this device first saw each build** (core/publication/PublicationOrder.js): a build seen
  here by the time the other's date is before it; one only dated earlier, first seen here later, is
  `datedBefore`; one dated later that this device saw first is `seenBefore`. Unsure orders are told as they are,
  never settled one way, so an older build found late isn't called a copy either.
- **First-seen times** (application/publication/PublicationFirstSeenLog.js, new, `publication-first-seen:entries`):
  earliest wins, from every Publication admitted, the ones rebuilt at startup and the admission log's
  `admittedAt` kept before; a build published here was seen when published. At most 5000, the latest seen let go
  first. docs/Privacy.md lists it.
- **What changes for players:** a build's page lists a build only dated earlier as "dated … by its builder, first
  seen here …", and the original as "seen here before this one" on the copy's page; the builder's own Explore card
  counts a copy dated before theirs among the later look-alikes; the 🔔 tells of it: "… published a build dated
  before yours that looks like it"; and Publish never asks a builder to credit a copy only dated before their build.
  The 🔔 also says how much of yours is in a copy with more of its own ("100% of your "Cottage" is in …"). Seven new
  messages in all eight languages; the user guide's *Similar builds published earlier* says so, in all eight.
- Anchors aren't used: `anchoredAt` is the anchoring system's report until a proof verifier checks it.
- Tests: tests/PublicationOrder.test.js and tests/PublicationFirstSeenLog.test.js (new);
  tests/SimilarBuildFinder.test.js 35-41 (a copy only dated earlier, on the original's page and card; the original
  seen first on the copy's page; Publish leaves the copy out; no first-seen times keep the signed dates);
  tests/LookAlikeBuildNotifier.test.js 38-42 (a backdated copy notifies, as dated before hers, where taken at its date
  it said nothing; a copy with more of its own says how much of hers is in it); tests/PublicationLinkViewBrowser.test.js
  (the dated wording).

## Voice building, measured in every language (unnumbered, 2026-10-28)

**Voice that says what it can do.** Finding 6 of [the AI/ML audit](../reviews/AIML-2026-10-28.md): voice was offered
in eight languages on Whisper tiny, with one run of a synthesized English voice behind it.

- **Measured:** scripts/evaluate-voice-commands.mjs (new) hears recordings of scripts/voiceCommandPhrases.mjs's
  eighteen phrases (new; eight languages) in Chromium as the app does, reads them as the app does
  (core/voice/EditorVoiceCommand.js, new, taken out of EditorView), and says per language, speaker and phrase what
  was right, did nothing or did something else. scripts/synthesize-voice-corpus.mjs (new) speaks them with Piper
  voices and espeak-ng into voice-corpus/ (ignored by Git), where people's recordings go too; `--save-heard` and
  `--heard` re-read without hearing again. docs/Translating.md's *Voice building* says how to record and measure.
- **What it found**, on 576 synthetic recordings (32 speakers), Whisper tiny: English 68% right (78–89% with
  natural-sounding voices); German 26%, Spanish 38%, French 39%, Indonesian 36%, Japanese 32%, Korean 31%,
  Portuguese 29%, mostly by doing nothing; 2% wrong. Whisper base: 49% overall (English 93%, others 31–53%), 0.3%
  wrong, at 4.3 s a command instead of 2.1 s and about 105 MB instead of 70 MB.
- **Spoken commands act on the selection only when they say so** ("paint this red"): most wrong actions were a
  misheard part name falling back on the selection ("Apague as árvores" heard as "Apagas, avulis" deleted it).
  PlainCommand's selection target says whether it was said; the palette is unchanged. Wrong actions 14 → 9 of 576,
  none of which changes the build.
- **Voice says it hears English best**, in the first ask, in every other language (core/voice/Transcript.js
  `VOICE_HEARS_WELL`; `voice.languageNote`, new, in all eight languages); the user guide's *Speak a command* says both,
  in all eight.
- **Indonesian:** "Cat atapnya merah" (paint the roof red) painted the selection: the part words gain their -nya
  forms, found by tests/VoicePhrases.test.js (new), which checks every phrase, typed, in every language.
- Tests: tests/VoicePhrases.test.js, tests/VoicePanelBrowser.test.js (new).

## Voice hears with Whisper base (unnumbered, 2026-10-28)

**Voice that hears more.** Whisper base, measured with scripts/evaluate-voice-commands.mjs on the 576 synthetic
recordings: 49% of commands right where Whisper tiny heard 37% (English 93% from 68%; German 31%, Spanish 53%,
French 43%, Indonesian 44%, Japanese 49%, Korean 42%, Portuguese 38%), and 2 wrong actions in 576, at about 4.3 s a
command instead of 2.1 s.

- **The model is `onnx-community/whisper-base`**, pinned at one commit with every file's SHA-256
  (application/voice/SpeechModelPins.js, which now names the model, written by scripts/pin-speech-model.mjs, which
  also writes the files' size, `SPEECH_MODEL_BYTES`). Checked end to end in Chromium through the pinned path.
- **Turning voice on downloads about 107 MB, not 70** (`SPEECH_DOWNLOAD_BYTES`, from the engine's and the model's
  sizes); the progress shows the engine as its share of that (`SPEECH_ENGINE_SHARE`).
- **Voice turned on before asks again** before downloading the new model: `forkbuild.voice.enabled` names the model it
  was turned on for, so the 'yes' kept for Whisper tiny no longer counts.
- **Whisper tiny's files are deleted** from the browser when voice loads (`PinnedModelFiles#forgetOthers()`): another
  model's, or this one's at another commit.
- **A stuck transcription is given up after 45 s, not 30**, since a command takes about twice as long.
- The user guide (*Speak a command*, *Privacy*) says 107 MB and Whisper base, in all eight languages; English is still
  the one language voice says it hears well (`VOICE_HEARS_WELL`).
- Tests: tests/VoiceBuilding.test.js (the model; the download is the engine and the pinned files; voice turned on for
  Whisper tiny asks again); tests/PinnedSpeechModel.test.js 13a-13b (an earlier model's files are deleted, the pinned
  ones stay).

## Searches measured, voice's smaller gaps closed (unnumbered, 2026-10-28)

**Help, the palette and the Build Library, measured in a player's own words.** tests/SearchRelevance.test.js (new)
asks each search what a player would, in all eight languages, and holds each language at what it scores now:

- **Help:** 21 questions with the guide sections that answer them, one answer key for every language (the translated
  guides have the same sections in the same order). In the first two answers: en 18, de 17, es 15, fr 16, id 16,
  ja 15, ko 15, pt-BR 18. "How do I remix" and "change my avatar" miss everywhere: their topic word is in more than a
  sixth of the guide, so the search leaves it out.
- **The palette:** 18 plain commands, three not commands, never read as something else. Every language reads all 18,
  with the words they found missing added: *highlight* (es, fr, id, pt-BR), everyday Brazilian *tira*, *escolhe* and
  *pedras* ("apaga as pedras" deleted the selection), and Korean colour stems and 짙은 회색 (read as grey before).
- **The Build Library:** 16 things described, right when found among five or fewer: 14–16 in each language, with
  wine and meals added to the Barrel's and the Table's words in all eight.

**Voice.**

- **Voice asks again** before downloading when the browser has let the speech model go (`SpeechRuntime#downloaded()`),
  rather than starting an 80 MB download unasked.
- **The download's progress never moves back:** it is measured against the pinned model's size.
- **Remove while the model loads wins** over the load.
- The engine stays `onnxruntime-web@1.31.0-dev.20260914`: transformers.js 4.3.2 is still built with it.
- Tests: tests/SearchRelevance.test.js (new); tests/VoiceBuilding.test.js (asked again when evicted, progress that
  never moves back, Remove during a load).

## Look-alikes compared likeliest first (unnumbered, 2026-10-28)

**An older original is found however many builds this device knows.** Look-alikes were looked for among the 300
newest builds, so original work, usually older than its copies, was the first to be missed.

- **Each build's counts are kept** (application/publication/BuildKindIndex.js, new): how many bricks it has, and of
  each kind, by content hash, at most 2000, on this device only (docs/Privacy.md, in all eight languages).
- **Builds are ranked by how alike they could be** (core/catalog/BuildSimilarity.js `alikeAtMost()`, new), and those
  that can't match are left out unread; the likeliest are compared first, then builds not yet counted, newest first.
- **Builds a look didn't reach are counted when the browser is idle**, one at a time, so the next look ranks them too.
- Tests: tests/BuildKindIndex.test.js (new); tests/SimilarBuildFinder.test.js 42-47 (an original older than 400
  builds unlike it); tests/BuildSimilarity.test.js 13j-13l.

## Chat refusals read again (unnumbered, 2026-10-29)

**An empty or too-long chat message is refused with a message the player can read.** Sending one threw an internal
error instead, both live and queued: the local message in `ChatUseCase#sendMessage()` and `#sendOrQueue()` was named
`message`, which hid the imported `message()` the refusals use. Found by CodeQL's code-quality scan.

- Tests: tests/PeerChat.test.js F2 (both refusals, live and queued).

## The Editor's features where you need them (unnumbered, 2026-10-29)

**Building: editing what you placed.** The four P1 findings of
[the Editor usability review](../reviews/EditorUsability-2026-10-29.md): once bricks were placed, the screen pointed
builders at the wrong controls.

- **A selection brings its card into view** (P1-1). Place scrolls the sidebar to the Build Library, and nothing
  scrolled it back, so with bricks selected at 1366×768 the Selection card sat at y = −258 to 142 px. Now a new
  selection, or **Select**, brings the card to the top of the sidebar's scroll when its top is out of view
  (ui/views/editorView/sidebarScroll.js, `bringToTop()`, shared with Place's scroll to the library).
- **Recolouring shows what it does** (P1-2). The Selection card's row is **Paint selected**; its colour input opens
  on the bricks' colour and the village colour they are is marked (`EditorSession#getSelectionSummary()` carries
  `color`, the colour they share or null). The library's row is **Color for new bricks**, and steps aside while
  bricks are selected (BuildLibraryPanel's `selectionActive`), so the colours in view are the ones that paint them.
  A selected brick is outlined rather than washed blue: its highlight lights its edges brightly and its faces only
  a little (`brickEdgeNearness()` in renderer/BrickSurfaceMaterial.js, used by renderer/BrickInstanceRegistry.js),
  so painted Roof red it reads red, not violet. World View's selection gets the same outline.
- **Undo and Redo in the toolbar** (P1-3), first in the row on a screen with a mouse (a touch screen has them in
  its touch bar): the registry's `history.undo` and `history.redo`, titled with the step (*Undo Recolor 5 Bricks
  (Ctrl/Cmd+Z)*) or why not (ui/views/editorView/historyButtons.js).
- **Dragging a selected brick moves it** (P1-4), as a placed build already moved: a plain left press on a brick of
  the selection arms the gizmo's free (centre) drag (`TransformGizmoController#onSelectionPointerDown()`), so it is
  snapped, checked for collisions and one undo step. It moves only past the 6 px click threshold; released before,
  it is the click it was. A drag anywhere else still turns the camera. The selection's hint says so, and on a
  touch screen names the arrows and Rotate instead, since a finger's drag turns the camera.
- **A way back from a lost view** (P1-4): **See the Whole Build** (`camera.wholeBuild`, key Home, found in the
  palette by "camera") frames the build, or the starting view while it's empty (`EditorSession#showWholeBuild()`),
  as **⌂ Whole build** at the top left of the view does. The Editor's camera stops about 9° above the ground
  (`EDITOR_MAX_POLAR_ANGLE`), where one 95 px drag used to lay it level with the ground. The Shortcuts overlay lists
  Home once, under Interface.
- The new and changed messages are in all eight languages, and the user guide (*The Editor*, *Controls Reference*)
  says all this in all eight; the guide's Editor pictures are retaken.
- Tests: tests/EditorUsability.test.js (new: the selection's colour, Undo and Redo's titles, See the Whole Build,
  which presses drag the selection and which stay clicks, the real gizmo controller's drag from a press on the
  selection); tests/EditorUsabilityBrowser.test.js (new: the card brought into view, Paint selected, the library's
  colour stepping aside, Home in the overlay). Checked in the running app at 1366×768: a drag on a selected brick
  moved it from X 4, Z 5 to X 2, Z 3 in one undo step, a 2 px wobble stayed a click, and a drag on the ground turned
  the camera.

## The Editor's smaller frictions (unnumbered, 2026-10-29)

**Building: finding and finishing the everyday edits.** The P2 findings of
[the Editor usability review](../reviews/EditorUsability-2026-10-29.md).

- **The Command Palette finds what the toolbar and the view do** (P2-5): Save, Publish, New Build, Export, 3D Model,
  Import, Switch to Select and Switch to Place, Sound on/off, See Inside, Keyboard Shortcuts and Paint Selected are
  registry actions now (`viewAction()` in application/editor/EditorActionRegistry.js, the view's hooks in
  ui/views/EditorView.js's `actionUi`). Their keys stay with the Editor's own keydown handler (`keys: null`), so none is
  handled twice. An action can carry keywords, the other words people use for it, in each language (*colour* and
  *paint* find Paint Selected, *music* and *mute* Sound, *camera*, *zoom* and *home* See the Whole Build), and matches
  are ranked: a label word starting with what was typed, then a keyword that is it, then one starting with it, then the
  rest (`EditorActionRegistry.matchRank()`). The tools are named Switch to Select and Switch to Place, since "Select
  Tool" sounds too much like "select all" for voice commands to tell apart.
- **The Shortcuts overlay lists the selection gestures** under **Selecting** (click, Shift+click, Ctrl/Cmd+click,
  Shift+drag in Select, Ctrl/Cmd+Shift+drag, dragging a selected brick); Shift+drag in Place says so, the placing keys
  are under **Placing**, and Select, Place, Save and Sound come from the registry, each listed once. Its last line
  says what the palette does now.
- **A group is named as it is made** (P2-6): **New group** opens a field with a name suggested (*Group 1*, or the next
  one free), Enter or **Make group** makes it, and the new group is selected. **Rename group**, a double-click on a
  group's name and the palette's Rename Group open the same field, in place of the browser's own prompt; Escape lets
  it be.
- **More room on a phone** (P2-7): in the Editor the site header is one row (the logo without its name), so the view
  starts at y = 114 px, from 162 on a 390×664 phone; Tools opens as a sheet over the lower half of the view, with the
  Selection card first, so what is selected stays in sight; and **⌨ Shortcuts** is gone where there is no keyboard.
- **Smaller things** (P2-8): a build never saved says **Not saved yet** rather than **Saved**; the Selection card has a
  **Move** row, a step each way, as the arrow keys and Page Up/Down; and **Rotate ↻ / ↺** are **Turn right ↻** and
  **Turn left ↺**, on a placed build's card too.
- All in eight languages, the user guide's *The Editor* and *Controls Reference* too. The guide's Help search keeps its
  answers in every language: the Portuguese guide gives *colorir* as the palette's example, since *cor* there cost the
  colour question its section.
- Tests: tests/EditorUsabilityP2.test.js (new: the palette's finds, in English, German, French, Japanese and
  Portuguese; each view action runs its hook and is off without it; the keys stay with the view; Create and Rename
  Group open the field); tests/EditorUsabilityP2Browser.test.js (new: naming and renaming a group, the Move row and
  Turn buttons, the overlay's Selecting rows and every key once, Not saved yet then Saved); tests/EditorActions.test.js
  and tests/I18nMessageKeys.test.js (Rename Group opens the field); tests/EditorSidebarLayoutBrowser.test.js and
  tests/KeyboardShortcutsOverlayBrowser.test.js (the new labels).

## A camera drag keeps the selection (unnumbered, 2026-10-29)

**Building: looking round what you selected.** Left open by [the Editor usability
review](../reviews/EditorUsability-2026-10-29.md)'s fixes: in Select, a mouse press reached SelectionTool the moment
the button went down, so every drag that turned or panned the camera from empty ground cleared the selection, and one
that began on another brick selected that brick instead. With dragging a selected brick now moving it, turning the
camera round a selection is the everyday way to see where it goes.

- **In Select, a mouse or pen press reaches the tool only once it is released as a click** (left button, moved under
  6 px), the rule placing and touch already follow (application/editorSession/pointerInputMethods.js, `_selectPress`).
  A click selects, Shift- and Ctrl-clicks add and toggle, and a click on empty ground clears, as before; a drag with
  any button turns or pans the camera and changes nothing; a right click selects nothing.
- **The placed build already selected still drags at once**: a left press on it reaches SelectionTool straight away
  (`_pressesSelectedPlacement()`, with `InputDispatcher#pickPlacementAt()`, new). The selection's own drag, gizmo
  handles, Alt-click, Shift+drag boxes and rows are unchanged.
- The user guide (*Selecting bricks*, the Controls Reference's selection table) says so, in all eight languages.
- Tests: tests/CameraDragKeepsSelection.test.js (new: the real SelectionTool behind the real InputDispatcher; a drag
  from the ground or from another brick, with either button, keeps the selection; clicks select, add and clear; the
  selected placed build still takes its press at once); tests/EditorTouchTap.test.js (mouse in Select acts on a
  click). Checked in the running app at 1366×768: a brick stayed selected through an orbit from the ground, an orbit
  from the brick beside it and a pan, and a click on the ground cleared it.

## Release 1.6.0 (unnumbered, 2026-10-29)

**Version 1.6.0 is released** (the owner's yes, 2026-10-29: "let's release 1.6 now", after
[the product-direction audit](../reviews/ProductDirection-2026-10-29.md)'s finding 1). Everything since 1.5.0 ships
under its own version number: 1.6, "First publish" (docs/NowNextLater.md), its fixes riding along, and the Editor work
of 2026-10-27 to 2026-10-29. It is a minor release: it adds features (Publish in one sheet, Try it now's job in four
steps, a first walk in daylight with a clearing round every build, rows, picking a brick, recent-brick keys, dragging a
selection, a call that goes with you, Say, My Builds, Signed Records), switches voice building to Whisper base, and
fixes what the entries above name, with no security fix. `PROTOCOL_VERSION` is unchanged; peers gain one additive
message, a signed Say line on `forkbuild:avatar-say`. The weekly challenge's themes are unchanged from 1.5.0.

- `package.json`, `package-lock.json` and `core/app/version.js` say 1.6.0; so does the Game Jolt guide's version
  number.
- `docs/ReleaseNotes-1.6.md` is new: what's new, changed and fixed, privacy (Say, the look-alikes' two records on the
  device, Whisper base, recent bricks), upgrading from 1.5.0, and known limitations, leading with the seasons that
  don't yet follow the challenge week before the winter-cabin week of 16 November 2026. `docs/ReleaseNotes-1.5.md`
  points to it, and the README names 1.6.0, links all seven and lists the new Editor gestures.
- docs/Privacy.md says what a Say line sends, and to whom; it was missing since "Say something while you walk
  together".
- docs/NowNextLater.md: 1.6 leaves **Now**, the written playtest moves up into it, and Next is the launch channel and
  a week of 1.6's counts.
- Pillar served: building feels joyful, by getting 1.6's first-publish work in front of players. Which first step it
  should move: `/e/editor-edit` → `/e/publish-*`, and the median of `/e/publish-placed-…`, read over the first full
  week after release.
- Not done: seasons on the challenge week (Later) didn't ride along; the release notes name the winter-cabin week as
  a known limitation.

## The seasons follow the challenge week, and Release 1.6.1 (unnumbered, 2026-10-29)

**A seasonal theme is shown in its season** (the owner's yes, 2026-10-29: "please make the seasons follow the next
challenge week, and for weeks whose theme has no season, keep today's rotating clock as usual"; decided on 2026-10-22,
docs/Pillars.md, "One clock that matters: the week"; [the product-direction audit](../reviews/ProductDirection-2026-10-29.md),
finding 5). Pillar served: your work is yours, and lives in a world, and the challenge's reason to build together:
the winter cabin's entries stand in the snow. How a player notices: the week of 16 November 2026 is winter all week,
for everyone, where the turning seasons showed winter a quarter of the time (25.4% of that week, measured minute by
minute). Which target it should move: `/e/plaza-visit` per `/e/challenge-join`, in the seasonal weeks against the
others.

- **A week's season holds the world** (core/nature/Season.js): `heldWeekAt()` says when the challenge week at a
  moment (core/challenge/BuildChallenge.js#challengeAt()) belongs to a season, kept for the last week asked, and
  `yearSecondsAt()` is the world's clock for everything seasonal. In such a week it goes from the season's
  `HELD_FROM_DAY` (2) to `HELD_TO_DAY` (6) and back, a season's length there and back, from the week's Monday, so the
  land changes as fast as the year turns, with no jump, and never shows the next season's edge. Every other week,
  remix weeks too, it is the year's own turn, as before. `yearDayAt()`, and through it the look, the sky, nightfall
  (core/nature/Nightfall.js) and the lakes' ice, follow it; so does `snowShareAt()`.
- **The weather keeps the same season** (core/nature/Weather.js): `spellSeason()` is the season at the spell's start
  (a week starts on a spell's start), and the snow that lies is followed from the week's Monday in a week holding
  winter, none in a week holding another season, and from the latest winter otherwise. Followed cold from a Monday it
  takes about 26 ms once, then moves on from where it was.
- **The lakes are frozen hard all through winter's week**, days 2 to 6 lying inside the ice's days 2 to 7, and open in
  the other held weeks; everyone agrees, so walking on the ice stays the same for every peer.
- **The challenge page** (ui/components/challenge/challengeText.js, `challengeSeasonHint(challenge, now)`): while a
  seasonal week runs, it says the world is in that season for everyone (`challenge.seasonNow.*`, four new messages);
  for one before or after, it still suggests **Season**. World View's Season hint (`worldView.seasonHint`) says a
  seasonal week stays in its season. All in eight languages.
- **Season** in World View still keeps one season on a device, whatever the week.
- The user guide: *Seasonal themes* (04-PublishingAndForking), in all eight languages, and *Seasons*
  (03-WorldView), in English; the seven translations of 03 were already marked out of date and stay so.
  docs/Pillars.md says it is built; it leaves Later in docs/NowNextLater.md.
- **Version 1.6.1**: `package.json`, `package-lock.json`, `core/app/version.js` and the Game Jolt guide; the release
  notes' "1.6.1" section (update before 16 November 2026: a copy older than 1.6.1 turns the seasons through the winter
  cabin's week); the README.
- Tests: tests/Seasons.test.js (each season's first held week: that season all week, land and look, between days 2
  and 6 and back with no jump; winter's week all snow, lying, with every weather spell a winter one and the lakes
  frozen; the other held weeks with no snow and open lakes; the weeks either side and a remix week turning through all
  four seasons on the year's own clock; held from Monday 00:00 UTC to the next; the turning year's tests kept in a
  week with no season), tests/ChallengeSeasonHint.test.js (new: the line during, before and after a seasonal week,
  and none for a theme without a season).
- Not done: Monday changes the season, the sky and any lying snow at once, rather than easing over; a peer on an older
  copy sees the turning seasons through a held week.

## The filter's answers, checked; a playtest kit; the README leads with the game (unnumbered, 2026-10-29)

**Three no-code items from [the product-direction audit](../reviews/ProductDirection-2026-10-29.md)** (the owner's
yes, 2026-10-29: "Please start with 1 and 4 now"): the kit for **Now**'s playtest (docs/NowNextLater.md), and
findings 2 and 8.

**The filter.**
1. **Pillar:** none directly; it's how the project decides. A player notices it only through what gets built next:
   the playtest's top three fixes, and entries that say what they should move.
2. **First ten minutes:** no change in the app. The README, which GitHub visitors read first, now opens with the
   game, the path a newcomer takes and the three pillars.
3. **Building first:** yes. Nothing here is a feature; it gets the playtest of the building path ready.
4. **Counts:** none yet. 1.6's first full week of counts ends around 5 November; the playtest will say why newcomers
   stop where those counts say they do.

- **A playtest kit** (docs/playtests/README.md and TEMPLATE.md, new): who plays (five people who play building
  games, two on their own phone), a fresh private window on the official site, the one thing said to them, what
  counts as a stall (a hesitation, a wrong turn, a question, a surprise, giving up, and a blocker after two minutes),
  the path to time from Home to Share (the same steps the counts follow), four questions afterwards, and how the
  stalls rank into the top three fixes that join **Now**. Players stay anonymous, and recordings stay out of the
  repository.
- **The filter's answers, checked** (tests/RoadmapFilter.test.js, new): from this entry on, every roadmap entry
  answers the four questions in a numbered list, **Pillar**, **First ten minutes**, **Building first** and
  **Counts**, each with something after it; the test names the entry and what it lacks. docs/Roadmap.md's "Adding
  an entry" shows the list. Entries before this one are left as they were written.
- **The owner's yes doesn't answer question 4** (docs/Pillars.md, "The filter"): it lets work off the newcomer's
  path start, and the entry still names what it should move and what the counts say, or "none yet". The audit asked
  which way this goes; this writes down the way it recommended, and the owner can change it here.
- **The README leads with the game**: the fantasy, what it is in a paragraph, the four steps from **Try it now** to a
  shared link, and the three pillars, then the version. The features keep their text, with **Remixing and sharing**
  and **Friends** in a player's words; the networks, the identity's cryptography, the peer connections and the
  Experimental list move to a new section, **How your work stays yours**, before Quick Start. "Publications page"
  there is now **Signed Records**, the page's name since 2026-10-23.
- Tests: tests/RoadmapFilter.test.js (the check on made-up entries: four answers pass, a missing or empty one is
  named, answers written in passing are not ones; and every entry from this one on).
- Not done: the playtest itself, which needs five people.

## The village is the way in, and Welcome back (unnumbered, 2026-10-29)

**Two changes on Home, one at each end of a builder's first weeks** (the owner's yes, 2026-10-29: "You mentioned
about `Fix the top of the funnel` and `Look after the returning builder`. Can you please design and implement those
features?"): the turning village opens **Try it now**, and a device with a saved build is welcomed back to it.

**The filter.**
1. **Pillar:** building. A newcomer notices that the turning village, the biggest thing on Home's first screen, is a
   way into a house to finish; a returning builder notices that Home opens on the build they left, one click from
   the Editor.
2. **First ten minutes:** no harder. Home keeps its three ways in; the village is a fourth way to the first, with a
   label that says so. A newcomer never sees Welcome back: it needs a saved build on the device.
3. **Building first:** yes. Both lead into the Editor: one to a first build, the other back to a build in progress.
4. **Counts:** `/e/editor-open` against the daily count `/`. In the week of 26 October, 16 of 42 daily visits opened
   the Editor (38%), so 62% never pressed anything; Home's first screen is where the most visitors stop. Screenshots
   at 1366×768 and 390×844 show **Try it now** above the fold on both, so the button isn't hidden; the turning
   village beside it did nothing when clicked. For returning builders: on 27 October `/e/second-build` arrived
   for the first time, from a builder whose first build was published on 19 October, so builders do come back.
   `/e/keep-building` (new) counts how many go back to a build from Home.

- **The village is the way in** (ui/views/HomeView.js, css/main/home.css): the showcase is a link to the same
  House as **Try it now** (`/editor?start=village:house&job=roof`), so it counts as `/e/starter-open` and
  `/e/editor-open` like the button. A **▶ Start building** label sits on it, visible without a hover since phones
  have none, and the link is named for screen readers (`homeView.showcaseStart`).
- **Welcome back** (ui/components/home/WelcomeBack.js, application/home/WelcomeBack.js, new): above the hero, for a
  device whose saved documents' manifest holds a build. **Keep building "‹title›"** opens the build changed last
  (`/editor?load=…`), saying when it was changed (today, yesterday, N days ago). Until this device has published a
  build, the card says the build is saved here and asks to publish it, so others can walk inside it; afterwards it
  says how many builds were published. **Join this week's challenge: ‹theme›** goes where the challenge card's Join
  goes, while the week runs and until a build of this device's published since Monday carries the week's tag (only
  those builds' snapshots are read). **My Builds** opens the builder page once there is a name. Loaded after Home
  renders, as Your stamps is, and shown as soon as the saved builds are read, so the hero doesn't jump down while
  the snapshots are checked; the challenge link joins it after. Everything is read from this device's own records
  and nothing new is stored.
- **One new count**, `/e/keep-building`: **Keep building** pressed on Welcome back, at most once each time
  ForkBuild is opened, under the visitor count's own rules and setting (core/app/VisitorCount.js,
  `FunnelEvent.KEEP_BUILDING`; FunnelEventCounter#keptBuilding()). docs/Privacy.md and its seven translations list
  it; docs/launch/README.md says how to read it.
- Eleven new messages (`homeView.showcaseStart`, `homeView.showcaseStartChip`, `welcomeBack.*`) in eight languages.
  The user guide's *Opening ForkBuild* (01-GettingStarted) describes both, in all eight languages.
- Tests: tests/WelcomeBack.test.js (new: the build changed last, whatever the manifest's order; days since a change;
  nothing without a saved build; builds published counted once each, without waiting; this week's challenge entered only by a build
  published since Monday carrying its tag, an older one never read, an unreadable snapshot skipped),
  tests/WelcomeBackBrowser.test.js (new: the card with its build, route, nudge and challenge link; an entered week
  not asked again; nothing for a newcomer; Keep building counted), tests/HomeViewBrowser.test.js (the village opens
  what **Try it now** opens, named, with a visible label; no Welcome back for a newcomer),
  tests/FunnelEventCounter.test.js (`/e/keep-building` once a page load, not when turned off).
- Not done: which way in a newcomer took (the village or the button) isn't counted apart; Welcome back doesn't say
  what happened to a build while its builder was away (remixes, hearts), which Your stamps covers in part.

## My Builds says "Your builds" (unnumbered, 2026-10-30)

**On your own builder page, the words speak to you** (the owner's yes, 2026-10-30: "Aah, I see. Yes, please design
and implement that fix and open a PR."), after they asked why My Builds said "Their builds".

**The filter.**
1. **Pillar:** remix and share. A builder opening My Builds reads **Your builds**, not **Their builds**, right
   under "This is you.", so the page reads as theirs.
2. **First ten minutes:** no harder; a newcomer's empty page says "No builds of yours" instead of speaking of
   someone else.
3. **Building first:** unchanged; three lines of wording on a page about one's builds.
4. **Counts:** none yet; no count looks at the builder page's wording.

- **Your own builder page speaks to you** (ui/views/BuilderView.js): My Builds opens the builder page for your own
  identity, which said "This is you." and then **Their builds**, and, when empty, "No builds crediting **them** as a
  co-builder". On your own page it now says **Your builds**, "No builds of yours are known on this device yet." and
  "No builds crediting you as a co-builder are known on this device yet."; someone else's page reads as before.
- Three new messages (`builderView.yourBuilds`, `builderView.noYourBuilds`, `builderView.noBuiltWithYou`) in eight
  languages.
- Tests: tests/CoBuilderPagesBrowser.test.js (your page's heading and empty lines speak to you; someone else's speak
  about them).

## Voice does only what was asked, and nothing it can't take back (unnumbered, 2026-10-30)

**A misheard word never publishes, and a sentence that only mentions a command does nothing.** Measured on the
speech model's own transcripts (docs/reviews/VoicePrompt-2026-10-30.md): spoken by synthetic voices, five everyday
sentences made voice act in 55 of 160 recordings before, and in none now. (The owner's yes, 2026-10-30: "Great! Yes,
I agree with your plans above. Please go ahead fixing both.")

**The filter.**
1. **Pillar:** building, by voice. A player who says something near a command, or whose word is misheard, finds
   nothing done instead of a painted roof, a call, a flight home or a published build.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** yes; it keeps what is built from being changed, or sent off, by a misheard word.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone.

- **Voice runs only what Undo takes back,** what only changes what is seen, and Save
  (core/voice/EditorVoiceCommand.js `SPOKEN_ACTIONS`): never Publish, Export, 3D Model, Import, New Build or Create
  Blueprint. A Publish could be heard in "Duplicar" ("Publicar") and went out unasked.
- **Spoken, paint is done only when said:** "I like the red roof" no longer paints it, nor "How many bricks is that?"
  the selection Brick. Typed in the palette, "the roof red" is still paint, shown before it is done.
- **In World View, a command is said on its own:** "Who wants to talk?" and "My home is far away." no longer start a
  call or fly home (core/voice/WorldVoiceCommand.js `MAX_OTHER_WORDS`).
- **German:** *laut* (loud) alone no longer turns the sound on.
- About 2% fewer commands are heard right (40.4% of the synthetic recordings, from 42.6%): paint commands whose verb
  was misheard did the right thing by luck, and now do nothing. Nothing is done that must be undone.
- The user guide's *Speak a command* says what voice never does, in all eight languages.
- Tests: tests/VoicePhrases.test.js (what voice may run; a command said on its own; the five sentences, typed, in every
  language), tests/PlainCommand.test.js (`intentSaid`), tests/VoicePrompt.test.js (only what voice may run is in a
  prompt).

## Voice ignores what the speech model makes up (unnumbered, 2026-10-31)

**A tune, a knock or distant talk never becomes a command, and a transcript that says the same thing over and over
is thrown away.** Measured on the speech model's own transcripts (docs/reviews/VoicePrompt-2026-10-30.md, *Re-run
with guards*). (The owner's yes, 2026-10-30: "Great! Yes, next please fix those two patterns and re-run the prompt
experiment.")

**The filter.**
1. **Pillar:** building, by voice. A player whose microphone hears music or a room's talk finds nothing done,
   instead of World View muting itself or flying to The Old Mill.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** yes; what is built isn't changed by what nobody said.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, and commands right falling by at most one in a hundred.

- **Nothing was said, by the model's own measure** (core/voice/Transcript.js `heardNothing()`): the speech runtime's
  `hear()` returns Whisper's no-speech probability, asked without any prompt, and how sure it was of what it wrote; a
  transcript is thrown away by Whisper's own defaults (no-speech above 0.6, log-probability below −1).
- **Said three times running** (`repeatsItself()`): "Sound off, sound off, sound off, …" is thrown away.
- Without a prompt, as the app hears, nothing more is done that must be undone, and one command in 512 fewer is heard
  right (40.2%, from 40.4%). With either prompt, every false activation from a sound is gone; the prompts still aren't
  used, since both pull a few words toward a command they sound like.
- Tests: tests/VoiceBuilding.test.js (the guards; a made-up or looping transcript does nothing in the app; `hear()`
  encodes once and measures without the prompt), tests/VoicePhrases.test.js (no phrase the app reads repeats itself),
  tests/VoicePrompt.test.js (the guards' rule).

## Voice never selects everything for a misheard part, nor talks for a sentence about talking (unnumbered, 2026-10-31)

**"Select all the windows" with the windows misheard selects nothing, and "wir reden" starts no call.** Measured on
the speech model's own transcripts (docs/reviews/VoicePrompt-2026-10-30.md, *The command reader's two sentences*):
without a prompt, voice now does nothing that must be undone on any of the 1024 recordings, where it did in two.
(The owner's yes, 2026-10-31: "Thanks. Yes, next please fix the command reader for those two sentences.")

**The filter.**
1. **Pillar:** building, by voice. A player whose "select all the windows" is misheard finds nothing selected,
   instead of the whole build, and no call starts from a sentence about talking.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** yes; a misheard word no longer selects, paints or deletes the whole build.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, and commands right falling by at most one in a hundred.

- **Spoken, everything only when nothing unread comes with it** (core/building/PlainCommand.js `unread`,
  core/voice/EditorVoiceCommand.js): a word of three letters or more (two in Korean) that the reader can't read may be
  the part, misheard. "Paint everything green" still paints, in every language; typed, the palette is unchanged.
- **Talk with no word before it** (core/voice/WorldVoiceCommand.js): "talk to her" is talk, "wir reden" isn't. German's
  talk words gain *sag hallo*.
- One command in 512 fewer is heard right (40.0%, from 40.2%): German "Sag hallo." heard as "Na, hallo.".
- Tests: tests/VoicePhrases.test.js (everything with a word unread does nothing, and with a short word still does;
  talk with a word before it is not talk, with one after it is).

## Voice doesn't guess between undo and redo (unnumbered, 2026-10-31)

**"e fazer", heard for both "Desfazer" (undo) and "Refazer" (redo), does neither.** Measured on the speech model's
own transcripts (docs/reviews/VoicePrompt-2026-10-30.md, *"e fazer"*). (The owner's yes, 2026-10-31: "Thanks. Yes,
please fix the "e fazer" reado reading.")

**The filter.**
1. **Pillar:** building, by voice. A player saying undo, misheard, never finds the step they undid done again.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** yes; a misheard word no longer redoes a step the builder took back.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, and commands right falling by at most one in a hundred.

- **A command heard by its sound is an edit and a half nearer than any other** (core/voice/Transcript.js
  `SOUND_MARGIN`, from one): "e fazer" is a sound from refazer and two from desfazer, and is neither.
- Without a prompt, three commands in 512 fewer are heard right (39.5%, from 40.0%): "Refazer" heard as "e fazer",
  and "Urungkan" as "kurungkan".
- Tests: tests/VoiceBuilding.test.js ("e fazer" is no command; desfazer and refazer still are).

## Voice doesn't delete everything in Japanese for a misheard part (unnumbered, 2026-10-31)

**"木を全部消して" (erase all the trees), heard as "気を全部消して", deletes nothing, not everything.** Found on the
fresh recordings (docs/reviews/VoicePrompt-2026-10-30.md, *Japanese "delete everything"*). (The owner's yes,
2026-10-31: "Thanks. Yes, please fix the Japanese one first.")

**The filter.**
1. **Pillar:** building, by voice. A Japanese player asking to delete the trees never loses the whole build.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** yes; a misheard word no longer deletes everything the builder made.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, and commands right falling by at most one in a hundred.

- **In a sentence written without spaces, kanji or katakana the reader doesn't hold is a word it can't read**
  (core/building/PlainCommand.js `unreadWords()`): what is left once the words read and the ignored words are taken
  out is read, and each run of kanji or katakana left counts; hiragana left holds the sentence together (を, して).
  Before, the whole sentence was one word, which held words read, so nothing was unread.
- On every saved hearing, no language does more that must be undone, and no command is lost; on the fresh recordings
  without a prompt, the three Japanese "delete everything" now do nothing.
- Tests: tests/VoicePhrases.test.js (キュ, 気 or キュー beside 全部 deletes nothing; 全部消して and 全部を消してください
  are still everything).

## Voice doesn't fly home for "I miss home" in Indonesian (unnumbered, 2026-10-31)

**"Aku rindu rumah." (I miss home) goes nowhere; it flew home, even typed.** Found writing the fresh recordings
(docs/reviews/VoicePrompt-2026-10-30.md, *Indonesian "I miss home"*). (The owner's yes, 2026-10-31: "Thanks. Yes,
please fix the Indonesian one next.")

**The filter.**
1. **Pillar:** building and visiting, by voice. A player talking about home isn't taken away from where they are.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** yes; a sentence near a build no longer flies the builder away from it.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, and commands right falling by at most one in a hundred.

- **The words of "go to" are set aside only when "go to" was said** (core/voice/WorldVoiceCommand.js `otherWords()`):
  "aku" is in "bawa aku ke" (take me to), so it never counted as another word, and "rindu" was the one allowed.
  "Bawa aku ke rumah" and "Pulang" still go home.
- On every saved hearing nothing changes: no more done that must be undone, no command lost. A first try, no other
  word before Home, lost three or four commands on each and is written up.
- The phrase is back in the fresh phrases (scripts/voiceCommandPhrases.mjs, `FRESH_LEFT_OUT` gone).
- Tests: tests/VoicePhrases.test.js (every fresh phrase typed is read right, "Aku rindu rumah." included; going to's
  words count only when going to was said).

## Voice doesn't mute for a misheard "unmute" in Korean (unnumbered, 2026-10-31)

**"음소거 해제." (unmute), heard as "음소거 했지?", does nothing; it muted.** Found on the fresh recordings
(docs/reviews/VoicePrompt-2026-10-30.md, *Korean "unmute"*). (The owner's yes, 2026-10-31: "Thanks. Yes, please fix
the Korean one next.")

**The filter.**
1. **Pillar:** visiting, by voice. A player asking for sound back never has it taken away instead.
2. **First ten minutes:** no harder; voice is turned on by choice, and does less by mistake.
3. **Building first:** neutral; World View's sound, not building, but voice there no longer does the opposite of what
   was asked.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, and commands right falling by at most one in a hundred.

- **A command held only as part of another command's phrase, with another word, is neither**
  (core/voice/WorldVoiceCommand.js `onlyInsideAnother()`): "음소거" of "음소거 해제", mute of unmute, ミュート of
  ミュート解除, "liga o som" of "desliga o som". "음소거" alone still mutes; "Mute please" no longer does.
- On every saved hearing, no language does more that must be undone, and no command is lost; on the fresh recordings
  without a prompt, nothing is now done that must be undone.
- Tests: tests/VoicePhrases.test.js ("음소거 했지" is neither; "음소거" mutes, "음소거 해제" unmutes, "소리 꺼 줘"
  mutes).

## Voice hears more commands right in six languages (unnumbered, 2026-10-31)

**In German, French, Indonesian, Japanese, Korean and Portuguese, the speech model is first told the words ForkBuild
understands, and hears about seven commands in a hundred more right, doing nothing more that must be undone.**
Measured on two sets of recordings (docs/reviews/VoicePrompt-2026-10-30.md, *Turned on*). (The owner's yes,
2026-10-31: "Please turn the apart prompt on for German, French, Indonesian, Japanese, Korean and Portuguese, and
leave English and Spanish without it.")

**The filter.**
1. **Pillar:** building, by voice. A player speaking one of six languages has more commands done, and has to say
   them again less often.
2. **First ten minutes:** no harder; voice is turned on by choice. A command takes a second or so longer.
3. **Building first:** yes; most of what voice does is building.
4. **Counts:** none yet; no count looks at voice. The measure is the voice evaluation's: nothing done that must be
   undone, commands right, and time.

- **The prompt without the words near a command, in six languages** (ui/voice/voicePrompt.js `PROMPTED_LANGUAGES`,
  `appVoicePrompt()`; ui/voice/useVoiceCommands.js `prompt`; the speech worker passes it to `SpeechRuntime#hear()`):
  the Editor's with its actions, World View's with its places. None in English and Spanish, where it fixed about as
  much as it broke.
- With the guards: 39.5% → 47.7% of commands right on the first recordings (+54 −12), 38.8% → 43.5% on the fresh
  (+26 −8); nothing done that must be undone on either; 9% and 15% slower.
- `--prompt app` measures what the app does (scripts/evaluate-voice-commands.mjs).
- The Editor's guide says so (docs/user/02-TheEditor.md, *Speak a command*).
- Tests: tests/VoicePrompt.test.js (the prompt in the six, none in English and Spanish), tests/VoiceBuilding.test.js
  (the view's prompt reaches the model in the worker, in the app's language).

## A moved build moves on screen at once (unnumbered, 2026-11-01)

**Moving a build that is already on screen in World View now redraws it at its new spot straight away; before, it
stayed where it was until the page was reloaded, though the move had been saved.**

**The filter.**
1. **Pillar:** your work is yours, and lives in a world. A player who moves their build out of another one sees it
   land where they put it, instead of thinking the move failed.
2. **First ten minutes:** no harder; easier for a player who moves their first build.
3. **Building first:** neutral; placing, not building, but nothing is taken from building.
4. **Counts:** none yet; no count looks at moving a placement.

- **A move redraws every loaded World of the moved Publication at its new position**
  (application/worldNavigation/placementMethods.js `_reseatLoadedWorldsForPublication()`, called by `movePlacement()`
  and `movePublicationPlacement()`). The renderer places a World's bricks once, in `addWorld()`, and streaming never
  adds a World already loaded, so nothing redrew it. Forks keep their own position and a World held by a history
  preview is left alone.
- Tests: tests/PlacementWorldView.test.js (6d–6f: a moved, loaded World is removed and added again at the new
  position, from the info panel and from the Placements list).

## An unsigned file can't pass off someone else's build (unnumbered, 2026-11-02)

**Import no longer takes someone else's build file at its word when its maker's signature has been taken off. Before,
deleting the seal from an All Rights Reserved build's file and writing CC0 in its place made it import as a remix,
and adding one's own name under Built with made it import as one's own build.**

**The filter.**
1. **Pillar:** your work is yours. A maker's license and credit hold even when someone edits the exported file; a
   player importing a tampered file is told its terms can't be checked.
2. **First ten minutes:** no harder; a new player imports their own builds and their maker's exports as before.
3. **Building first:** neutral; nothing is taken from building.
4. **Counts:** none yet; no count looks at imports.

- **A new outcome, `UNVERIFIED`** (application/document/DocumentImportPolicy.js `decideDocumentImport()`): someone
  else's build with no seal, whose license says it allows remixes, is refused, since nobody can tell its terms from
  rewritten ones. An unsealed file that says copies aren't allowed is still believed, and refused as before. Export
  All Builds' import leaves such builds out (`refused`).
- **Built with counts only under the maker's seal**: being credited as a co-builder makes a build open as one's own
  only when the maker sealed the file. A co-builder's own export of a shared build carries no seal, so it no longer
  restores as the same build; the maker's export does.
- The Editor says why (`blueprintExchange.importUnverified`, in all eight languages), and the guide says so
  (docs/user/02-TheEditor.md, *Saving, publishing, starting over*).
- Still open: a file whose maker identity is deleted, or replaced with the importer's own, still opens as the
  importer's build; nothing in a file can tell that from a build exported while signed out.
- Tests: tests/DocumentSeal.test.js (a seal deleted and the license, the maker's name or Built with rewritten; an
  unsealed bundle; the Editor's message).

## A build whose maker was taken off its file says so (unnumbered, 2026-11-02)

**A build Import opens as the importer's own without their seal is now marked "Imported from a file that couldn't
show who made it", and the mark stays on every copy of it and on what it is published as. Before, taking the
maker's identity out of someone else's file, or writing one's own in, made their build import as one's own with
nothing to show for it, and one's next export sealed it as one's own work.**

**The filter.**
1. **Pillar:** your work is yours. A build passed off from an edited file no longer looks like its importer's own
   sealed work: its information says where it came from can't be shown, on every device it reaches.
2. **First ten minutes:** no harder; a new player's own builds, exported sealed, open unmarked as before.
3. **Building first:** neutral; nothing is taken from building.
4. **Counts:** none yet; no count looks at imports.

- **`unverifiedOrigin` on a build's metadata** (core/document/DocumentMetadata.js), written only when true, so other
  builds keep their content hash. Import sets it whenever a build opens as the importer's own without a valid seal
  of the identity it names (application/document/DocumentImportPolicy.js `hasUnverifiedOrigin()`): a file naming no
  maker, or naming the importer, or whose seal doesn't hold. Nothing in a file can tell those from a build exported
  while signed out, so they still open; the mark keeps them from passing as sealed work. Export All Builds' import
  marks the builds it adds; one the device already has is left as it is.
- **The mark can't be edited off a file.** A seal covers it, a Publication signs it (the published bytes are the
  document), and every copy keeps it (application/document/DocumentCloneService.js: Edit a Copy, Duplicate, Fork, a
  remix import). Taking it out of a file breaks the seal, and Import puts it back. Only a device's own storage,
  changed outside ForkBuild, can lose it; a player's own device is theirs.
- **Shown** in the build panel, in the Editor and World View (ui/components/DocumentInfoPanel.js: an *Origin* row and
  a line in the compact form), and when Import opens such a build (`blueprintExchange.importedUnverifiedOrigin`), in
  all eight languages. The guide says so (docs/user/02-TheEditor.md, *Saving, publishing, starting over*).
- One's own builds restored from an unsealed file (exported before seals, or while signed out or locked) are marked
  too, since such a file can't show they are one's own.
- Tests: tests/DocumentSeal.test.js (the maker taken off or replaced, under and without a seal; the mark through a
  sealed export, an edited file, someone else's copy, Edit a Copy and Export All Builds), tests/UnverifiedOriginBrowser.test.js
  (the panel, and a Publication signing the mark).

## Publish pressed, and six more launch channels (unnumbered, 2026-11-22)

**In the week of 15 November, 20 visits made a first edit and about none published, and the counts can't say
whether those builders never pressed Publish or pressed it and stopped on the way** (the owner's yes, 2026-11-22:
"Yes, please design and implement adding the publish-start event and the extra ref channels."). Publish asks up to
three things first: whether a ready-made build with nothing added should be published anyway, whether it looks like
someone else's build, and the sheet (a name, remixing, who can find it). A count of Publish pressed splits the drop in
two. The same week, about 92% of visits had no tag, while China, Japan and Vietnam brought 39% of them and none of
their sites was on `?ref=`'s list.

**The filter.**
1. **Pillar:** building. Nothing a player notices changes; it says where the step from building to a published build
   is lost, which is where every Building target is stuck at "too few".
2. **First ten minutes:** unchanged. Publish behaves as before.
3. **Building first:** yes. Measuring the last step of the first build is what lets the next change aim at it.
4. **Counts:** week of 15 November: `/` 72, `/e/editor-open` 40, `/e/starter-open` 31, `/e/editor-edit` 20,
   `/e/publish-bricks-…` about 0 (at most 3 hidden under "Show more"), `/e/share-link` about 0,
   `/e/opened-shared-link` 15, `/r/itch` 3, `/r/gamejolt` 3. `/e/publish-start` (new) against `/e/editor-edit` and
   the published builds: few pressing means nothing asks them to publish; many pressing but few publishing means the
   questions on the way.

- **`/e/publish-start`** (core/app/VisitorCount.js, application/settings/FunnelEventCounter.js `startedPublish`,
  ui/components/Toolbar.js `requestPublish`): counted when Publish is pressed in the toolbar or on a ready-made
  build's card, before any question, at most once a page load, under the visitor count's rules and setting.
  Nothing about the build is sent.
- **The scorecard's FIRST STEPS** (core/app/LaunchTargets.js) read it between the first edit and the builds
  published; docs/Pillars.md and docs/launch/README.md say how to read the drop on each side of it.
- **Six more launch channels** (core/app/LaunchChannel.js): `bilibili` and `zhihu` (China), `qiita` and `note`
  (Japan), `x`, and `facebook` (groups and pages, where Vietnam's builders are likeliest to be found), each counted
  once as `/r/<channel>` like the others; any other value is still ignored and never sent. docs/launch/README.md lists
  each link.
- The Privacy page names the new count and channels in all eight languages. The translations were written without a
  native speaker's review.
- Tests: tests/FunnelEventCounter.test.js (Publish pressed: one fixed path, once a page load, not when turned off or
  with Global Privacy Control), tests/PublishSheetBrowser.test.js (counted while the sheet still asks, and Publish
  works with no counter), tests/LaunchTargets.test.js (the new first step, in order), tests/LaunchChannel.test.js
  (the six channels; `X`, `twitter` and `note.com` aren't).
- Not done: no Chinese or Vietnamese translation of the app, though 19% and 8% of the week's visitors browse in
  those languages; that is a bigger piece of work of its own.

## A link to Instruments (unnumbered, 2026-12-06)

**Home's footer links to [Instruments](https://bowo-prasetyo.github.io/projects/), the page that lists all of Bowo
Prasetyo's apps** (the owner's yes, 2026-12-06: "Next, please design and implement a link back to this website from
all apps."). Every app made by the same hands now links back to that page, from one quiet place.

**The filter.**
1. **Pillar:** none directly; a player who looks at the footer finds the owner's other apps. It changes nothing about
   building, sharing or exploring.
2. **First ten minutes:** unchanged. The link sits in Home's footer, after the guide and the source, below everything
   a first visit uses.
3. **Building first:** yes; it takes nothing from building: one link, no new screen or step.
4. **Counts:** none yet; it moves no first step or target, and no count looks at it.

- **The link** (ui/views/HomeView.js): "Instruments, all apps by Bowo Prasetyo", with a small dial (Instruments'
  mark, hidden from screen readers) in the link colour, opening in a new tab like the footer's other links. A plain
  address, with no tracking or language parameters; nothing is counted or sent. In all nine languages
  (`homeView.instruments`); the translations were written without a native speaker's review.
- Tests: tests/HomeViewBrowser.test.js (the address, the new tab, the translated label and the hidden dial).

## Instruments in the player's language (unnumbered, 2026-12-12)

**Home's link to Instruments opens its page in ForkBuild's language**, now that Instruments has an Indonesian and a
Japanese page (the owner's yes, 2026-12-12: "Please update the apps' back links."). In Indonesian the link opens
https://bowo-prasetyo.github.io/projects/id/, in Japanese https://bowo-prasetyo.github.io/projects/ja/, and in the
other languages the English page, as before.

**The filter.**
1. **Pillar:** none directly; a player who follows the link reads Instruments in their own language.
2. **First ten minutes:** unchanged; the link is where it was, in Home's footer.
3. **Building first:** yes; it takes nothing from building.
4. **Counts:** none; it moves no first step or target, and no count looks at it.

- **The link** (ui/views/HomeView.js, `instrumentsUrl`): still a plain address, with no tracking or query
  parameters; only the folder changes.
- Tests: tests/HomeViewBrowser.test.js (the address for each of the app's locales).

## Arabic (unnumbered, 2026-12-12)

**ForkBuild speaks Arabic, right to left** (the owner's yes, 2026-12-12: "Yes, please translate to Arabic."). Every
message, the language page, the social card, the user guide and the Privacy page are in Modern Standard Arabic, and
the app lays itself out right to left, on the work of the right-to-left changes before it.

**The filter.**
1. **Pillar:** all three, for players who read Arabic: they can build, share and explore in their own language, and
   find the guide's answers in it.
2. **First ten minutes:** easier for those players; unchanged for everyone else.
3. **Building first:** yes; the editor, its guide chapter and its controls are translated with the rest, and nothing
   is added to any screen.
4. **Counts:** none yet; no first step or target looks at a language, and the visitor count's languages are what
   would show whether Arabic readers come.

- **Messages** (ui/i18n/messages/ar.js): every message, with Arabic plural forms, Western digits, Arabic
  punctuation and «» quotation marks; keyboard keys stay as they are printed on the keys. The Voice button is
  «أمر صوتي», so that it isn't the same word as the residents' Talk button («تحدّث»).
- **The guide** (docs/user/ar/): all nineteen chapters, the contents page and Privacy, with screenshots taken in
  Arabic (docs/user/img/ar/). Docs that are only in English are linked as such.
- **Search**: Help's ignored words and the Build Library's words read Arabic; Help answers 13 of the 21 test
  questions in its first two, like Chinese. It loses those whose verb or attached pronoun ("أدوّر", "بنائي")
  doesn't match the guide's noun ("التدوير", "البناء").
- The translations were written without a native speaker's review.
- Not done: voice commands don't understand Arabic (the voice corpus has no Arabic phrases); achievement names, a
  few statuses (Ambiguous, Decentralized, Unverifiable) and publishing errors are written in English in the code,
  and stay in English; the guide glosses them in Arabic.
- Tests: tests/ArabicLocale.test.js, tests/SearchRelevance.test.js (Arabic questions, floor 13),
  tests/LanguagePages.test.js (the Arabic page is `dir="rtl"`), and the existing guide, message and page tests,
  which cover every language.

## Release 1.7.0 (unnumbered, 2026-12-15)

**Version 1.7.0 is released** (the owner's yes, 2026-12-15: "Yes, please prepare the new 1.7 release. Then open a PR
and watch it."). Everything since 1.6.1 ships under its own version number: Simplified Chinese and Arabic, right to
left everywhere, a page, a link-preview card and the user guide as web pages in every language, Home's way in and
Welcome back, import that doesn't take a file's word for its maker, voice prompts and guards, and the fixes the
entries above name. It is a minor release. `PROTOCOL_VERSION` is unchanged and peers exchange the same messages as in
1.6; the weekly challenge's themes are unchanged from 1.6.1.

**The filter.**
1. **Pillar:** all three, through who can find and return to them: players reach ForkBuild in their own language and
   from search, and a returning builder lands back in their build.
2. **First ten minutes:** no harder. A player meets ForkBuild in their language; Home's two new ways in lead to the
   Editor; nothing new is asked.
3. **Building first:** yes. The release leads with reaching and returning to building, and adds no side system.
4. **Counts:** visits from China were the top country in the week of 8 December 2026 (Chinese 24% of hits by
   language), with Editor opens, first edits and a publish; Arabic visitors appeared the week Arabic shipped. The
   step to move is `/e/editor-edit` → `/e/publish-start`, about 1 in 8 that week; a release gives the devlogs and
   launch posts news to bring players to it.

- `package.json`, `package-lock.json` and `core/app/version.js` say 1.7.0; so does the Game Jolt guide's version
  number.
- `docs/ReleaseNotes-1.7.md` is new: what's new, changed and fixed; privacy (`/e/publish-start`, `/e/keep-building`,
  the six new launch channels, the unverified-origin mark); upgrading from 1.6.1; known limitations (right to left
  checked by tests, not yet by screenshots; voice). `docs/ReleaseNotes-1.6.md` points to it, and the README names
  1.7.0 and links all eight sets of notes.
- docs/Privacy.md needed nothing: the entries that added the new counts and channels updated it in every language.
- Not done: the GitHub release (`v1.7.0` on the merge of this pull request), which the owner publishes from the notes
  once it is merged. This part of the roadmap is past the 800 KB at which a new part should start; starting it is
  left to its own change.

## Try it now's job, counted step by step (unnumbered, 2026-12-20)

**Each step of Try it now's job is counted, and the card after it** (the owner's yes, 2026-12-20: "Yes, please add the
job-step counts. Then open a PR and watch it."), so the counts say where newcomers stop between a first edit and
Publish.

**The filter.**
1. **Pillar:** building, through the counts that steer it; a player notices nothing.
2. **First ten minutes:** no change for a player: the job, its card and Publish are as they were.
3. **Building first:** yes. It measures the first build, the stretch every newcomer goes through.
4. **Counts:** `/e/editor-edit` → `/e/publish-start`. In the week of 8 December 2026, 19 visits made a first edit and
   2 pressed Publish; in the five days after 1.7, 9 and none. 28 of 30 Editor opens that week started from a ready-made
   build, but nothing counted between the first edit and Publish, so which step of the job they stop at wasn't known.

- **Six new counts** (core/app/VisitorCount.js, `FunnelEvent.JOB_…`), each at most once a page load, under the
  visitor count's own rules and setting: `/e/job-roof`, `/e/job-chimney`, `/e/job-path` and `/e/job-garden`, each the
  first time that step of the House's job is done (out of turn too: a garden planted first is the garden);
  `/e/job-publish-card`, when the card saying the build is theirs, with its Publish button, appears, after the job or
  after a first brick of one's own in another ready-made build; `/e/job-card-hidden`, when that card is closed with
  Keep building. Nothing about the build or where a brick went is sent.
- FunnelEventCounter#noteStarterJob(progress, stage) takes the job's progress (starterJobProgress()) and the card's
  stage after every change and counts what is new; #hidStarterCard() counts the card closed. The Editor
  (ui/views/EditorView.js) calls them from a watcher on the job's state, set up after `documentVersion`, which that
  state reads. The counter names the job's steps (`job-<step>`) rather than import core/challenge/StarterJob.js, so the
  first load stays as it was.
- The scorecard's FIRST STEPS read them between the first edit and Publish pressed (core/app/LaunchTargets.js);
  docs/launch/README.md says how. docs/Privacy.md and its nine translations list the six paths.
- Tests: tests/StarterJobCounts.test.js (new: the job's real progress as bricks are added, each step counted as it is
  done and the card after the last; undo and redo count nothing more; a step done out of turn; another ready-made
  build's card after a first brick; nothing when the count is off), tests/FunnelEventCounter.test.js (the six paths,
  once a page load, an unknown step sending nothing), tests/LaunchTargets.test.js (the steps in order). Checked in the
  running app served as the official site: Try it now's job done with real clicks sent `/`, `/e/editor-open`,
  `/e/starter-open`, `/e/editor-edit`, the four steps, the card and the card closed, in that order, with no page error.
- Not done: the steps of the card in other ready-made builds (Pick a tree) aren't counted apart from the card itself.

## A build meant for everyone that reaches no relay, counted (unnumbered, 2026-12-27)

**A publish whose build note no relay took is counted** (the owner's yes, 2026-12-27: "Yes, please add the
failed-send count."), so the counts can say how often a build meant for everyone reaches nobody, and from where.

**The filter.**
1. **Pillar:** remix and the shared village, through the counts that steer them: a build nobody else can find can't
   be walked through or remixed. A player notices nothing.
2. **First ten minutes:** no change for a player: Publish, its notice and Try again are as they were.
3. **Building first:** yes. It is about the end of a first build: whether it reaches anyone.
4. **Counts:** in the week of 20 December 2026, four builds were published for the first time: one from Mexico,
   counted as `/e/publish-found`, and three from China, counted as neither found nor kept to a link, which is what a
   note no relay took looks like. The default relays may be unreachable from mainland China, where most of the week's
   builders were; the counts couldn't tell a failed send from no count at all.

- **One new count**, `/e/publish-find-failed` (core/app/VisitorCount.js, `FunnelEvent.PUBLISH_FIND_FAILED`;
  FunnelEventCounter#publishedFindFailed()): a build published for everyone whose build note no relay took, or that
  couldn't be made into one (`BuildNoteSendOutcome.FAILED`), once per build however often it is tried again
  (ui/views/editorView/useBuildNoteSend.js). A later try that gets through counts as `/e/publish-found` too. Too large
  and unsigned keep their own notices and aren't counted as failed. Nothing about the build is sent.
- docs/Privacy.md and its nine translations list it; docs/launch/README.md says how to read it, by country.
- Tests: tests/BuildNoteSendCountsBrowser.test.js (new, real Vue: a send no relay took counted once, also when tried
  again; a retry that gets through counted as found; each build on its own; sent, too large, unsigned and kept to its
  link not counted as failed), tests/FunnelEventCounter.test.js (the fixed path, under the setting).
- Not done: a relay reachable from mainland China, or sending build notes through ForkBuild's own servers; that waits
  for a week of this count.

## ForkBuild's own relay, for networks that block the public ones (unnumbered, 2026-12-27)

**The rendezvous server carries ForkBuild's own Nostr events to and from the public relays, and the app lists it
as a fourth relay** (the owner's yes, 2026-12-27: "Build relay route", after choosing between a relay reachable from
China and routing build notes through ForkBuild's own server), so a player whose network blocks the public relays
can still send a build to everyone and see everyone else's.

**The filter.**
1. **Pillar:** remix and the shared village: a build sent to everyone is found in Explore, the challenge and the
   World by players anywhere, and they find others'. A player behind such a network notices that their build reaches
   everyone ("Anyone can find it now") instead of "it couldn't reach everyone yet".
2. **First ten minutes:** no change where the public relays work. Where they don't, a first publish can end on the
   notice it was meant to end on.
3. **Building first:** yes. It is about the end of a first build: whether it reaches anyone.
4. **Counts:** in the week of 20 December 2026, three of the four first publishes came from China, which made 45% of
   the week's visits, and none of the three was counted as sent to everyone or kept to its link, which is what a note
   no relay took looks like. The default relays are reported unreachable from mainland China. `/e/publish-find-failed`
   (the entry above) says next how often, and from where.

- **`/relay` on the rendezvous worker** (server/rendezvous-worker/relayProxy.js): a Nostr relay that keeps nothing and
  passes on only what the app sends: events of kinds 1, 5, 7 and 30078 carrying a `t` or `d` tag starting with
  `forkbuild`, and queries for such tags or for events by id. Anything else is refused as a relay refuses, without
  reaching a relay. `OK true` once one public relay takes an event (5 seconds at most, within the app's 6); each event
  of a query once, then `EOSE` when every relay is done (6 seconds at most, within the app's 8). Frames, rate and
  subscriptions are bounded per connection; only `ALLOWED_ORIGINS` may open it, and it never connects to itself.
- **The app's fourth default relay**, `RELAY_PROXY_URL` (core/networks/NostrRelayConfiguration.js), the rendezvous
  server's address plus `/relay`. A player who saved their own relay list keeps it.
- docs/user/10-NetworkSettings.md and docs/Privacy.md, with their nine translations, name it. The worker's README says
  what it carries and how to put the worker on a domain of its own, since `workers.dev` itself is reported blocked in
  mainland China.
- **Deploy order:** the worker first. An older worker ignores Nostr frames, and the app would wait out its timeout
  on the fourth relay for each publish and search.
- Tests: server/rendezvous-worker/relayProxy.test.js (new, in `test:worker`: what counts as ForkBuild's, OK on the
  first relay that takes an event, refusals that never reach a relay, each event once and EOSE when every relay is
  done or on time, limits, the relays closed with the client, the origin check, never itself),
  tests/RelayProxyInterop.test.js (new: the app's own carrier-key publisher and query client send a build note through
  it to two relays that check signatures, read it back once, and are refused anything else; the app's relay is the
  rendezvous server's `/relay`, and the worker answers within the app's timeouts), tests/ShortLinks.test.js (short
  links ask the public relays, not the worker itself).
- Not done: a domain of ForkBuild's own (the owner's to buy); until then the relay is at `workers.dev` and helps only
  where `workers.dev` is reachable but the public relays aren't. Not checked from mainland China.
