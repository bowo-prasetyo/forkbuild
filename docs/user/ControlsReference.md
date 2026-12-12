# Controls Reference

<!-- languages -->
**English** · [العربية](ar/ControlsReference.md) · [Deutsch](de/ControlsReference.md) · [Español](es/ControlsReference.md) · [Français](fr/ControlsReference.md) · [Bahasa Indonesia](id/ControlsReference.md) · [日本語](ja/ControlsReference.md) · [한국어](ko/ControlsReference.md) · [Português (Brasil)](pt-BR/ControlsReference.md) · [中文（简体）](zh/ControlsReference.md)
<!-- /languages -->

Every mouse and keyboard interaction in ForkBuild; phones and tablets are
covered in [Touch screens](#touch-screens). World View is for
looking around and navigating; every building control (selection for
editing, transforms, groups, clipboard, placement, and the Command
Palette) works only in the Editor. The Editor's shortcuts are the same
ones listed in its Command Palette and **⌨ Shortcuts** overlay — if this
page and the palette ever disagree, the palette is right and this page has
a bug.

Open the **Command Palette** with `Ctrl/Cmd+K` in the Editor to search
every editing operation below by name.

## Camera (both views)

| Input | Action |
|---|---|
| Left-drag on empty space | Orbit |
| Right-drag | Pan |
| Scroll wheel | Zoom |
| `Home` | Editor: See the Whole Build, the whole build in view (the starting view while it's empty), as **⌂ Whole build** at the top left of the view does (ignored while a gizmo drag is active). World View: return camera and avatar to your own current world — see [World View](03-WorldView.md#orientation-and-locations) |

## Command Surface (Editor only)

| Input | Action |
|---|---|
| `Ctrl/Cmd+K` | Command Palette: every action by name, or by another word for it (*colour*, *music*, *camera*), including Save, Publish, New, Export, Import, the tools, Sound and See inside |
| `I` | Describe the Build: what it is made of, shown and read out by a screen reader — see [Describe the build](02-TheEditor.md#describe-the-build) |
| `V` | Speak a command: press, speak, press again — see [Speak a command (voice)](02-TheEditor.md#speak-a-command-voice). In World View, say where to go — see [Say where to go (voice)](03-WorldView.md#say-where-to-go-voice) |
| `?` | Keyboard Shortcuts overlay (also reachable from the toolbar's "⌨ Shortcuts" button) — every Editor shortcut |

## Discovery (World View)

Not keyboard shortcuts, but the World View's own way of finding things — see
[World View](03-WorldView.md#finding-worlds) for the full explanation.

| Control | Action |
|---|---|
| Search panel, **Find** | Search publications by title/author, optionally within a radius of a coordinate |
| **Explore Here** | Open the Explore Location dialog centered on the camera's current position |
| **What's Here?** | Same, with a small fixed radius — "what's essentially right here" |
| A result's **Focus** | Fly the camera there and make it the active (editing) build |
| A result's **Select** | Make it the active build, without moving the camera |
| A result's **Inspect** | Expand a read-only summary in place |

## Orientation & Navigation (World View)

Purely camera navigation — none of these load a build, change
selection, or edit anything. See
[World View](03-WorldView.md#orientation-and-locations).

| Control | Action |
|---|---|
| Compass indicator | Read-only heading with contextual markers for nearby structures and terrain features |
| **Home** | Return camera and avatar to your own current world (falls back to the shared origin if you haven't focused one of your own yet this session) — see [World View](03-WorldView.md#orientation-and-locations) |
| **Locations** | Open a list of the World, its structures, landmarks, and places, each with a **Focus** button |
| **?** | Show or hide the camera and walking controls |
| 🔔 **Notifications** (app header, every page) | Open your **Notification History** — a read-only log, not a camera action; see [World View](03-WorldView.md#orientation-and-locations) |
| **Camera**: Free / First Person / Third Person / Bird's-Eye | Lock the camera to a fixed offset from your own avatar instead of flying it yourself; click the active one again to return to Free — see [Avatars & Presence](06-AvatarsAndPresence.md#camera-perspective) |

### Contextual location descriptions

As you move through the world, the interface shows derived context like:

- "**Forest · near House**" — you're in a forest, within 50 units of a structure
- "**Grassland · river**" — open terrain beside a river
- "**Grassland · lake · near Barn**" — terrain, water, and the nearest structure

These descriptions are computed from your position, terrain ecology,
hydrology, and structure placements — nothing is stored in the world.

## Sound (both views)

| Input | Action | Notes |
|---|---|---|
| `M` | Turn sound off or on | Same as the **Sound** button; one setting for both views, remembered on this device. See [World View](03-WorldView.md#sound) and [the Editor](02-TheEditor.md#sound) |

## Avatar Movement (World View)

Walking your avatar directly, instead of flying the camera — see
[Avatars & Presence](06-AvatarsAndPresence.md#walking-your-avatar).

| Input | Action | Notes |
|---|---|---|
| `W` / `A` / `S` / `D` | Move / turn | Blocked by nearby buildings, trees, wildlife and residents, same as a wall |
| `Shift` (held) | Run | |
| `Space` | Jump | In deep water: swim up |
| `C` (held) | Dive | Only in water deep enough to swim |
| `Alt` + `W` / `S` | Start continuous walk forward/backward | Keeps moving after keys are released; an ordinary `W`/`S` tap without Alt cancels it |
| `Alt` + `Shift` + `W` / `S` | Start continuous run forward/backward | Same cancellation rule as above |

## Vehicles (World View)

See [Avatars & Presence](06-AvatarsAndPresence.md#vehicles). Requires Avatar
Control Mode; a prompt appears automatically when you're close enough to a
vehicle to mount it.

| Input | Action | Notes |
|---|---|---|
| `E` | Mount the nearby vehicle, or dismount the one you're on | Only shown/active when a vehicle is in range or you're mounted |
| `W` / `S` | Accelerate / reverse | Replaces on-foot walking while mounted |
| `A` / `D` | Turn the vehicle, with you on it | A smooth, continuous turn; only while the vehicle is moving |
| `←` / `→` (press) | Turn the vehicle left/right, with you on it | A single 45° turn per press — holding the key does not keep turning |
| `Ctrl` (held) | Brake | |
| `Q` (while mounted) | Store the vehicle you're on in your inventory | Removes it from the world; dismounts you at the same time |
| `Q` (not mounted, carrying a vehicle) | Deploy the currently selected stored vehicle | Spawns and mounts it at your current position; defaults to the most recently stored one |
| `[` / `]` (carrying 2+ vehicles) | Cycle the deploy selection to an older / newer stored vehicle | Only changes which one `Q` will deploy next — never mounts or removes anything by itself |

## Animals (World View)

See [Avatars & Presence](06-AvatarsAndPresence.md#animals). Requires Avatar
Control Mode; a prompt appears automatically when a catchable animal is
nearby or you're carrying one.

| Input | Action | Notes |
|---|---|---|
| `F` (near a catchable animal) | Catch it | Adds it to your inventory and removes it from the world |
| `F` (not near a catchable animal, carrying one) | Release the most recently caught animal | Spawns it at your current position, catchable again |
| `G` (near an animal you released) | Decorate the World with it | Saves it into the World's content as a decoration — no longer catchable; needs EDIT access. A prompt shows when `G` would do something |
| `G` (near an animal decoration, no released animal nearby) | Undo the decoration | Removes it from the World and turns it back into a live, catchable animal |

## Residents (World View)

See [Avatars & Presence](06-AvatarsAndPresence.md#residents). Requires Avatar
Control Mode; the Avatar section's **Add Resident Here** / **Remove Resident**
and **Talk** buttons do the same without it.

| Input | Action | Notes |
|---|---|---|
| `R` (on open ground, no resident right beside you) | Add a resident whose home is where you stand | Saved into the World's content; needs EDIT access. Not on a rooftop, in water, or while riding |
| `R` (next to a resident) | Remove it from its World | A prompt shows **[R] Remove Resident**; undo with `Ctrl/Cmd+Z` |
| `T` (next to a resident) | Talk: it tells you what's around | Shown in a bubble over its head; talk again for something else. The Avatar section's and touch pad's **Talk** button does the same |
| **Focus: …** button (while a resident's words are up) | Look at what it mentioned | Camera only; your avatar stays put. Offered for landmarks, structures, builds and vehicles |
| **Build a … there** button (while a resident wonders aloud) | Start a build of your own on the spot it meant | Opens the Editor with a ready-made Village structure to change; publishing stands it there |

Your inventory, placed vehicles, and released animals are saved on this
device and survive a reload — see
[Avatars & Presence](06-AvatarsAndPresence.md#what-survives-a-reload).

## Selection (Editor; clicking a brick in World View only inspects it)

| Input | Action | Notes |
|---|---|---|
| Click a brick | Select it (replaces the selection) | in World View this opens the Inspection panel only — see [World View](03-WorldView.md#world-view-is-read-only--building-happens-in-the-editor) |
| `Shift`-click | Add brick to selection | |
| `Ctrl/Cmd`-click | Toggle brick in/out of selection | |
| `Shift`-drag | Marquee-select (replaces the selection) | `Ctrl/Cmd+Shift`-drag adds to the selection; a plain drag orbits the camera and leaves the selection as it is; a click on empty ground clears it |
| `Ctrl/Cmd+A` | Select All | |
| `Esc` | Clear Selection | Editor's own Escape chain, below — World View's own Escape only ever closes whichever panel is open |
| `Delete` / `Backspace` | Delete Selection — **Editor only** | one undo step; no keyboard binding at all in World View |
| Selection panel's **Focus** button — **Editor only** | Frame the camera on the selected brick(s), instantly | no keyboard shortcut; camera-only — never touches the build, selection, or undo history; brick selections only, not structure placements |

## Transform — keyboard (Editor only)

| Input | Action |
|---|---|
| `→` / `←` | Move selection along world X |
| `↑` / `↓` | Move selection along world Z |
| `PgUp` / `PgDn` | Move selection along world Y |
| `R` | Rotate +90° around the selection pivot |
| `Shift+R` | Rotate −90° |
| `T` | Tilt each selected brick onto its next side, keeping its bottom |
| `Shift+T` | Tilt the other way |
| `Shift` while gizmo-dragging | Precision mode (0.1× increments) |

## Transform — gizmo (Editor only)

| Input | Action |
|---|---|
| Hover a handle | Highlights it |
| Drag an axis handle (red X / green Y / blue Z) | Move along that axis (snapped) |
| Drag the center pad (amber) | Free move on the ground plane |
| Drag a selected brick | The same free move, for the whole selection; a click without dragging selects just that brick |
| Drag the rotation ring (purple) | Rotate around the pivot (snapped) |
| Release | Commit — exactly one undo step |
| `Esc` mid-drag | Cancel — nothing changes, no history |

If a member of a multi-brick drag or nudge would land on a brick outside
the selection, releasing there cancels the gesture instead of committing
it — every brick reverts to exactly where it started, with no new undo
entry. Rearranging bricks within the same selection is never treated as a
collision.

## Transform — numeric panel (Editor only)

In the Selection panel's **Exact position & rotation** section.

| Input | Action |
|---|---|
| Type in X/Y/Z/R fields | Exact values; empty field = unchanged |
| Absolute / Offset toggle | Target-the-pivot vs. plain delta |
| `Enter` or Apply | One operation, one undo step — never snapped |
| `Esc` in a field, or **Reset fields** | Empty the fields (never clears the selection) |

## Alignment & Distribution (Editor only)

Available in the Selection panel's **Align, distribute, repeat** section and
through the palette. Alignment needs **2+ bricks**; distribution needs
**3+**. Both operate on the whole selection bounds in **world axes** and
commit one command.

## Repeat (Editor only)

Also in the Selection panel's **Align, distribute, repeat** section. Creates **N**
additional copies of the selection, evenly offset along one axis, as
**one undo step** — the whole batch is collision-checked before anything
is created, so a mid-batch collision blocks the entire repeat rather than
creating some copies and not others.

| Input | Action |
|---|---|
| **Copies** field | How many additional copies (the original is never touched) |
| **Offset** field | Distance between each copy |
| **Repeat X / Y / Z** | Repeat along that world axis |

## Structures (Build Library) — Editor only

Composing, remixing, and your personal library — see
[The Editor](02-TheEditor.md#structures-composing-remixing-and-your-personal-library).

| Input | Action | Notes |
|---|---|---|
| Click a card in the **Structures** tab | Enter structure-placement mode, ghost preview follows the pointer | works for a built-in structure or one of your own **My Structures** |
| `R` / `Shift+R` while placing | Rotate the pending ghost ±90° | same placement-preview keys as a brick |
| Click | Commit — every brick in the structure lands as one undo step | refused at an occupied (red) position |
| `Esc` while placing | Cancel — nothing added | |
| Card's **⋮** menu, **Remix As New Build** | Start a brand-new build that begins as a copy of that structure | never modifies the library entry |
| Built-in card's **⋮** menu, **Remix to My Structures** | Add it to My Structures as-is | no build created, nothing extracted |
| Any card's **⋮** menu, **Info** | Show a read-only name/category/bricks/footprint/height/source/description panel | never editable |
| Selection with **1+ bricks**, then **Create Blueprint** (Selection panel's **Groups & blueprint** section, or Command Palette) | Open a small dialog (name / category / description + preview); save the selection as a new entry in **My Structures** | |
| **My Structures** card's **⋮** menu, **Rename** | Change a personal structure's name | personal structures only |
| **My Structures** card's **⋮** menu, **Remove** | Delete it from your library | never touches bricks already composed or remixed from it |
| Any card's **⋮** menu, **Export Blueprint** | Download it as a portable JSON file | built-in or personal |
| **Import Blueprint** button (beside the My Structures heading) | Add a blueprint file to your library as a new entry | fresh identity, even for a re-imported file |

## Structure Instances (Editor)

A **structure instance** places a whole saved build as a single,
selectable unit — a live reference, not a copy — see
[The Editor](02-TheEditor.md#structure-instances-a-live-reference).

| Input | Action | Notes |
|---|---|---|
| Toolbar **Recent** dropdown, a build's **Place** button | Enter Place-Structure mode targeting that build | clicking the build's name opens it instead |
| `R` / `Shift+R` while placing | Rotate the pending instance ±90° | same placement-preview keys as a brick |
| Click a placed instance (Select tool) | Select it as one unit, distinct from a brick selection | |
| Drag in the viewport, or the gizmo | Move / rotate the instance | |
| `Ctrl/Cmd+D` | Duplicate — places another instance of the same build | see [Duplicate](#duplicate-editor-only) — instance selections get a fresh instance instead of a fresh brick copy |
| Instance panel **X / Z / Rotation** fields, then Apply | Set an exact position/heading | Y (elevation) is always terrain-derived, never a target |
| Instance panel **Edit Source Build** | Open the referenced build to change its bricks | every instance updates, since an instance is a live reference |
| `Delete` / `Backspace` | Remove the instance | never touches the referenced build |

## Groups (Editor only)

In the Selection panel's **Groups & blueprint** section; with nothing
selected, the panel lists your groups so you can click one to select it.

| Operation | Availability |
|---|---|
| New group | bricks selected; asks for its name (suggesting *Group 1*), and the new group starts selected |
| Rename / Duplicate / Delete group | a group selected; Rename asks in the same field, as does a double-click on a group's name |
| Add to group / Remove from group | bricks selected and a group selected |

Group transforms (move/rotate/align/distribute/numeric) operate on the
resolved member bricks; membership itself is never changed by a
transform.

## Clipboard (Editor only)

| Input | Action | Notes |
|---|---|---|
| `Ctrl/Cmd+C`, or the Selection panel's **Copy** | Copy | requires a selection |
| `Ctrl/Cmd+V`, or the Selection panel's **Paste** | Paste | the button appears once the clipboard has something |

## Duplicate (Editor only)

| Input | Action | Notes |
|---|---|---|
| `Ctrl/Cmd+D` | Duplicate the current selection in place — one undo step | works on loose bricks or a resolved group; a structure-instance selection duplicates too — see [Structure Instances](#structure-instances-editor). Leaves the clipboard (and any pending paste offset) untouched |

The duplicate becomes the active selection, so it's ready to drag or nudge
immediately.

## History

| Input | Action | Where |
|---|---|---|
| `Ctrl/Cmd+Z` | Undo | Editor and World View |
| `Ctrl/Cmd+Shift+Z` or `Ctrl/Cmd+Y` | Redo | Editor and World View |

In the Editor on a computer, **Undo** and **Redo** are also the first
buttons in the toolbar; pointed at, each says which step it takes back or
puts back. A touch screen has them in its touch bar.

In World View, undo and redo apply to its annotation edits: landmarks,
region names and animal decorations. Its History panel (see
[World View](03-WorldView.md#history--previewing-and-restoring-earlier-states))
can also preview and restore them.

## Editor-only

| Input | Action |
|---|---|
| `1` / `2` | Switch Select / Place tool |
| `3` – `9` | Choose a recent brick, with Place on (its key is on its tile) |
| `Ctrl/Cmd+S` | Save build |

## Placement (Editor only)

These keys belong to the Place tool, so they don't appear in the Command
Palette (there, `R`/`Shift+R` rotate a *selection*). World View has no
Place tool at all.

| Input | Action | Notes |
|---|---|---|
| Move the pointer | Preview follows the hovered ground/brick face | tinted red when the position is currently occupied |
| `R` | Rotate the pending preview +90° | persists across brick switches; resets when you leave Place mode. Pressed before anything is hovered, it turns the next preview |
| `Shift+R` | Rotate the pending preview −90° | |
| `T` | Tilt the pending preview onto its next side | resets when you leave Place mode |
| `Shift+T` | Tilt the pending preview the other way | |
| Click | Commit the preview as a real Brick | refused at an occupied (red) position |
| `Shift`-drag | Lay a row of the brick, edge to edge, as one undo step | runs whichever way you drag further, at the first brick's height; red and refused if any spot is taken; `Esc` drops it while you drag |
| `Alt`-click a brick in the build (`Option`-click on a Mac) | Take up its type, colour, turn and tilt, with Place on | works from Select too; picks nothing on empty ground |
| Build Library **Color** swatch | Choose the color for the next bricks you place | resets to the brick type's default when you pick a different type — see [Brick colors](02-TheEditor.md#brick-colors) |

To recolor bricks you've already placed, select them and use the **Color**
swatch in the Selection section — one undo step per change.

## Touch screens

On a phone or tablet the same actions have on-screen controls. They appear
whenever the device has a touch screen, so a touch laptop shows them beside
its keyboard and mouse. On a screen 720 pixels wide or narrower, the page
also rearranges itself: the page links fold behind a **Menu** button, World
View's side panel opens from a **Panel** button, and the Editor's sidebar
becomes a sheet over the lower half of the view, opened from a **Tools**
button.

### Camera (both views)

| Touch | Action |
|---|---|
| One-finger drag | Orbit |
| Two-finger drag | Pan |
| Pinch | Zoom |
| Tap | World View: inspect what you tapped. Editor: the same as a click with the current tool |

### Walking (World View)

The touch pad appears while Avatar Control Mode is on; the **Walk** button
above the joystick turns the mode, and with it the pad, on and off.

| Control | Keys it stands for | Notes |
|---|---|---|
| Joystick | `W` / `A` / `S` / `D` | Push up to walk forward, sideways to turn; diagonals press both keys |
| Joystick pushed to the rim | `Shift` | Run |
| **Jump** | `Space` | Reads **Swim Up** in deep water |
| **Dive** | `C` | Shown while swimming |
| **Cruise** | `Alt` + `W`, then `Alt` + `Shift` + `W`, then `W` | Each tap: walk forward hands-free, then run, then stop. Shows **Cruise: Walk** / **Cruise: Run** while active. Pushing the joystick forward or back also stops it; sideways only steers |
| **Ride** / **Get Off** | `E` | Shown when a vehicle is in range, or while riding |
| **Store** / **Deploy** | `Q` | Shown when you can store the vehicle you're on, or deploy a stored one. Deploy names the vehicle, and its place in the list (such as 2/3) when you carry more than one |
| **‹** / **›** beside Deploy | `[` / `]` | Carrying 2+ vehicles: choose an older or newer one to deploy |
| **Catch** / **Release** | `F` | Shown when an animal is catchable nearby, or while carrying one |
| **Decorate** / **Undo Decoration** | `G` | Shown near an animal you released, or near a decoration. Unlike `G`, a refused decoration (no name, no EDIT access) says why |
| **↶** / **↷** | `←` / `→` | While riding: a 45° steering turn per tap |
| **Brake** | `Ctrl` (held) | While riding |

The pad's buttons replace the keyboard prompts, which are hidden while it
shows. A hands-free walk backward (`Alt` + `S`) has no touch button; one
started from a keyboard shows as **Cruise: Back**, and tapping it stops.

### Editing (Editor)

A tap selects with the Select tool. Placing takes two taps, since touch has
no hover to show a preview first: the first tap shows the ghost where the
brick or structure would go, and a second tap on the ghost, or **Place**,
puts it down. A tap somewhere else moves the ghost there instead. A drag
only moves the camera, so orbiting never places a brick or clears the
selection by accident. Choosing a brick or structure to place closes the
Tools drawer, so the next tap reaches the scene. The bar at the bottom of
the viewport stands in for the keys:

| Button | Same as | Notes |
|---|---|---|
| **Undo** / **Redo** | `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` | |
| **Rotate** | `R` | While placing, turns the ghost before you put it down; otherwise rotates the selection |
| **Tilt** | `T` | While placing a brick, lays its ghost on its next side (a structure doesn't tilt); otherwise tilts the selected bricks |
| **Place** | Click | While placing: puts the piece down where its ghost is. While placing, **Place** and **Cancel** take the places of **Delete**, **Multi** and **Box** |
| **Cancel** | `Escape` | While placing: stops placing, with nothing placed, and goes back to the Select tool |
| **Delete** | `Delete` | |
| **Multi** | `Ctrl/Cmd`-click | While on, each tap adds a brick to the selection or removes it |
| **Box** | `Shift`-drag | While on, a one-finger drag draws a selection box instead of moving the camera; with **Multi** also on, the box adds to the selection (`Ctrl/Cmd+Shift`-drag). The camera stays still while Box is on (a second finger cancels the box rather than zooming), so turn it off to move around again |
| **More** | `Ctrl/Cmd+K` | The Command Palette, which reaches every other editing action |

Gizmo handles work by touch as they do with a mouse, **Box** on or off:
drag a handle.

To pick up a brick from your build, as `Alt`-click does, hold a finger
still on it for half a second.

## Escape priority (Editor)

Escape is context-sensitive, in exactly this order:

1. **Active text input** — clears/blurs the field.
2. **Keyboard Shortcuts overlay** — closes the overlay (`?` also closes it).
3. **Command palette** — closes the palette.
4. **Active gizmo gesture** — cancels the drag (no history).
5. **Active marquee** — cancels the marquee.
6. **Otherwise** — clears the selection (in Place mode: exits placement).

### Escape in World View

An active text input still owns Escape the same way; otherwise Escape
closes whichever World View panel is open (the Focus panel, a naming
panel, and so on).
