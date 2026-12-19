# LNPlayer Main Window Layout — v1.2

This document defines the canonical composition. The SVG preview must follow these dimensions and relationships.

## Composition

The window is a two-column content layout beneath one title bar. The playback strip belongs to the video column only.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ LNPlayer                                             —   □   ×      │ 48
├───────────────────────────────────────────────────┬─────────────────┤
│                                                   │ Playlist        │
│                                                   │ Search          │
│                 Video canvas                      │ Queue rows      │
│                                                   │                 │
│                                                   │                 │
│                                                   │                 │
│ ┌───────────────────────────────────────────────┐ │                 │
│ │ Timeline                                      │ │                 │
│ │ Time · Transport · Volume · CC · Fullscreen   │ │                 │
│ └───────────────────────────────────────────────┘ │                 │
└───────────────────────────────────────────────────┴─────────────────┘
```

## Baseline geometry

- Reference artboard: 1440 × 900 px.
- Window frame: 14 px outer inset; 18 px outer corner radius.
- Title bar: 48 px.
- Content top: 76 px; content bottom: 818 px.
- Content height: 742 px.
- Video column: flexible; baseline x=32, width=1044 px.
- Inter-column gap: 16 px.
- Playlist: 316 px in the reference artboard; design baseline 320 px, user-resizable from 280 to 420 px.
- Playback strip: 76 px high, contained entirely inside the video column at its bottom edge. The upper 22 px is the timeline band; the lower 54 px is the transport band.
- Main window minimum design width: 960 px. Below the comfortable two-column width, playlist may collapse to a toggleable panel.

## Playback strip geometry

- One control strip only. Do not create a second timeline elsewhere in the window.
- Timeline sits at the top of the 76 px strip; elapsed time, track and total time share one baseline.
- The lower 54 px contains the centered transport cluster and right-aligned utility controls.
- The strip uses a dark translucent surface scoped to the video canvas for legibility; this does not change the global light Soft Modern palette.
- Transport row sits below the timeline.
- Time labels align with the timeline.
- Previous / Play-Pause / Next cluster is centered on the video column.
- Volume, subtitles and fullscreen controls are aligned to the right within the video column.
- Playlist column remains visually and interactively independent.

## Playlist geometry

- Header: 48 px.
- Search field: 36 px high.
- Rows: fixed 64 px high.
- Thumbnail: 72 × 44 px.
- Panel horizontal inset: 16 px.
- List viewport scrolls independently. Item count must match the actual rows represented in a static preview.
- Text uses a flexible column with ellipsis; duration and actions must not overlap.

## Alignment rules

- Video canvas and playlist share the same top and bottom bounds.
- Title-bar brand and window controls align to the shell edges.
- Playlist row thumbnails and text are vertically centered.
- Transport controls are centered relative to the video column, never the whole application.
- The playlist divider has a 1 px visible line and 3 px interactive hit target.

## Visibility behavior

- Playlist open: stable two-column layout.
- Playlist closed: video expands into the freed width; no empty reserved column.
- Playback strip visible: remains within video column and does not enlarge the outer window.
- Title bar remains stable and contains no navigation tabs.
- Playlist and playback strip do not compete for the same hover-trigger region.
