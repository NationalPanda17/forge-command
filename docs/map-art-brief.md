# Map art brief: from diagram to painted map

Art direction for the map in `src/ui/map/`. Read it with the art bible's "Palette and roles" and "Materials and frames". Units: **map units are km** (the frame is 980 x 700). The **site box** is the 32-unit drawing in `siteArt.tsx`, which is drawn at screen size (`markerPx`, 13 to 52 px). Zoom levels follow `lodOf`: **lod 0** under 1.6 px/km (the default view, about x1.0), **lod 1** 1.6 to 3 (a region, about x1.9), **lod 2** 3 to 6, **lod 3** 6 and over (close, about x4.5). Class `lN` shows from lod N upward.

## 1. Visual target

A painted night-campaign map: the land has material, with fields, woods, hills and coasts you could walk, and the network and the sites sit on top of it, crisp, like pins on a staff officer's table map. It is dark and quiet, so cyan, amber and red still read at a glance. It is not a flat diagram of dots and grids. References, as styles only:
- **The gouache staff map.** Mid-century military relief maps, with hand-shaded hills lit from the northwest, hedged field patchworks and stippled woods, all in muted earth tones.
- **The modern grand-strategy terrain map.** Land read through soft colour ramps and clumped textures, with detail that thickens as you zoom in, and markers that stay graphic over painted ground.
- **The isometric city-builder at close zoom.** Real compounds with fences, sidings, tank farms and yards, so a site looks like a place you built.

Rules: one light source, from the northwest (it matches the hillshade and the existing `Box` shading). Terrain values stay dark (lightness about 10 to 25%). No saturated amber or red in terrain, towns or decoration.

## 2. Terrain (all in `StaticGeo`, memoized, one compound path per fill)

| Element | Treatment | lod |
|---|---|---|
| **Land base** | Replace flat `#14232b` with a ramp by `elev`, baked into the existing relief raster or into 4 banded paths: lowland `#16262A`, rolling `#1C2A2B`, upland `#25292A`, high `#2E3033`, peaks `#3A3D41`. The hillshade stays as it is | 0 |
| **Sea depth** | Fills by depth band, not cyan strokes: shelf `#0F2A40` (0 to 9 km off the coast), slope `#0B1D31`, deep `#07111F`. Drop the cyan-alpha strokes between bands except one, `#2C5E7E` at 0.35, on the shelf edge | 0 |
| **Coast and surf** | The coastline `#84CCEC` at 0.6 stays. Add a surf line inside the sea 0.8 km out, `#BFD9E6` at 0.25, 0.6 px, dashed `6 3` | 1 |
| **Farmland** | Replaces `geo.fields` and the land graticule. A patchwork of parcels 1.5 to 4 km across, rotated on 2 or 3 local axes, only on lowland and away from forest and town. Five tints, one path each: `#22332A` pasture, `#2A3326` grass, `#30332A` stubble, `#2B2E2C` fallow, `#263129` young crop. Hedgerows are one stroked path, `#0C1713` at 0.55, 0.5 px | tints 0, hedgerows 1 |
| **Furrows** | Two small patterns (2 km tile, 3 lines, `#000` at 0.12) on the stubble and fallow paths only | 2 |
| **Forests** | Replace the plain circles with clumps: 3 to 6 overlapping circles (r 0.6 to 1.6) unioned into a mass. Three merged paths: shadow offset (+0.5, +0.5) `#08130E` at 0.6, canopy `#25483A`, highlights (smaller circles offset -0.3, -0.3) `#3E6A52` at 0.8. At lod 0 the canopy only | 0, shadow and highlight 1 |
| **Mountains** | Keep the hillshade. Add peak glyphs on elev > 0.72, spaced 4 km or more apart (about 120): lit face `#5B6269`, shade face `#262B31`, 1.2 to 2.2 km tall, two merged paths. Ridge hachures (short strokes down the fall line) `#C9D3DC` at 0.12 on the lit sides. In winter a snowcap path on the top third, `#DDE6EE` at 0.55 | glyphs 1, hachures 2 |
| **Hills** | Contours as now. Drop the odd contours to 0.06 so the hachures carry the form | 1 |
| **Rivers** | Taper by order: 1.9 / 1.2 / 0.7 px. A dark bank under order 1 (`#0A1A26`, +1.2 px). Colour `#5FA6D2` at 0.85 | order 3 from 1, bank 2 |
| **Lakes** | Fill `#12304C`, an inner shore band (a stroke clipped to the lake) `#2A5878` 1.5 km wide at 0.5, and a reed fringe of short dashes `#3E5E4A` on the south shores | band 0, reeds 2 |

Remove the land graticule. It is the "faint grid" that makes the map read as a chart. Keep it on the sea only, at 0.05.

## 3. Sites: a symbol far out, a place close in

Two tiers, so the symbol never has to carry the detail.

**a. The marker** (`SiteArt`, screen-sized, every lod) stays the readable symbol. Improvements:
- A ground shadow ellipse under each building, `rgba(0,0,0,0.45)`, 0.7 x 0.25 of the box, offset 2 down and 2 right.
- Exaggerate each kind's signature to about 40% of the box height, so the silhouette names the kind at 23 px: the headframe wheel, twin stacks, the tank pair, the crane jib, the runway with its hangar.
- Keep the owner pad (rounded square for yours, ellipse for private, diamond for foreign; a cyan, steel or violet rim). It is the clearest owner code there is, and it works for the colour-blind by shape. Change only its fill: from flat `rgba(10,16,26,0.78)` to a gravel plate, a top-lit gradient `#2A323B` to `#151B22`.
- **Strain stays as it is:** the amber or red light at (13, -12) and the ground glow. Nothing else on the marker may be warm. Change the `GLASS` window colour `#f1c878` to a cool `#CFE3EE`, and change the build crane from `#e8b440` to the steel livery `#D3DAE4` with bronze `#B08448` counterweights. Both read as amber today.

**b. The compound** (new `SiteGroundLayer`, map units, memoized per world, `l2`, under the routes) turns the site into a place. Each kind gets a footprint 6 to 12 km across, centred on the site and larger than the marker, so it shows around the marker:
- Hardstanding `#262E36`, a perimeter fence dashed `1 1` at 0.6 px in the owner colour at 0.35 (cyan `#38D6F5`, steel `#A9B4C2`, violet `#A78BFA`), and a gate gap facing the nearest road.
- A rail siding fanning off the nearest rail link (2 to 4 tracks) at depots, arsenals, steelworks, mines and ports.
- By kind:

| Kind | What the compound shows |
|---|---|
| Arsenal | rows of earth-covered igloo magazines, spaced for blast, and long assembly sheds |
| Steelworks and smelter | long sheds, a row of coke ovens, a slag heap |
| Refinery and chemical | a grid of tanks inside bund walls, pipe racks |
| Mine and quarry | spoil cones, a tailings pond, a haul road |
| Port | a quay edge, the basin, cranes along the quay, container stacks |
| Air base | the existing `RUNWAYS` with taxiways, aprons and hangars |
| Depot | warehouses and a fan of sidings |
| Explosives | scattered small buildings behind earth berms |

Tower cranes and scaffolding over the compound at lod 3, for a site being built.

## 4. Towns and cities

Replace the "confetti" of separate rectangles with **blocks along streets** (`towns.tsx`, still hashed from the name):

- **Layout.** Two main streets plus secondary streets every 1.2 km, built from the existing angle. Blocks are the cells between streets, trimmed to the town's radius and to the land. Inside a block, roofs are packed along the block's edges, with a courtyard left open in the middle.
- **Centre.** A square 1 km across (`#3A3F46`), and a civic building with a spire or dome on one side: bronze `#B08448` for the capital, slate for other towns.
- **Scale by population.** A village (under 20k) is one crossroads and 6 to 12 roofs. A town (20k to 150k) has a gridded core and a ring road. A city (over 150k) has a dense core, an industrial fringe of grey sheds `#4A525C`, and a rail yard where the rail enters.
- **Roofs.** Keep the slate tones. Move the tile tones away from amber: `#946f5c` becomes `#7E6A63`, `#a08371` becomes `#857570`.

| lod | What shows |
|---|---|
| 0 | the town as one urban patch, `#2E3640` at 0.85, with a soft edge, and the label dot |
| 1 | blocks filled in roof tones, and streets |
| 2 | single roofs with a ridge line, shadows, and the civic building |
| 3 | cased streets, trees in the square, and the night windows |

## 5. Networks

| Network | lod 0 | lod 1 | lod 2 and 3 |
|---|---|---|---|
| **Rail** | `#AEB9C6`, 1.2 px, over a dark casing `#0A1018` 2.8 px | the same | adds sleepers (a stroke `#7D8896`, 3.2 px wide, dash `0.5 1.4`, under the line). A level-2 link draws double track |
| **Trunk road** | `#CFC6B0`, 1.6 px, over casing 3.2 px | the same | |
| **Main road** | `#A9B0B8`, 1.1 px, over casing 2.4 px | the same | |
| **Minor road** | | 0.7 px, no casing | |
| **Sea lanes** | `#7FB8D6` at 0.6, dashed `5 4` | adds a small chevron every 25 km, pointing the way traffic flows | |
| **Air corridors** | violet arcs, kept thin and above everything else (1 px, `#A78BFA` at 0.5, dashed `2 4`). Never cased, so they read as above the ground | | |

How a link's state reads:
- **Built** is solid, as in the table above.
- **Planned** is the fill colour at 0.45 with a `3 5` dash and no casing.
- **Under construction** is planned plus moving dashes in the steel livery.
- **Busy** keeps the existing amber and red: those are status.

## 6. Priorities (by payoff per unit of effort and frame cost)

1. **Land ramp, sea depth fills, no graticule on land.** Done when the default view shows lowland, upland and shelf as distinct tones with no grid over the land, and fps at 4x CPU throttle is unchanged.
2. **Farmland patchwork and hedgerows.** Done when the lowlands read as fields at lod 0 and 1 from 5 merged tint paths plus 1 hedge path.
3. **Forest clumps.** Done when no forest shows a separate circle at lod 1, using 3 merged paths in total.
4. **Towns as blocks with a centre.** Done when Corran at lod 3 shows streets, blocks, a square and a civic building, and at lod 0 is one urban patch.
5. **Road and rail casing, plus rail sleepers at lod 2.** Done when rail and road tell apart at lod 0 without the key.
6. **Site compounds (`SiteGroundLayer`, `l2`) for the 8 main kinds.** Done when every site at lod 2 or more sits in a fenced compound of its kind that does not cover its label or the marker's hit area.
7. **Peak glyphs and hachures.** Done when the Brennock Hills and the Karrow Range read as mountains at lod 1 without the hillshade.
8. **The marker's cool palette and ground shadows.** Done when no warm colour on a site marker means anything other than strain.

**Performance rules for all of the above:**
- New art goes into memoized static layers.
- One path per fill colour.
- No filters or masks.
- Patterns only at lod 2 and above.
- At lod 0 the whole change adds no more than about 40 SVG elements.
- Detail hides with `display:none` through the `lN` classes.
- After items 2, 4 and 6, re-profile with the 4x throttle, against a budget of 50 fps or more and the main thread under 80% busy.

## Open decisions for the owner

1. **The national border** and the Vardan hatch use red today. Red is reserved for status. Options: keep the red, as hostile territory is a kind of status; or redraw the border as a bronze dash-dot over a dark shoulder (recommended).
2. **The pipeline, the planned links and the flows** are drawn in amber today. That clashes with "light means strain". Recommended: make them steel or cream, and keep amber for strain and selection only.
