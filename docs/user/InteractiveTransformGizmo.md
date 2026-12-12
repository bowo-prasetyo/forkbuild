# Interactive Transform Gizmo

<!-- languages -->
**English** · [العربية](ar/InteractiveTransformGizmo.md) · [Deutsch](de/InteractiveTransformGizmo.md) · [Español](es/InteractiveTransformGizmo.md) · [Français](fr/InteractiveTransformGizmo.md) · [Bahasa Indonesia](id/InteractiveTransformGizmo.md) · [日本語](ja/InteractiveTransformGizmo.md) · [한국어](ko/InteractiveTransformGizmo.md) · [Português (Brasil)](pt-BR/InteractiveTransformGizmo.md) · [中文（简体）](zh/InteractiveTransformGizmo.md)
<!-- /languages -->

Whenever bricks are selected in the Editor, a gizmo
appears at the selection's pivot. Dragging its handles moves or rotates
the selection with a live preview; releasing commits the change as
**one undo step**. Selecting a single
[structure instance](02-TheEditor.md#structure-instances-a-live-reference)
in the Editor shows the exact same gizmo, with one difference: the green
Y-axis handle is inert. A placement's elevation always follows the terrain
underneath it — it's never a handle you drag or a value you type.

The gizmo is Editor-only. [World View](03-WorldView.md) is a read-only
exploration surface; to build on something you find there, use its
**Edit a Copy** button to open it here, in the Editor.

## The gizmo

```
    Y
    ↑
    │
    │
    ●──────→ X        ●  pivot
   /
  /
 Z

    ◯
  ◯ ● ◯               rotation ring (Y axis)
    ◯
```

| Handle | Color | What it does |
|---|---|---|
| Axis arrow | Red (X) | Drag to move along X only |
| Axis arrow | Green (Y) | Drag to move along Y only |
| Axis arrow | Blue (Z) | Drag to move along Z only |
| Center pad | Amber | Free move on the ground plane (X + Z) |
| Rotation ring | Purple | Drag to rotate around the pivot |

Handles highlight when you hover them, and glow brighter while you
drag them. The gizmo keeps a comfortable screen size no matter how far
you zoom out.

## The pivot

The white marker at the gizmo's center is the **pivot**:

```
┌───────────────┐
│ ■           ■ │
│               │
│       +       │ ← pivot (selection bounds center)
│               │
│ ■           ■ │
└───────────────┘
```

- Select one brick → the pivot sits at that brick's center.
- Select several bricks → the pivot sits at the center of the box
  around all of them.
- Rotation always happens around the pivot.

The pivot follows your selection automatically: select A, then add B,
then undo a move — the gizmo repositions itself every time.

## Moving

1. Select one or more bricks.
2. Grab an axis handle to move along that axis, or the center pad for
   free movement along the ground.
3. The selection follows the pointer live.
4. Release to commit.

## Rotating

1. Select one or more bricks.
2. Drag the purple ring. The selection rotates around the pivot as you
   drag.
3. Release to commit.

For multi-selections, every brick orbits around the shared pivot *and*
turns by the same angle — the arrangement keeps its shape.

## Committing, cancelling, doing nothing

| You… | Result |
|---|---|
| Release the mouse | Change committed — **exactly one** entry in the undo history, no matter how many bricks moved |
| Press `Escape` mid-drag | Cancel — everything snaps back exactly; history is untouched |
| Click-release without moving | Nothing — no command, no history entry |

`Ctrl/Cmd+Z` undoes the entire gesture in one step; `Ctrl/Cmd+Y` (or
`Ctrl/Cmd+Shift+Z`) redoes it.

## While you drag, the gesture owns the pointer

During a drag the camera will not orbit, nothing else can be selected,
and shortcuts are ignored — the drag can't accidentally fight the
camera. Release (commit) or `Escape` (cancel) returns everything to
normal. Releasing the mouse *outside* the viewport still commits
cleanly.

## Groups

Selecting a group selects its member bricks — and the gizmo treats
them exactly like any multi-selection:

- Drag moves every member; rotate spins every member around the shared
  pivot.
- The group itself is untouched: membership never changes because of a
  transform. (The gizmo doesn't even know groups exist.)
- One undo restores every member to where it was.

## Snapping

Drags snap by default — 1 World Unit for movement (the same step an arrow
key nudges by) and 15° for rotation (finer than the 90° turn `R` makes).
Hold **Shift** while dragging for **precision mode**: 0.1× the normal
increment (0.1 World Units, 1.5°), for fine adjustments the default grid is
too coarse for.

The **numeric transform panel** and **alignment/distribution** are the
exception on purpose — they always apply the exact value or exact geometric
result you asked for, never snapped, since you already typed (or asked for)
something precise.

## Collision blocks the commit

Moving or rotating a selection checks the result against every brick
*outside* the selection before it's allowed to land. If any member would
overlap something already there, releasing there doesn't commit — every
brick in the selection reverts to exactly where it was, with no new undo
entry, the same way releasing over an occupied cell with a single placed
brick refuses the click. Rearranging bricks *within* the same selection
(two members trading places under a rotation, say) is never treated as a
collision. This check applies to gizmo drags, keyboard nudges, and
rotation alike; alignment, distribution, and the numeric transform panel
are not gated by it, since those compute an exact, deliberate result
rather than a free-form move.

## What the gizmo doesn't do

- **Scale** — bricks can't be resized, so there are no scale handles.
- **Drag-duplicate** — there's no modifier for copying while dragging; use
  `Ctrl/Cmd+D` to duplicate the selection in place first (see
  [The Editor](02-TheEditor.md#copy-paste-and-duplicate)), then drag the
  copy.

## Tips

- Hover the rotation ring and drag slowly for fine control — small
  pointer arcs near the pivot are still precise, because rotation is
  measured as an angle, not a distance.
- Use an axis handle when you want to keep two coordinates perfectly
  fixed — the constraint is exact, not visual.
- Combine surfaces: nudge with arrow keys for whole-unit steps, then
  finish with a Shift-drag for fine positioning. Undo/redo treats both the
  same way — one step per gesture.

