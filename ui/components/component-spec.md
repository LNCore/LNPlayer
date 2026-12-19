# LNPlayer Component Library — v1.2

All components use [../design-system/tokens.md](../design-system/tokens.md). Icon artwork comes from the shared symbol library [../icons/lnplayer-icons.svg](../icons/lnplayer-icons.svg). Composed previews must reference these symbols rather than redraw equivalent icons.

## Button

- Variants: icon-quiet, icon-accent, text, split-menu.
- Default hit area: 36 × 36 px; compact: 32 × 32 px.
- Icon artwork: 20 × 20 px; window-control artwork: 16–18 px.
- Quiet button has no visible container at rest.
- Hover uses `surface-hover`; pressed uses `accent-soft`.
- Only the primary Play/Pause action may use a filled accent container.
- Keep the hit area independent from the visible icon dimensions.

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
- Muted state uses the shared `mute` symbol; do not communicate mute through color alone.
- The 88 px width is fixed for the baseline composition. Responsive layouts may hide the percentage label, not stretch the slider arbitrarily.

## Playlist row

- Fixed row height: 64 px; horizontal padding: 10 px.
- Thumbnail: 72 × 44 px, radius 6 px; vertically centered.
- Filename: 13 px medium, one line, ellipsis on overflow.
- Duration/metadata: 11 px secondary, one line, ellipsis if needed.
- Text column is flexible and reserves a trailing-action area; text must never overlap duration or actions.
- Default: `surface-soft` or transparent panel surface.
- Hover: `surface-hover`; selected and hover are mutually exclusive visual states.
- Selected: `surface-selected` with a 3 px accent marker.
- Playing-but-not-selected: small accent playback indicator, without selected background.
- Missing thumbnail: neutral thumbnail surface and media glyph; filename remains normal.
- Unavailable media: muted filename and distinct unavailable indicator.
- Long filename: single line with end ellipsis; never wrap or push metadata outside the row.
- Every row state retains the same 64 px height and 72 × 44 px thumbnail geometry.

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
- Icons are 16–18 px and optically centered. SVG previews must render the artwork at 18 × 18 px inside each 44 × 36 px hit target.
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
- Upper timeline band: 22 px. Put elapsed time, seek track and total time on one horizontal baseline.
- Lower transport band: remaining 54 px. Put previous / play-pause / next in a centered cluster, centered on the video canvas.
- Volume, subtitles and fullscreen controls share the lower band and align to its vertical center on the right.
- Filename/status may appear at the left of the lower band; it must not collide with the centered transport cluster.
- Use a dedicated dark translucent control surface over video for contrast. This is a playback-only surface treatment, not a change to the global light Soft Modern palette.
- Timeline is the only progress track in the strip. Do not duplicate progress or time labels elsewhere in the strip.
- The strip overlays the reserved bottom area of the video canvas or uses an equal reserved region; showing it must not resize the outer window.
- There is exactly one timeline and one playback-control strip in the main-window composition.

## Shared icon source

- Use the symbol IDs in `lnplayer-icons.svg` for play, pause, previous, next, volume, mute, subtitles, fullscreen, minimize, maximize, restore, close, search and more.
- Do not redraw an icon in a preview when a matching symbol exists.
- Set icon color at the consuming SVG instance; do not fork symbol path geometry for light and dark surfaces.
