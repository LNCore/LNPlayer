# LNPlayer Design System — Soft Modern Red & White

Status: foundation draft v1  
Scope: visual design only; no Qt implementation.

## Design principles

- Soft modern desktop application, not a web dashboard and not a traditional dark media player.
- Clean white surfaces with a restrained warm-red accent. Keep red focused on selection, playback progress and primary actions.
- Clear hierarchy through spacing, typography and surface contrast; avoid decorative glass, glow and excessive gradients.
- One consistent icon grammar: rounded line caps, 1.8 px stroke, 24 × 24 viewBox.
- Keep the video canvas visually dominant. The playlist is a distinct but quiet utility surface.
- Components must be authored independently and reused in the composed window.

## Color tokens

| Token | Value | Usage |
|---|---|---|
| `canvas` | `#F7F7F8` | Outer application canvas |
| `surface` | `#FFFFFF` | Main panels |
| `surface-soft` | `#F3F3F5` | Secondary panel and control backgrounds |
| `surface-hover` | `#F0EFF0` | Hover states |
| `surface-selected` | `#FCEBED` | Selected playlist item |
| `text-primary` | `#29292D` | Primary text |
| `text-secondary` | `#777780` | Secondary text and metadata |
| `text-muted` | `#A2A0A4` | Disabled or tertiary text |
| `border-subtle` | `#EAE8E9` | Quiet separators |
| `accent` | `#D94A50` | Primary action and progress |
| `accent-hover` | `#C83D44` | Accent hover |
| `accent-soft` | `#FCEBED` | Accent background |
| `danger` | `#C83D44` | Close/destructive emphasis only |

## Typography

- Primary family: Segoe UI Variable; fallback: Segoe UI, Microsoft YaHei UI, sans-serif.
- Window brand: 15 px / semibold.
- Panel title: 15 px / semibold.
- Body and playlist filename: 13 px / regular or medium.
- Metadata and timestamps: 11–12 px / regular.
- Use tabular numerals for timestamps and playback positions.
- Avoid oversized display typography in utility controls.

## Geometry

| Token | Value |
|---|---:|
| Window corner radius | 18 px |
| Main panel radius | 12 px |
| Control radius | 8 px |
| Small control radius | 6 px |
| Playlist item radius | 9 px |
| Base spacing unit | 4 px |
| Compact control height | 32 px |
| Standard control height | 36 px |
| Title bar height | 48 px |
| Playlist width baseline | 320 px |
| Main content inset | 20 px |
| Icon size | 20–22 px |

## Elevation and borders

- Default surfaces use a 1 px `border-subtle` outline.
- Use a very soft shadow only for detached popovers and floating menus.
- Do not apply blur/glass effects to the entire application shell.
- Do not use neon glow, strong gradients or heavy card shadows.
- The title bar should visually belong to the main shell, not look like a separate toolbar.

## Interaction states

- Default: neutral icon/text on transparent or surface background.
- Hover: `surface-hover`; icon/text shifts slightly toward `text-primary`.
- Pressed: `accent-soft` for primary controls, no scale animation.
- Selected: `surface-selected` with a narrow accent marker or accent icon.
- Disabled: `text-muted`, no opacity stacking.
- Focus: 2 px accent outline with 2 px offset.

## Layout invariants

1. No navigation tabs in the title bar.
2. Title bar contains only the LNPlayer identity and window controls.
3. Playlist remains a right-side independent panel with a resizable divider.
4. Playback controls overlay or occupy the reserved bottom control region without increasing the video content's outer window footprint.
5. Hiding the playlist expands the video area; it must not leave an empty reserved column.
6. Component changes must not redefine global tokens or unrelated components.
