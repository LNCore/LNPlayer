# LNPlayer UI Design

## Current direction

**Soft Modern** is the fixed visual direction. Do not reinterpret the style on each iteration.

- Light white and warm-neutral surfaces with a restrained warm-red accent.
- No navigation tabs in the title bar.
- Borderless window with a custom title bar.
- Main video canvas with an independent right-side playlist.
- Playback controls aligned to the video canvas.
- Unified, reusable SVG icon language.

## Design workflow

Design assets are authored independently first, then composed into a complete interface:

1. Design tokens and typography.
2. SVG icon system.
3. Reusable controls and playlist components.
4. Window layout and interaction rules.
5. Composed main-window preview.
6. Consistency review.

A change to one component must not silently change unrelated parts of the visual system.

## Assets

| Path | Purpose |
|---|---|
| `design-system/tokens.md` | Color, typography, geometry, elevation and interaction tokens |
| `icons/lnplayer-icons.svg` | Reusable SVG symbol library |
| `components/component-spec.md` | Component behavior and visual rules |
| `components/component-sheet-v1.svg` | Visual component inventory and state samples |
| `layouts/main-window-layout.md` | Main-window proportions and composition rules |
| `lnplayer-ui-sketch-v2.svg` | Historical exploratory sketch; not the source of truth |

## Canonical geometry (v1.2)

- Title bar: 48 px.
- Playlist: 320 px baseline (280–420 px adjustable); row height: 64 px.
- Playlist thumbnail: 72 × 44 px.
- Playback strip: 76 px, contained entirely within the video column.
- Volume slider: 88 px.
- Main-window preview contains one timeline and one playback strip; the playlist item count matches the visible rows.

`components/component-spec.md` is the component geometry and state source of truth. The component sheet documents all seven playlist row states and the dedicated dark video-control surface. The global palette is red and white; the playback strip retains its dedicated dark translucent surface. Main-window and component previews reference the shared SVG icon symbols. `layouts/main-window-layout.md` is the composition source of truth. The SVG previews must follow both.

## Design constraints

- Design-only work; no Qt/player code is changed in this phase.
- Keep the title bar free of navigation tabs.
- Playlist is a resizable right-side panel.
- Hiding the playlist lets the video canvas expand.
- Controls must not expand the outer window when shown.
- Reuse tokens and components when composing screens.
