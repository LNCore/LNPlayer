# LNPlayer Main Window Layout — v1

## Composition

The window is a two-column content layout beneath a single title bar.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ LNPlayer                                             —   □   ×      │
├───────────────────────────────────────────────────┬─────────────────┤
│                                                   │                 │
│                                                   │   Playlist      │
│                                                   │                 │
│                 Video canvas                      │   Search        │
│                                                   │   Queue rows    │
│                                                   │                 │
│                                                   │                 │
├───────────────────────────────────────────────────┴─────────────────┤
│ Timeline + transport + playback options                             │
└─────────────────────────────────────────────────────────────────────┘
```

## Baseline proportions

- Reference artboard: 1440 × 900 px.
- Title bar: 48 px.
- Content region: remaining height above the control strip.
- Playlist: 320 px baseline width, user-resizable from 280 to 420 px.
- Video area: flexible; receives all remaining horizontal space.
- Playback strip: 76 px including timeline and control row.
- Main window minimum design width: 960 px; below this, playlist can collapse to a toggleable panel.

## Alignment rules

- Outer content inset: 16–20 px.
- Title bar content aligns to the main content's left/right edges.
- Video canvas and playlist panel share the same top and bottom alignment.
- Playlist rows align to a consistent thumbnail/text grid.
- Transport controls are centered relative to the video canvas, not the full application window.
- Time labels align to the seek bar baseline.

## Visibility behavior

- Playlist open: video and playlist form a stable two-column layout.
- Playlist closed: video expands into the freed width.
- Control strip visible: it overlays or uses its reserved region within the main content; it must not enlarge the window.
- Title bar remains stable; no navigation tabs are introduced.
- The playlist and playback strip must not compete for the same hover-trigger region.

## Explicitly out of scope for this layout draft

- Qt widget hierarchy, event filters, hit testing and native window integration.
- Playback state logic.
- Exact responsive breakpoints beyond the minimum-width behavior above.
