# LNPlayer Component Library — v1.1

All components use the tokens in [../design-system/tokens.md](../design-system/tokens.md) and icons from [../icons/lnplayer-icons.svg](../icons/lnplayer-icons.svg). This document is the single source of truth for component geometry.

## Button

- Variants: icon-quiet, icon-accent, text, split-menu.
- Default hit area: 36 × 36 px; compact: 32 × 32 px.
- Icon artwork: 20 × 20 px; window-control artwork: 16–18 px.
- Quiet button has no visible container at rest.
- Hover uses `surface-hover`; pressed uses `accent-soft`.
- Only the primary Play/Pause action may use a filled accent container.
- Do not scale icons or hit areas independently in composed screens.

## Seek bar

- Track height: 4 px at rest; 6 px on hover.
- Track background: `border-subtle`; played segment: `accent`.
- Scrubber: 10 px circle, white fill, 2 px accent outline.
- Time labels use 11–12 px tabular numerals.
- Hover preview is a separate floating component and must not alter track geometry.

## Volume control

- Icon hit area: 32 × 32 px.
- Horizontal slider track width: 88 px; track height: 4 px.
- Scrubber: 10 px circle.
- Muted state uses the mute icon; do not communicate mute through color alone.
- The 88 px width is fixed for the baseline composition. Responsive layouts may hide the percentage label, not stretch the slider arbitrarily.

## Playlist row

- Fixed row height: 64 px; horizontal padding: 10 px.
- Thumbnail: 72 × 44 px, radius 6 px; vertically centered.
- Filename: 13 px medium, one line, ellipsis on overflow.
- Duration/metadata: 11 px secondary, one line, ellipsis if needed.
- Text column has a flexible width with a reserved trailing-action area; text must never overlap duration or actions.
- Selected row: `surface-selected` with a 3 px accent marker.
- Hover: `surface-hover`; hover and selected are mutually exclusive visual states.
- Playing-but-not-selected uses a small accent playback indicator, not the selected background.
- Missing thumbnail uses a neutral surface and media glyph.
- Unavailable media uses muted text and a distinct unavailable indicator.

## Playlist panel

- Baseline width: 320 px; minimum 280 px; maximum 420 px.
- Header row: 48 px, title left and item count adjacent; search and overflow actions right.
- Search field: 36 px high; 8 px radius; panel horizontal inset: 16 px.
- Header actions use 32 × 32 px hit areas.
- Resizable divider: 1 px visible line, 3 px hit target; subtle accent on hover.
- List viewport is independently scrollable. Row height remains 64 px; no item is clipped by the panel's bottom edge.
- When hidden, the video region reclaims the full available width.

## Window controls

- Three independent hit targets: 44 × 36 px.
- Close uses the danger treatment only on hover.
- Icons are 16–18 px and optically centered.
- No pill-shaped group background around all three controls.

## Title bar

- Height: 48 px.
- Left: LNPlayer mark and wordmark only.
- Right: window controls only.
- No tabs, navigation, search, or media actions.
- Drag region must not overlap interactive controls.

## Playback control strip

- Belongs exclusively to the video column; never spans underneath the playlist.
- Baseline height: 76 px, including timeline and transport row.
- Timeline occupies the upper 22 px; transport row occupies the remaining area.
- Elapsed/total time labels align to the seek-bar baseline.
- Transport cluster is centered relative to the video canvas, not the application window.
- Volume, subtitles and fullscreen controls are grouped on the right of the video column.
- The strip overlays the reserved bottom area of the video canvas or uses an equal reserved region; showing it must not resize the outer window.
- There is exactly one timeline and one playback-control strip in the main-window composition.
