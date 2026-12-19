# LNPlayer Component Library — v1

All components use the tokens in [../design-system/tokens.md](../design-system/tokens.md) and icons from [../icons/lnplayer-icons.svg](../icons/lnplayer-icons.svg).

## Button

- Variants: icon-quiet, icon-accent, text, split-menu.
- Default hit area: 36 × 36 px; compact: 32 × 32 px.
- Icon artwork: 20 × 20 px.
- Quiet button has no visible container at rest.
- Hover uses `surface-hover`; pressed uses `accent-soft`.
- Only the primary Play/Pause action may use a filled accent container.

## Seek bar

- Track height: 4 px at rest; 6 px on hover.
- Track background: `border-subtle`.
- Played segment: `accent`.
- Scrubber: 10 px circle with a white fill and 2 px accent outline.
- Hover preview is a separate floating component, not part of the track geometry.

## Volume control

- Icon button plus horizontal slider.
- Slider width baseline: 88 px.
- Muted state uses the mute icon; do not communicate mute through color alone.

## Playlist row

- Height: 64 px; horizontal padding: 10 px.
- Thumbnail: 72 × 44 px, radius 6 px.
- Filename: 13 px medium; duration/metadata: 11 px secondary.
- Selected row: `surface-selected`, with a 3 px accent marker.
- Hover state must remain visually distinct from selected state.
- Long filenames truncate with ellipsis; never overlap duration or trailing actions.

## Playlist panel

- Baseline width: 320 px; minimum 280 px; maximum 420 px.
- Panel title row: 48 px.
- Search and overflow actions share one aligned control row.
- Resizable divider: 1 px at rest, 3 px hit target; hover accent is subtle.
- When hidden, the video region reclaims the full available width.

## Window controls

- Three independent hit targets: minimize, maximize/restore, close.
- Each target is 44 × 36 px.
- Close uses the danger treatment only on hover.
- Icons are 16–18 px, optically centered.
- No pill-shaped group background around all three controls.

## Title bar

- Height: 48 px.
- Left: LNPlayer mark and wordmark only.
- Right: window controls only.
- No tabs, navigation, search, or media actions.
- Drag region must not overlap interactive controls.

## Playback control strip

- Belongs to the main video region, not the playlist panel.
- Contains timeline, elapsed/total time, transport controls, volume, subtitles, and fullscreen.
- Transport cluster is centered relative to the video canvas.
- Secondary controls remain quiet until hover/focus.
- Do not let the strip change the outer window size when appearing.
