# RTS overhaul spec: "Foundry Deck"

Status: proposed (art director). Supersedes the "Materials and frames" and amber "command" role of `docs/art-bible.md` once the owner approves the decisions in section 8. Map rules in `docs/map-art-brief.md` (one light from the NW, dark terrain, perf rules) still hold. This browser look is also the **visual reference for the later Unity or Unreal port**: tokens are given engine-neutrally (2.7), structures and vehicles as model sheets (5.7), and section 9 says what carries over.

**Reference resolution:** 1440×900. Every pixel value is at that size unless a row says otherwise. Engines use the same numbers as their reference resolution (UMG DPI curve, Unity PanelSettings).

## 1. Target

**Foundry Deck** is Forge Command's own take on the late-90s/2000s real-time-strategy command console. The player sits at the war-production board's console: a heavy gunmetal deck bolted round a lit situation map, with LED counters across the top, a radar scope and a rack of picture-tile command keys on the right, and brass trim where a hand would touch. Metal is the frame and light is the information. Plates are steel, trim is brass, and anything that glows (amber, red, cyan, violet, green) is a status. The map is a painted night theatre with chunky three-quarter-view industrial structures in team-coloured trim, each one selectable with corner brackets and an output bar like a unit.

Genre references, described in words only. Reproduce none of their layouts, emblems, fonts or colours.
1. **The sidebar RTS.** A tall machined sidebar with a radar screen at the top, a grid of framed picture tiles for building and ordering, and money on a lit counter.
2. **The isometric empire builder.** Big, readable three-quarter-view buildings on rich terrain, construction rising in stages, and a small team-colour flag or band on every structure.
3. **The military console sim.** Recessed CRT glass, riveted bezels, stencilled labels, rocker switches and indicator lamps, with radio-channel messages.

## 2. Design tokens

Add these to `:root` in `src/index.css` as hex custom properties (`--fd-*`). Expose them in `tailwind.config.js` under `colors.fd`. The existing `--ops-*` triplets stay.

### 2.1 Palette

| Token | Hex | Use |
|---|---|---|
| `--fd-gm-950` | `#05070A` | deepest recess, outer page, shroud |
| `--fd-gm-900` | `#0A0D11` | keylines, rivet shadow |
| `--fd-gm-800` | `#141A22` | deck base (bar, sidebar body) |
| `--fd-plate-700` | `#1B222B` | plate bottom |
| `--fd-plate-600` | `#232B36` | plate middle |
| `--fd-plate-500` | `#343E4B` | plate top |
| `--fd-plate-400` | `#4A5564` | bevel light edge |
| `--fd-steel-300` | `#8794A6` | etched lines, idle icon stroke |
| `--fd-steel-200` | `#B9C4D2` | icon stroke, specular |
| `--fd-rivet-hi` | `#DCE4EE` | rivet highlight |
| `--fd-rivet-mid` | `#8C98A8` | rivet body |
| `--fd-rivet-lo` | `#3A434F` | rivet edge |
| `--fd-brass-700` | `#5C4A24` | brass shadow |
| `--fd-brass-500` | `#9C7F45` | brass body, active underline |
| `--fd-brass-400` | `#B89A55` | primary button face |
| `--fd-brass-300` | `#D8BE7E` | brass highlight, hover edge |
| `--fd-brass-200` | `#F0DFAE` | brass specular, active icon |
| `--fd-glass-900` | `#060B10` | screen base |
| `--fd-glass-800` | `#081017` | panel-body screen |
| `--fd-glass-700` | `#0E1820` | card in a screen |
| `--fd-text` | `#D6DFEB` | reading text (= ops-text) |
| `--fd-text-dim` | `#8E9EB6` | secondary (= ops-dim, 6.5:1 on glass) |
| `--fd-text-hi` | `#F2F6FA` | active labels, LED lit |
| `--fd-stencil` | `#AEB9C7` | stencil labels on metal |
| `--fd-engrave` | `#1B1407` | text on brass (6.9:1 on brass-400) |
| `--fd-select` | `#EAF2FA` | map selection brackets, focus ring |

**Status colours (unchanged; Okabe–Ito twins stay):** amber `#F5B13D` short/strained, red `#F2545B` down/danger, cyan `#38D6F5` the player's/on, violet `#A78BFA` foreign/air, green `#34D399` good, blue `#3B82F6` (info links). These are the only colours that glow.

**The brass rule.** Brass is a *material*: always a gradient, always with dark engraved text or a steel icon, never a glow and never flat text on dark. Amber is *light*: flat, bright, on dark. That difference keeps them apart, and they never sit side by side as equals. Decorative red, amber and yellow are banned. Hazard stripes are gunmetal (2.6).

### 2.2 Typography (all bundled via `@fontsource` in `src/main.tsx`; no new fonts)

| Role | Face | Size / weight / tracking | Case |
|---|---|---|---|
| Wordmark (title) | Barlow Condensed | 76px / 700 / 0.16em | UPPER |
| Dialog heading | Barlow Condensed | 26px / 700 / 0.12em | UPPER |
| Plate heading | Barlow Condensed | 15px / 700 / 0.12em | UPPER |
| Cameo tile label | Barlow Condensed | 12px / 600 / 0.03em | UPPER |
| Button, rocker tab | Barlow Condensed | 13px / 600 / 0.08em | UPPER |
| Stencil label | Barlow Condensed | 11px / 600 / 0.14em | UPPER (labels only, never sentences) |
| LED counter | JetBrains Mono | 22px / 500 / 0.02em, `tnum` | as data |
| LED small (clock date, badges) | JetBrains Mono | 15px / 500 (badges 12px) | UPPER |
| Channel prefix | JetBrains Mono | 11px / 400 / 0.06em | UPPER, codes only, never prose |
| Body | Inter | 12.5px / 400 / line-height 1.5 | sentence |
| Card title | Inter | 13px / 600 | sentence; weapon and maker names as written |

Never `text-transform` Inter text or real designations.

**LED ghost segments.** Every LED readout is two stacked spans. The back span holds the value with every digit replaced by `8`, in `rgba(242,246,250,0.07)`, `aria-hidden`. The front span holds the value in `--fd-text-hi` (or its status colour), with `text-shadow: 0 0 6px rgba(200,225,255,0.35)`; the status colour replaces the rgba when tinted. Both have the same font, so the unlit segments line up behind the lit ones.

### 2.3 Bevel recipes (`@layer components`)

```css
.fd-plate {              /* raised plate */
  background: linear-gradient(180deg, #343E4B 0%, #232B36 45%, #1B222B 100%);
  border: 1px solid #0A0D11;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 1px 0 0 rgba(255,255,255,.06),
              inset 0 -1px 0 rgba(0,0,0,.55), inset -1px 0 0 rgba(0,0,0,.35),
              0 2px 0 rgba(0,0,0,.5), 0 6px 14px rgba(0,0,0,.35);
}
.fd-deck {               /* heavy frame: command bar, sidebar, dialogs */
  background: linear-gradient(180deg, #1E2631, #141A22);
  border: 3px solid; border-color: #4A5564 #1A2028 #0E1217 #3A4452;
  box-shadow: inset 0 0 0 1px #0A0D11, 0 4px 18px rgba(0,0,0,.55);
}
.fd-well {               /* recessed well: LEDs, inputs, clock, tile icon */
  background: linear-gradient(180deg, #070B10, #0C1219);
  border: 1px solid; border-color: #05070A #2A3340 #3A4553 #05070A;
  box-shadow: inset 0 2px 4px rgba(0,0,0,.75), inset 0 0 0 1px rgba(0,0,0,.4), 0 1px 0 rgba(255,255,255,.06);
}
.fd-key { /* button rest = .fd-plate, padding 4px 12px, radius 2px */ }
.fd-key:hover:not(:disabled) {
  background: linear-gradient(180deg, #3E4958 0%, #2A333F 50%, #212932 100%);
  box-shadow: 0 0 0 1px rgba(216,190,126,.45), inset 0 1px 0 rgba(255,255,255,.18), 0 2px 0 rgba(0,0,0,.5);
  color: #F2F6FA;
}
.fd-key:active:not(:disabled), .fd-key[aria-pressed='true'], .fd-key.is-on {
  background: linear-gradient(180deg, #151B22, #1E2630);
  box-shadow: inset 0 2px 3px rgba(0,0,0,.7), inset 0 0 0 1px rgba(0,0,0,.5), 0 1px 0 rgba(255,255,255,.05);
  transform: translateY(1px);
}
.fd-key:focus-visible { outline: 2px solid #EAF2FA; outline-offset: 2px; }
.fd-brass-bar { height: 3px; background: linear-gradient(180deg, #F0DFAE 0, #D8BE7E 20%, #9C7F45 60%, #5C4A24 100%); }
```

Transitions: `background-color, box-shadow, color 120ms`. Never transition `background-image`, so the gradients swap instantly.

### 2.4 Rivets and screws

```css
:root {
  --fd-rivet: radial-gradient(circle at 40% 35%, #DCE4EE 0, #8C98A8 1.2px, #3A434F 2.6px, #0B0E12 3.4px, transparent 3.9px);
  --fd-screw: linear-gradient(45deg, transparent 44%, #0B0E12 44% 56%, transparent 56%), var(--fd-rivet);
}
.fd-rivets { position: relative; }
.fd-rivets::after {      /* ::after, because .fc-menu-item already uses ::before */
  content: ''; position: absolute; inset: 5px; pointer-events: none;
  background: var(--fd-rivet) left top / 8px 8px no-repeat, var(--fd-rivet) right top / 8px 8px no-repeat,
              var(--fd-rivet) left bottom / 8px 8px no-repeat, var(--fd-rivet) right bottom / 8px 8px no-repeat;
}
.fd-screws::after { /* same with --fd-screw */ }
```

Rivets go on decks, dialogs, cameo tiles and title-menu plates. Screws go on the radar bezel and clock console. Leave 12px of padding clear of rivets, so text never touches one.

### 2.5 Glass (screens)

```css
.fd-glass {
  background: radial-gradient(ellipse 120% 90% at 50% 0%, rgba(120,170,200,.06), transparent 60%), #081017;
  box-shadow: inset 0 0 0 1px #000, inset 0 3px 10px rgba(0,0,0,.8), inset 0 -1px 0 rgba(255,255,255,.04);
}
.fd-glass-scan { /* radar, LED wells, title only, never behind body text */
  background-image: repeating-linear-gradient(180deg, rgba(255,255,255,.025) 0 1px, transparent 1px 3px), /* then .fd-glass layers */;
}
.fd-glass-glare::before { content:''; position:absolute; inset:0; pointer-events:none;
  background: linear-gradient(160deg, rgba(255,255,255,.05), transparent 35%); }
```

All of these are static. Nothing animates on glass except the radar sweep (5.6).

### 2.6 Hazard stripe

- **Decorative**, for chrome headers, the under-way card and construction plinths: `repeating-linear-gradient(-45deg, #2A2F37 0 6px, #111419 6px 12px)` in a 6px band.
- **Danger only**, on danger dialogs: `repeating-linear-gradient(-45deg, rgb(var(--ops-red)/.85) 0 8px, #0A0D11 8px 16px)` in an 8px band.

### 2.7 Engine-neutral form of the tokens

The CSS in 2.3–2.6 is one rendering of the materials below. Each material is a set of five layers, defined without CSS. A 9-slice export of each, drawn at 2× from these values, is the engine's source.

| Material | Fill, top → bottom | Edge light (px, colour) | Edge dark (px, colour) | Outer | Radius |
|---|---|---|---|---|---|
| Plate | `#343E4B` 0 → `#232B36` .45 → `#1B222B` 1 | top 1 white 14%, left 1 white 6% | bottom 1 black 55%, right 1 black 35%; keyline 1 `#0A0D11` | 2px down, black 50% | 2 |
| Deck | `#1E2631` → `#141A22` | 3px bevel: top `#4A5564`, left `#3A4452` | right `#1A2028`, bottom `#0E1217`; keyline 1 `#0A0D11` | 4px down, black 55% | 0 |
| Well | `#070B10` → `#0C1219` | bottom 1 `#3A4553`, right 1 `#2A3340`, outer 1 white 6% | top and left 1 `#05070A`; inner shade 2px black 75% | – | 2 |
| Key hover | `#3E4958` → `#2A333F` → `#212932` | as Plate, top 18% | as Plate | 1px ring brass-300 at 45% | 2 |
| Key pressed | `#151B22` → `#1E2630` | bottom 1 white 5% | inner shade 2px top, black 70% | – (content offset +1px y) | 2 |
| Brass | `#F0DFAE` 0 → `#D8BE7E` .12 → `#B89A55` .55 → `#9C7F45` 1 | top 1 white 45% | keyline 1 `#5C4A24` | 2px down, black 50% | 2 |
| Glass | `#081017`, top-centre ellipse lift white-blue 6% | – | inner shade 3px top, black 80%; keyline 1 black | – | 0 |
| Module (card) | `#0E1820` flat | top 1 white 5% | border 1 `#263241` | – | 2 |

- **Overlays** are separate tiled sprites, so any engine draws them the same way:
  - rivet: an 8×8 sprite;
  - screw: an 8×8 sprite with a 45° slot;
  - scanline: a 1×3 tile, white 2.5% on row 1;
  - decorative hazard: a 12×12 tile;
  - segment gap: an 8×1 tile.
- **Component states** are Normal, Hovered, Pressed, Disabled (40% opacity) and Selected. They are a fixed set per component in section 4, and each maps one-to-one to a CommonUI button style or a USS pseudo-class (`:hover`, `:active`, `:checked`, `:disabled`).

| Token form | CSS (this game) | Unreal UMG / CommonUI | Unity UI Toolkit (USS) |
|---|---|---|---|
| Colours | `--fd-*` hex | a Data Table or `FLinearColor` palette asset (sRGB hex) | USS variables `--fd-*` (USS supports custom properties) |
| Materials | 2.3–2.6 recipes | Slate Brush, draw type Box (9-slice, margin 0.25) from the 2× export, or one UI material with fill and edge parameters | `background-image` with `-unity-slice-*` from the 2× export. Per-edge `border-*-color` and `border-radius` are native; gradients and shadows are baked |
| Type scale | px | CommonTextStyle per row of 2.2; UE font size ≈ px × 0.75 (points at 96 DPI) | `font-size` in px, a Font Asset per face |
| Glow (LED, lamps) | `text-shadow` / lit fill | the SDF font's outline or glow parameter; the lamp as a sprite | `-unity-text-outline`, the lamp as a sprite |
| Motion | 120 / 180–220 / 900 ms, ease (0.2,0.7,0.2,1) | UMG animation curves with the same timings | USS `transition` with the same timings |

The faces are OFL (Barlow Condensed, Inter, JetBrains Mono). Import them as SDF font assets in both engines.

## 3. Layout

`Shell.tsx`'s `CHROME` becomes width-dependent. The map SVG stays full-viewport (no remount, no perf change). The bezel is a `pointer-events:none` overlay sized to the map's safe area, and the sidebar is opaque over the map.

| | 1100–1599 wide | ≥1600 wide |
|---|---|---|
| Command bar height | 60 | 64 |
| Sidebar width | 484 | 528 |
| Sidebar inner (8px rails) | 468 | 512 |

### 3.1 Command bar (`header.fc-cmdbar`, `.fd-deck`, flush to the top, full width, brass bar 3px along its bottom edge)

Left to right at 1440:
1. **Emblem plate**: 216px wide, emblem 40px plus a 2-line wordmark (Barlow 700 18px, 0.14em; country in stencil 11px).
2. **Four LED counters** (treasury, readiness, confidence, season). Each is a `.fd-well.fd-glass-scan`, 148×44 with a 6px gap. Inside: a 28×28 icon socket (`.fd-plate`, icon steel-200 1.5 stroke), a stencil label at 11px above, and LED digits at 22px. Status tints apply to the digits only, as today.
3. **Crisis chip**: unchanged, reskinned as `.fd-key` with a red lamp.
4. Flex spacer.
5. **Clock console**: `.fd-deck.fd-screws`, 312×48. It holds the date as LED small 15px in a well ("11 DEC · YR 1"), the pause dial (36px circle, steel ring, brass ring when paused), five speed pips as LED bars 6×16 (lit = `--fd-text-hi`, unlit = ghost), and the step keys. The "PAUSED · SPACE TO RUN" line moves to a stencil label under the date.
6. **Utility keys**: five 36×36 `.fd-key` squares with 18px icons.

At 1100–1279, counter labels hide (keep `aria-label` and `title`) and counters shrink to 112 wide. At ≥1600, LED digits are 24px and counters 164 wide. **Nothing may wrap or overlap:** run the 1100 screenshot as acceptance.

### 3.2 Command sidebar (`aside#panels`, `.fd-deck`, x = W − sidebarW, y = barH → H)

Stacked with 6px gaps:
1. **Radar module**: 166px tall at 1440×900 (screen 210×150), 206px at ≥1600 (screen 266×190). It is a `.fd-plate.fd-screws` bezel, 8px deep, around a `.fd-glass-scan` screen.
   - To its right, a **lamp column** with three stencil rows, each with an 8px lamp: FRONT (status word), DECISIONS (LED count), RIVAL (LED count). These are buttons that jump to the panel.
   - **Collapse rule:** below 1000px viewport height the radar starts collapsed to a 30px strip ("RADAR ▸" plus the three lamps inline). The user's choice is saved in prefs.
2. **Cameo tiles** (group tabs): one row of 6, `grid-template-columns: repeat(6, 1fr)`, gap 4, height 64 (≈74×64 at 1440).
   - Each tile: `.fd-plate.fd-rivets`, an icon well 44×32 (`.fd-well`) with a 26px icon, and a label 12px below.
   - Count badge: an LED pill 18×16, top-right, inside the tile, red or amber per status.
   - Active tile: pressed (`.is-on` recipe), brass bar 3px across the top, icon well glow `radial-gradient(circle, rgba(216,190,126,.18), transparent 70%)`, icon stroke `--fd-brass-200`, label `--fd-text-hi`.
   - **Fallback:** if any label clips at 1100, switch to a 3×2 grid of 40px horizontal tiles (icon left, label right).
3. **Sub-tab rocker**: one `.fd-well` 34px tall holding `.fd-key` segments, 13px labels. Active is pressed, with a 2px brass-500 underline inset 6px and `--fd-text-hi`. Scrolls horizontally as today if needed.
4. **Panel body**: `.fd-glass` (no scanlines), fills the rest, padding 12px 14px, inner scroll. **The content width is at least the current 470 − 16.** Text sizes are unchanged.

Fold (`P`) and focus (`F`) keep their behaviour. When folded, the sidebar collapses to a 36px rail of the six tile icons stacked vertically.

### 3.3 Map frame

Bezel overlay: `.fd-deck` border only (background transparent), 8px on the left, bottom and right, with a brass bar along its top.
- **Channel strip** (the old status bar): 34px tall, inside the bezel's top, full map width, `.fd-well`. Notices read as channel lines (6.3).
- **Layer bar**: 32px under it, `.fd-plate` with rocker groups (MAP / NETWORKS), and KEY as a `.fd-key`.
- **Map glass:** starts at barH + 8 + 34 + 4 + 32 + 4. At 1440×900 that is y = 142, x 8 → 948. The map's safe area insets follow these numbers.
- **Corner cap plates:** 16×16 `.fd-plate.fd-screws` at the four glass corners.
- Zoom keys (right edge, inside the glass) become a vertical `.fd-plate` rack of 32×32 keys.

### 3.4 Map overlays (all `.fc-hud`, reskinned)

- **HUD plate:** `.fd-plate` with a 2px brass top edge, padding 8px 10px, max-width 340.
- **Hover card:** HUD plate. Header: site art 28px, name in Inter 600 13px, owner lamp. Then stencil label rows. Offset 14px from the cursor. Flip at the glass edges; never under the sidebar.
- **Under-way card:** HUD plate with a 6px decorative hazard header band, "UNDER WAY" stencil, rows with segmented bars (4.5).
- **Title card** (country name): HUD plate, Barlow 700 15px.

## 4. Components (re-skin `src/ui/kit.tsx` and the `index.css` classes; props stay the same)

### 4.1 Buttons (`.btn`, `Btn`)

| Variant | Rest | Text |
|---|---|---|
| secondary (`.btn`) | `.fd-plate` + `.fd-key` states | `--fd-stencil`, `--fd-text-hi` on hover |
| primary (`.btn-primary`) | `linear-gradient(180deg,#F0DFAE 0,#D8BE7E 12%,#B89A55 55%,#9C7F45 100%)`, border `#5C4A24`, `inset 0 1px 0 rgba(255,255,255,.45), 0 2px 0 rgba(0,0,0,.5)` | `--fd-engrave`, `text-shadow: 0 1px 0 rgba(255,255,255,.3)` |
| primary hover | same gradient shifted lighter by 6% L, `0 0 0 1px #F0DFAE` | same |
| primary pressed | `linear-gradient(180deg,#9C7F45,#B89A55)`, `inset 0 2px 3px rgba(0,0,0,.45)`, translateY 1px | same |
| danger (`.btn-danger`) | `.fd-plate` with a 3px left rail of `--ops-red` and a red lamp before the label | `--ops-red` → white on hover |
| ghost | transparent, 1px `#2A3340` border, no shadow | `--fd-text-dim` |
| toggle on (`.btn-active`) | pressed recipe, with a cyan lamp 6px before the label | white |
| disabled | opacity .4, no hover | – |

Heights: 26px standard, 32px in dialogs, 44px for title-menu plates.

### 4.2 Cards (`.panel`, `Panel`, `ChoiceCard`)

Inside a glass screen a card is a **module**:
- Background `#0E1820`, border 1px `#263241`, `inset 0 1px 0 rgba(255,255,255,.05)`.
- 8px brass-500 corner ticks: keep the current bracket technique, colour → `--fd-brass-500`.
- `.panel-title` loses its amber: a 3px `--fd-brass-500` left mark, background `linear-gradient(90deg, rgba(156,127,69,.14), transparent 60%)`.
- Status cards (committee ask, next step) keep their status rail (amber or red, 3px left).
- Selected `ChoiceCard`: pressed recipe, 2px `--fd-select` outline at offset −2px. No amber.

### 4.3 List rows and tables

- Min height 30px.
- Etched separator: `border-bottom: 1px solid #1C2530; box-shadow: 0 1px 0 rgba(255,255,255,.03)`.
- Hover: `rgba(234,242,250,.04)`.
- Selected: 2px left `--fd-select` plus `rgba(56,214,245,.08)`.
- Table headers are stencil labels on `#0B1219`.

### 4.4 Badges and chips

- **Count badge:** LED pill (`.fd-well`, JetBrains Mono 500 12px, 0 5px), digit colour = status.
- **Chip:** a stencil plate (`.fd-plate`, 11px stencil). Ownership chips get a 6px lamp in the owner colour (YOURS cyan, FOREIGN violet).

### 4.5 Progress bars (`.bar`, `Bar`) become segmented

```css
.bar { height: 8px; position: relative; background: #070B10; box-shadow: inset 0 0 0 1px #2A3340, inset 0 1px 2px rgba(0,0,0,.7); }
.bar > span { display:block; height:100%; box-shadow: inset 0 1px 0 rgba(255,255,255,.3); }
.bar::after { content:''; position:absolute; inset:0; pointer-events:none;
  background: repeating-linear-gradient(90deg, transparent 0 6px, #070B10 6px 8px); }
```

The fill colour stays the caller's tone (status). Thin 2px bars (outliner) stay unsegmented.

### 4.6 Tooltips (`.fc-tip`, `src/ui/tooltip.ts`)

HUD plate, 1px brass-300 top edge, Inter 12px `--fd-text`, max-width 280, no arrow, 120ms fade, never over the cursor.

### 4.7 Dialogs and modals

- **Frame:** `.fd-deck.fd-rivets`, brass bar on top, then a header plate 48px (`.fd-plate`) with a channel prefix ("DIRECTIVE · 11 DEC") over a 26px heading. The body is `.fd-glass`, padding 16px 20px.
- **Footer:** an etched rail with the buttons right-aligned, primary last.
- **Danger dialogs** add the 8px red hazard band under the brass bar.
- **Backdrop:** `rgba(3,5,8,.72)`, no blur.
- **Motion:** entrance 200ms rise 8px plus fade, as today.

### 4.8 Title screen and main menu (`App2.tsx` Title, Backdrop)

**Emblem (`src/ui/Emblem.tsx`, 64-unit SVG, original).**
- A 16-tooth gear ring (outer r 30, inner r 24), with an upright artillery round inside (tip at y 10, base at y 50, a driving band at y 40) standing on a two-step plinth bar, and a 3-chevron cut across the gear at the bottom.
- Fill: brass gradient (`#F0DFAE` → `#9C7F45` → `#5C4A24`, top to bottom); engraved details in `--fd-engrave` 1.2 stroke; outline `#0A0D11` 1.5.
- Sizes: 40px in the bar, 160px on the title. It replaces the current insignia everywhere.

**Backdrop:** a static SVG, `viewBox 0 0 1600 900`, `slice`.
- Sky: a gradient `#0B1219` → `#05070A`, with a cool horizon band `rgba(120,150,190,.10)` at y 620. This replaces the warm `fc-hero-glow`.
- Three skyline silhouettes:
  - far: `#10161E`, sawtooth halls and gantry cranes;
  - mid: `#0C1118`, stacks and a blast furnace;
  - near: `#080C11`, rail yard, wagons and fence.
- Embers stay, recoloured `#F0DFAE` at .5 opacity.
- Over everything, the `.fd-glass-scan` line pattern.

**Layout:** emblem and wordmark centred at the top third (wordmark 76px, the word plates having a brass bar under them). Menu: a column of 360×52 `.fd-plate.fd-rivets` plates, gap 8, label Barlow 600 16px 0.12em, with a steel chevron left that turns brass on hover. The primary plate (Continue / New game) is the brass primary recipe.

**New game:** the mode cards become cameo cards: `.fd-plate`, 26px icon well and module body, with the selected state as in 4.2.

### 4.9 Term report

A full dialog (4.7), 880px wide.
- Header: emblem 48px, "TERM REPORT" 26px, the term in LED small.
- The grade medal (unchanged art) sits in a 160×160 `.fd-well`, with the letter in Barlow 700 64px under it.
- Score lines are rows (4.3) with LED values right-aligned. Sub-scores are segmented bars.
- The Committee verdict is a module card. Its quotes stay in Inter, not mono.

## 5. Map

All new map art follows the map brief's performance rules: memoized static layers, one path per fill, no filters or masks, and detail through the `lN` classes.

### 5.1 Structures (`siteArt.tsx`)

- **Projection.** `Box` changes from the 0.7/−0.5 oblique to a 2:1 three-quarter view: `dx = d*0.87`, `dy = -d*0.5`. Default depth `d` goes from 6 to 8, so halls read as volumes. Redraw each kind's main building at about 1.2× its current footprint inside the 32-unit box.
- **Plinth instead of pad.** A slab 3 units thick, with front face `#5A6778`, side face `#2B3442` and top `url(#fcm-pad)`. The owner shape stays distinct in projection:

  | Owner | Slab |
  |---|---|
  | yours | rhombus (a square in 2:1) |
  | private | 2:1 ellipse |
  | foreign | octagon |

- **Team band.** A 2-unit stripe in the owner colour (`rim`) along the eave of the main building's front face, plus a 1.5-unit band along the plinth's front edge. Opacity .9. This is the team colour. The pad rim stroke is removed.
- **Lights** are unchanged: an amber beacon for strain, a red under-glow for down, faded for idle. Smoke is unchanged.
- **Marker size.** `markerPx` range 13–52 → 15–60. `layout.ts` collision spacing must grow by the same factor. Acceptance: no label overlap at lod 0–3 (owner decision 3).

### 5.2 Construction build-up

- The plinth is drawn in full, with a 1.5-unit decorative hazard band on its front edge.
- The building is drawn twice:
  - a wireframe: stroke `#8794A6` 0.6, no fill, opacity .5;
  - the solid building inside a nested `<svg>` with `overflow:hidden`, `y = 32 − 32p` and `height = 32p` in box units (no clipPath, no mask).
- `p` is progress quantized to 8 steps, so the art re-renders at most 8 times per build.
- The existing scaffolding and tower crane stay at the top edge of the solid part.
- **In an engine** this is a height reveal: a material parameter that cuts the mesh at `p × height`, with the wireframe as a second translucent material. It is cheap in both engines.

### 5.3 Selection and hover

- **Selected:** four corner brackets in `--fd-select`, 2px stroke, 6px arms, 4px outside the building's bounding box, over a 3.5px `#05070A` underlay stroke.
- **Hover:** the same brackets at opacity .5, 1.5px. They replace the amber selection ring.
- **Unit bar:** 5 segments, 28×4 px in total, 1px gaps, 3px under the plinth, on a `#05070A` 1px-outlined back. The fill ratio is output or condition (whichever the site panel leads with), coloured by thresholds: ≥60% green, 30–60% amber, <30% red.
  - Shown for the selected site at every lod.
  - Shown for strained or down sites at lod ≥ 1 only.
  - Screen-sized, not scaled.

### 5.4 Vehicles

They keep their current silhouettes and liveries (never amber), redrawn as 2:1 boxes with a lit top and a shaded side:
- locomotive and 2 wagons;
- lorry cab and box;
- cargo ship hull, bridge and container rows;
- transport aircraft top-down, with a `rgba(0,0,0,.35)` shadow offset (+3, +4) px.

Add one roof band per vehicle in the owner colour: cyan yours, violet foreign. That is one extra element per vehicle, inside its existing transform group.

### 5.5 Terrain (`StaticGeo` constants only)

- Raise the saturation of the farmland, wood and upland tints by ×1.2 in HSL, and widen lightness from 10–25% to 9–28%. Hue stays 80–210 (nothing warm).
- Hillshade highlight opacity +25%.
- Sea shelf `#12324A`, deep `#07141F`. Surf line alpha +20%.
- **Shroud:** outside the map frame, fill `#05070A`, with a 24-unit edge of 4 `linearGradient` rects in the static layer (no blur).
- The bezel overlay adds `inset 0 0 0 1px #000, inset 0 0 24px rgba(0,0,0,.55)`. It is static and composited (`will-change: transform`).

### 5.6 Radar minimap (`src/ui/map/Radar.tsx`, new)

- One SVG with `viewBox` = `FRAME`, drawn at the screen size from 3.2.
- Layers:
  - land: the memoized coast path, fill `#1B2A2E`;
  - routes: 1 path, `#3A4553`;
  - sites: 4 dot paths: yours cyan, foreign violet, strained amber, down red, r = 6 units;
  - viewport: a rect, 1px `--fd-select`.
- Updates on the sim day and on pan/zoom only. Click or drag moves the map.
- **Sweep:** one absolutely positioned div with `conic-gradient(from 0deg, rgba(56,214,245,.16), transparent 18%)`, rotated by a 6s linear CSS animation (transform only). Off under reduced motion and while paused (owner decision 4). In an engine it is a rotating additive sprite.

### 5.7 Model sheets: structures and vehicles

These describe each piece so a 2D or 3D artist can build it from words.

**Units and conventions.**
- The site cell is 32u square. 1u ≈ 4 m at the site scale; structures are exaggerated about ×3 against the real thing.
- W × D × H means width (screen-right) × depth (into the screen) × height.
- Light comes from the NW. Lit faces `#D9E1EC`, mid `#A3B0C2`, shaded `#66758A`, roofs `#7B889B`, dark detail `#2B3442`, glass `#CFE3EE`, bronze fittings `#B08448` (small parts only).
- Materials are matte painted steel and concrete, with corrugation on long walls. Nothing is warm except a status light.

**Every structure:**
- **Plinth:** a slab 24 × 24 × 3u. Front face `#5A6778`, side `#2B3442`, top gravel `#2A323C`. Owner shape: yours a square, private a round slab, foreign an octagon.
- **Team band:** a 2u stripe in the owner colour (cyan yours, rim colour private, violet foreign) along the eave of the main building's long front face, and a 1.5u stripe on the plinth's front edge. Opacity 0.9, emissive 0 (it is paint, not light).
- **Strain beacon:** a 1u lamp on the highest point. Amber when strained, unlit otherwise. Red is a ground glow under the plinth.

| Kind | Silhouette and proportions (u) | Band on |
|---|---|---|
| arsenal | two parallel gabled halls 20×6×8 and 20×6×9, a square stack 2×2×16 at the rear right | front hall eave |
| components | a sawtooth hall 19×12×10 with 3 north-light teeth (glazed), a round stack 2×2×14 | sawtooth front eave |
| fab | the same hall with 2 teeth, two rooftop vent boxes 3×2×2, no stack (clean room) | front eave |
| motors | a low hall 14×10×6, a horizontal test cylinder 10u long, Ø3, on cradles, beside it | hall eave |
| steelworks | a blast-furnace tower 6×6×18 with a slanted skip incline down to the ground, a casting shed 16×10×8, 2 stacks; sooty dark steel | casting-shed eave |
| smelter | a round furnace Ø8 × 10, a shed 14×10×7, 1 stack | shed eave |
| refinery | 2 vertical tanks Ø8 × 8, a fractionating column Ø3 × 18 with ladder rings, a pipe rack | a 1.5u ring round the larger tank's top |
| chemical | a spherical tank Ø9 on legs, a vertical tank Ø6 × 7, a bronze pipe rack | ring on the vertical tank |
| explosives | 3 earth-mounded bunkers 8×6×3 (grass-steel `#4C5F55` mound, concrete face), blast walls between them | concrete face lintels |
| mine | a steel-lattice A-frame headframe 4×4×16 with a sheave wheel, a winding house 8×6×6, a spoil heap `#5E5244` | winding-house eave |
| quarry | a 3-step terraced pit cut into the plinth, a 12u conveyor rising to a crusher box 6×6×7 | crusher eave |
| well | a pump jack 6u long × 5 high, 2 squat tanks Ø4 × 3 | tank rings |
| forestry | a sawmill shed 12×8×6, log stacks (Ø1 cylinders), 3 conifers | shed eave |
| testRange | a control bunker 8×6×4, a firing pad, a 20u straight range with a berm at its end | bunker lintel |
| depot | 3 gabled storage sheds 14×4×5 in echelon, a rail spur alongside | front shed eave |
| adBase | a low hut 8×5×4, a mast 2×2×10 with a dish Ø5, a box launcher 6×3×3 on a turntable (generic, no named system) | hut eave and turntable rim |
| artillery | 2 revetted gun pits (ring berms Ø7 × 2) with generic barrels, an ammunition shed 8×5×4 | shed eave |
| airfield | a runway 30×4×0 with a dashed centre line, an arched hangar 10×8×6, a tower 3×3×8 with a glass cab | hangar arch base |
| airBase | the airfield plus a parked transport silhouette and blast pens | hangar arch base |
| port | a quay apron, 2 gantry cranes (A-legs 4u apart, 12u tall, a 10u boom over the water), a warehouse 12×6×6 | warehouse eave plus a 1u stripe on each crane leg |
| demil | an incinerator block 10×8×7 with a tall stack Ø2 × 18, a fenced crate pad | block eave |
| foreign | its kind's model on the octagon slab | violet as above |
| plot | an empty plinth with 4 survey stakes and a sign board 3×0.3×3 | none until owned (dashed outline) |

**Vehicles.** Lengths are relative. They are drawn at 9px long at lod 0, up to 18px close in.

| Vehicle | Silhouette and ratios L:W:H | Band | Livery |
|---|---|---|---|
| Train | a locomotive 5:1.2:1.4 (cab at the rear quarter, a hood ahead), plus 2 wagons each 4:1.2:1.2 with a 0.5 gap | the locomotive roof's length | steel `#D3DAE4` |
| Lorry | 3.5:1.2:1.3: the cab is the front third, a box body behind | the top edge of the box | cream `#E6DDC8` |
| Ship | hull 6:1:0.6 with a raked bow, the bridge block at the stern fifth, 3 rows of containers amidships | the funnel stripe | grey-blue `#A9C7DC` |
| Aircraft | high-wing twin-engine transport, span ≈ length, T-tail; shadow offset SE | the tail fin | pale violet `#D6CDF0` if foreign, steel if yours |

Detail layers are the livery about 40% darker, glass `#CFE3EE`, and never amber.

## 6. Feedback

### 6.1 Click and hover

- Keys: the hover and pressed recipes in 2.3, 120ms.
- Tiles: on press the icon moves 1px down.
- Sounds stay as specified in the art bible (relay click on press). This spec adds no sounds.

### 6.2 Console boot

On the first entry to a game in a session (`sessionStorage`), the root gets `.fd-boot` for 900ms:
- 0–150ms: the command bar and sidebar decks fade from `opacity .0` (transform-free).
- 150–450ms: the lamps light in sequence, 40ms each, through `animation-delay`.
- 300–700ms: the radar glass and LED wells fade in from `#000`.
- 500–900ms: the channel strip prints "CH-1 // LINK ESTABLISHED" by a CSS `steps(24)` width reveal.

Any key or click removes the class at once. Skipped entirely under `prefers-reduced-motion` or the game's motion setting. It uses opacity and width only, and the map is not delayed.

### 6.3 Command-channel toasts (`.fc-actnote`, the channel strip, toast stack)

- **Toast:** HUD plate 340 wide with an 8px severity lamp: steel `#8794A6` info, green, amber, red.
- **Line 1:** a channel prefix in mono 11px dim, `CH-3 · 11 DEC · INDUSTRY`.
- **Line 2:** the message in Inter 12.5.
- **Stack:** at the top-right of the map glass, under the layer bar, inset 12px, at most 3. It shifts down 4px per toast and never covers the zoom rack. Toasts enter from +12px x with a fade (180ms) and auto-dismiss after 6s (red ones persist).
- **Channel numbers by source:** 1 system, 2 committee, 3 industry, 4 logistics, 5 rival intelligence.

## 7. Implementation order

**SHARED** = reskins existing classes or components globally. **PER** = per-component work.

1. **Tokens and materials (SHARED).** Add 2.1–2.6 to `src/index.css` and `tailwind.config.js`. Reskin `.panel`, `.panel-title`, `.btn*`, `.input`, `.chip`, `.label`, `.bar`, `.table-ops` and `.fc-hud`.
   - **Done when:** all six itch screens re-shot at 1920 and 1100 show the new metal with text in the same positions (±2px), no amber outside status, and body text unchanged.
2. **Command bar (PER).** `Shell.tsx` header, `.fc-cmdbar/.fc-res/.fc-clock/.fc-pip/.fc-step`, a new `LedReadout` in `src/ui/kit.tsx`, and the emblem.
   - **Done when:** at 1100, 1440 and 1920 nothing wraps or overlaps, and the LED ghost segments align.
3. **Sidebar, cameo tiles and rocker (PER).** `Shell.tsx` `aside`/`nav`, `.fc-gtab/.fc-ptab/.fc-panel-fold/.fc-panel-tab`, six new icons in `src/ui/icons.tsx` (24 grid):
   - Command: table with a compass star;
   - Production: gear over a sawtooth roof;
   - Supply: crate with a forward arrow;
   - People: two busts;
   - Treasury: coin stack and ledger;
   - Rival: binoculars.

   **Done when:** no tile label clips at 1100, badges sit inside their tiles, and the panel body width is at least 454.
4. **Map bezel, channel strip, layer bar and shroud (PER).** `Shell.tsx` `CHROME` and insets, `.fc-mapframe/.fc-statusbar`, `MapView.tsx` static layer.
   - **Done when:** the map's safe area matches 3.3 and fps at 4× throttle is ≥ 50.
5. **Structures, team bands, selection brackets and unit bar (PER).** `siteArt.tsx`, `MapView.tsx`, `layout.ts`.
   - **Done when:** `map-1`, `map-2` and `map-4` re-shots show iso plinths and team bands, there is no amber ring on selection, there is no label overlap, and fps ≥ 50.
6. **Radar (PER).** New `src/ui/map/Radar.tsx`, `Shell.tsx`, prefs.
   - **Done when:** clicking the radar moves the map, the viewport rect tracks pan and zoom, it collapses below 1000px height, and fps ≥ 50.
7. **Overlays and toasts (SHARED for `.fc-hud`/`.fc-actnote`/`.fc-outliner`, PER for the toast stack).**
   - **Done when:** the hover card, under-way card and three stacked toasts are captured with no overlap.
8. **Dialogs, tooltips and modals (SHARED).** `.fc-dialog-title`, `.fc-tip`, `src/ui/DialogFocus.tsx` frame.
   - **Done when:** the hearing, decision and danger dialogs are re-shot.
9. **Title, menu and new game (PER).** `App2.tsx` `Title`/`Backdrop`, `src/ui/Emblem.tsx`, `.fc-menu-*`, `.fc-hero-glow`.
   - **Done when:** there is no warm glow, the emblem is in place, and the menu plates are riveted.
10. **Vehicles (PER).** The vehicle drawing in `src/ui/map/`.
    - **Done when:** the 2:1 units and owner bands are visible at lod 3 and fps ≥ 50.
11. **Terrain retune (PER, constants only).** `StaticGeo` tints.
    - **Done when:** the side-by-side with `after9` reads richer, and amber, red and cyan still pop at lod 0.
12. **Console boot, term report and art bible (PER).** `Shell.tsx`, the term report component, `docs/art-bible.md` (Palette, Type, Materials, the Unreal 9-slice list).
    - **Done when:** the boot is skippable and absent under reduced motion, and the term report is re-shot.

Re-profile with the 4× CPU throttle after steps 4, 5, 6, 10 and 11. Budget: ≥ 50 fps, main thread < 80% busy. Every step leaves a retained screenshot in `production/qa/evidence/`.

## 8. Decisions for the owner

1. **Retire amber as the "command" colour.** Titles, primary buttons, active tabs, the clock and map selection all move to brass, with white selection brackets on the map. Amber becomes strain only. *Recommended:* it is the only way "amber = strained" holds on a console full of chrome.
2. **Radar vs reading height.** The radar takes about 170px from the panel body. *Recommended:* collapsed by default below 1000px viewport height. The alternatives are always open, or the radar in the map's bottom-right corner instead.
3. **Bigger structures (+15%).** They read as an RTS base, but some minor labels will hide at lod 0 to stay collision-free.
4. **Radar sweep.** A sixth looping animation beyond the art bible's list. It is cheap (one transform) and off when paused or under reduced motion.
5. **Still open from the map brief:** the red national border, and amber pipelines and flows. Both conflict with this spec's status rule. *Recommended:* bronze border, steel or cream flows.

## 9. Carrying it to the engine

**Transfers directly:**
- **Tokens:** the palette (2.1), the type scale (2.2) and the material layer table (2.7) become a palette data table, CommonTextStyles or USS variables, and 9-slice brushes.
- **Layout grid:** the reference resolution 1440×900, the bar and sidebar sizes, the breakpoints at 1100 / 1600 and the sidebar stack order (3.1–3.3), as anchored panels.
- **Component states:** the five states in 2.7, per component in section 4, as CommonUI styles or USS pseudo-classes.
- **The icon set:** the six cameo icons and the existing glyphs in `src/ui/icons.tsx`, exported as SVG on a 24 grid, then SDF textures.
- **The emblem** (4.8): as SVG, then mesh or texture.
- **Map pieces:** the model sheets (5.7), the team-band rule, selection brackets, unit-bar thresholds, the build-up as a height reveal, and the radar layer order.
- **Motion:** the timings and the boot sequence (6.2); reduced-motion and skip rules as settings.
- **Channel numbers and toast rules** (6.3).

**Browser-only, each with its engine swap.** Every effect in this spec has a cheap engine equivalent. Nothing here relies on blur filters, masks, backdrop-filter or shaders.

| Browser technique | Engine equivalent |
|---|---|
| `box-shadow` / `linear-gradient` bevels | 9-slice brushes from the 2× export |
| `radial-gradient` rivets, `repeating-linear-gradient` scanlines, hazard and segment gaps | tiled or 8×8 sprites from one atlas |
| `conic-gradient` radar sweep | a rotating additive sprite |
| nested `<svg>` crop for the build-up | a material height-reveal parameter |
| LED ghost digits (two stacked spans) | two text widgets, same font |
| `text-shadow` glow | SDF font glow or outline |
| `zoom` for large text | the engine's DPI scale |
| SVG oblique `Box` drawings | low-poly meshes or 2D sprites built from 5.7 |
