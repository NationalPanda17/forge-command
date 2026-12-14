# Art bible: Industrial Command

The visual and audio direction for Forge Command, set in 16.0, finished in 17.2, and turned toward a game you can see in
21.0 ("light means strain", `docs/studio-review.md`). It is the reference for the browser
version and for the Unreal Engine rebuild. Tokens live in `src/index.css` and `tailwind.config.js`.

## Palette and roles

| Token | Value | Role |
|---|---|---|
| bg | `#070A10` | the page |
| panel / panel2 | `#0D131D` / `#151D2A` | plates, lit from above |
| line | `#28364A` | keylines and borders |
| dim | `#7C8EA8` | secondary text (AA contrast on every panel) |
| text | `#D6DFEB` | reading text |
| **amber** | `#F5B13D` | **command**: titles, primary actions, active tabs, the clock, advice, selection on the map. On the map, also **strain**: a site short of something, a busy route |
| **cyan** | `#38D6F5` | **state**: toggles, live data, the rim of your sites' pads. Never used for a title |
| green / red | `#34D399` / `#F2545B` | status: good, bad. Amber doubles as a warning. On the map, red is a site that is down, or a jammed route |
| bronze | `#B08448` | trim only: corner brackets, frames, dividers, the insignia, the map's neatline |
| violet | `#A78BFA` | air routes, foreign sites |
| liveries | steel `#D3DAE4`, cream `#E6DDC8`, grey-blue `#A9C7DC`, pale violet `#D6CDF0` | trains, lorries, ships and aircraft (21.0). Never amber |
| roofs | slate and tile, `#6F7B8C` to `#A08371` | town buildings (21.0), muted so a town reads as a place, not a signal |
| region hues | muted blue, teal, sand, lavender, grey | territory. Status colours never colour territory |

Every colour has an Okabe–Ito twin for the colour-blind palette (Settings, Display).

## Type

- **Display:** Barlow Condensed, uppercase, tracked.

  | Use | Size / tracking |
  |---|---|
  | title | 72px / 0.16em |
  | dialog heading | 26px / 0.12em |
  | panel heading | 15px / 0.12em |
  | group tab | 14px / 0.10em |
  | button | 13px / 0.08em |
  | label | 11px / 0.12em |

- **Reading:** Inter 12.5px in the panels (21.0; was 12px), with tabular figures. Map site names are also in Inter.
- **Readouts:** JetBrains Mono, only for map rulers, coordinates and the zoom factor.

## Materials and frames

- **Steel plate:** a top-lit gradient, a white inset highlight, a black keyline, 10px bronze corner brackets and a 2–3px
  radius. Corners are never rounder than 3px; full circles are only for the pause dial and slider thumbs.
- **Heading plate:** an amber left mark and a fading amber wash.
- **Wells** (readouts, inputs, the clock, the status bar) are recessed, with an inner shadow.
- **Map overlays** (`.fc-hud`: the title card, readouts, hover cards, menus, popovers) are small plates with a
  bronze top edge.
- **Dialogs** fade in and rise, with an amber top edge, and an amber kicker over a 26px heading.
- **Sites are drawn buildings** (21.0, `src/ui/map/siteArt.tsx`), one drawing per kind on a 32-unit box: arsenal halls
  with stacks, refinery tanks and a column, a mine headframe, port cranes, a runway and hangar, and so on. They stand on
  the owner's pad: a rounded square for your sites, an ellipse for private firms, a diamond for foreign ones, rimmed in
  the owner's colour. **Light means strain:** a quiet building is running; an amber light means short of something; a
  red glow means down; faded means idle. Working plants smoke (still when zoomed out, gone under reduced motion).
  A plant **being built** stands faded under scaffolding with a tower crane; a **struck** site has a scorch mark,
  flickering flames and black smoke. The same drawing appears in the site panel's header and on the Industry tab's
  plots, so a place looks the same on the map and in the panels.
- **A fix lands visibly:** when a link opens or an upgrade finishes, a pale line draws along it end to end and fades over
  six seconds.
- **Portrait plates** (`src/game/Portrait.tsx`): small framed head-and-shoulders drawings for the Committee's members (on
  their faction's colour), the Auditor-General and plant managers (on slate). Officers wear uniform with shoulder boards.
  Looks are set by name, so a face never changes. Every person is fictional.
- **Printed matter:** the Newspaper is cream newsprint with black ink and a system serif; the term's grade is a struck
  medal (gold A, silver B, bronze C and D, cracked iron F), with the letter always written.
- **The map is painted ground** (21.0, `docs/map-art-brief.md`), dark and quiet so status colours still read. The land is
  shaded by height and lit from the north-west, the sea filled by depth with a surf line, and the lowlands are farmland in
  five muted tints with hedgerows. Woods are shaded clumps, and hills and ranges carry peak symbols from a region's zoom.
  Rivers taper, and lakes have a shallow band. Nothing in the terrain is warm.
- **Towns** (21.0, `src/ui/map/towns.tsx`) are blocks between streets with roofs along their edges, a square with a
  civic building (bronze dome for the capital), a ring road over 100k and industrial sheds on a city's edge. Far out a
  town is its urban patch; the blocks show from a region's zoom, ridges and shadows closer in. Laid out from a hash of
  the name, so they never change.
- **Close in, sites are places** (`src/ui/map/compounds.tsx`): each site sits in a fenced yard of its kind, fenced in the
  owner's colour, under the marker, which stays the readable symbol. Roads and rail are drawn to scale there (asphalt
  and a centre line; sleepers and two rails).
- **Vehicles** are silhouettes with a darker detail layer: a locomotive and two wagons, a lorry, a cargo ship with its
  bridge and containers, a transport aircraft. They grow up to about twice their size when zoomed in.
- **The map** sits in a bronze double neatline with brackets at the corners, and has a bronze north arrow on the scale
  plate. The plate takes the first clear spot of a few fixed ones, and steps aside when none is clear.
- A fine grain at about 5% lies over everything.

## Iconography

- **Grid and stroke:** a 16 grid, 1.5 stroke, round caps.
- **Glyphs:** one idea per glyph, readable at 14px.
- **Text, not symbols:** real weapon designations are always written out, never drawn as invented symbols.
- **Where they live:** `src/ui/icons.tsx` and the site glyphs in `src/ui/map`. They become one family in the Unreal
  port, at a 24 grid.

## Motion

- **Timing:** 120ms for hover and press, 180–220ms for entrances on ease-out (0.2, 0.7, 0.2, 1), 900ms for value glows.
- **Loops:** only for alarms, smoke (including the plants' smoke on the map), beacons, embers and the tutorial's ring. Nothing loops behind text.
- **Accessibility:** all motion stops under reduced motion and the game's own setting.

## Sound

- **Palette:** struck bronze and steel (inharmonic partials) for news, relay clicks and teleprinters for controls and
  intelligence, low brass for the rival, and a klaxon only for a real emergency. Every strike varies slightly in pitch
  and level (21.0).
- **The Forge signature** (21.0): an original four-note figure on bronze (D, A, G, high D) for big moments and a term
  served; the same figure turning minor over low brass for a dismissal.
- **Orders:** a stamp when an order goes out, a dull double knock when it is refused.
- **Places:** selecting a site plays its kind's sound: a drop hammer for heavy industry, steam for chemistry, a
  muffled blast for extraction, test-bench tones for electronics, a radio squelch for the forces, a horn for transport. The bed is the distant roar of
  furnaces and a drop forge across the valley.
- **Mix:** one context with music and effect buses into a master compressor. Music dips 4–7 dB under important
  sounds. At 4× and 8× routine news is left to the log.
- **Music:** six moods (calm, uneasy, tense, hearing, triumph, sombre). Chords wander rather than loop, there are three
  phrases per mood, it breathes now and then, and there is a stinger on every change of mood.
- **Every sound** also has its line in the log, so nothing is told by sound alone.

## Do and don't

- **Do:** keep amber and cyan to their roles; put every overlay on a plate; collision-check every label.
- **Don't:**
  - no raw colour values in components;
  - nothing rounder than 3px;
  - no bare boxes with heavy shadows;
  - no monospace in prose;
  - no status colours on territory;
  - nothing overlapping.

## For the Unreal port

- **UI materials:** 9-slice textures and a bracket atlas for the plate, the HUD plate, the well, the button (four
  states), the clock plate and the dialog edge.
- **Fonts:** Barlow Condensed (600, 700), Inter (400, 500, 600) and JetBrains Mono (400), as SDF font assets.
- **Icons:** the unified icon set as SVG, then as SDF textures.
- **Map pieces:** a building mesh per site kind on owner pads, with light and glow materials for strain, town building
  kits, vehicle meshes in the four liveries, and the insignia, plus a
  heightmap, land, water and coast masks, and route line textures.
- **Key art:** the skyline as parallax layers, with smoke, embers and beacons as VFX, plus a matte painting.
- **Look:** a grain overlay, a vignette and a LUT (default and colour-blind), and a palette data table matching the
  tokens above.
- **Audio:** MetaSounds for the procedural layer, music in horizontal sections with intensity layers, and 60–90
  minutes of original score. Assets are named `sfx_ui_speed_up_01` / `mus_crisis_tense_l2_loop`.
