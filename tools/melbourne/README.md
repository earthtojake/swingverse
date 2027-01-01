# Melbourne CBD preview

This local map extension adds Melbourne CBD to Map → Main courses. The existing default stays Manhattan. Melbourne loads its own geometry only when selected. The course starts on Rialto and follows Collins Street east through nine checkpoints. Reset returns to the start.

## Browser inspection without the character pack

From the repository root, use Node 24 and run `npm ci`. Install Chromium
with `npx playwright-core install chromium` or set `CHROME_PATH` to a local
Chrome executable. Run `node tools/melbourne/visual.mjs` and inspect the
three JPEGs in `out/`. Select specific views with e.g.
`node tools/melbourne/visual.mjs customs latrobe`. Add camera positions
and targets to `visual.js` for other districts. An optional seventh number
selects elapsed seconds (default 12). Both harnesses collect the same
static solids so laneway raycasts place murals and shopfronts against walls.

This loads the Melbourne city module in WebGL 2 with simple lighting,
vertex colours and a fixed simulation time. It checks for nonblank frames.
Inspect the images for alignment and obstructions. Run both geometry and
motor checks below for gameplay. The full playable build still needs the private
assets from the main README for character and input checks.
Keep generated screenshots outside the source tree or in ignored out/.

For in-game artwork run
`node tools/melbourne/visual.mjs --paint gameBourke gameCollins gameRiver`.
The 1440 × 900 JPEGs use the suffix `-paint.jpg`. Each of these views
uses the stationary 44° landscape lens. Other views keep their 60° test
lens for direct comparisons. The optional eighth view value sets the
vertical field of view in degrees.

For the game’s low graphics tier, run
`node tools/melbourne/visual.mjs --paint --low fedWest fedLane fedCrest`.
The `-paint-low.jpg` suffix keeps the matching high-detail captures.
Both tiers use the game renderer. Without `--paint`, the quick geometry
check continues to use simplified materials.

The default paint mode builds the live Melbourne environment in the game's high-detail
WebGL stage with its paint materials, paper and swatch textures, lighting,
shadow maps, traffic, pedestrians and final image pass. It uses the two
tracked sky paintings from `art/`. The harness serves both locally and
does not start the character loader. The stationary camera supplies the
position for the canyon lighting and nearby traffic. Motion-dependent
effects, player shadows, controls, HUD and the private production build
still require separate testing. Software rendering can take several
minutes for multiple views. Use the simple default for fast geometry checks.

## Regenerate and test

With the upstream dependencies installed, run `node tools/melbourne/check.mjs`. This checks selection, geometry, rooftop support, clear checkpoint centres and one forward grip search per checkpoint. It also checks tram collision alignment, samples car and pedestrian routes for obstructions, and runs the player motor in open water and on six bridges. It uses a basic material and a stand-in for the renderer context. The upstream game still needs its normal character and scene assets.

To rebuild the committed blocks, download the [GeoJSON export](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/2023-building-footprints/exports/geojson) and run `node tools/melbourne/build.mjs /path/to/export.geojson`. The live dataset may change.

For the river and Southbank streets, download the [Vicmap water polygons](https://vicmap.land.vic.gov.au/agsgis/rest/services/vicmap/Vicmap_Hydro/MapServer/1/query?objectIds=267132%2C188651&outSR=4326&f=geojson&outFields=name%2Cid) and [road polygons](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/road-segment/exports/geojson). Run `node tools/melbourne/river.mjs /path/to/yarra.geojson /path/to/roads.geojson`. The generated map stores the two banks at five-metre intervals and projected street outlines. Run `node tools/melbourne/lanes.mjs /path/to/roads.geojson` with the same council export to rebuild the 369 smaller CBD street segments. The game loads the derived data locally.

After regenerating the river, run these commands with the same buildings and tree exports and the [footpath export](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/footpaths/exports/geojson).

```sh
node tools/melbourne/gardens.mjs /path/to/footpaths.geojson /path/to/trees.json
node tools/melbourne/footways.mjs /path/to/footpaths.geojson
node tools/melbourne/surrounds.mjs /path/to/export.geojson
node tools/melbourne/check.mjs --stats
node tools/melbourne/check.mjs --low --stats
```

The statistics report generic building and nearby shopfront geometry within six fixed camera frustums using Three.js bounding spheres. They exclude other geometry and do not measure frame rate. The map batches nearby façades together and omits window detail buried within other buildings. The street pass checks the outward normal and setback of each survey strip against the major avenues and cross streets. It adds windows to narrow strips and steps generic glazed bays and awnings along sloping footpaths. The shops represent exterior detail only. A distance check hides whole batches beyond 195 m on high and 110 m on low. The outer skyline extends beyond the playable boundary and is scenery only.

## How the map works

`life.js` builds left-hand circuits for the island traffic solver and supplies the shared fleet and sidewalk renderers. Walking routes split around obstacles. `yarra.js` uses the same bank samples for the quays and swimming boundary. The island river shader reflects Melbourne building silhouettes. Bridge decks provide a solid floor over the water.

### Upper windows and roof trim

The street-facing test uses the projected road network and exposed
2023 building strips. [Bourke Street at Swanston](https://commons.wikimedia.org/wiki/File:Bourke_Street_Swanston_Street_intersection_2018-04-08.jpg)
and [Collins Street at Olderfleet](https://grimshaw.global/projects/workplace/olderfleet/)
inform the mix of vertical stone bays and narrow office mullions.
These are illustrative exteriors. Individual cladding colours, bay widths,
upper windows, floor counts and plant positions remain approximate.
Short strips and side walls retain simpler glazing. Near sashes and sills
share the storefront distance limit. Mitred coping omits hidden faces
and rooftop fan covers sit flush on the original mechanical enclosures.
Check `visual.mjs --paint bourkeWindows lonsdaleWindows flindersWindows gridRoof`.
The `elizabethWindows` view checks that the GPO keeps its own façade.

### Tram track slabs and crossings

The [Bourke and Swanston photograph](https://commons.wikimedia.org/wiki/File:Bourke_Street_Swanston_Street_intersection_2018-04-08.jpg)
informs the concrete shoulders, dark grooves and steel crossing plates.
These follow the existing tram lines and local terrain triangles. The
13 diamonds cover intersections where both pairs continue across the
road. Rail spacing, traffic paths and physical grades stay unchanged.
Slab widths and plates are visual estimates. Point blades, curved turnouts,
individual paving repairs and special work at termini remain approximate.
Check with `visual.mjs --paint tramDiamond collinsRails swanstonRails`.

### Hoddle Grid traffic signals

[The 2018 Bourke and Swanston intersection](https://commons.wikimedia.org/wiki/File:Bourke_Street_Swanston_Street_intersection_2018-04-08.jpg)
shows black signal cases, pale borders and poles just behind the kerb.
Use the existing council-derived game road grid and its street-name posts.
The 35 inner junctions and the Collins and Flinders crossings on Spencer
each have four corner poles and eight heads.
The island optics shader uses the same `phase` function as Melbourne cars
and trams. Its 30 second cycle shows green for 10.7 s and amber until 12.9 s.
This approximates the traffic program in the simulation. Pole positions,
street furniture colours and cycle lengths are not a VicRoads signal survey.
Spring and the remaining Spencer approaches still need individual treatment.
Test all 888 lens centres and inspect the same crossing at two phases with
`visual.mjs --paint bourkeSignal bourkeChange collinsSignal`.

## Attribution

Terrain derived from [Vicmap Elevation, 1 to 5 metre contours for metropolitan Melbourne](https://discover.data.vic.gov.au/dataset/vicmap-elevation-contour-line-1-to-5-metres-covering-metropolitan-melbourne), © State of Victoria, Department of Transport and Planning, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Contours have been projected, interpolated and adjusted for gameplay.

The river and roads are adapted from [Vicmap Hydro](https://discover.data.vic.gov.au/dataset/vicmap-hydro-water-polygon), State of Victoria, and [Road Segment](https://data.melbourne.vic.gov.au/explore/dataset/road-segment/), City of Melbourne, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

[2023 Building Footprints](https://data.melbourne.vic.gov.au/explore/dataset/2023-building-footprints/), City of Melbourne, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The derived blocks retain that attribution. The tool crops, rotates and projects footprints into local metres, subtracts structure base elevations and approximates outlines with oriented rectangular solids. Small features are omitted. Each row stores x, z, width, depth, height and yaw in radians. Art direction, track positions and the course are illustrative. Code follows the repository MIT licence.

Park paths and street footways are projected and clipped from [Footpaths](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/), City of Melbourne, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Park and street trees are adapted from the [City of Melbourne Urban Forest](https://data.melbourne.vic.gov.au/explore/dataset/trees-with-species-and-dimensions-urban-forest/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The map keeps street locations and estimates crown radii using trunk diameters. Download the [bounded JSON extract](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/trees-with-species-and-dimensions-urban-forest/exports/json?select=longitude%2Clatitude%2Cdiameter_breast_height%2Ccommon_name%2Clocated_in&where=longitude%3E144.94%20AND%20longitude%3C144.99%20AND%20latitude%3E%20-37.83%20AND%20latitude%3C%20-37.8) and run `node tools/melbourne/trees.mjs /path/to/trees.json`. The Hoddle Grid, station, stops and 29 articulated trams are stylised. Trams on Collins, Flinders, Bourke and La Trobe use a fictional timetable tied to the fleet signal cycle.

## Scope

The Melbourne room, Collins Street leaderboard and community courses use the same Worker routes as the other cities. The server and client must be updated together. The shared course validator uses the playable map bounds from `src/melbourne/bounds.js`. Local testing uses an in-memory database and simulated room bindings.

After building the production game with the private character pack, run `node tools/melbourne/touch.mjs` with Chromium installed or `CHROME_PATH` set. It exercises portrait and landscape controls, a local leaderboard, screen rotation and pause. Inspect the two `out/melbourne-touch-*.jpg` screenshots. Browser frame intervals are host measurements. Physical device performance still needs testing.

The station is a landmark approximation. Terrain covers much of the Hoddle Grid, the Arts Precinct and the gardens east of St Kilda Road. The quays and western Southbank remain level. The tracks, awnings, trees and shelters are decorative. Coverage includes a two-kilometre stretch of the Yarra and part of Southbank. Bridges, traffic routes and pedestrian densities are illustrative.

## Aurora Melbourne Central

The [owners corporation](https://www.aurora-oc.com/building-info) describes
86 storeys including the retail base, seven parking levels and club floors.
City of Melbourne structure 819274 has three outlines at 25.1, 29.7 and
270.2 m. The exporter keeps one of two nearly identical upper rings. Use
one datum at the core so the roof stays level above sloping La Trobe Street.
The [council address points](https://data.melbourne.vic.gov.au/explore/dataset/street-addresses/)
from 226 to 252 set the retail rhythm at 4.06 m. The lobby at the 228 bay,
door widths, colour changes and mechanical bands are visual estimates.

[La Trobe Street](https://commons.wikimedia.org/wiki/File:AUS_Melbourne,_Central_Business_District,_La_Trobe_Street_003.jpg)
and [construction photographs](https://commons.wikimedia.org/wiki/File:Aurora_Melbourne_14_November.jpg)
guide the curved glass and balcony recesses. The motor test samples nine
roof, grip and landing points across all three tiers within the play bounds.
Inspect `auroraCrest auroraSouth auroraFold auroraStreet auroraLobby auroraEntry`.
The rooftop services, underground retail link and interiors remain unmodelled.

## Bourke Place

The City of Melbourne 2025 building register identifies Bourke Place at
578–606 Bourke Street. Structure 807222 in the 2023 footprint survey
has two office tiers ending at 54.1 and 202.6 m. Both appear twice,
with coordinates differing by centimetres. The converter keeps one of
each, retaining both lower corner ledges and dropping 26 duplicate
solid strips. All 26 remaining strips share a single terrain datum.
Four supplemental solids support the two corner ledges and two narrow
roof bands omitted by the general strip fitter.

[King Street façade](https://commons.wikimedia.org/wiki/File:AUS_Melbourne,_Central_Business_District,_King_Street_001.jpg)
and [skyline photographs](https://commons.wikimedia.org/wiki/File:Bourke_Place_2008.jpg)
guide the rounded corner bays, stone bands, recessed service floors,
diagonal crown and lattice frame. The [building profile](https://en.wikipedia.org/wiki/Bourke_Place)
gives the 224 m roof and 254 m antenna. The slope, frame spacing and
antenna position are estimates. Test the stepped roof, both ends of the
incline, the mast grip and the maintenance platform. Inspect `bourkeCrown
bourkeRoof bourkeKing bourkeStreet`. The refurbished foyer and exact
retail podium elevations remain open.

## Aspire Melbourne

At 295 King Street the 2025 City of Melbourne register records 66 above-ground floors. The six outlines in `aspire.json` follow the 2023 council structure 900668. The podium rises to 30.1, 34.2 and 41.2 m, with the upper roof at 206.9 m and screened plant at 210.2 and 213.7 m. The 40 collision strips share one datum. One additional box carries the rounded podium corner.

The [developer’s exterior](https://www.aspiremelbourne.com.au/dist/assets/images/HERO_UPDATE-1400.jpg) and [closer glazing view](https://www.aspiremelbourne.com.au/dist/assets/images/Cut-Though-Park-Daytime.jpg) guide the metallic skin and vertical joints. The curved glass is faceted to match the survey. Floor divisions, entrance, lettering and mechanical screens are estimates. Check `aspireRoof aspireGlass aspireKing aspireGarden` in paint mode. The motor checks eight landings and both directions along King Street.

## Melbourne Grand

The [developer](https://melbournegrand.com.au/) describes 58 storeys at
560 Lonsdale Street. The 2025 City of Melbourne register counts 59 above
ground. The model follows structure 900669 in the council 2023 footprints.
`build.mjs` exports five outlines to `grand.json` at 9.1, 33.8, 36.3, 186.8
and 196.3 m. [The exterior photograph](https://melbournegrand.com.au/assets/img/externals/IMG_8288.jpg)
guides the pale balcony edges, curved glazing and metal balusters.
The balcony depths, service grilles, panel spacing and entrance are approximate.
Collision follows the external envelope with eight tested landing points and
a two-way footway check on Lonsdale Street.

## Meriton Suites

[140 King Street](https://www.meritonsuites.com.au/our-hotels/victoria/melbourne-cbd/melbourne/)
is structure 903016. The 2025 register counts 59 above-ground levels.
Nine council strips share a common datum. The podium reaches 42.3 m,
the shaft 180.1 m and the service plant 188.3 m. The hotel's
[drone photographs](https://www.meritonsuites.com.au/our-hotels/victoria/melbourne-cbd/melbourne/gallery/)
show bronze rooftop screening, silver framing and two-storey glazing bays.
The screens have four narrow grip surfaces at the plant height. Eight
landings test those edges, both equipment blocks, the inner roof and the
two podium setbacks. Screen offsets, signs and the street entry are estimates.

## Collins House

At 464–466 Collins Street, council structure 819281 contains overlapping
183.6 m and 180.8 m roof strips. `collinsHouse.js` replaces five full-height
boxes with a common shaft, a lower shoulder, a projecting wing and the
low Collins Terrace. The 2025 building register counts 60 levels.
[Bates Smart](https://www.batessmart.com/projects/collins-house/) lists
59 storeys and shows the three-storey 1908 Art Nouveau frontage, H-frame
panels and silver grid. [Hickory](https://www.hickory.com.au/projects/collins-house/)
describes 60 levels, 184 m and a 4.5 m cantilever at level 14. The model
uses the 4.4 m width measured from the roof plan. The underside at 44.5 m,
12.45 m terrace, window pattern and plant grilles are approximations.
Four motor landings check the visible surfaces, grip coverage and roof
heights. Both footway directions and the opening below the wing are tested.

## 80 Collins Street

[Woods Bagot’s project photographs and section](https://www.woodsbagot.com/projects/80-collins/)
show the folded glass lantern, 32 office levels and 12 m cantilever.
The 2023 survey records the overhang starting at 29.4 m on structure
819279. The collision strips for the 167 m level start there, leaving
the podium roofs accessible beneath the lantern. The core reaches 189.1 m.
Structure 816474 supplies the original octagonal north tower and its
three plant terraces. Motor drops cover all ten roof profiles. Fold
depth is compressed to stay close to the grip surface. Service screens,
the retail pavilions and lighting are approximate. The hotel, historic
shopfronts and internal arcade need separate work.
Use `visual.mjs --paint lantern lanternCrown octagon`.

## Queen and Collins

City structure 807865 supplies nine profiles, including the narrow
Queen Street entry between the former ES&A Bank and Safe Deposit
Building. The 161.8 m office crown stands behind the former Stock
Exchange. [Kerstin Thompson Architects](https://kerstinthompson.com/projects/queen-collins)
identifies the three historic buildings and shows the courtyard,
lanterns and corner turret. [GPT](https://www.gpt.com.au/office/properties/queen-and-collins)
shows the pointed window and the tower's diagonals. Individual
stone details, window bays, turret height, pedestrian traffic and
lighting are estimates. The motor checks nine roof drops and both
directions of the lane. The Cathedral Room, upper galleries and
internal connections remain closed.
Check `visual.mjs --paint gothicBank stockExchange queenPassage queenTower queenRoof`.

## Collins Arch, 447 Collins Street

`build.mjs` preserves all 39 profiles of structure 900617 from the
City building survey, captured 20 January 2022. Each entry in
`arch.json` records the object ID, bottom, top and perimeter in local
metres. Heights run from the structure minimum of 8.6 m AHD to the
surveyed upper screen at 156.9 m AHD. The model uses this 148.3 m range
above the Flinders Lane entry. [Woods Bagot](https://www.woodsbagot.com/projects/collins-arch/)
describes a 164 m architectural height. The reason for the difference
is unresolved. The stepped terraces and roof plant retain the survey
heights and replace 611 generic boxes.

The [SHoP site axonometric](https://www.shoparc.com/projects/collins-arch/)
and [OCULUS plan and photos](https://www.oculus.info/projects/collins-arch)
guide the centre court, timber-lined William link, Market Street
amphitheatre and through route from Collins to Flinders Lane. Two cuts
continue the courtyard past the Collins facade up to a soffit at 108.4 m.
This estimates the lower edge of the [eight-level sky bridge](https://cbusproperty.com.au/asset/collins-arch/).
The column spacing, shop footprints, 16 treads, return ramp and terrace
planting are interpretations. Three pedestrian walks use the court and
its street links. The hotel, residential and office interiors are closed.

Check both directions on each approach, swing through the arch, land on
ten heights and test all four corners of 24 planting beds against the
survey. Inspect `visual.mjs --paint archSouth archBridge archSpan archSky
archCrown` and `visual.mjs --paint archLane archStairs archGallery archFront`.

## Market Street Park

[OCULUS](https://www.oculus.info/projects/market-street-park) describes a
1,900 m² park completed in 2021, including 1,300 m² reclaimed from the
road. Its plan and photographs guide the two terraced lawns, stone
seating with timber tops, planted edges and water play area. A footway
along the Collins Arch columns connects the play area and amphitheatre
to both ends of the block. The lawns have a shallow entry step each.
The two runnels are decorative. Only the higher graphics tier animates
the water. The channel shapes, sign, planting and seats on the lawn
edges are estimates.

Run `node tools/melbourne/marketPark.mjs roads.geojson footpaths.geojson furniture.geojson`
with the City of Melbourne [Road Segment](https://data.melbourne.vic.gov.au/explore/dataset/road-segment/),
[Footpaths](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/)
and [Street Furniture](https://data.melbourne.vic.gov.au/explore/dataset/street-furniture-including-bollards-bicycle-rails-bins-drinking-fountains-horse-/)
exports. Segment 20180 and strips 1387380 and 1387381 set the width and
skew at three sections between Collins Street and Flinders Lane. The
survey gives 12 bollards, six bicycle hoops and a bench. Two parked
bicycles illustrate usage. The trees keep their mapped positions.

The [Bicycle Network](https://data.melbourne.vic.gov.au/explore/dataset/bicycle-network/)
records around 52025–52031 give 1.5 m lanes. The line for 52025 crosses
the new park. The model fits both lanes side by side between the park
kerb and the median trees. Exact crossing markings, separator geometry
and ties to the adjoining intersections need a current survey. The
one-way carriageway has no moving vehicles on this block.

Check both directions of the two cycle lanes, the street crossing, the
through paths and both lawn entrances. Inspect `visual.mjs --paint
marketTop marketLawn marketChannel marketPlay marketSign marketPath`
and `visual.mjs --paint marketCross marketLoop marketBikes`.

## 530 Collins Street

Seven profiles of City structure 818705 preserve the four curved
podium corners, the recessed central curtain wall and the steps
from the 154.5 m office roof up to the 159.5 m equipment screen.
[GPT exterior photographs](https://www.gpt.com.au/office/properties/530-collins-street)
guide the rose stone, glazing, dark vents and proportions. The entrance
sign, number of window bays and canopy depth are estimates. The lobby
and through-block link are closed. Motor tests cover seven landings.
Check `visual.mjs --paint midtown midtownTower midtownTop`.

## 555 Collins Street

Structure 900142 records six sections at the King Street corner.
The two highest service roofs reach 144.8 m. Use the
[COX photographs and plan](https://www.coxarchitecture.com.au/project/555-collins-street/)
for the rounded glazing, tall fins, framed stone bays and canopy.
The six metre entrance recess, canopy clearance, roof intakes and sign are estimates.
The ground passage ends at the lobby glazing. The internal connections
and southern development still need survey work. Six drops test roof
and canopy contact. The motor also enters and leaves from Collins Street.
Check `visual.mjs --paint fiveDoor fiveNorth fiveKing fiveCrown`.

## Olderfleet and Record Chambers

City structure 807033 contains 13 overlapping profiles. The exposed office
roofs rise from 129.9 to 167.7 m. The three street elevations use the
[Grimshaw dusk photograph and project section](https://grimshaw.global/projects/workplace/olderfleet/)
and [Olderfleet history](https://en.wikipedia.org/wiki/Olderfleet_Building)
for the stone arches, Record Chambers panel, Gothic crest and clock.
The four dial faces use the same tick and distance culling as the civic
clocks. The 43.6 m spire, windows, louvres and ornament are estimates.
The atrium is closed. Motor probes cover the five office levels,
three historic frontages and the spire. The 22-face clock check also
verifies hand positions against Melbourne Central over twelve hours.
Use `visual.mjs --paint fleetClock olderfleet fleetRoof`.

## 333 Collins Street

Regenerate the ten City of Melbourne 2023 outlines of structure 808454
with `build.mjs`. The [building owner's account](https://333collins.com/about)
and [exterior view](https://333collins.com/media/img/poster-exterior.jpg)
show the setbacks, vertical bays, drum and ribbed metal dome. The survey
gives 118.5 m for the top tier. The 15.12 m radius and extra 8.6 m rise
of the curved cap are estimates from the owner's aerial footage. Circular
collision slices follow the same cap in both quality settings. The entrance
arches are indicative and the enclosed banking chamber is unmodelled.
Check `visual.mjs --paint bank333 bankSpire bankDrum bankLantern`.

## Forum Melbourne

City 2023 structure 806370 gives the auditorium, two rear roofs and
34.5 m corner shoulder. Compare the [City guide](https://whatson.melbourne.vic.gov.au/things-to-do/forum-melbourne)
and [Dietmar Rabich's 2019 view](https://upload.wikimedia.org/wikipedia/commons/3/31/Melbourne_%28AU%29%2C_Forum_Melbourne_--_2019_--_1585.jpg)
for the long window recesses, corbels, smaller minarets and lattice dome.
The clock stage above the shoulder, finial, tile patterns and canopy dimensions
are visual estimates. Four faces use the same time as Melbourne Central.
The marquee, rear roofs and main finial have landing checks. The theatre
interior and changing performance signs remain outside this exterior pass.
Use `visual.mjs --paint forumCorner forumDial forumEntry forumRoof`.

## Collins Place

The 2023 footprints give six levels for structures 813793 and 815978,
including the hotel's inset core walls and plant enclosure at 184.5 m.
Use the [paired street elevation](https://commons.wikimedia.org/wiki/File:35_and_55_from_Collins_Street.JPG),
[hotel](https://commons.wikimedia.org/wiki/File:35CollinStreet1.JPG),
[office](https://commons.wikimedia.org/wiki/File:55CollinsStreet.JPG)
and [entrance photograph](https://commons.wikimedia.org/wiki/File:Cpviewfromcollinsstreet.JPG)
for the pale stone grid, narrower hotel lights and shared podium.
The six roofs use the Collins frontage as a common datum. Tests drop
onto each tier and walk both ways along the frontage. Window spacing,
plant screens and signage are estimates. The shopping court stays enclosed.
Use `visual.mjs --paint placeTwins placeEntry placeRoof`.

## 101 Collins Street

City structure 818123 has ten roof profiles. The shoulders step back
at 124, 131 and 170 m, then three square tiers reach 194 m.
Use the [building's architecture page](https://101collins.com.au/building/architecture),
[street elevation](https://commons.wikimedia.org/wiki/File:101_Collins_Melbourne_Australia.jpg)
and [published height](https://en.wikipedia.org/wiki/101_Collins_Street)
as references. The projecting glass ribs carry diagonal steel crosses.
The equipment base fills the gap to a 60 m aerial assembly. The tallest
tip reaches 260 m. Shorter rods, braces, bands and service platforms
are estimates. The existing footprint still encloses the lobby garden.
Fourteen motor drops cover the podium, tower, deck and all three tips.
Use `visual.mjs --paint collinsEast collinsFins collinsAerials`.

## 120 Collins Street

The 2023 council structure 814763 has 14 footprints up to 217.1 m.
Use the [tower profile](https://en.wikipedia.org/wiki/120_Collins_Street)
and [street photograph](https://commons.wikimedia.org/wiki/File:120CollinsSt.jpg)
for the granite grid, recessed central windows, stepped crown and mast.
A 2.9 m equipment base and 45 m aerial reach 265 m. The mast core and
three service platforms take collision. Diagonal bracing and the tip light
are decorative. The small detached 15.5 m podium volume extends to grade
as in the existing collision strips. Verify eleven levels with the motor,
including the beacon tip, and use `collinsMast collinsGranite collinsSummit`.
Entrance details and exact radio equipment remain approximate.

## 568 Collins Street

Council structure 806158 has seven existing collision strips. The footprint
import also keeps its three perimeter rings in `collins568.json`. They
locate the podium at 40.5 m, the shoulders at 217.5 m and the central
roof at 222.5 m above local ground. These heights follow the council
extrusions. [The building profile](https://en.wikipedia.org/wiki/568_Collins_Street)
lists 224 m and 69 levels. The [2025 City of Melbourne building register](https://data.melbourne.vic.gov.au/explore/dataset/buildings-with-name-age-size-accessibility-and-bicycle-facilities/)
records 67 above-ground floors at 568–580 Collins Street. The [Collins Street elevation photograph](https://commons.wikimedia.org/wiki/File:568_Collins_Street,_in_May_2017_2.jpg)
guides the recessed balcony strips, dark vertical glazing, light podium
and repeated fins. Floor spacing, lights, entrance and signage are estimates.
The lobby is closed. Inspect `collinsFront collinsEntry collinsSpine collinsCrest`.
The harness checks four roof landings and grips, then the pavement in both directions.

## Upper West Side

The 2023 City footprints 818417, 809143, 810128 and 813286 provide 17 outlines for the Lonsdale to Little Bourke block. Regenerate `upperWest.json` with `build.mjs`. The four towers and low structures share a single ground reference so the surveyed strips and visible landings agree across the slope. Two low structures extend into the podium.

[Far East Consortium’s project description](https://fareast.net.au/project/upper-west-side/) identifies the green roof and retail base. Its [construction history](https://fareast.net.au/track-record/) shows the horizontal balcony bands, blue glazing, amber panels and staggered podium screens. Bay spacing, shop divisions, screen colours, garden planting and paths are estimates. Roof access from inside the complex, the street art and individual shop identities remain open. The adjacent Fifth is separate.

Use `visual.mjs --paint upperWest upperGreen upperWalk upperRose upperHudson`. The checks cover 14 roof and podium landings, two garden walks in both directions and distance culling of retail detail.

## West Side Place

City of Melbourne 2023 structures 900438 and 900368 supply the 22 podium,
tower and plant sections in `westSide.json` via `build.mjs`. The 272 solid
strips use one terrain datum per podium so the roof landings agree with
the drawn planes. The four highest landings are 205.4, 230.6, 237.5 and
266.5 m above those datums. The strips approximate the angled outer edges.
[Cottee Parker's project photographs](https://www.cotteeparker.com.au/projects/west-side-place/)
guide the reflective glass, edge fins, hotel transfer band and braced crown.
Window spacing, terrace trim and shopfronts are illustrative. The ground
route between podiums is open in both directions. Interior arcade connections,
plant screens and the detailed plaza landscape remain unmodelled.
Inspect with `node tools/melbourne/visual.mjs westSky westRoof westLane westSpencer`.

## Premier Tower

At Bourke and Spencer, [Premier Tower](https://en.wikipedia.org/wiki/Premier_Tower)
has a curved glass shaft. Council structure 900117 supplies the 30.6 m
podium, 243.1 m tower and 246.2 m plant enclosure. The footprint importer
writes `premier.json` as well as the existing collision strips.
The model interpolates the folds between the podium and roof. Individual
floor plans, entrance bays, screening and signs are illustrative. The
exterior can differ from the rectangular collision strips at the corners.
Check the plant roof, grip and both pavement approaches with the motor.
Inspect `node tools/melbourne/visual.mjs premierSky premierTop spencerEntry`.
Verify the actual hotel entrance and the façade at intermediate levels.

## Rialto Towers

The [Rialto architectural description](https://en.wikipedia.org/wiki/Rialto_Towers)
identifies the blue mirrored curtain wall. The nine tower sections above
the podium come from structure 803943 in the 2023 council export.
`build.mjs` writes the continuous perimeter of each setback to
`rialto.json` alongside the existing rectangular collision strips.
The north and south roofs reach 178 m and 249 m in this model.
Glazing tints, mullion spacing, roof vents and warning lights are illustrative.
The roof test compares the drawn surface at the launch with the course
start. Inspect `node tools/melbourne/visual.mjs
rialtoTwin rialtoRoof rialtoNorth`.

The [Woods Bagot regeneration project](https://www.woodsbagot.com/projects/rialto-regeneration/)
shows the folded glass shades, dark shopfronts and triangular steel and
glass roof of the public plaza. The 2023 survey of 803943 supplies another
13 podium sections below the towers. Rebuild `rialtoPodium.json` with
the same footprint command. The three lowest outlines include a common
courtyard facing Collins Street. An estimated 3.8 m opening through their
overlapping strips connects the footway with the court. The shop glazing,
entrance sign, canopy height and columns are approximations. The canopy
uses a continuous roof collider above the lowered steel nodes. Two short
pedestrian paths cover the entrance and inner court. The check walks in and
back out, tests the columns and lands on five roof points. Inspect
`node tools/melbourne/visual.mjs --paint rialtoFront rialtoWalk rialtoCourt rialtoPlaza`.
The western lobby connection, actual canopy profile, tenancy fronts and
the clipped corners of the tower collision strips still need measurement.

## Southbank landmarks

`src/melbourne/landmarks.js` replaces the upper survey slices at Eureka Tower and Australia 108 while retaining their low podiums. It uses the Manhattan landmark kit for façade edges, bands and fins. The towers have simplified stepped collision volumes, roof landings and mirror silhouettes. Edit the local geometry there, keeping the atlas coordinates in sync. The map checks exercise both roof landings.

The [Melbourne Skydeck guide](https://media.journeybeyond.com.au/wp-content/uploads/2022/02/00133MS-Skydeck-Experience-Guide-IN-HOUSE-PRINT.pdf) and [Multiplex project description and photos](https://www.multiplex.global/au/projects/australia-108/) informed the designs. No photography is bundled. The gold façades, starburst and glass room are stylised. Kiosks along the south bank are fictional, with solid kiosk bodies and roofs. Railings, furniture and lighting are decorative.


### Freshwater Place

The residential tower and lower wing use six surveyed outlines from City
structure 810264. The 76 strips retain their collision and grip behaviour.
The [riverfront photograph](https://commons.wikimedia.org/wiki/File:PriceWaterHouseCoppers_%26_Freshwate_Place.jpg)
guides the contrast between the white balcony grid, blue curved tower,
glazed podium and projecting roofline. The bay spacing, roof screen and
entrance sign are interpretations. Test seven landings from 16.5 to 204.5 m
and walk the square frontage both ways. Inspect `freshEntry freshWing
freshView freshCrown`.

### Prima Pearl

City structure 815445 supplies the four outlines in `prima.json` via the
same 2023 footprint build. The 54 original strips provide roof and swing
contacts under the 36.5 and 43 m podiums, 244.5 m residential roof and
253.5 m screened plant. [Architecture & Design](https://www.architectureanddesign.com.au/news/second-tallest-tower-in-melbourne-by-disegno-austr)
describes Disegno Australia’s bronze curtain wall. The [April 2015 photograph](https://commons.wikimedia.org/wiki/File:Prima_Pearl_April_2015.jpg)
guides the grouped lower openings and sparse upper windows. The glazing
follows the surveyed horizontal curves with a constant profile up the
tower. Panel spacing, mechanical screens and lobby details are illustrative.
The motor harness tests nine roof points and both frontage directions.
Inspect `primaRiver primaGlass primaCrown primaEntry`.

## Hamer Hall forecourt

[ARM Architecture’s redevelopment photographs](https://armarchitecture.com.au/projects/hamer-hall/)
show the glazed riverside foyer, angled supports and bronze entrance canopy.
Structure 813491 in the 2023 survey has roof sections at 5.8, 15.7 and 18.8 m.
`hamerWalk.js` connects the 5.8 m Southgate gallery to the 5 m Princes
Bridge approach. A seven-metre transition and a taper along the river
retain clearance for the quay below. Two pedestrian routes use the deck
height independently of the player. Both routes between the gallery and
St Kilda Road and beneath the terrace have two-way motor checks. Inspect
`hamerBridge hamerFront hamerWalk hamerRiver hamerPlan`. The outer edge,
grade change, stone seats, supports and foyer glazing are estimates.
The doors remain closed and the escalators are omitted.

## Southgate and the Hamer Hall walkway

Run `build.mjs` with the same building export to regenerate both `blocks.json` and `southgate.json`. The latter stores 19 roof outlines in ascending height order for HWT Centre (804609), IBM Tower (812639) and The Langham (809212). Follow their surveyed setbacks and keep Southgate Avenue clear below the hotel. The retail podium replaces 804083 and the lower part of 809212. Bridge 816305 is now an elevated connection with a separate public path beneath. The [complex description and photographs](https://links.sgx.com/FileOpen/Suntec%20REIT%20Annual%20Report%202024.ashx?App=Announcement&FileID=837292#page=46), [tower finishes](https://suntecreit.listedcompany.com/newsroom/20180425_074244_T82U_IFN68NOEG2ZZ79V9.4.pdf#page=22), [three retail levels](https://www.southgatemelbourne.com.au/about/directory/) and [approach from Hamer Hall](https://www.southgatemelbourne.com.au/about/location-parking/) informed this model.

The 5.8 m terrace, stairs, entrance and connection to the hall are gameplay approximations. Signage and dining furniture are illustrative. Only the public walk and the covered passage are accessible. Keep both tower roofs and the hotel roof available for swings. The map checks exercise these landings, both approaches to the gallery, the passage, the underpass, Southgate Avenue, swing approaches and distance culling.

## Evan Walker Bridge and Ponyfish Island

Use the council Footpaths outlines and building structure 802351 for the two landings and the diagonal centre span. The building importer drops the closed survey extrusion. The [bridge design account](https://en.wikipedia.org/wiki/Evan_Walker_Bridge) describes the skew arch, triangular support, covered lookout and island tree. The [deck retrofit study](https://sisau.com.au/wp-content/uploads/2017/11/SIS-Featured-Case-Studies-WEB.pdf#page=13) provides a reference for the walking surface. The three spans share a level floor with the quays. The main span measures about 45 m in game. The bends, arch height and landing details are approximate.

Follow the western stair at the Southbank end down 13 steps to [Ponyfish Island](https://www.yarrariver.melbourne/listings/35/ponyfish-island). The lower deck, [eight canopies](https://taitform.com.au/our-work/case-study-ponyfish-island/) and [arched bar and seating](https://www.broadsheet.com.au/melbourne/food-and-drink/article/now-open-new-look-ponyfish-island-slice-palm-springs-smack-bang-middle-yarra) are stylised. The deck sits 66 cm above the simulated water. Its supports and stair placement allow for the player and camera. No water mask is filled. The tests cover both approaches, the return ascent, the lower landing and open water.

## Grand Hotel Melbourne

The [hotel history](https://www.grandhotelmelbourne.com.au/history/)
describes the Italianate stucco railway offices with a 420 ft frontage.
The [hotel gallery](https://www.grandhotelmelbourne.com.au/gallery/)
shows the central entrance, arched window heads, projecting bands,
paired columns and attic windows. The 2023 City structure 818441 spans
126.1 m along Spencer Street. The standard `build.mjs` command writes
nine survey profiles to `railHotel.json`. The main parapet, set-back roof,
central crown and the two rear wings share the existing collision strips.
The 38 m crown and eight other landings are checked in both modes.
Storey divisions, pediment, windows, rooftop finishes and hotel sign are
interpretations. The interior, roof ornament and courtyard landscaping
remain open. Inspect `visual.mjs --paint railHotel hotelEntry hotelCrown`.

## Flinders Street public art

The [City outdoor artwork inventory](https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/)
locates David Michael Bell’s *Raising the Rattler Pole* (1552145) at
(207.9, 887.5) and records a 10° tilt from vertical, bluestone finish
and illuminated windows. The [W6 side and cab photograph](https://commons.wikimedia.org/wiki/File:W6_Melbourne_tram,_Nicholson_Street.jpg)
informs the original procedural body, door spacing, trucks and headlamp.
The 14.17 m body length, orientation, colour and window divisions are
approximations. Seven stacked contacts follow the lean. The top uses the
cab slope. The map check lands at three points and walks past both flanks.

*Blue Line* (1631300) dates to 1997. Two continuous blue strips follow
the newer viaduct from the station approach to Spencer Street. The 1.4 km
neon installation is represented by the visible light bands. Exact tube
runs, timed lighting and reflected light on the piers remain open.
Inspect with `node tools/melbourne/visual.mjs --paint rattlerPole rattlerCorner
rattlerCab blueBasin blueSpencer`.

## Spencer Street Bridge

Council structure 806853 gives a 32 m deck centred at z 861.84, with a
5.5 m extrusion. The [bridge dimensions and historic references](https://en.wikipedia.org/wiki/Spencer_Street_Bridge)
describe three steel spans, two concrete piers and 3.7 m footways.
The raised crossing leaves both Vicmap banks open. The City Footpaths
records 1387959 and 1387958 give east and west kerbs near z 846 and 878.
The [upriver view](https://commons.wikimedia.org/wiki/File:Yarra_River_%26_Spencer_Street_Bridge.jpg)
informs the light balustrade, haunched steel webs, rounded bluestone pier
faces and projecting end bays. The central panels follow the
[1930 plate](https://commons.wikimedia.org/wiki/File:Spencer_Street_Bridge_1930_Plaque.jpg).
The north-bank pavilion follows footprint 810221 and its 9 m hipped
roof. Bay counts, masonry, roof pitch and pier chainage are approximations.

Project the [City of Melbourne 2018 point cloud](https://data.melbourne.vic.gov.au/explore/dataset/city-of-melbourne-3d-point-cloud-2018/)
(CC BY 4.0, MGA94 zone 55, tiles +014 +009 and +014 +010 for these
two crossings) into the same frame as the footprints. Along Spencer,
sample median heights within 1.75 m of each station and 2.3 m of z 862.
The 11 controls from x 390 to 545 give a crest of 5.18 m AHD near x 466.
Apply a constant 0.32 m offset to retain the 5.5 m playable crest above
the simulated quay. Blend into the street grid outside the measured run.
The two footways, covered walk, parapets, tram tracks, wires, Casino
platforms and moving vehicles follow this profile. The shallow approach
beams leave room above both walks. Check ten intermediate heights, 50
surface and collision samples and both paths below the bridge. Inspect
with `visual.mjs --paint spencerCrest spencerTracks spencerDownhill
spencerGirders glassGrade footLanding pierShade`.

Traffic uses the existing Clarendon Street circuit. Both footways carry
pedestrians. Two short workings run 150 seconds apart on a simulated 600 second cycle
between Southern Cross on Bourke Street and Clarendon Street Junction (125)
via Spencer Street (122), Batman Park (124) and Casino/MCEC (124A).
[Route 96](https://en.wikipedia.org/wiki/Melbourne_tram_route_96)
supplies the crossing and stop sequence. The council footprints around
806920–806922 and bridge 806853 constrain the approaches. The [DTP Public Transport Lines and Stops](https://opendata.transport.vic.gov.au/dataset/public-transport-lines-and-stops)
export (State of Victoria, CC BY 4.0) gives directional records
18186/18196 at x 293.2/347.2 and 18197/18185 at x 520.2/526.8.
Use the midpoint of each pair (320.2 and 523.5) on the existing
two-track alignment. These are shared simulation centres. Individual
platform ends, stagger and entrance paths remain estimates. The Casino
platform follows the deck break at 523. Check the approaches and eight
shelter landings with `visual.mjs --paint casinoBoard batmanBoard spencerShelter`.
The DTP line turns onto Normanby Road, represented here by a 52 m radius
bend. The paired platforms at (778.47, 941.66) follow the midpoint of
records 18184 and 19304. The two tracks use separate arc lengths for
vehicle headings and rider movement. Check boarding, the overhead wires
and the crossing with `visual.mjs --paint routeBoard routeTurn normanbyRail
normanbyBend normanbyStop casinoTrack`. Through running beyond the simulated
endpoints and exact signal timing remain open. Inspect with
`node tools/melbourne/visual.mjs spencerTram spencerRail batmanStop casinoStop spencerWalk`. Verify actual
platform ends, absolute quay levels and the street tie-ins beyond the
sampled approaches in a future pass.

### Covered Spencer Street crossing

Structure 812973 runs from x 410.4 to 526.25 near z 885. It previously
fell through the generic building filter over water. Use a separate
6 m deck, two landings through the western parapet and a return stair
to the Exhibition Centre forecourt. The [interior photograph](https://commons.wikimedia.org/wiki/File:Spencer_street_footbridge.jpg)
shows raked frames and a glazed screen. The [street view from above](https://commons.wikimedia.org/wiki/File:Spencer_Street_Bridge.jpg)
and [hotel exterior](https://www.melbourne.crowneplaza.com/wp-content/uploads/2026/09/CrownePlaza_Exterior_WebRes_2160x1200-e1789102414929.jpg)
inform the alignment and the deepening truss. Keep the view band open
in the opaque paint shader. The canopy reaches 8.49 m at the crest near
the survey height of 8.5 m. Openings, connections to the footways,
supports, stair geometry and exact grades are inferred.

Check both routes from Batman Park, the stair return, roof traversal,
pavilion landings, passengers, plaque placement, quay paths and boat
clearance in both tiers. Inspect with
`visual.mjs --paint spencerSky spencerRiver spencerPavilion spencerPlaque`
and `visual.mjs --paint glassWalk glassReturn glassSteps glassChannel`.

### Southern Cross tram interchange

The [DTP lines](https://opendata.transport.vic.gov.au/dataset/6d36dfd9-8693-4552-8a03-05eb29a391fd/resource/8115802d-a2db-4367-b53a-9c528810b00e)
and [stops](https://opendata.transport.vic.gov.au/dataset/6d36dfd9-8693-4552-8a03-05eb29a391fd/resource/23cabe9d-c159-458c-b2aa-57a2615cb5e5)
(State of Victoria, CC BY 4.0) include shapes 3-96-vpt-49.2.R and
3-96-vpt-49.3.H. Fit a 24 m quarter-circle between the straightened
Spencer and Bourke tracks near the survey tangents at x −210 and z 840.
Both rail pairs, overhead contacts and the moving solids follow the
same curve. The rigid car takes its bearing from two points 18 m apart.
Its ends overhang the rails on the bend. Both short workings reverse
on their own tracks in gaps between Route 86 runs. The crossing times
at Flinders and Collins follow the traffic simulation.

Spencer stop 122 uses the four entrances of complex 302497 for the
two 87 m boarding islands. The stopping positions differ by direction
(records 18187 and 18194, x −87.09 and −40.19). On Bourke the extra
eastbound platform uses record 17849 at z 784.52 and entrances EN3/EN4
of 302091. Keep the existing westbound berth at z 811 near record 17848.
Shelters, ramps and support spacing are estimates. The game does not
simulate switches, dispatch or through running to the eastern suburbs.
Check the platform approaches, doors, moving roofs and traffic in both
detail tiers. Inspect with
`visual.mjs --paint spencerApproach spencerDoors spencerStation spencerLabel`
and `visual.mjs --paint spencerCrossing spencerCurve spencerTurn bourkeExchange`.

## Kings Bridge

Council structure 800617 gives the alignment across the Yarra and separate
5 m and 11 m extrusions. Those strips formerly produced solid walls beside
the water. The [Southbank heritage statement](https://planning-schemes.app.planning.vic.gov.au/static/incorporateddocs/legacy/Melbourne/402131/C305melb-Southbank-Statements-of-Significance-Dec-2020.pdf#page=33)
describes steel girders beneath a concrete deck, with side lanes splitting
away from the central road. The river crossing uses that arrangement.
Use the same 2018 City point cloud as Spencer, taking median heights
within 2 m of each station. Separate the central 16 m from the two
side roads at 10–15 m offsets. The main road climbs from 2.51 m AHD
at d −12 to 9.60 at d 152. The west and east roads crest independently
at about 5.22 and 4.91 m. Translate the three profiles up 1.40 m as a
group to meet the simulated Crown portal. Blend each side road down past
the last reliable returns (west d 115, east d 105). Check 20 intermediate
controls, both riverside paths and all three routes in both directions.
Pier spacing, the covered transitions and absolute clearances remain
approximate. Inspect `visual.mjs --paint kingRampNorth kingCrownSpan
kingSplit kingOverwater crownWalkEast crownWalkWest`.

### Crown and Kings Way

Project the City of Melbourne [Road Segment](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/road-segment/exports/geojson)
polygons with the same transform as `river.mjs`. In bridge coordinates,
`d` runs inland from (365, 634) and positive `u` points east. The Kings Way
reserve edges are near −12.1 and +13.1 m at the river end. At 260 m they
are near −4.4 and +23.2 m. The centreline in `kingsProfile.js` samples
this bend and interpolates across Whiteman Street to meet the existing
viaduct. The high road rises from the 11 m bridge to the 13 m extrusion
of 806142. The 2023 footprint outlines of Crown (811161) cross the road.
Keep the roof over the opening and trim the solid podium below. The
17.8 m soffit, wall offsets, piers and surface tapers are gameplay estimates.
The side decks stay high across the Vicmap bank and Yarra Promenade
before descending to the surface road beneath the central span.

The [Crown engineering account](https://www.infrabuild.com/wp-content/uploads/sites/8/2022/02/Crown20Casino20Carpark20Melbourne-2.pdf#page=2)
distinguishes the low bridge access from the 245 m and 235 m southern
carpark ramps. The southern model replaces the overlapping roof strips
of 806142 with twin decks and four steel girders per carriageway.
The two outer ramps rise from ground level for 235 m on the east and
245 m on the west, with about 9 m between barriers. The support centres
either side of City Road are 74.5 m apart. The deck elevations interpolate
to the survey's 13 m roof height. The ramp toes, merge tapers, support
positions outside the main span and barrier profiles are estimates.
A small 3 m survey extrusion in the eastern ramp is omitted.

The City Road circuit follows the council Road Segment polygons through
the underpass towards Clarendon Street. Four sections carry illustrative
lane lines, crossings, lamps and footways. Check both ramp climbs and
descents, elevated traffic lanes and the road below with the motor. Inspect
`node tools/melbourne/visual.mjs cityRoad cityUnder crownSouth rampMerge`.
The street fleet turns back near Whiteman Street. An independent circuit
uses the same sedan and wagon models with 12 cars (6 on low). They climb
the east ramp, turn beyond the southern play boundary and return down the
west ramp at 8 m/s. The grades under the wheels and rideable roofs follow
the access profiles independently of the City Road traffic below.
The parking turn under the flyover, overhead gates, directions and
speeds are illustrative. Inspect `parkingIn parkingOut crownAccess rampCar rampExit`.
Still open are the actual garage portals and interior, as-built grades
and clearances, exact pedestrian exits, signal phasing and junctions.
The motor checks both high lanes
onto the existing viaduct, both side roads and footways into Crown, and
both river walks in each direction. For visual inspection run
`node tools/melbourne/visual.mjs crownRamp lowRamp crownWalk kingsWay whiteman`.

### Crown river podium and roof garden

Use the same [City 2023 building footprints](https://data.melbourne.vic.gov.au/explore/dataset/2023-building-footprints/)
export as the block generator (CC BY 4.0).

```sh
node tools/melbourne/crown.mjs /path/to/export.geojson
node tools/melbourne/build.mjs /path/to/export.geojson
```

The dedicated model replaces 1,102 generic strips. Of 52 survey objects
for 811161, retain 32 profiles. Objects 10444–10459 repeat upper roofs at
different elevations. Combine four near-identical lower setbacks with
their neighbours. Clip the four lower profiles to the changing Kings Way
reserve and taper, then carry 10472 across the whole opening from 17.8
to 19.5 m. The river and Whiteman Street portals are skewed to the road
following the front of 10472 and the back of 10479. The latter reaches
30.4 m. The highest plant enclosure (10482) reaches 36 m.

The [visitor parking plan](https://www.crownmelbourne.com.au/getmedia/e274afd8-90c2-43d6-8884-d31b2abcdc59/crown-melbourne-parking-map.pdf)
locates the low bridge entrance. City [footpaths](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/)
1383898 and 1383824 locate the return under the viaduct and the walk
along Whiteman. The short crossing, signs, lighting and kerb treatments
are illustrative. Measure the actual headroom, interior circulation,
ramp gates and access restrictions before modelling the garage.

The [river elevation](https://commons.wikimedia.org/wiki/File:Crown_Casino_Complex_Melbourne_20180723-002.jpg)
and [older aerial view](https://commons.wikimedia.org/wiki/File:Crown_Casino_Complex_and_King_Street_Bridge.jpg)
guide the bronze screens, dark glazing and gold ribs on the front of
10487. The current [Aviary photographs](https://www.crownmelbourne.com.au/events-and-conferences/corporate-events/crown-aviary)
and [floor plan](https://www.crownmelbourne.com.au/getmedia/0834799a-fa51-4349-acd9-c940248615a9/Crown-Melbourne-Events-Aviary-Factsheet.pdf)
inform the glazed marquee on 10462. The roof garden follows the more
recent layout visible on [World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer).
The marquee pitch, decking, planting, machinery and barrel cross section
are interpretations. No aerial tiles or photographs are bundled.

The motor traverses both low approaches and the street return, runs
across five roof paths in both directions, lands on the two slopes and
vault and swings both ways over the river approach. Inspect
`visual.mjs --paint kingsGallery crownPortal crownLowEntry crownAcross`
and `visual.mjs --paint crownRoof crownFront crownAviary crownVault`.

## Queens Bridge and Route 58

Council structure 809752 and footways 1389575 and 1387960 locate the two kerbs and the skew crossing. The [Southbank heritage review](https://hdp-au-prod-app-com-participate-files.s3.ap-southeast-2.amazonaws.com/2515/0820/8606/Part_3_Citations_for_Southbank_heritage_places_subject_to_Amendment_C305.pdf#page=86) describes five spans, wrought iron plate girders and ornamental iron balustrades. Ten inclined deck sections approximate the shallow arch. The 30 m width, 1.65 m crown above the quays, lamp spacing, pier details and nearby viaduct transfer girder are model choices.

The [Route 58 stop list](https://transport.vic.gov.au/route/11529/58-west-coburg-toorak?routeId=11529) identifies Flinders Street (1) and Casino/Southbank (115). Four cars continue via Market Street, Flinders Lane and William Street to Collins (4), Bourke (5) and Flagstaff (7). The [Department of Transport and Planning lines and stops](https://opendata.transport.vic.gov.au/dataset/public-transport-lines-and-stops) (CC BY 4.0) supply the alignment and stop groups 303107, 303106 and 303104. Directional stops share a centre along each block. Two 24 m bends approximate the turns. The Flinders Street platforms move east to clear the Market turn.

The shared tram model is rigid, so its ends overhang the rails on tight bends. The eight-minute return trip, six William boarding islands, wire supports and turnbacks beyond Casino and La Trobe are game approximations. The full West Coburg to Toorak service is outside the map. William traffic turns short of the new junction. Test all six approaches in both directions and compare tram clearances over the joint 40-minute cycle with `check.mjs`. Inspect `williamFlag williamBourke williamCollins williamBend marketBend marketSignal` with `visual.mjs --paint`.

The movement checks traverse both footpaths, both ends of each island and ride both tram roofs over the crest. The mesh and collision tests sample the same longitudinal profile used by traffic. To see the crossing, head west along the north bank from Banana Alley or walk from the Red Stair towards Crown.

## Western Southbank and Queensbridge Square

Use a local 1 m AHD floor on the western floodplain. Cap contour samples at 3 m AHD to suppress elevated road decks and keep the quay and bridge approaches level. These are approximate grades. The road importer keeps eight additional boundary outlines and handles the two Queensbridge Square polygons as pedestrian paving. The [Red Stair](https://whatson.melbourne.vic.gov.au/things-to-do/queensbridge-square) has a walkable central aisle.

Survey structure 800304 sets the alignment for [Sandridge Bridge](https://visitportmelbourne.com/listing/sandridge-railway-bridge/). Replace the filled bridge ends with an open crossing, 128 glass panels and nine abstract moving figures on a [15-minute cycle](https://en.wikipedia.org/wiki/Sandridge_Bridge). The panel inscriptions and individual sculptures are omitted. Trim level bridge railings where they meet the banks to preserve the promenade.

[Crown Towers](https://www.skyscrapercenter.com/building/crown-towers/3829) uses survey 816936, an oval façade and an offset rooftop landing at 152.5 m. The terraces and [eight gas brigades](https://www.crownmelbourne.com.au/general/gas-brigades) are exterior approximations. The evening effect repeats every 36 seconds in game. Check both directions along the quay and over Sandridge, the stair ascent, the moving figures and the daylight cutoff with `check.mjs`.

### Crown west promenade and Batman Park landings

Use the [2023 City building footprints](https://data.melbourne.vic.gov.au/explore/dataset/2023-building-footprints/)
and [2020 City orthophoto](https://data.melbourne.vic.gov.au/explore/dataset/2020-aerial-imagery-true-ortho/)
with the 2018 point cloud cited under Spencer Street Bridge. All three
are City of Melbourne data under CC BY 4.0. The map uses the projected
positions and dimensions. No imagery or point clouds ship with the game.

* At Batman Park, structure 805660 gives a 29.03 × 8.07 m platform
  (9702) and a short gangway (9701). The two yellow rings, white H marks
  and mooring positions follow the photograph. The ramp flares slightly
  to fit the player. The pads are static and have no aircraft service.
* Opposite, structure 805659 includes a shared landing (12055) with two
  opposing ramps to roughly 12.1 × 4.2 m pontoons (12056 and 12057). The
  shore steps meet the bank used for swimming. The surfaces sit 0.5 m
  above game water here and 1 m above it at Batman Park. The shapes,
  rails, freeboards and fixed ramp slopes approximate the landings.
* Follow the 5 m river cuts from z 625 to 830 for the bluestone walk,
  rail below Kings Bridge and access to the floating decks. The aerial
  image locates the two lawns, three tree pits, curved seats and palms.
  Lighting, paving, furniture and planting details are interpretations.
* The eight [Gas Brigades](https://www.crownmelbourne.com.au/general/gas-brigades)
  share a line of elevated caps near 12 m AHD. Take median positions of
  high returns within 2 m of the photographed caps. Use the same positions
  for the solids, shell and moving flames. Heights use the existing game
  promenade level. Flame shape, timing and wind drift are stylised.

Check all four return walks, dry landings, swimming alongside each deck,
boat clearance, both promenade routes, eight cap positions and fire
animation in both tiers. With `visual.mjs --paint`, inspect `batmanPads
batmanRail southMooring southDockAbove southLanding riverPair` and
`quay crownLawn crownCircle crownPalms crownEastPalm crownFireWest
crownFireWalk kingsAtNight`. The optional ninth view value selects
the game's night lighting. Verify the current layout, tidal range,
quay elevations and newer riverfront works against a later survey.

### Crown Metropol

Structure 813488 has fourteen City survey sections. The 94.5 m curved
tower, both 99 m plant rooms and the retail and parking podium use their
individual outlines. The lower two terraces retain the court hole. Both
mesh and movement checks sample the opening. [Bates Smart](https://www.batessmart.com/projects/crown-metropol/)
and its [exterior photograph](https://wp.batessmart.com/app/uploads/2022/09/M10850_N73_print-1200x800.jpg)
inform the dark horizontal bands, glazing, illuminated rooms and metal
podium screen. Room lighting, signage and bay spacing are approximations.
The hotel rooms and car park circulation are not modelled.
Use `visual.mjs --paint metropolWave metropolStreet metropolRoof metropolCourt`.

## Flinders Street precinct

`precinct.js` lists the survey footprints to replace, their reference points, simplified river reflections and builders. These are Melbourne-local models using the island landmark kit and the existing batch renderer. The big map uses the same projected metres. Opening the map and choosing a point near the Swanston and Flinders intersection gives a view of all three buildings.

- [Flinders Street Station](https://www.development.vic.gov.au/projects/flinders-street-station) has a diagonal entrance, departure clocks, fanlight, ribbed dome, clock tower, concourse and representative island platforms. The clocks are decorative. The platform layout is simplified.
- [Federation Square](https://fedsquare.com/history-design) uses a five-triangle pinwheel panel, folded atrium glazing, an outdoor screen and a paved public court. The screen is an original static pattern.
- [St Paul's Cathedral](https://cathedral.org.au/about-us/history/) uses the surveyed crossing and two entrance tower centres. Lancets, stone bands, rose tracery and roof slopes are stylised. The interior is not modelled.

## Arts and library precincts

`arts.js` uses the landmark kit for the [Arts Centre spire](https://www.artscentremelbourne.com.au/-/media/acm/files/learn/resources/2019/laser_beak_man_visualstory_web.ashx?hash=B088A1356353CCE284CB8EDD34C90AF1376E06E9&la=en#page=7), [Hamer Hall](https://armarchitecture.com.au/projects/hamer-hall/) and the [NGV Waterwall](https://www.ngv.vic.gov.au/exhibition/waterwall/). The spire lattice and terraces are simplified and the waterwall is static. Park lawns are illustrative. The paths and trees use council locations.

`north.js` models the [State Library reading room](https://www.slv.vic.gov.au/visit/our-magnificent-spaces/la-trobe-reading-room), [Melbourne Central](https://www.melbournecentral.com.au/centre-info/our-heritage) and [RMIT Storey Hall](https://www.rmit.edu.au/news/media-releases-and-expert-comments/2026/dec/storey-hall-thirty-years). Roof and wall collisions use simplified volumes.

## Queen Victoria Gardens

The ornamental lake uses [Vicmap Hydro Water Area Polygon 8214145](https://opendata.maps.vic.gov.au/geoserver/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=open-data-platform:hy_water_area_polygon&outputFormat=application/json&srsName=EPSG:4326&bbox=144.967,-37.828,144.979,-37.819,EPSG:4326),
© State of Victoria, Department of Transport and Planning,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Run
`node tools/melbourne/pond.mjs /path/to/water.geojson --victoria` to
rebuild `victoriaLake.json`. The council tree clusters suggest two small
palm islands and a bank indentation. Their edges are illustrative.
A local grid within 12 terrain cells holds the basin at a nominal 6 m AHD,
3 m above the Southbank datum. The water is shallow and walkable.
The perimeter loop and five approaches follow the council paving in
`gardens.json`. The motor checks each path in both directions. Inspect
`victoriaPlan victoriaJetty victoriaShore victoriaPath` in visual.mjs.
The other garden ponds, exact water levels and margins need further survey.

The [City outdoor artwork inventory](https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/)
describes Herbert Black’s Lady Clarke Memorial (1088146) and the three-metre
stone waterfall (1091167). Council building 809404 gives the rotunda a
9.45 m roof diameter, 10.5 m height and centre (869.4, −476.25), about 3 m
from the artwork point. Twelve fluted columns, stepped marble floor and
copper dome replace four solid strips. The spacing, treads and finial
are estimates. Four routes through the hall and a roof landing are tested.
The waterfall at (845.5, −484.3) has a stepped crest, moving spray and
a short channel to the shore. The culvert under the footpath is inferred.
The path stays level across it.

The same inventory locates the Queen Victoria Memorial (1086736) and
domed drinking fountain (1091170). The former has three granite steps,
red columns, bronze capitals, four emblematic figures and a marble
globe. The latter uses carved granite with ornamental taps. Heights
of 11 m and 2.95 m, sculptural details and compass orientation are estimates.
The motor follows the 9 m radius paved circuit around the memorial
in both directions and lands on both monuments.

## Princes Bridge and the Arts Precinct

The Arts Precinct terrain uses a local 3 m AHD floor. The Yarra bank masks out cells over water. Bridge, gallery and theatre levels are gameplay approximations. St Kilda Road rises 5 m above the quay at Princes Bridge, reaches 6 m near the Arts Centre and drops to 5 m at the NGV. The surrounding park slopes use the contour grid, with a flat strip along the water. Recheck paths, steps and access around Hamer Hall against current surveys. The [NGV Waterwall](https://www.ngv.vic.gov.au/exhibition/waterwall/) uses a continuously moving curtain of highlights, culled beyond the forecourt.

The deck and its northern ramp have separate collision so the promenade can pass underneath. Road vehicles and bridge pedestrians use the upper surface. A short survey extrusion in the ramp lane is suppressed. The three iron arches, piers, lamps and lattice are simplified.

Five articulated trams share the 600 second signal cycle of the four cross-city lines. The [Department of Transport and Planning lines and stops dataset](https://opendata.transport.vic.gov.au/dataset/public-transport-lines-and-stops) (Victoria, CC BY 4.0) supplies the projected positions along Swanston Street and St Kilda Road for stops 8 Melbourne Central, 10 Bourke Street Mall, 11 Collins Street, 13 Flinders Street, 14 Arts Precinct and 17 Grant Street. Parent IDs are stored in `trams.js`. Routes 6, 16, 64, 67 and 72 represent the shared corridor. The twelve boarding edges follow the game tracks with sloped ramps, shelters, waiting passengers and platform-side doors. The motor check walks each edge both ways and samples both traffic densities through a full cycle. The [Yarra Trams stop map](https://yarratrams.com.au/media/wdio1zny/yt-ftz-levelaccess-tramstops-final-sep2020.pdf) and [Arts Centre travel information](https://www.artscentremelbourne.com.au/visit/accessibility/plan-your-visit/accessible-travel) guide the stops. Platform dimensions, shelter layouts, dwell times, car turnarounds and route coverage are illustrative.

## Elizabeth Street trams

Routes 19, 57 and 59 follow the common city section in the Department of Transport and Planning [Public Transport Lines and Stops](https://opendata.transport.vic.gov.au/dataset/public-transport-lines-and-stops) (CC BY 4.0). Stop groups 302718, 302720 and 302721 set the offsets along the game tracks at Melbourne Central, Bourke Street Mall and Collins Street. The station terminus uses the midpoint of berths 17850 and 17877. Seven islands have pedestrian walks. The three cars pause for four seconds at through stops and ten seconds beside Flinders Street Station.

The 300 second cycle follows game signals. One station berth is active, with a crossover on departure. Track hardware, turnaround beyond the north boundary, platform lengths and car loops are approximations. Suburban routes and passenger transfers are outside the simulation. Check both approaches to the ramps, door sides, roof rides and clearance at both car turns with `check.mjs`. Use `visual.mjs --paint elizCentral elizMall elizCollins elizTerminus elizSwitch` for the stops and trackwork.

## Cross-city tram platforms

The four game corridors use stop sequences from Transport Victoria [Route 11 on Collins](https://transport.vic.gov.au/route/3343/11-west-preston-victoria-harbour-docklands), [Route 86 on Bourke](https://transport.vic.gov.au/route/1881/86-bundoora-rmit-waterfront-city-docklands), [Route 70 on Flinders](https://transport.vic.gov.au/route/940/70-waterfront-city-docklands-wattle-park) and [Route 30 on La Trobe](https://transport.vic.gov.au/route/timetable/1880/30). Each corridor depicts one representative service. The network ends at the game boundaries, with simplified turnaround platforms. Routes 86 and 96 share the western end of Bourke Street. Route 70 turns south at Exhibition Street and continues to Melbourne Park.

The centres in `tramStops.js` use projected City of Melbourne Footpaths strips where identifiable, rounded to local metres. Examples include 1388344 and 1387768 at Town Hall, 1389416 and 1390300 at Southern Cross on Collins, 1387439 and 1389501 at Market Street and 1389568 and 1387729 at the Aquarium. Other centres use the 2023 Tram Stop footprints or estimated offsets. The model keeps the straightened tracks, adjusts platform lengths to fit the grid and replaces solid shelters 804299, 804300 and 813000 with open structures. The La Trobe offsets remain illustrative.

Between signal crossings, through services pause three seconds at each platform. Door motion is visual only and appears at close range. The island pedestrian system supplies independent walking loops. The game does not simulate passenger boarding. Test both directions with `check.mjs` to check platform ramps, walking clearance, stop positions, doors and the 600 second signal cycle.

## Spring Street grade

The Vicmap historical contours put Parliament House and the Gordon Reserve fountain at about 34 m AHD and the Old Treasury approach at about 30 m. The three local terrain rows end the fountain apron at x −86 and level the Treasury stairs from −20 to 10. This preserves the full tread width and permits a downhill run past the Collins station access. The exact kerb grades are approximate. The 23 Spring Street crossings in `levels.mjs --audit` now differ by 0.222 m on average and at most 1 m (previously 0.755 and 4 m). The same adjustment reduced the means on Bourke and Collins to 0.283 and 1.118 m respectively.

Check `springSteps springBasin springSlope springRise treasuryStairs` with the paint renderer. The motor runs from x −700 to 218 and back, climbs the Treasury stairs at three offsets and checks the station entrances, Parliament and Treasury swing approaches and fountain loop.

## Spring Street and Treasury Gardens

Three additional City of Melbourne Footpaths polygons continue the avenues
across the north end and towards the eastern boundary. The street furniture
inventory supplies 45 locations, including 19 seats. Both council sources
and their licences are linked under Flagstaff Gardens and data sources.
Use `node tools/melbourne/flagstaff.mjs /path/to/footpaths.geojson /path/to/furniture.geojson treasury`
with the citywide export or footpaths within 500 m of 144.975, -37.814.
Five pedestrian routes trace the paths. The narrow stone edging at the
Spring Street entrance, fixture designs and seat orientations are estimates.
Inspect `treasuryGate treasuryPath treasuryPlan` with visual.mjs.
The ornamental lake uses [Vicmap Hydro Water Area Polygon](https://opendata.maps.vic.gov.au/geoserver/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=open-data-platform:hy_water_area_polygon&outputFormat=application/json&srsName=EPSG:4326&bbox=144.974,-37.816,144.979,-37.812,EPSG:4326)
PFI 8184169, © State of Victoria, Department of Transport and Planning,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Run
`node tools/melbourne/pond.mjs /path/to/water.geojson`. The inner bank
follows the council footway where that differs from the water polygon.
Beyond the last terrain survey column a local grid levels the pool at
the middle ground height and tapers into the surrounding lawn. The pond
is shallow and walkable. The final seven metres extend beyond play.
The municipal public artworks inventory places the Kennedy stone at
(102.7, −1179.3). [Garden photographs](https://en.wikipedia.org/wiki/Treasury_Gardens#Gallery)
guide the stone, relief and fountain. Rock placement, static spray and
planting are estimates. Inspect `pondPlan pondBank pondStone`.

Along Spring Street, the [municipal artworks inventory](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/public-artworks-fountains-and-monuments/exports/geojson)
also supplies the sites and materials of the Clarke memorial, Burns memorial
and stone horse hitching post. The [marble group](https://commons.wikimedia.org/wiki/File:William_John_Clarke_statue,_Treasury_Gardens.jpg)
and [crossed-arm bronze figure](https://commons.wikimedia.org/wiki/File:Au-Vic-Melbourne_Burns_statue_close-up.jpg)
are simplified silhouettes with estimated heights and pedestal details.
Inspect `clarke burns hitch treasuryGate`. The emergency services memorial,
finer inscriptions and exact step profiles remain open.

The eastern boundary extends to z = −1190 to include both platforms at Rod Laver Arena. The detailed building selection includes structures with a vertex inside this boundary. The original street tree survey stops at −1150. Gardens use projected council footways and park trees. Fine stonework, metalwork, flags, roof profiles and stair counts are interpretations. The roof and stair checks in `check.mjs` use the game motor.

- [Parliament House](https://www.parliament.vic.gov.au/visit/architecture-tour/) uses survey structure 812895 for the wings and forecourt, with stepped approaches, lamp standards and a recessed colonnade.
- [Old Treasury Building](https://www.oldtreasurybuilding.org.au/about-us/history-old-treasury/) uses structure 818568 for the long sandstone façade facing Collins Street. The entrance steps lead to a closed façade.
- [Princess Theatre](https://vhd-dr.heritage.vic.gov.au/places/805/download-report#page=2) uses structure 809046 for the auditorium and street frontage with three crest-topped mansards.
- [Hotel Windsor](https://vhdstaging.heritagecouncil.vic.gov.au/places/804/download-report#page=2) uses structure 811750 for the arcades, entrance and twin towers.

Spring Street follows the grid outside the Little Bourke Street bend. The two approaching kerbs in the Footpaths export reach roughly −989.5 and −981 m in local coordinates. The rail pair and both car queues follow the same interpolated bend in `spring.js`. The transitions and shared track lanes are approximations. The vehicle solver still uses the original signal locations. No tram service runs on this particular segment in the game. The tram network is illustrative. Vehicles reverse before Spring Street and the Bourke Street service also reverses before Southern Cross. The rolling crossovers, stops and 600-second cycle are for gameplay. The tests sample both vehicle fleets and tram positions every quarter second.

### Tianjin Garden

The [district history](https://chinatownmelbourne.com.au/about-chinatown/) places the pavilion, water feature and seating at the Spring Street entrance. The revised street alignment lets structure 900416 occupy the surveyed location near (−369.35, −996.32) with 4.8 m high roof corners. The roof landing uses a flat 3.795 m deck under the turned-up corners. The peppercorn tree positions come from the council tree survey. The pond, perforated rock, low wall and red posts draw on [Alza08’s 2022 photograph](https://commons.wikimedia.org/wiki/File:Melbourne_Tianjin_Garden.jpg). Their sizes, the wall panels, the lion placements and the sign are illustrative. The pond is a shallow decorative surface with a solid base. The grade continues through the open pavilion.

The map check exercises the park routes in both directions, tests the water level, samples all four rail heads and checks both traffic lanes over a 600-second cycle on each graphics tier.

## North bank parks

Run `node tools/melbourne/northbank.mjs /path/to/art.json /path/to/trees.json /path/to/footpaths.geojson` after updating the river. Use the City of Melbourne [public artworks export](https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/public-artworks-fountains-and-monuments/exports/json) and the same trees and footpaths as the gardens build. The converter clips riverside paths to the five-metre bank segments. The two parks add 98 trees. Trunks within the shared path or out in the simplified water are set back from the edge. Tree sizes, lawn borders, furniture, the timber deck and pedestrian routes are approximate.

[Enterprize Park](https://whatson.melbourne.vic.gov.au/things-to-do/enterprize-park) includes simplified silhouettes of the five [Constellation figureheads by Geoffrey Bartlett and Bruce Armstrong](https://citycollection.melbourne.vic.gov.au/constellation/) and the registered poles of [Scar – A Stolen Vision](https://citycollection.melbourne.vic.gov.au/scar-a-stolen-vision/) by Kimba Thompson, Ray Thomas, Glenn Romanis, Treahna Hamm, Ricardo Idagi, Maree Clarke, Karen Casey, Craig Charles and Lou Bennett. The collection describes 30 original poles. The open register locates 27. Only those positions are used, with plain timber and recessed shapes in place of the artists' painted imagery. [Batman Park](https://whatson.melbourne.vic.gov.au/things-to-do/batman-park) continues the riverside path west of Kings Bridge, with open lawn between the two rows of gum trees.

Run `node tools/melbourne/quay.mjs /path/to/furniture.geojson` after the
north bank build, using the City of Melbourne street furniture inventory
linked under Flagstaff Gardens. The 100 retained fixtures include 13
seats, four picnic tables, two double barbecues, four drinking fountains,
22 pier posts and moorings, 34 other bollards and 21 bins. Nearby duplicates
and locations conflicting with trees or artworks are omitted. The simplified
bank determines setback and orientation. Seven walking segments run
between the fixtures and the river. Inspect `batmanGrill batmanBench
enterprizeLunch enterprizePier`. Exact pier heights
remain open.

The same importer writes `bicycleRails.json` from the street furniture
inventory. Four stainless hoops along Enterprize Park, eleven near the
east end of Batman Park and fourteen galvanised rails in two western rows
retain their council positions. Orientation follows the line of each row.
Hoop dimensions and the nine parked bicycles are illustrative. Check
pier clearance and run four aisles both ways. Inspect `bikeLock bikeHoops
bikeAisle bikePier`.

### Turning basin

Council Footways feature RPSP0813138 runs out to (329.7, 406.6), then
back to (300.4, 410.8). The last 29.6 m extend up to about 1.6 m past
the game shoreline sampled every 5 m. A timber return carries the motor
over that gap. The boards, piles and 3.6 m width are approximations.
Road Segment 22495 records the Flinders Street and Queens Bridge junction.
End the William Street grid strip at Flinders to keep pavement and lane
markings off the water. The check runs both ways from the park to the
wharf, lands at three points above water and checks swimming beyond them.
Inspect `basinPlan basinEdge basinTurn basinWalk`. The datasets do not
resolve individual steps or tide-dependent levels.

## Melbourne Aquarium

The footprint build splits six surveyed roof outlines into `aquarium.json`. Structure 812243 includes both the railway and the halls, so the generator extracts the ten-metre rail deck first. Structure 812244 supplies the smaller [Flinders and King Street entrance](https://www.visitsealife.com/melbourne/plan-your-day/before-you-visit/directions-parking/). The landmark kit follows the original curves with glass bays, roof bands and a separate collision surface for each tier. The river walk follows the north bank past the rounded end.

The ship silhouette and white sails follow [Peddle Thorp’s project photographs](https://static1.squarespace.com/static/64a79e73c95881241396b8bb/t/64ab552653861f516b8054b8/1688950077195/Credentials-Aquariums-2019.pdf#page=11). The masts, portholes and wave motif draw on [Jane Cameron’s architectural account](https://janecameronarchitects.com/blog/an-extract-from-the-melbourne-magazine-may-2012). Their dimensions and placement, the sign, entrance canopy and link under the tracks are approximations. This is an exterior landmark. Players can walk the perimeter, land on the roof and swing from the mast. The exhibit halls and tanks are closed.

## Yarra sightseeing launch

[Downstream sightseeing route A](https://yarrariversightseeing.com.au/sightseeing-cruises/)
passes Crown, the aquarium and the Exhibition Centre. The long window
band and low roof follow the launch in the architect’s river view below.
The 19 m vessel, 2.5 m/s speed, 15 s pause and return loop are game
estimates. The route ends inside the map and does not simulate a full
hourly cruise, timetable, tides, wake or boarding passengers. A separate
roof and hull use the train system’s moving collision support. Clearance
samples cover a full circuit and roof rides cover both bridges each way.
Check `visual.mjs --paint cruisePier cruiseSpencer cruiseKings`.

## Melbourne Exhibition Centre

The 2023 footprint export contains ten overlapping levels across
805197 and 815363. The old solid footprint filled the open entrance
and river veranda. Use the [Denton Corker Marshall photographs and sketch](https://dentoncorkermarshall.com/projects/melbourne-exhibition-centre/)
for the steel blade, two yellow props, sign and angled colonnade.
The glazing sits behind the approximately 450 m veranda. The 30.8 m
upper survey extent sets the taller support tip. The entry pitch,
lower awning, sloping poles, pavement joints, screen walls and pedestrian
routes are estimates. The information pillar at (528.5, 895) comes from
the City street furniture inventory. Only the eastern end is in play.
The hall is closed and still needs its curved roof and western connection.
Check `visual.mjs --paint exhibitionEntry exhibitionBlade exhibitionRiver exhibitionWalk`.
Movement tests cover seven landings and the walk beneath the canopies.

The same river photographs guide 135 m of timber fenders, moorings
and planted seating along the Vicmap bank. Nearby 1 m and 2 m
contours (Vicmap UFIs 236169, 236102, 455336) do not resolve the
retaining face or tide. The boarding stage, 13 steps, tree spacing
and freeboard are estimates. The stage meets the existing guardrail
opening. Tests cover walking both ways and falling into open water.
Check `visual.mjs --paint wharfDeck wharfWall wharfLanding wharfAerial`.

## North Wharf

The 2023 survey predates the new towers on the former convention centre site. The old footprint is unsuitable for filling this gap. Fit [LIV Aston](https://fkaustralia.com/project/liv-aston/) and [7 Spencer](https://fkaustralia.com/project/7-spencer-street/) between the viaduct, Spencer Street, Little Dock Road and the hotel. The [office completion notice](https://www.daibiru.co.jp/english/news/2026/0423/) confirms 21 above-ground levels. The stepped office roof, fluted corners, staggered bronze residential bays, planting and arcade are procedural interpretations. The 112 m residential model and estimated 91 m office model use approximate boundaries and setbacks. The connecting path is open in both directions. Private interiors are omitted.

When refreshing the survey, check for new building polygons here before regenerating the two towers. The small former structure 903393 is currently excluded at runtime. Check both rooftops, lane clearance, traffic and train motion after changes.

### Crowne Plaza Melbourne and the riverside walk

Regenerate `crowne.json` using the City of Melbourne [building footprints](https://data.melbourne.vic.gov.au/explore/dataset/2023-building-footprints/)
and [footpaths](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/)
exports described above, both under CC BY 4.0.

```sh
node tools/melbourne/crowne.mjs /path/to/export.geojson /path/to/footpaths.geojson
node tools/melbourne/build.mjs /path/to/export.geojson
```

Structures 816896 and 816897 share a 1.7 m AHD datum. Fourteen surveyed
tiers replace the rectangular strips. The room wings rise to 44.2 m above
the local ground and the round stair tower to 51.1 m. The two outer
arcs and inner row of rooms follow the upper floor outline. The lobby
setback, cladding, columns, glazing and signs interpret the hotel's
[river elevation](https://www.melbourne.crowneplaza.com/wp-content/uploads/2026/09/CrownePlaza_Exterior_WebRes_2160x1200-e1789102414929.jpg).
The terrace pool is a shallow decorative surface. Its shape, the plant
room infill and the ground floor recess are estimates. Recheck the
[hotel redevelopment](https://www.melbourne.crowneplaza.com/) before
updating the exterior. Hotel rooms and the car park are closed.

The outer edge of path FP00000153 (1556127) is sampled every two metres
from z 889 to 961. A deck projects beyond the five-metre Vicmap bank
samples. The walking surface overlaps both quays while the channel stays
open beyond the rail. Materials, lights, deck height and piles are
illustrative. Motor checks cover the walk in both directions, roof and
deck landings, water beyond the edge and swings past the river stair tower.
Inspect `visual.mjs --paint crowneRiver crowneEast crowneBoardwalk crowneReturn`
and `visual.mjs --paint crowneRoof crowneCourt crownePool crowneDrum`.

## Southern Cross and the western rail approaches

The Spencer Street train hall follows the City of Melbourne 11 May 2023
survey envelope for structure 812676. The gabled roof (record 3296) spans
8.3–17.6 m above the structure datum. Five procedural waves approximate
this range and lift the final valley over the Collins Street walkway.
[Grimshaw's station photographs](https://grimshaw.global/projects/rail-and-mass-transit/southern-cross-station/)
inform the warm underside, glass valleys, dark trusses, glazed frontage
and retail pods. [DDA Engineers](https://dda-engineers.co.uk/project/southern-cross-station)
describes the steel roof, ventilation and branching supports.

The [Infranexus precinct map](https://cdn.prod.website-files.com/649cd7d2ccb50f7aab0c363e/664adba2b3c1f7bff05a0afa_Infranexus-SCS-map.pdf)
shows platforms 1–16, the Bourke Street Bridge and Upper Ground Collins
entry for platforms 9–16. The game fits eight paired platforms inside
the z = 1020 boundary. Five 12.8 m gaps leave room for the wider western
tracks and their connection to the viaduct. The Spencer concourse leads
up to the 6.25 m northern bridge. On the Collins side an opening in the
station footway leads through the ticket gates to an 8.28 m mezzanine.
The station uses continuous walkable slopes in place of escalator steps.
The layout, levels, supports, buffers and parked trains are illustrative.

[Museums Victoria, ST 26256](https://collections.museumsvictoria.com.au/items/405219)
records the four faces of the Water Tower Clock, originally installed at
Flinders Street in 1882–83 and later restored with an electric movement
at Southern Cross. The [2024 entrance view](https://commons.wikimedia.org/wiki/File:Southern_Cross_station_entrance_(15_August_2024).jpg)
guides the dark square case at the Spencer and Collins corner. The game
uses that lightbox for the running trams at the two stop 1 platforms.
Its height, dial proportions, lettering and exact position are estimates.

The [2017 shop view](https://commons.wikimedia.org/wiki/File:Shops_in_Southern_Cross_railway_station_2017.jpg)
guides the coffee bars and timber counters. The names label shop types
and the hanging boards group platform numbers by the trains represented
here. The boards do not display a live timetable. The shops are closed
volumes. The Collins glass screen follows the inclined pavement as far
as the Upper Ground entrance. Check the case and concourse with
`visual.mjs --paint waterClock waterDial waterApproach stationFoyer
stationBoardWide stationFood stationShops stationTicket stationGlass`.

The movement checks walk each island from Spencer and the four western
islands from Collins, then reverse each journey. They also test canopy
grips, roof traversal, level changes, the guarded footway, running rails
under the new bridge and distance culling of the platform fittings.
Inspect the entrances with `visual.mjs --paint stationUpper stationGates
stationBourke stationNorth`, the hall with `visual.mjs --paint stationMetro
stationLink stationHall stationRegional` and the roof with
`visual.mjs --paint stationSwell`.

The same `build.mjs` footprint command also emits `decks.json` with ten-metre cross-sections through structure 812243. Where the two outlines merge, the generator estimates their division. The Flinders platform approaches are modelled by hand. The moving three-car train runs a fictional three-minute shuttle from Flinders Street to Southern Cross. The station and viaduct share the same vehicle builder and the train uses the game's moving tram support.

The western bends follow the Alamein and Craigieburn shapes in
[DTP Public Transport Lines and Stops](https://opendata.transport.vic.gov.au/dataset/public-transport-lines-and-stops)
(State of Victoria, CC BY 4.0). They leave the council strip at z 920 and
ease into four station tracks at z 984.97, 989.03, 1000.97 and 1005.03.
The moving set uses the third track. The station layout is compressed.
The final curves, support piers, 9.45 m clearance under structure 817829
and 7.5 m Collins Street rise over 90 m are gameplay estimates. The
elevated road uses separate collision from the tracks below. Tests check
the eight running rails, both pavements, the road and tram profile,
and 17 seconds on the middle coach roof in each direction beneath the road.
Individual platform lengths and lettered sections, switches, the coach
terminal and the Docklands continuation remain incomplete. Use `visual.mjs --paint railBend railStation railMouth railCollins railDeparture railPlatform`.

The map check walks both axes of the wave roof, tests the swing grip and entrance, ascends the concourse ramp and descends to a platform. It samples train clearance and alignment over a cycle and checks that a stationary rider travels with the roof of the centre carriage. Cross-braces, poles, wires, signs and seats are decorative. Sloped strips approximate the doubly curved roof.

### Bourke Street Bridge and station approaches

The [City of Melbourne Footpaths export](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/)
places RPSP1112672L2 from the Spencer frontage to the diagonal join with
RPSP1112671L2. The public deck narrows from 21.5 m to 17.7 m. The game
ends the asphalt at the Spencer kerb, follows those widths in three
straight sections and closes the deck at z = 1020. It uses a pair of
19 m inclines and the low flat cap from structure 812676, record 3304.
The public level of 5.05 m, steps, handrails, four links to the separate
station bridge and gate positions are estimates. The real bridge continues
towards Marvel Stadium beyond the playable boundary.

Rebuild the sections and [City street furniture inventory](https://data.melbourne.vic.gov.au/explore/dataset/street-furniture-including-bollards-bicycle-rails-bins-drinking-fountains-horse-/)
with `node tools/melbourne/stationCourt.mjs /path/to/footpaths.geojson /path/to/furniture.geojson`.
Both City sources are used under CC BY 4.0. The station uses 88 fixed
and 13 removable bollards, four hoops, two seats, an information pillar
and two pairs of bins. The paired bins straddle shared survey points.
The importer skips six posts inside an outlet wall, five past the map
edge, three in a driving lane and two in a bridge rail. It moves the
short corner row up to 0.68 m to clear the narrower kerb. The removable
rows across the Collins pavement are lowered for the playable route.
The two Spencer flights, both public walking streams, all four transfers,
the footway end and the post heights and clearances have regression tests.
Inspect `visual.mjs --paint bourkeRamp bourkeEntry bourkeGates bourkeHall
stationPillar stationUpper`.

## Jolimont railway cutting and Richmond approaches

The six paths in `rail.json` are adapted from [Vicmap Transport Railway Line](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-transport-railway-line), © State of Victoria, Department of Transport and Planning, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Download the [TR_RAIL GeoJSON extract](https://opendata.maps.vic.gov.au/geoserver/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=open-data-platform:tr_rail&outputFormat=application/json&srsName=EPSG:4326&bbox=144.966,-37.825,144.982,-37.814,EPSG:4326) and run `node tools/melbourne/rail.mjs /path/to/east-rail.json` from the repository root. The importer joins the selected persistent feature IDs and projects their vertices into local metres. Check these IDs if a later export changes the segment boundaries.

The data describes routes. The game draws a representative track along each selected alignment from the eastern edge of Federation Square towards Richmond. It does not resolve every pair of running tracks, switch, siding or tunnel. The cross-sections in `cutting.js` set an estimated floor 3.35 m below street datum under the Exhibition Street extension. It rises back to park level before the William Barak Bridge crossing. Gantries, lights, sleepers, signals, the western portal and retaining walls are illustrative. The two additional three-car trains use the same movement and collision model as the western commuter train. They pass under Federation Square and reverse at Flinders Street on a 180-second loop.

Use `check.mjs` to compare the floor, rail heads and rolling stock with the motion model, test roof rides and check the Yarra surface against its bank samples. The water uses the shared river shader on a Melbourne-specific strip so the sunken railway stays dry. The gantries and bridge columns must clear both the railway and Route 70. The next survey pass should resolve the Clifton Hill approach, rail junctions and individual platform alignments.

## Banana Alley and the north bank jetty

The [City of Melbourne building register](https://data.melbourne.vic.gov.au/explore/assets/buildings-with-name-age-size-accessibility-and-bicycle-facilities/view/?refine=census_year%3A2023) lists units 1–19 at 363–397 Flinders Street. The model uses 19 regular bays between the kerb line of footway 1386851 and the rear walls of structures 804516 and 804517. These structures are replaced by the landmark. The stone bases and brick arch faces follow the [Northbank Heritage Trail](https://mmhn.org.au/heritage-trails/northbank/stop6/) and [railway history](https://tomelbourne.com/banana-alley-melbournes-railway-vaults-and-riverside-markets/).

[Platform One](https://platformone.com.au/wp-content/uploads/2024/09/PlatformOne_FunctionPackage-compressed.pdf) describes paired vaulted rooms at 7 and 8. These two halls are traversable from Flinders Street to the river. The other bays have exterior treatments only. The game takes liberties with the opening hours, cross passages, exact bay widths, signs, lighting and interior layout. The ceiling details are culled at a distance. The independent railway decks and train timings are unchanged.

Structure 800762 supplies the approximate two-tier jetty outline. Both shore ramps lead to an upper deck. A sloping gangway reaches seven finger piers. Heights are fixed relative to the game's river. The motor checks both halls, their three connecting passages, both frontages, the Sandridge–Queens Bridge walk, the jetty approaches, pier returns and swimming between adjacent piers.

## Flinders Walk and Arbory

The walk runs from Evan Walker Bridge past the riverside station exit and under Princes Bridge. Council footways 1532973 and 1532974 and the Vicmap bank constrain the route. The north end of bridge 817391 uses the raised bridge model so its survey slices do not wall off the lower path.

The former platform has a timber deck, two serving bays and ribbed light boxes based on [Jackson Clements Burrows’ Arbory design](https://jcba.com.au/projects/arbory) and [project photographs](https://www.archdaily.com/793536/arbory-bar-and-eatery-jackson-clements-burrows). Deck heights, ramps, furniture and tree placement are approximations. The motor checks walk the promenade and the route between the station and both deck entrances in each direction.
### Afloat

The adjacent pontoon follows the [69 m length reported by Broadsheet](https://www.broadsheet.com.au/melbourne/bars/arbory-afloat), the [ramp and upper stair arrangement](https://www.accesswithash.com.au/accessreviews/arboryafloat) and [Afloat’s Yamas Greece season](https://afloat.melbourne/). Its berth, width, heights, seating, serving bays and stair positions are approximate. The gangway meets the interpolated north bank. The player can cross from Flinders Walk, circle the bar, climb to the upper terrace and return. Three short pedestrian routes run between the tables on the two decks.

The checks traverse the gangway and stairs both ways and test water on either side of the hull. Seasonal changes, including pool configurations from earlier years, are not simulated.

## River Terrace and Swanston Street edge

[Konstantin Dimopoulos’s Red Centre](https://kondimopoulos.com/sculptures/red-centre/) is at the City of Melbourne Outdoor Artworks point 1560994, (384.8, −361.7). The game represents the sculpture with a flexible field of red rods, uplights and radial paving. The bundle and wind response are approximations. The motor uses one central grip and a low base, keeping the terrace open on both sides. Check `fedRods fedTerrace`.

Run `node tools/melbourne/fedFurniture.mjs /path/to/furniture.geojson` with the City street furniture export linked under Flagstaff Gardens. The subset contains 55 security posts including two on Princes Bridge, nine bike hoops and three bins. The surveyed gate is represented by a single post. The bridge approach follows the raised footway with the outer posts shifted inward by up to 0.6 m for railing clearance. Racks and bins remain at street level. Three additional hoops, a seat in the building envelope and a tree guard are omitted. `check.mjs` probes every post and walks both levels. Check `fedPosts fedBikes`.

## Federation Square riverside pavilions

The two southern pavilions share the [Fed Square pinwheel treatment](https://fedsquare.com/history-design) with the rest of the civic buildings. The City of Melbourne building footprints fix their setbacks. `build.mjs` exports the five profiles of 816815 (5.4, 7.9, 11.6, 14.3 and 18.3 m) and three of 812338 (16, 20.4 and 25.9 m) in `fedRoofs.json`. Duplicate 25.9 m records are merged. The motor checks each roof against the rendered surface and walks the deck between them in both directions. Check `fedSouth fedWest fedCrest fedLane`. The cladding divisions, storefronts and horizontal plaza grade remain estimates. The northern pavilions and atrium still use simplified envelopes.

Both halves of each pinwheel share a diagonal trim. High detail draws open-ended joint strips. Low detail uses flat inlays of the same width. With both riverside pavilions the Federation Square batch measures 62,518 high-detail triangles (previously 91,126) and 29,886 low-detail triangles. These are geometry counts, not frame rates.

## Flinders Street entrance and platform elevation

Development Victoria’s [station restoration](https://www.development.vic.gov.au/projects/flinders-street-station), [Swanston corner photograph](https://www.development.vic.gov.au/__data/assets/image/0014/36113/FlindersSt2.jpg) and [brick elevation](https://www.development.vic.gov.au/__data/assets/image/0021/17715/fss.jpg) guide the triangular pediment, four upper windows, central clock, banded columns, fanlight and arched platform bays. The entrance clock faces diagonally across the intersection and shares the tower time. Six solid granite steps lead up to the departure clocks. The gates remain closed. Door divisions, roof trim, step dimensions and window counts are estimates.

Check `stationFace underClocks pedimentDial stationDial stationReturn platformBrick` with `--paint`. The motor climbs and descends the steps at three offsets. The platform wall leaves the Elizabeth Street subway open.

## Campbell Arcade and Degraves Street subway

The [City's entrance and arcade photographs](https://whatson.melbourne.vic.gov.au/things-to-do/campbell-arcade)
show the green subway sign, pink tile, granite piers and shop windows.
The council removable bollard at (214.6, −163.1) and five neighbours
locate the Degraves approach. The [Town Hall precinct plan, PDF page 28](https://bigbuild.vic.gov.au/__data/assets/pdf_file/0019/1016038/CBD-South-Precinct-Development-Plan_Rev-L_1.pdf#page=28)
describes the ticket gates and retained shopfronts. The [transfer guide](https://bigbuild.vic.gov.au/projects/metro-tunnel/stations/town-hall)
identifies the connection. The extension to Town Hall, second entrance,
lifts, individual tenants and exact gate locations remain open.

Enter beside Degraves Street and descend to the arcade at −5.28 m,
then continue under the tracks at −11.52 m. Depths, alignment, ticket
line and platform numbers fit the simulated station. These are estimates
relative to the street, not surveyed levels. Collision tests cover the
five island routes both ways, all 230 tread centres, both footways and
the Flinders and ballast decks. The island crowd loops flank each stair.
Check `visual.mjs --paint subwayEntry subwayStreet campbellStairs campbellArcade degravesSubway degravesRamp`.

## Elizabeth Street subway

From the clock tower opposite Elizabeth Street, descend to the tiled passage. The western side heads straight to the river stairs at Evan Walker Bridge. The eastern side connects to four island ramps. The [station access guide](https://ds12k1658w1f2.cloudfront.net/wp-content/uploads/2021/06/Flinders-St.-Station-DAT-TOC-version-update-Jan-21.docx) informed the routes and [the subway restoration](https://www.premier.vic.gov.au/facelift-flinders-street-stations-historic-subways) informed the lighting, heritage tile bands and central partition. The model uses narrow metal framing in place of glazing.

The passage sits 6.4 m below the local datum. Its width, slopes and platform assignments fit the simulated tracks. Evan Walker Bridge now has both stairs and a ramp into the subway. The first island remains accessible from the Swanston Street concourse only. Checks cover both directions between the clock and river, all four original ramp returns, the camera below water level and the five tracks crossing the passage.

### Platform 10 and the western river walk

The river ramp turns onto platform 10 before descending to the subway. Two runs with intermediate landings fit the available space. The game uses an approximate profile, not surveyed grades. The [history of the former platform 11 track](https://danielbowen.com/2013/11/14/platform-eleven/) informed the removal of the unused outer track through the bridge approach. The remaining outer alignment ends at simulated buffers east of the landing. Train timings and the five through alignments are unchanged.

Council footways 1494692 and 1494700 guide the western path to Sandridge Bridge. The [Northbank Heritage Trail](https://mmhn.org.au/heritage-trails/northbank/stop5/) identifies the bridge approach on Flinders Walk. Benches, planting and signs are illustrative. The motor checks the walk both ways, both ramp destinations, slope changes, clearance and camera position below the river plane.

## Flinders Street platforms and the Federation Square deck

Enter through either opening marked TRAINS on the Swanston Street side or from the river end of the concourse. All five flights of stairs lead down to island platforms. The Glen Waverley and Frankston trains stop for 16 seconds. The western commuter shuttle uses a separate track. The platforms have independent pedestrian loops. The trains do not simulate boarding, real timetables or actual platform assignments.

The [Federation Square design history](https://fedsquare.com/history-design) describes a deck supported by steel beams and concrete crash walls over the Jolimont rail yards. The simulated deck spans 279 m from the station concourse to the start of the Vicmap paths. The six interpolated alignments, five platform islands, column spacings, entrances, finishes and vertical profile are gameplay estimates. The model uses a level rail bed 7.45 m below the local street datum to clear trains and riders beneath the plaza. The platform edges sit 1.21 m above the rail bed. The western approaches climb to the viaduct. The higher western portions of the platforms follow that grade.

`underSquare.js` supplies the separate street deck and rail floor. The camera follows dry ground below the river plane inside these excavations. The waterline constraint still applies over the Yarra. The motor tests walk both ways between the Swanston Street openings and each platform, cross the concourse, verify dry camera framing and follow both eastern train roofs through arrival, dwell and departure. Foot traffic on the concourse and trams on Swanston Street use the upper deck.

## Chinatown and central laneways

The 2025 [City building register](https://data.melbourne.vic.gov.au/explore/dataset/buildings-with-name-age-size-accessibility-and-bicycle-facilities/)
fixes the addresses and storey counts for 105, 107, 109, 196, 198 and
200–202 Little Bourke Street. The 2023 structures 818949, 809261, 810762,
801905, 818214 and 806524 supply their outlines and roof datums.
Photographic references for the [Chinese Mission Church](https://commons.wikimedia.org/wiki/File:Chinese_Mission_Church.jpg),
[Num Pon Soon](https://commons.wikimedia.org/wiki/File:Num_Pon_Soon_Melbourne.jpg)
and [109 Little Bourke](https://commons.wikimedia.org/wiki/File:Chinese_Nationalist_Club_Melbourne_Chinatown.jpg)
inform the polychrome arches, balcony and decorative window screens.
The church roof pitch and raised gable are estimates. The small signs
simplify the original lettering. Number 109 interprets a historical view.
The adjoining terrace windows and retail tenants are illustrative.
Inspect `visual.mjs --paint missionChurch societyHall bourkeRow club109`.

The [Chinatown district history](https://chinatownmelbourne.com.au/about-chinatown/) describes the five archways, neon columns and Cohen Place plaza. The model places four street gates at the ends of the two central Little Bourke blocks and a separate double-roofed Facing Heaven gate at Cohen Place. Exact gate coordinates, profiles, inscriptions and colours are illustrative. The sign lettering uses local geometry.

The [Chinese Museum at 22 Cohen Place](https://www.chinesemuseum.com.au/location-hours) replaces council structure 813140 with a 16.5 m warehouse and a recessed entrance. The [heritage listing](https://vhdstaging.heritagecouncil.vic.gov.au/places/64567) describes its four red-brick storeys. The [entrance photograph](https://commons.wikimedia.org/wiki/File:The_entrance_of_the_Chinese_Museum,_Melbourne.jpg) informs the segmental brick arches, barred windows, stone guardians and traditional lettering. [eMelbourne’s Cohen Place history](https://www.emelbourne.net.au/biogs/EM01747b.htm) describes both pairs of lions. One plaza position follows the municipal Chinese Lion Guardians point. The other three positions, upper windows, signage and recess dimensions are estimates. Only the threshold is accessible. The gallery rooms are outside the playable route.

The City of Melbourne’s [laneways walk](https://whatson.melbourne.vic.gov.au/things-to-do/walks/arcades-and-lanes) and [street art walk](https://whatson.melbourne.vic.gov.au/things-to-do/walks/street-art) informed the cafés, dining terraces and painted walls. Most shop signs are fictional. Hosier and Rutledge use original generated artwork. Hardware Lane preserves the council tree positions with estimated crown heights.

Eight Chinatown approaches use council Road Segment polygons for Market Lane (20263), Tattersalls Lane (20286), Heffernan Lane (20284), Brien Lane (20266), Coverlid Place (20267), Globe Alley (20288), Star Alley (20293) and Dean Alley (20290). Each has a pedestrian route and a two-way motor check. The [street address survey](https://data.melbourne.vic.gov.au/explore/dataset/street-addresses/) places [Flower Drum](https://flowerdrum.melbourne/) at 17 Market Lane opposite [HuTong](https://hutong.com.au/contact) at 14–16. Their signs use the nearest continuous wall bays. Restaurant windows, lanterns and loading doors are illustrative. The service lanes still need individual murals and finer doorway placement.

[Section 8](https://section8.com.au/) at 27–29 Tattersalls Lane describes an open-air container bar. Two strips of 2023 footprint 802240 previously filled the yard to 3 m. The replacement follows its stepped boundary with a gap on Tattersalls Lane. Both 6.06 × 2.44 m containers have landable roofs at the survey height above local grade. A short pedestrian route passes between pallet stacks and the side counter. The fit-out, mural and gate placement are estimates. The fence is collidable and the festoon lights and sign are decorative.

The secondary frontages in `laneFronts.js` follow the 397 projected polygons
in `lanes.json`. Regenerate them with
`node tools/melbourne/lanes.mjs /path/to/roads.geojson /path/to/cafe25.json`
using the City [Road Segment](https://data.melbourne.vic.gov.au/explore/dataset/road-segment/)
export. The optional second input is a JSON export of the 2025 [CLUE seating records](https://data.melbourne.vic.gov.au/explore/dataset/cafes-and-restaurants-with-seating-capacity/).
It produces 119 distinct combinations of lane name and rounded property
centroid in `laneCafes.json`. The dedicated shop runs, arcades, Block Place,
Market Street and 206 Bourke Street keep their existing treatments.

Sample the wall in strips up to 3.3 m wide, testing three points across
each strip against the road polygons. Reject hidden strips and trim
overlapping tiers in the same plane. On high, 1,964 runs across 1,887
existing walls face 260 named lanes and side streets. A nearby centroid
on the same lane behind a wall allows café glazing on 130 runs in 39
lanes. Other doors and shutters suggest service access. The openings
follow the pavement, with level rows of windows above. Setbacks, corner
coverage, finishes and the extent of café use are approximate. Individual
tenants and entrances cannot be located from these centroids.

These façades use existing distance-culled Grid storefront tiles and add
no rooms, meshes or collision solids. The headless check walks 17 sample
lanes in both directions and tests rendered wall positions at 1.56 m and
6.7 m above grade. Inspect `laneTrobePlace laneGuildford laneRose
laneCrossley laneHardwareSt laneMeyers` with `visual.mjs --paint --low`.

The 28 segments in `shops.js` follow the projected road polygons in `lanes.json`. Five wall probes per shop bay reject large gaps or intersecting side lanes. Recheck those lines and the gate positions after changing the projection. Decorative detail draws within 235 m on high and 130 m on low. The five gateways, counter façades and café seating have simplified collision. Lights, poles, signs and trees are decorative. Pedestrians use narrower versions of the existing island walks where space allows. Centre Place stays free of table props. Centre Place, Scott Alley,
Cocker Alley and The Causeway now have narrow two-way walks on the
council lane axes. The movement checks sample both sides of each loop
at 1 m intervals. Density and turnarounds are estimates. Inspect
`centreCafe walkCauseway scottWalk cockerWalk` in the painted stage.

Use the City [CLUE café and restaurant seating records](https://data.melbourne.vic.gov.au/explore/dataset/cafes-and-restaurants-with-seating-capacity/)
for census year 2025. `dining.js` groups 39 abbreviated fascia names by
the street numbers of businesses on Degraves Street, Centre Place and
both runs of Hardware Lane. Multiple tenancies share a property centroid.
Bay positions, colours and typography are approximate. Outdoor counts
select one or two representative settings per eligible wide frontage
(two from 30 seats). The 32 table groups leave a central path. They
do not reproduce every licensed chair. Check `degravesCoffee centreCafe
hardwareNorth hardwareSouth` with `visual.mjs --paint`.

The headless check traverses all 28 runs on foot, lands on each gate and checks swing acquisition on its approach. A grip may attach to a taller adjacent building. The check also exercises near and distant camera visibility.

## Bourke Street Mall

The three north-side landmarks use the precinct registry, island landmark bands and edges, and the same roof, clock and lettering helpers as the other Melbourne buildings. Each replaces the corresponding survey strips. The tram alignment, retail displays, street furniture and bay spacing are illustrative.

- [Former General Post Office](https://vhdstaging.heritagecouncil.vic.gov.au/places/64376/download-report#page=2) uses structure 813516. The 53.1 m corner clock tower, mansards and two open colonnades face Elizabeth and Bourke. The arch curves and small roof ornaments are decorative. The walkable passage is level.
- [Myer](https://abacusgroup.com.au/our-portfolio/asset/myer-bourke-street/) uses structure 815653. The vertical signs and pale Art Deco piers face the mall. The rear roof steps up to 44 m.
- [David Jones](https://vhdstaging.heritagecouncil.vic.gov.au/places/29906/download-report#page=3) uses structure 817845. The former Buckley & Nunn Emporium and the narrower Men's Store have separate façades, with dark tile, chevrons and sunbursts on the latter.

The movement checks cover both arms of the GPO colonnade, both sides of the mall, three roof landings, swing approaches, awnings and the full tram cycle. The department stores have closed interiors.

The GPO, Melbourne Town Hall, Flinders Street Station and Southern Cross
each have four working faces. They share Melbourne Central’s local starting
time with the clocks at Olderfleet and the Forum, Gaunt’s clock in the
Royal Arcade and the Flinders entrance pediment. Hands advance once per simulated second
when nearby and catch up on approach. The 13 smaller station departure
clocks still show illustrative service times. Inspect `gpoDial gpoQuarter`
15 simulated minutes apart, plus `gauntDial hallDial stationDial`.
The motor harness compares all 52 moving hands to Melbourne Central at
four elapsed times, including a complete 12-hour cycle.

### Mall seats, security posts and The Public Purse

Run `node tools/melbourne/mallFurniture.mjs /path/to/furniture.geojson /path/to/art.geojson`
using the City street furniture inventory linked under Flagstaff Gardens and
[Outdoor Artworks](https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/)
(CC BY 4.0). Of 268 furniture records, 152 positions remain after reserving
the tram islands, pedestrian aisles, trees, poles and sculpture. These include
80 posts, 38 individual seats, 13 illuminated benches, 13 planting crates,
five bin pairs and three drinking fountains. Paired waste and recycling
records share a position. Tree surrounds, bike hoops and seating walls are
omitted. Furniture is decorative and fades from view beyond the block.
The [mall looking east](https://commons.wikimedia.org/wiki/File:Bourke_Street_Mall_looking_east,_Melbourne_(47711786921).jpg)
shows the overhead grid. Its spacing and sag are illustrative.

The inventory places Simon Perry’s 1994 granite and steel sculpture at
348 Bourke Street. The model approximates the gathered profile and clasp
from a [2014 photograph](https://commons.wikimedia.org/wiki/File:The_Public_Purse,_Bourke_Street_Mall,_Melbourne,_November_2014.jpg).
A small solid supports landings. Check `publicPurse mallPosts mallFlowers
mallSeats mallWires` and test both sides of the sculpture. The test suite
also checks every furniture position and platform clearance.

### Elizabeth Street corner and the Causeway

The 2023 City footprints 804782 and 807472 and the street addresses linked
below define the two frontages flanking Royal Arcade. The 47 m lift overrun,
40 m corner block, lower shoulders and the narrow building’s stepped light
courts retain their surveyed strips. The [2019 mall photograph](https://commons.wikimedia.org/wiki/File:Bourke_Street_Mall_2019-09-16.jpg)
and [view beside Royal Arcade](https://commons.wikimedia.org/wiki/File:Deva_House_-_Side_Elevation,_Bourke_St.jpg)
guide the coloured masonry, balcony rails, blade sign, upper bays and cornices.
Balcony depth, glazing, side elevation and shop fitouts are approximate.
The four awnings are landable. Test six roof positions and walk both street
edges in both directions. Check `mallCorner mallNarrow mallSouth mallReturn`.

### Union Lane to Swanston Street

The 2023 survey gives the terraced roof of 808014 at 31, 37.8 and
42.4 m, the low 805433 Centrepoint frontage at 10.5 and 15 m, and the
recesses of the 800432 corner. Street addresses 271–307 fix their sequence.
[Shopping mall view](https://commons.wikimedia.org/wiki/File:Shopping_mall_melbourne.jpg),
[Centrepoint](https://commons.wikimedia.org/wiki/File:Centrepoint_Mall_at_Bourke_Street.jpg)
and the [Swanston junction](https://commons.wikimedia.org/wiki/File:Swanston_St-Bourke_St_(Melbourne_City).jpg)
guide the raised piers, banded glazing, awnings and corner grid. The panel
design is original. The elevation treatments combine different reference
years. Check present tenancies and redevelopment, especially the arcade
entrance, before treating them as current. Interiors are closed.

Inspect `mallBrick centrepoint mallEastCorner mallGrid`. The motor checks
eight more roof landings, four canopy landings and both footways.

### Melbourne Walk

The [operator’s frontage photographs](https://melbournewalk.com.au/) and
[street view from the mall](https://melbournewalk.com.au/melbourne-retail/stay/getting-to-melbourne-walk/)
inform the vertical sign, canopy, stone piers, glazed bays and cornices.
[Hickory](https://www.hickory.com.au/projects/melbourne-walk/) identifies
the hotel and retail block between Union Lane and The Causeway. The council
Road Segment polygons for both lanes and The Walk Arcade, [street addresses](https://data.melbourne.vic.gov.au/explore/dataset/street-addresses/)
and 2023 footprint 810766 locate the earlier development. Its 37.7 m
upper elevation above the local base is a proxy for the hotel roof.
The two hotel wings, roof plant, skylight and gallery layout are estimates.
The simplified passage is straight and seven metres wide for camera clearance.
The upper levels are closed. The lanes use original mural and shop designs.

Run `node tools/melbourne/visual.mjs walkFront walkBlade walkDoor walkGallery walkRear walkRoof walkLane walkCauseway`.
The motor checks the hotel landing, swing approach, canopy and roof contacts
and walks all three routes both ways. Verify as-built levels, tenancy bays,
the rear entrance and arcade bends against newer survey data.

## Arcades and Town Hall

Royal Arcade, Block Arcade and Block Place follow the council Road Segment polygons, with bends straightened and the narrowest passages widened for the camera. The entrances and roof wings replace the full-height survey strips. The glass vaults have inclined collision surfaces. The dome uses six stepped collision volumes. Shop windows and mosaic designs are original, the signs are fictional and individual shops remain closed. Interior details are culled independently from the roofs and walls.

- [Royal Arcade](https://royalarcade.com.au/pages/history) uses structure 805364. The main passage runs from Bourke to Little Collins with an Elizabeth Street branch. Gaunt’s clock runs with the GPO. Gog and Magog alternate on the hour, striking outward toward the flared bells shown in the [arcade’s archival photograph](https://royalarcade.com.au/cdn/shop/files/clock_royal_arcade1_1600x.jpg?v=1669241665). The hour count follows the dial. The cadence, carving, shields and brackets are interpretations. The motion is visual only, with no chime audio. The motor harness checks twelve, one and two strikes and recovery on approach. Both screenshot modes start their civic clocks at 11:59:50 for reproducible views of noon in `gauntRest gauntLeft gauntRight`. Gameplay takes the current Melbourne time.
- [Block Arcade](https://vhdstaging.heritagecouncil.vic.gov.au/places/64610) uses structures 812295 and 812296. The galleries from Collins and Elizabeth meet under an octagonal dome. Block Place links the elbow to Little Collins.
- [Melbourne Town Hall](https://librarysearch.melbourne.vic.gov.au/cgi-bin/spydus.exe/ENQ/OPAC/ARCENQ?RNI=1272729&SETLVL=) and the [administration building](https://vhdstaging.heritagecouncil.vic.gov.au/places/813) use structures 818838 and 804893. The player can pass under the Swanston portico, land on its balcony and swing toward the frontage. The auditorium roof follows the survey ridge height. The hall interiors are closed.

The clock tower follows the clipped 5.88 × 5.70 m plan of City profiles
27719 and 27722 at the Collins corner. Its four animated faces sit above
the Swanston eaves. The 34 m cap follows the survey. The bell roof, lantern
and dial proportions use the [architects’ views across City Square](https://rshp.com/news/town-hall-station-in-melbourne-recognised-on-prix-versailles-list-of-worlds-most-beautiful-stations/)
as a guide. The wing ridge and dial sizes are estimates. Both sloping roofs
use the same pitch for drawing, landing and swinging.

The movement checks exercise the five arcade routes, both vaulted roof ridges, dome, Town Hall tower, balcony clearance and a swing approach from Swanston. Four additional pedestrian loops use the same island traffic solver as the other Melbourne walks.

## Collins and Swanston

The [Manchester Unity Building](https://manchesterunitybuilding.com.au/history/) uses the 40 m main roof of structure 809639. The building history gives a further 24 m including the flagpole. The stepped lantern replaces the short corner strips from the survey. The flagpole is decorative. The Regent and Athenaeum face each other across Collins. The [Regent](https://vhdstaging.heritagecouncil.vic.gov.au/places/64603/download-report#page=1) uses structure 805367 for its entrance, theatre and fly tower. The [Athenaeum](https://vhdstaging.heritagecouncil.vic.gov.au/places/726) uses structure 806385, with its parapet niche and canopy. The curved marquees have rectangular collision bounds.

City Square was under construction during the 2023 survey. The new surface entrance follows the [CBD South development plan, Figure 6](https://bigbuild.vic.gov.au/__data/assets/pdf_file/0019/1016038/CBD-South-Precinct-Development-Plan_Rev-L_1.pdf#page=38) and [station architects’ description](https://rshp.com/news/town-hall-station-in-melbourne-recognised-on-prix-versailles-list-of-worlds-most-beautiful-stations/). The 25 × 23 m canopy uses four branching steel supports and a 12 × 8 panel grid. RSHP gives the count of 96 panes. The spacing and support angles are estimates. One diffuse roof represents the combined shading from 247 louvres. The gate count, sign size and service structures are approximate.

The lower rail and dark plinth leave the sightline towards Town Hall open from Flinders Lane. Thin mullions indicate the glass without a separate transparent material. The ticket line represents the limit of the surface map. There is no underground station or train service here. The animated wall facing Collins uses an original wave pattern responding to camera distance. Three planting beds follow the council tree clusters, with extra trees on the hotel side. The [Westin](https://www.marriott.com/en-us/hotels/melwi-the-westin-melbourne/photos/) uses structure 804903 and its stepped roof levels.

Tests compare roof and rail landings with the rendered surfaces, probe the
tactile paving on the sloping forecourt, and check sightlines under the
canopy. They also cover the station approach, routes toward Flinders Lane,
the wall animation and swing approaches on both sides of Collins. Use
`squareClock squareGlass squareNorth civicTower civicGable` for these views.

## Swanston Street theatres and lanes

The [Capitol Theatre and Capitol House](https://vhdstaging.heritagecouncil.vic.gov.au/places/65695/download-report#page=1) replace structure 815638. The office wing faces Swanston Street. Enter the separate THEATRE door beside the arcade, walk up the red stairs and turn toward the centre aisle. The auditorium has a stepped floor, seat banks, a blank screen and an interpretation of the [illuminated ceiling](https://premiersdesignawards.vic.gov.au/entries/2020/architectural-design/rmit-capitol-theatre). The stairs, lobby, rows and light patterns are designed for gameplay. The model uses bank collisions rather than individual chair backs.

At street level the Capitol Arcade route follows the bends in the council street survey with simplified cross passages to [Howey Place](https://www.visitmelbourne.com/regions/melbourne/destinations/streets/vv-howey-place) and [Presgrave Place](https://www.visitvictoria.com/regions/Melbourne/Destinations/Streets/VV-Presgrave-Place). The [glass canopy](https://storeyofmelbourne.org/2026/04/26/howey-place/) and artwork are illustrative. Manchester Lane, Scott Alley and Cocker Alley use the existing shopfront generator. All retail names and framed artworks are fictional.

The [Nicholas Building](https://assets.heritagecouncil.vic.gov.au/assets/HCV-Determination-Nicholas-BuildingH2119_23DEC2024.pdf#page=3) replaces structure 811467. Its terracotta façades have a colonnade, pilasters, balconies and projecting cornices. The [Cathedral Arcade](https://www.visitmelbourne.com/regions/melbourne/destinations/streets/vv-cathedral-arcade) turn beneath the dome connects Flinders Lane and Swanston. Passage widths, glazing, the tiled floor and lift doors are approximate. Shops, lifts and upper studios are closed.

The motor checks cover the theatre round trip, Capitol Arcade crossings, both Cathedral Arcade arms, the Howey roof, both building landings and Swanston swing approaches. The two new interiors are culled independently of the exterior meshes.

## Flinders Street corner and Town Hall Station

Young & Jackson uses the surveyed corner and roof height of structure 815722. The two street elevations take their arches, paint and lettering from [Storey of Melbourne](https://storeyofmelbourne.org/2024/02/02/young-jacksons/). The [rooftop advertising](https://victoriancollections.net.au/stories/young-and-jackson-hotel) inspired a new hotel sign. The ground-floor bar is an illustrative layout with doors onto both streets. Only nearby cameras draw its interior fittings.

The [Town Hall Station precinct plan](https://bigbuild.vic.gov.au/__data/assets/pdf_file/0019/1016038/CBD-South-Precinct-Development-Plan_Rev-L_1.pdf) guides the pedestrian links between Swanston Street, Cocker Alley and Scott Alley. The [Swanston entrance](https://transport.vic.gov.au/news-and-resources/news/new-town-hall-station-entrance-open) replaces construction-era massing. The [Federation Square entrance](https://transport.vic.gov.au/news-and-resources/news/town-hall-station-new-fed-square-entrance) sits below the raised glass shard. Both use the City Square station sign and stop at the surface gates. Entrance dimensions and retail frontages are approximate. The model omits underground platforms, tunnels and the proposed [Town Hall Place](https://www.lendlease.com/projects/town-hall-place/) office tower.

Movement tests cover both pub doors, the footpath, alley connections, canopy and hotel landings, gate approaches and nearby swing anchors.

## Former Royal Mint and Hellenic Museum

The council survey fixes the administration block at 36.5 by 18.25 m with a 14.5 m roof. The guardhouses follow the separate 8.7 and 6 m survey masses. The [heritage impact statement](https://www.heritage.vic.gov.au/__data/assets/pdf_file/0026/753461/P41023-Heritage-Impact-Statement.pdf#page=3) describes the rusticated render, paired columns, attic ovals and lamps. The [conservation architect](https://www.hellenic.org.au/post/mint-condition-an-interview-with-architect-arthur-andronas) identifies the iron palisade and portico. The window spacing, shield, planting and open gate positions are interpretations. The garden is traversable, while the museum and lodges are exterior models. The [Garden Pavilion](https://www.hellenic.org.au/visit/venue-hire) follows the six perimeter columns, arched entry and flared roof in the [2025 design report](https://www.heritage.vic.gov.au/__data/assets/pdf_file/0026/753461/P41023-Heritage-Impact-Statement.pdf#page=14). It replaces the earlier pavilion survey strips. The slab dimensions, glass panels, open passage, furniture and landscaped edges are approximate. The [open-air car park](https://workingheritage.com.au/parking-at-the-mint) uses the existing parked vehicle models fitted to the slope. Bay markings, drives, barrier positions and occupancy are illustrative.

## Melbourne Park

The 2023 footprint of structure 812708 includes both arena bowls. Its upper slice sits just 14 m above the recorded structure base. A flat extrusion hides both roof profiles and cuts off the concourses. The model replaces 189 strips at five heights from 812708, 812707, 806906 and 819312. The adjacent show court (900225) has a separate replacement. Keep the bridge (805343). When updating the survey, recheck the height and position filter in `melbournePark.js`.

The main axes come from the entry annexe and bowl. [COX](https://www.coxarchitecture.com.au/project/rod-laver-arena-redevelopment/) and [Inhabit](https://inhabitgroup.com/project/melbourne-park-rod-laver-arena/) informed the glazed entry and overhanging roof. Rod Laver Arena is in [tennis mode](https://ausopen.com/articles/news/concert-tennis-mode-transformation-rod-laver-arena) with the roof open, a blue sunken court, a net and stepped stands. The nominal 3 m court wall is scaled from the Australian Open description. The 24 m fixed roof, trusses, panel travel, seating and entrance positions are approximate. Land from above and swing back out through the central opening. Public doors are decorative.

Margaret Court Arena uses [Aurecon’s roof design](https://www.aurecongroup.com/projects/property/margaret-court-arena) and [Australian Steel Institute panel dimensions](https://www.steel.org.au/what-we-do/case-studies/margaret-court-arena%2C-melbourne/). Two 57 × 32 m panels sit 1.25 m above a copper-coloured surround. The roofs are static. The west plaza and arena angle follow the shared footprint approximately.

The motor checks land on both roofs and the court, swing in both directions from beside the net, then walk each forecourt both ways. The eastern annexe extends beyond the current playable boundary. The connecting decks and eastern approaches need a separate survey pass.

### Show courts and western walks

Structure 900225 has a 65 × 50 m outer ring around an approximately 45 × 29 m opening. It matches [Show Court 3](https://mapcarta.com/37782670) within a metre. Its 42 extruded strips are replaced by stepped stands and a playable court. [Show Court 2](https://mapcarta.com/37782668) sits west of Margaret Court Arena on the shared survey site. The west plaza is narrower here so spectators can pass between the arena and the stands.

The [AO26 map](https://ausopen.com/sites/default/files/2026-01/ao26_transport-map.pdf) locates the Western Courts in rows. The labels for Courts 3 and 2 lie near (483, 255) and (421, 302) in PDF points. On the local court axes anchored at Rod Laver these become (−147, 55) and (−75, 153) metres. Each PDF point down the page adds approximately 1.55 m along the court, and each point left adds 1.58 m across it. The ten court centres in `parkWalks.js` are rounded to fit this layout and the older grandstand positions. The [precinct map](https://www.melbournepark.com.au/wp-content/uploads/2025/03/MOP07-Precinct-Map-v9.pdf) guides the approaches. The gates, paths, seating, kiosks, planting and tunnels are illustrative. The Western Courts now have a raised approach from Birrarung Marr. The arena concourses still need work.

Council structure 806905 is classified as a tram stop. Its 12 extruded strips are replaced by an open 3 m shelter. The centreline follows the bends of the footprint. The approach connects to the western walk. [Route 70](https://transport.vic.gov.au/route/timetable/940/70-waterfront-city-docklands-wattle-park) serves the precinct. The shelter treatment and supports are estimates.

The precinct map places Garden Square between Court 3 and the northern
arena entrance. At the scale of the two courts its grass circle measures
about 52 m across, centred near (−124, −10) on the court axes. The lower
walk joins the covered tram approach to the Court 3 path. A second route
wraps around the grass to the arena. Both feed the spectator system. Run
the motor along each route in both directions and across both lawn axes.
Inspect `tennisPlan gardenCourt gardenGate gardenLawn`. Eight trees, seats
and two signs are illustrative. The older kiosks are on the Western Courts
promenade. Temporary event installations remain open.

### Centrepiece and the Central Terrace

Council structure 900868 gives levels of 5.4, 6.2, 7.8 and 16.1 m.
The two simplified plan outlines follow the court axes. [NH Architecture’s
project photos](https://nharchitecture.net/blog/projects/centrepiece/)
guide the polished concrete return, metal panels, dark glazing and stair
rail divisions. The precinct map places the triangular planting beds and
two spectator paths between the grass circle and the building.
The central landing, 32 rises to the 5.4 m terrace, 14 m stair width,
canopy and door layout are estimates. The interior, event fitout,
Tennis HQ and connections past the eastern boundary remain open.

Check `centreSteps centreSign centrePlan centreEntry` with `--paint`.
The motor traverses all three stair lanes, reaches the entrance from the
square and returns. Four landing checks compare the controller with the
visible roof surface.

## Exhibition Street to Melbourne Park

The [Exhibition Street extension history](https://www.sydneytramwaymuseum.com.au/tramway/wp-content/uploads/2023/07/278-Trolley-Wire-Aug-1999.pdf#page=3) and [Melbourne Park access guide](https://www.melbournepark.com.au/plan-your-visit/getting-here/) guide the route. Four Flinders Street trams continue around the bend. The running times fit the existing game signals. The bridge has footways on both sides and unsimulated car lanes. The grade, bends, poles, shelters and turnaround are approximations.

In `batman.js`, distances start at the Flinders Street tangent. The rails, cars, moving collision boxes and passenger walks share the same curve. Stop [7A](https://mapcarta.com/N252588293) sits at 435 m under William Barak Bridge. The [two](https://mapcarta.com/N4148845979) [7B platforms](https://mapcarta.com/N4148845980) are staggered in Melbourne. The simulation retains a common boarding point at 720 m, inside the boundary. The car changes tracks from 780 m, beyond the eastern platform ends.

The 2023 council extract identifies gabled shelters 900771 and 900772
(captured January 2022). Their footprint lengths are about 6.4 and 6.1 m,
with ridge heights of 3.8 and 3.9 m above their bases. The roofs follow
the simulated track tangent at 767.4 and 768.2 m. The southern roof is
shifted about 0.46 m away from the track for tram clearance. The platforms
continue to 775 m with two additional passenger walks. Their lengths,
rear aprons, seats, screens, colours and gable pitches are estimates.
The railway-side shelter straddles the eastern limit. Both roofs are visible,
but only part of that platform is walkable. The motor checks the accessible
sections in both directions, and the harness probes both ridge heights.
Inspect `arenaGables arenaBoard arenaReturn` with visual.mjs.

The custom deck replaces the solid survey strips of 817817. The generated files contain 23,186 generic building boxes and 2,815 distant envelopes, separate from the dedicated landmark models.

The exporter keeps the first copy of each identical rounded box, including rotation and height. Removing 273 repeat rows saved 267 active solids and 10,032 high or 8,412 low triangles across CBD shells and storefronts. Before and after JPEGs matched pixel for pixel at auroraSouth, auroraCrest, auroraStreet, clarendonStack and springMuseum during this change.
## ArtPlay at Birrarung Marr

The [City venue photograph](https://whatson.melbourne.vic.gov.au/things-to-do/artplay)
guides the five bays of tall multi-pane windows, pale bands, end arches,
red brickwork and contrasting entrance wing. Structure 810460 from the
City’s 2023 Building Footprints supplies the two alignments, 11.5 m ridge,
7.5 m extension and small 4.5 m return. The roof pitch, side and rear windows,
panel colours and lettering are estimates. The exterior is closed. Motor
tests cover both pitches, ridge, wing, return and a two-way frontage walk.
Inspect `artPlayFront artPlayEntry artPlayRoof artPlayGable`.

## Federation Bells at Birrarung Marr

The [City of Melbourne outdoor artworks register](https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/)
(CC BY 4.0, asset 1517305) locates the group on the paved terrace at
557.4, −803.2. Neil McLachlan and Anton Hasell designed the installation
with Swaney Draper Architects. The 39 upturned bells use the documented
2–6 m pole range and 2.8 m maximum diameter. The arrangement, individual
sizes, colours and profiles are estimates within the council footpath
polygon. There is no audio. Each rim has a filled landing surface for play.
Two pedestrian routes cross the installation. Check the paths in both
directions and all 39 landings with the motor harness. Inspect
`bellsWalk bellsDeck bellsCup bellsPlan` in the visual tool.

The [City street furniture inventory](https://data.melbourne.vic.gov.au/explore/dataset/street-furniture-including-bollards-bicycle-rails-bins-drinking-fountains-horse-/)
(CC BY 4.0) supplies 247 Birrarung Marr fixtures, including 59 seats, six
platform benches, ten bicycle hoops and four refill fountains. Regenerate
with `node tools/melbourne/birrarung.mjs /path/to/furniture.geojson`.
The extractor omits the rail cutting, sites within 1.3 m of the game bank,
the historic fountain and bike maintenance station. Two grills and one
recycling bin shift to clear adjacent furniture. Directions follow nearby
paving. As in the gardens, small props allow passage. Inspect
`marrSeats marrGate marrRacks marrPicnic`.

## William Barak Bridge and park approaches

The [engineering description](https://trid.trb.org/View/1152233) locates a pedestrian plaza above a tram stop between the Batman Avenue and rail crossings. [JAC Surveyors](https://www.jacsurveyors.com/william_barak_bridge_victoria) describes two steel truss spans of 46 m and 54.3 m. The [City of Melbourne access guide](https://whatson.melbourne.vic.gov.au/article/melbournes-best-accessible-aboriginal-experiences) describes the slope, treetop connection, seating and sound installation.

`barak.js` follows the centre of 2023 footprint 815626 from (552.65, −855.55) through the widened plaza to the eastern map edge. The height of 9.6 m is an estimate that clears the tram wires. The game uses two roughly 51 m spans on the railway side. The park approaches follow 810458 and 810459, with an inferred junction and a paved walk to the Western Courts. Deck profiles, supports, stair flights, railings, signs and furnishings are illustrative. The stairs have visible treads over smooth movement surfaces. Park trees whose crowns would block the decks are omitted.

The motor checks cover five walks in both directions, three swing approaches and rail clearance. Rays check the visible deck at three places per span. The eastern ramp towards Yarra Park extends beyond play. Remaining work includes the lift, the sound installation, the full Batman Avenue roadway and matching the upper and lower park terraces to surveyed levels.


The motion checks walk the sheltered approach, shared path network, both show court tunnels and both side openings of all ten Western Courts in each direction. A separate check confirms the nets have collision. Recheck the walks when changing the court spacing or the posts beside the gates.

## Parliamentary Library and east yard

The rear of the Spring Street model uses the outline breaks in structure 812895. The east-facing library has a recessed five-bay centre at 22 m flanked by 25.6 and 25.7 m pavilions. The adjoining north wing steps back to 18.7 m and the 10.2 m service block leaves the south yard open. [Peter Elliott Architecture’s East Wing refurbishment](https://www.peterelliott.com.au/projects/parliament-of-victoria-east-wing-refurbishment) provides aerial and parking court views. The Members’ Annexe photographs show the library elevation across the garden. Piers, window spacing, roof seams and parking bays are approximate. Chamber interiors, roof plant, link bridges and the exact court surface remain unresolved.

Use `eastLibrary libraryPlant eastYard annexePath annexeBend`. The motor checks seven landings and both directions from the south yard through the lane between the library and roof garden.

## Parliament of Victoria Members’ Annexe

The roof edge and two service structures follow the City of Melbourne 2023 footprint 819307. [Peter Elliott Architecture’s project photographs and site axonometric](https://www.peterelliott.com.au/projects/parliament-of-victoria-members-annexe) show the two tiers of deep windows, bent northern wing, central lawn and planted roof. The court stays open to the east. Seven support boxes replace the strip approximation under the 8.6 m roof. The two upper landings reach 12.7 and 13.5 m.

The curved garden walk, beds, courtyard seating and window modules are visual estimates. The dry ground is level with the surrounding game terrain. The real building is set into a slope. No office interior or connection to Parliament is modelled. The gameplay test traverses the whole planted route and court both ways, compares four visible surfaces with landing heights and checks grip support. Check `annexePlan annexePath annexeBend annexeCourt` in paint mode.

## Parliament Gardens

The council artwork points locate [Coles Fountain](https://citycollection.melbourne.vic.gov.au/coles-fountain/) at (−389.30, −1088.91) and the [Pastor Sir Doug Nicholls and Lady Gladys Nicholls memorial](https://citycollection.melbourne.vic.gov.au/pastor-sir-doug-nicholls-and-lady-gladys-nicholls/) at (−358.21, −1092.45). The fountain uses the recorded 3.4 m height and 10 m width. The opening faces the diagonal approach towards the [street crossing](https://printdisability.org/about-us/accessible-graphics/publicart/). The water curtain is passable. Only the metal frame and stepped basin support the player.

The octagonal tubing, spray pattern and bluestone steps are estimates. The steps accommodate the local grade. The memorial uses a 2.7 m total height with simplified static figures. The [City Footpaths](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/) polygon 1467004 (RPSP0411229, 7.47 m²) gives the approximate four corners of the short pad against the main path. The bluestone follows the terrain. The diamond border refers to the description of Ngarra Murray’s work in City outdoor artwork record 1282595. Joint spacing and markings are illustrative. The detailed Bigarrumdja and Waa etching remains unmodelled. Inspect `visual.mjs --paint nichollsPath nichollsStone`. Six seats use the positions and long axes of small paved pads, with the furniture type inferred. Tests cover both approaches, level paving, support collisions, a seat, the memorial height and nearby and distant water effects.

## Burston Reserve

The [City outdoor artworks register](https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/)
locates Susan Hewitt and Penelope Lee’s *Great Petition* at (−155.1, −1161.9)
and gives a length of 20 m. The sculpture commemorates the 1891 petition
and 1908 suffrage legislation. [An oblique photograph](https://commons.wikimedia.org/wiki/File:Great_Petition_Sculpture_001.JPG)
guides the white rolled sheet and dark base. The folds, crest heights and
orientation parallel to footway 1532707 are estimates. The internal openings
are closed to the player. A sloping collision surface follows the upper sheet.
The City furniture inventory supplies four seats and a bin. A pedestrian
route follows the path. Inspect `petition petitionSide burston` and test
four landings and three return walks. Verify the inscriptions and exact end
profiles on site.

## Gordon Reserve

Council public artwork points locate the [Stanford Fountain](https://citycollection.melbourne.vic.gov.au/stanford-fountain/) at (−97.21, −1027.11), the [Adam Lindsay Gordon Memorial](https://www.emelbourne.net.au/biogs/EM02023b.htm) at (−110.91, −1012.37) and the [General Charles Gordon Memorial](https://www.emelbourne.net.au/biogs/EM02037b.htm) at (−67.16, −1015). The 12 m basin and 5 m sculptural height interpret the two overall dimensions in the City Collection record. The birds, fish, figures, relief panels, plinth heights and jet trajectories are approximations. The memorials are static.

The park uses surveyed palms and paving. Pedestrians follow the Macarthur Street side. The checks walk the circular path both ways, sample the pedestrian line against the park mesh, test the collision tops and observe the moving spray.

## Parliament Station

The [station access guide, pages 5–6](https://ds12k1658w1f2.cloudfront.net/wp-content/uploads/2021/06/Parliament-Station-virtual-tour-DAT-TOC-version-updated-Jan-21.docx.pdf#page=5) describes five public stairways, with lift access at the Lonsdale end. The model uses three flights for Lonsdale, Nicholson and Macarthur and two for Bourke and Collins. The four council Parliament Railway Station points anchor the search areas. The offsets fit the street model and leave traffic lanes clear.

| Approach | Local survey reference |
| --- | --- |
| Lonsdale | Station point (−444.22, −1000.78) beside footway 1386944. Stairs sit on the pavement east of the simulated traffic lane. |
| Nicholson | Estimated opening on footway 1467380 near the lift. The council places export has no separate Nicholson point. |
| Bourke | Station point (−211.79, −980.81) on footway 1387887 beside the Windsor. |
| Collins | Station point (−78.67, −971.53) in the open space beside Ulster Lane. |
| Macarthur | Station point (−132.53, −1019.93) and the rounded end of footway 1578687. |

The lift exterior uses the three roof levels of structure 902060. The identification of the structure, the entrance orientations, widths, depths, detailing and signs are interpretations. The stairs are playable down to closed gates. The lift is static. Neither underground concourse nor the rail platforms are modelled.

`stationCuts.js` shares the excavation and player floor between Parliament and Flagstaff. The check casts rays at every Parliament tread and landing to catch uncut terrain, grass, roads and footway meshes. It walks each flight down and back with the game movement controller and tests the lift roof. Surface pedestrians avoid the openings.

## Flagstaff Gardens

The City of Melbourne [street furniture inventory](https://data.melbourne.vic.gov.au/explore/dataset/street-furniture-including-bollards-bicycle-rails-bins-drinking-fountains-horse-/)
and Footpaths (CC BY 4.0) supply 55 fixture points, including 24 seats,
and 14 path polygons crossing the park boundary. Regenerate the supplemental
extract after gardens.json with
`node tools/melbourne/flagstaff.mjs /path/to/footpaths.geojson /path/to/furniture.geojson`.
The footpath export can be restricted to 600 m around 144.9535, -37.8105.
Seat directions follow nearby path edges. Sizes, styles and the four pedestrian
routes are estimates. Furniture is decorative and does not block movement.
The two southern approaches reach the player boundary at x -745. The rest
is visible scenery with pedestrians. Check `gardenSeat gardenFork gardenPlan`
in visual.mjs. The memorial, playground and bowling greens still need work.

## Flagstaff Station

The William Street entrance occupies a cutout in the council courts podium. The [station access guide](https://ds12k1658w1f2.cloudfront.net/wp-content/uploads/2021/06/Flagstaff-virtual-tour-DAT-TOC-version-updated-January-21.docx.pdf#page=3) and [station photographs](https://www.vicrailstations.com/City_Loop/Flagstaff/Flagstaff.html) inform the covered approach, lift and tactile paving. The facade, barriers and machine positions are approximate. The opposite La Trobe Street entrance follows the projected Flagstaff Railway Station point in the City of Melbourne [Landmarks and places of interest](https://data.melbourne.vic.gov.au/explore/dataset/landmarks-and-places-of-interest-including-schools-theatres-health-services-spor/) export and Footpaths asset 1467856. The stairwell cuts both the terrain and grass. Its 22 treads, direction, depth and railings are estimates. Play ends at a grille on the lower landing. There is no underground concourse or platform connection.

[Transport Victoria Route 30](https://transport.vic.gov.au/route/timetable/1880/30) informs the La Trobe Street stop sequence. Each direction serves Spencer, Flagstaff, Melbourne Central, Central and State Library, and Exhibition. Victoria Street is represented by the eastern turnaround. The map keeps its existing signal timing and simplified approach platforms, with no route continuation beyond the map.

[DTP Public Transport Lines and Stops](https://opendata.transport.vic.gov.au/dataset/public-transport-lines-and-stops)
(State of Victoria, CC BY 4.0) places the paired stops on La Trobe Street
at Spencer (303271), Flagstaff (303325), Melbourne Central (303114),
State Library (302863) and Exhibition (302861). The first two use
the projected EN1–EN4 access points, including both 2 m ramps. The
other three use the station point along the street and estimated lengths.
The game keeps its track spacing and 600 s crossing timetable. Stop signs,
walkers, boarding height and doors share the new centres. The 24 m shelters
are representative. Each roof follows the local slope in six sections.
Use `visual.mjs --paint laSpencer laFlagstaff laElizabeth laLibrary laExhibition`.

## State Library Station

The La Trobe and Swanston street corner uses the open space between the 2023 survey tower and the tram crossing. The [station design](https://bigbuild.vic.gov.au/use-metro-tunnel/stations/state-library/design) gives the 12 m column height and the pedestrian connection towards Literature Lane. The [station audio tour](https://bigbuild.vic.gov.au/use-metro-tunnel/stations/state-library/audio-tour) describes the glazed elevation, drum lights and two-tone ceiling. The game uses an original abstract landscape on the glass in place of Danie Mellor’s *Forever*. The roof, gate line, lane alignment and finishes are estimates.

Both street approaches lead to surface barriers. The underground interchange, over-station development and Franklin Street entrance are omitted. Franklin Street lies beyond the current northern gameplay boundary. Checks cover the lane, both approaches, a swing from Swanston and the roof landing.

## State Library Victoria forecourt and La Trobe Reading Room

The [library's sculpture history](https://guides.slv.vic.gov.au/slvhistory/statuesmurals) records the 2.97 m figure of Sir Redmond Barry and its 2.58 m pedestal. The three static bronze studies use the approach in Manhattan's Madison Square. The figures and trees are approximate. The lawns follow the slope beneath the
[City of Melbourne Footpaths](https://data.melbourne.vic.gov.au/explore/dataset/footpaths/)
surface. The north diagonal, curved path and La Trobe approach come from
strips 1517453, 1517454 and 1517465. The rear apron uses 1517459. Grass
sits 24 mm below the paving. The lamps and elms are planted at the local
grade, with stepped plinths across the Swanston frontage.

The [dome history](https://guides.slv.vic.gov.au/slvhistory/dome) describes a 114 ft span, first-floor reading room and four galleries. The [reading room](https://www.slv.vic.gov.au/visit/our-magnificent-spaces/la-trobe-reading-room) has radiating desks and green glass lamps. The model keeps the existing roof height and opens the octagonal shell around a 34.75 m internal span. A simplified straight stair connects the portico to the reading floor. The model has fewer seats, a stylised skylight and closed galleries, side rooms and lifts. The furniture and inner lining use the same distance culling as the arcades.

The movement checks walk both diagonal paths, cross the plaza and take the stairs to the central desk and back. They also check the desk and monument collisions, roof landing and interior visibility.

### State Library exterior, 328 Swanston Street

`build.mjs` writes the 17 City Building Footprints for structure 805833,
objects 12837–12853, to `library.json` and leaves out 140 generic strips.
The outlines were captured on 28 May 2018. Elevations here are relative
to the survey low point of 24 m AHD. The model uses a shared offset at
the Swanston steps to meet the playable street grade. The light courts
rise 12.5–13 m, the Russell Street end gables reach 27 and 27.5 m and
the drum and lantern reach 29.5 and 43.5 m. The two octagons are fitted
to the surveyed spans. Sloping collision strips follow the dome faces.

The [library plan](https://www.slv.vic.gov.au/sites/default/files/SLV-EnglishMap_May2026_0.pdf)
locates entries 5 and 6. The [Russell Street history](https://www.slv.vic.gov.au/visit/our-magnificent-spaces/russell-street-welcome-zone)
and [Architectus photographs](https://architectus.com.au/projects/state-library-victoria/)
inform the former museum façade. The La Trobe Street hood uses this
[entrance photograph](https://commons.wikimedia.org/wiki/File:Melbourne_2011_019_cr_pc.jpg).
The two new entrances are closed façades with usable exterior steps.
The ramp beside entry 5, window spacing, glazing, fence, hip and ridge
positions are approximations. The existing Swanston stair and reading
room retain their original route.

Inspect `visual.mjs --paint libraryRussell libraryEntry5 libraryLittle
librarySwanston libraryPavilions libraryLantern`. Both quality tiers
check six outside walks in both directions, 18 roof landings, four
swing approaches and collisions at both closed doors.

The City's [outdoor artworks inventory](https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/)
locates Petrus Spronk's *Architectural Fragment* (1086745) beside
Swanston Street. The triangular bluestone profile, gilded partial
inscription and fluted return use the [pavement photograph](https://commons.wikimedia.org/wiki/File:State_Library_of_Victoria_Pavement_Sculpture_(4504580271).jpg)
as a visual reference. The 5 m length and 43% slope are estimates.
Check `fragmentFace` and `fragmentWalk`, three contacts along the cornice
and the two-way footpath behind it.

## Melbourne Square, Southbank

Rebuild `bale.json` with build.mjs from City 2023 structure 900623.
[COX's project and Peter Clarke photographs](https://www.coxarchitecture.com.au/project/melbourne-square/)
show the pleated glazing, podium bands and staggered twin ellipses. Use
survey heights above local grade (231 and 180.4 m), which differ from
the published architectural heights (236.7 and 184.3 m). The five
podium setbacks and four plant units use their measured outlines.
The two outer rims enclose lower decks at 223.4 and 172.9 m. Extend the
deck floors to the screen to close gaps. Screen thickness, pleat pitch
and colours are estimates. Ten motor landings cover the rims, plant,
decks and podium. Use `visual.mjs --paint squareEllipses squareCrown squareBase`.
The adjoining park, podium planting and later stages remain incomplete.

## Abode318

At 318 Russell Street, four 2023 survey outlines (805891) set the
podium, residential shoulder and two plant levels. The
[PDG gallery](https://www.pdg.com.au/projects/abode318/) informs
the bronze-toned ripples, dark end walls and contrasting mullions.
The 37 cm maximum modulation is a visual approximation. Collision follows
the council strips and the test covers all four heights plus the footpath
in both directions. The canopy and lettering are indicative. Use
`visual.mjs --paint abodeRussell abodeRipple abodeSky`.

## Sapphire by the Gardens

City of Melbourne 2023 building footprints, structure 900672 at 318
Exhibition Street, supply nine outlines. The 169.6 m outline connects
the towers. Treating it as a ground extrusion closed the gap above
the 45 m podium. The [COX project description](https://www.coxarchitecture.com.au/project/sapphire-by-the-gardens/)
places the glazed bridge at level 46. Use the separate 213.2 and
226.3 m profiles below and above it, with an estimated 6.8 m link depth
including the soffit. Glass divisions and colour follow the
[project imagery](https://www.sapphirebythegardens.com.au/) approximately.
The porte cochère, exact slab elevations and roof equipment still need detail.
Check both tower landings, the podium under the link and the bridge roof.
Use `visual.mjs --paint sapphirePair sapphireBridge sapphireVoid`.

## Melbourne Central

The [centre history](https://www.melbournecentral.com.au/centre-info/our-heritage) gives the 50 m Shot Tower and glass cone. The two simplified ground-floor passages connect Swanston and La Trobe streets through Shot Tower Square. The first gallery has stair access. The upper galleries and individual shops are closed. The gold watch starts at Melbourne time and runs on elapsed game time, without the hourly show. The motor tests cover both approaches, a circuit around the tower, a balcony round trip and all three watch hands.

### Melbourne Central Tower, 360 Elizabeth Street

The three 2023 City of Melbourne profiles of building 807044 (20135–20137)
replace 24 generic strips. The podium, shoulder and peak stand 15, 151.5
and 211 m above the 13 m AHD Elizabeth Street datum. The two aerials
reach the [CTBUH tip height of 246 m](https://www.skyscrapercenter.com/building/wd/1425).
Their bracing, window spacing and entrance canopy are approximations
based on [GPT's exterior views](https://www.gpt.com.au/office/properties/melbourne-central-tower).

The [City's 2018 point cloud](https://data.melbourne.vic.gov.au/explore/dataset/city-of-melbourne-3d-point-cloud-2018/)
and [2020 true orthophoto](https://data.melbourne.vic.gov.au/explore/dataset/2020-aerial-imagery-true-ortho/)
are licensed CC BY 4.0. Project tile `Tile_+015_+012` from MGA94 zone 55
into the map frame. Let u run along the long diagonal of 20137 and v
across it, in metres from the centre. For returns above 190 m AHD with
`4 < |v| < 23.5` and `|u| + |v| < 26`, the two faces fall 0.998 and
0.999 m per metre from intercepts of 224.48 and 224.49 m AHD. Both the
glass and the collision strips use a 1:1 pitch with a 1 m wide ridge
at 224 m AHD. The point cloud does not resolve the aerial tips.

Use `visual.mjs --paint towerTwin towerRidge towerWest towerAtrium`.
The motor checks 13 landings, four swings and four two-way street routes.

### Little Lonsdale and Lonsdale Street retail bridges

The City building footprints leave the two roads open to the sky. The
2018 point cloud and 2020 orthophoto cited above show the connections
between Melbourne Central, its Lonsdale Street wing (812233) and
Emporium (813318). Both bridges are exterior models with closed sides.

* Across Little Lonsdale, sample the tile between local x −584 and −578.
  The roof spans approximately z −204 to −171, with shoulders at 29.8 m
  AHD and a raised strip near z −192 at 34.2 m AHD. Three curved skylights
  approximate the lower peaks. Sloped collision strips share the glass
  profile. The model overlaps both façades across the 10–11 m street gap.
* Across Lonsdale, the two long edges are near z −198.2 and −186.3.
  The median roof return across the central span is 29.15 m AHD. The
  bridge spans roughly 31 m between façades. The roof grid, braces,
  curved end glazing on Little Lonsdale and lighting are illustrative.

The survey does not establish the underside heights. The model uses
21.8 m and 19.45 m AHD respectively. Recheck these against as-built
sections if available. The tests check the overlap with all four façades,
over 5.4 m of clearance at 150 street samples, two-way paths along and
below both roofs, nine landing points and four swings.
Use `visual.mjs --paint centralBow centralShopLink centralBubbleTop centralWalkUnder`
and `visual.mjs --paint lonsdaleOver lonsdaleTube lonsdaleRoof lonsdaleUnder`.

## CBD grades and street coverage

Download the [Vicmap WFS extract](https://opendata.maps.vic.gov.au/geoserver/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=open-data-platform:el_contour_1to5m&outputFormat=application/json&srsName=EPSG:4326&bbox=144.946,-37.83,144.983,-37.801,EPSG:4326) and run `node tools/melbourne/levels.mjs /path/to/contours.geojson`. The importer interpolates between contour crossings along local z and writes heights in metres AHD. The CBD grid has 18 rows of 65 samples and the southern grid adds 16 rows of 33 samples. The [original Melbourne Water surveys](https://www.land.vic.gov.au/maps-and-spatial/spatial-data/vicmap-catalogue/vicmap-elevation) date to the 1970s and 1980s. They describe broad hills and valleys. Kerbs, station works and current roads need newer measurements.

The motor covers 1,813 m each way on La Trobe and Lonsdale. The Lonsdale
profile follows the eastern descent, Elizabeth valley and western crest,
then falls towards Spencer Street. At the 53 contour crossings its mean
absolute difference is 0.056 m and its maximum is 0.277 m. Inspect
`lonsdaleEast lonsdaleValley lonsdale lonsdaleWest`.

### La Trobe and Swanston

The local refinement adds 18 samples over six sections, with separate
profiles on La Trobe Street, its southern footway and the north lawn at
local x −696, −680 and −657. The road passes the 24 m and 23 m AHD
contours at z −338.1 and −314.9. The centre of the intersection is now
22.5 m AHD. Swanston continues downhill through the 22 m crossing near
x −657 to the level portico and reading room entrance at 21.5 m.
The lawn is eased into the steps over its last 8.5 m. A maximum cross
slope of about 10% is a gameplay compromise. The stair and the three
monuments keep their original levels.

The two stop 8 boarding islands on Swanston (DTP 302208) have separate
cuts at each survey row and facet diagonal. The deck, collision and
pedestrians follow the same slope changes. Both decks rise 36 cm above
the road between their end ramps. The difference between the centre and
mean end heights of a 26 m La Trobe tram stays under 20 cm on both tracks
at the library. Beyond the crossing, La Trobe descends from 19 m AHD
at z −211 through 18 m at −197 and 17 m at −180 to 16 m at −150.
The Melbourne Central passage meets the shopping floor over 39 m.
The cross slope at that podium reaches about 11%.

At the 56 La Trobe crossings the mean absolute difference from Vicmap
fell from 0.087 to 0.034 m and the maximum from 0.908 to 0.125 m.
Those values measure agreement with historical contours, not current
rail or kerb heights. A modern survey of the two stops, slope breaks and
lawn is still needed. Inspect `visual.mjs --paint libraryDownhill
libraryTracks libraryCrest libraryCrossing latrobeEast` and
`visual.mjs --paint libraryUpper libraryNorth libraryLawns libraryCorner
libraryRise centralSill latrobe flagstaffHill latrobeWest`.

### Little Lonsdale outside Melbourne Central

Vicmap provides 108 more samples on four parallel lines between the
library, Melbourne Central and the Elizabeth Street valley. The south wall
of City structure 812232 follows local x −586. Little Lonsdale at x −580
descends from 22 m AHD near the library to 13 m near Elizabeth. The level
shopping floor stops at the exterior wall. The larger change of level
under the solid podium is contained behind that wall. Stop 8 stays level
at its southern end, with both Swanston tracks following the same pitch
down to Little Lonsdale. On the 151 m beyond the stop the middle of a
26 m tram stays within 22 cm of its mean end height.

At the ten contour crossings in this area the mean absolute difference
fell from 3.243 m to 0.019 m. Across all 53 Little Lonsdale crossings it
fell from 0.669 m to 0.061 m, with a maximum of 0.381 m. Like the La Trobe
figures, these compare with the historical input. The shop bays and eight
stepped awnings are estimates. Openings leave the council tree row clear.
The motor checks both directions on ten routes, the shop walls, paving and
all eight canopy landings. Inspect
`lonsdaleLane lonsdaleAscent lonsdaleCurve centralKerb centralLow
centralSouth centralSteps centralShops centralSwanston centralElizabeth`.

### Collins and Little Collins hills

Between Russell and Swanston, 84 additional samples in `levels.json`
describe six sections of the hill. The two main streets and both theatre
thresholds use their own contour profiles. The portico on Swanston and
the gates in City Square remain level. Only the first five rows of square
paving rise to meet Collins. The terrace slope and digital wall height
are estimates. Figure 6 in the [CBD South development plan](https://bigbuild.vic.gov.au/__data/assets/pdf_file/0019/1016038/CBD-South-Precinct-Development-Plan_Rev-L_1.pdf#page=38)
shows the station layout and the terrace, without detailed spot levels.
The Regent and Athenaeum plinths extend down the hill. The lower Town
Hall windows shorten under the level band and end at the uphill corner.

From z −530 to −296 the mean absolute difference at 14 Collins crossings
fell from 2.035 to 0.148 m and at 13 Little Collins crossings from 2.350 to
0.114 m. Over the full audit interval the means are 0.518 m and 0.232 m.
The largest discrepancies remain in the lower Elizabeth valley.
Across the 224 m tram section from z −520 to Swanston, both tracks share a
profile and the midpoint of each 26 m span lies within 22 cm of the mean
end height. The motor checks nine two-way approaches. Sample the track
grooves, Little Collins paving and terrace joins again after a grade edit.
Inspect `townClimb townDescent townNorth townSill townOffice collinsHill
collinsClimb regentStreet athenaeumHill squareApproach squareLip
squareClock` with `visual.mjs --paint`.

Run `node tools/melbourne/levels.mjs /path/to/contours.geojson --audit`
to compare the current playable surface with historical contour crossings
from z −955 to 858 without regenerating data. This measures interpolation
and deliberate gameplay adjustments against the input survey. The 10 m
floor and level entrances still affect Bourke, Collins and Flinders.
Their maximum absolute differences are 2.00, 3.00 and 8.00 m respectively.

The playable CBD grid uses a 10 m AHD floor. La Trobe descends 7.5 m
from Swanston to Elizabeth and rises 14 m towards William. Elizabeth
falls a further 5 m to Bourke. Flinders rises east from Federation
Square. Level landings protect entrances, arcade floors, railway decks
and the Rialto start. The main grid caps slopes at 8% along each axis,
with local exceptions at the library and Melbourne Central described
above. Terrain, roads, tracks, traffic and movement share a triangulated
surface. Use `check.mjs` to test both directions of all five avenues
and Elizabeth, road and rail elevations, river access and edge paving.

The protected mall landing now stops near the first tram platforms
instead of extending across both neighbouring hills. At the 55 Vicmap
crossings on Bourke the mean absolute difference fell from 0.707 to
0.309 m. Runs on both sides of the mall exercise the east climb and
the west rise towards Queen Street. The Parliament and Southern Cross
approaches are still constrained by the level concourses.

Road segments 20065 and 20078 through 20090 (even numbers) locate the
eight Bourke block centres. Their offsets from the straight track vary
by up to 4.65 m. Apply those offsets to the 153 Urban Forest positions
and place the 12 mall trees 8.4 m from the track centre, beyond both
boarding islands. Keep the remaining trunks at least 10.8 m from the
centreline. Check both traffic simulations and inspect `bourkeGrade
bourkeRise bourkeWestHill littleBourkeGrade hardwareRise mallTrees mallWest`.

On Bourke and Collins the larger trees use a forked trunk and asymmetric
leaf clusters. The City Urban Forest data supplies positions and radii.
The branch structure, leaf tones and heights are illustrative. Smaller
trees and the two arcade approaches retain their original crowns.
Keep the random colour sequence in survey order and batch into 400 m
tiles so the renderer can reject blocks outside the camera frustum.
The tests check tile bounds and sample branch clearance above the pavement.
Use `visual.mjs --paint gameBourke gameCollins` for matching street views.

The contour audit also covers the nine north–south streets from x −730
to 225. Russell Street drops from 23.6 m AHD at Collins to 10.41 m at
Flinders. East of Hosier Lane the level station approach now starts at
the Flinders tracks. The mean absolute error on 35 Russell crossings
fell from 1.405 to 0.319 m (maximum 0.849 m). Collins improved to 1.118 m.
The 918 m motor route runs from x −700 to 218 and back. The historical
contours and level crossings constrain the last metres near Flinders.

Queen and William use longitudinal interpolation between historical contour
crossings away from the major east–west intersections. The corrections taper
across adjacent kerbs. Mean absolute error on William fell from 1.291 to
1.189 m across 28 crossings and on Queen from 1.380 to 1.341 m across 23.
Both retain a 7 m maximum at the low end because of the 10 m AHD floor.
The motor traverses 915 m each way on each street. Inspect
`williamGrade williamRise queenGrade queenClimb`.

The eight Russell Road Segment bounds (20153 down to 20146) guide
83 surveyed trees. The 32 median trunks have grates aligned with
Russell Street, with the last tree clear of the traffic turnaround.
Check `russellHill russellDescent russellGrates hosierGrade rutledgeBend`.

A further 158 trees align with Exhibition, Elizabeth, Queen, William and
King streets. Road Segment IDs 20138–20145, 20162–20169, 20170–20177,
20178 and 20181–20187, and 20188–20195 locate the original carriageways.
Rows beyond the traffic lanes retain their survey coordinates. The 127
centre trees have decorative grates. The final seven on William shift
5 m north as a group for the vehicle turnaround. Inspect `exhibitionRow
queenMedian williamTurn kingTrees elizabethKerb`.

The eight Lonsdale Street Road Segment bounds locate the Urban Forest
rows relative to the surveyed street. The local centre ranges from
x −468.55 to −463.35. The playable road runs at x −464, so 186 trees
follow the straightened road with the kerb rows 10.7–13 m off centre.
The central 47 trees sit on decorative grates clear of stop lines and
the eastern turnaround. Grate dimensions and setback distances are
estimates. The harness checks each grate height and both fleets over
600 simulated seconds. Inspect `median springTurn lonsdaleKerb`.

On La Trobe, Collins and Flinders, retain trees already behind the kerb.
For the remaining 27, 93 and 28 trunks respectively, use Road Segment
midpoints (20016–20030, 20106–20120 and 20208–20224 with the split blocks
22612 and 22615) and clamp the offset to 10.8–12.65 m. At the western
end of Flinders the road reserve includes railway land. Use the playable
kerb there. Both fleets pass the corrected trunks and the first 80 m of
the Route 70 curve keep at least 5.4 m between centreline and trunk.
Inspect `latrobeKerb collinsKerb flindersKerb flindersEast blockTree`.

Run `node tools/melbourne/lanes.mjs /path/to/road-segment.geojson` with the council Road Segment export. Keep complete outlines with a vertex inside the playable CBD, including approaches from beyond the boundary. The extended boundary includes 397 segments. Major grid roads, Southern Cross rail infrastructure and Southbank use separate geometry. A paved outline alone does not guarantee a clear route through adjacent buildings.

The street footway importer adds 1,717 council outlines after removing park duplicates, river crossings and strips already covered by the main street kit. It simplifies rings within 14 cm where the area changes by less than 3 percent. The renderer keeps polygon holes, cuts back paving that crosses traffic lanes and splits triangles to follow the ground. Bluestone and concrete colours are illustrative. Kerbs are visual and share the road movement surface. Narrow storefronts follow the road polygons on Little Lonsdale, Little Bourke, Little Collins and Flinders Lane, with bespoke frontages retained through Chinatown. These bays do not identify real tenants.

Regenerate both `build.mjs` and `surrounds.mjs` from the same footprint snapshot. Both use `bounds.mjs` to move 24 more building sections into detailed geometry when a vertex reaches the playable area. The original boundary check missed these sections when the starting vertex was outside the survey margin. Three bridge outlines require separate underpass geometry and two Southern Cross roof sections already have a custom model.

The park conversion now includes the edges of Flagstaff and Carlton gardens with a buffer beyond the playable boundary. The lawn outlines are approximations, the tree and path positions come from the council exports above.

## Old Customs House / Immigration Museum

The [Museums Victoria history](https://museumsvictoria.com.au/immigrationmuseum/deep-dives/customs-house/)
informs the classical façade and Ionic capitals facing Flinders Street.
Council structure 814997 supplies the two projecting wings, portico outline
and 17.5 m roof datum. The seven generated strips are replaced together.
Window spacing, cornices and banners are approximate. The portico is open
for walking and the roof supports landings. The exhibition galleries are
closed. The rear courtyard and Tribute Garden remain to be surveyed.

## Map fidelity goal

Prioritise street relief, missing blocks, open spaces, façade detail and transport. Keep new building work exterior-only. Preserve existing routes through landmarks. Make the playable map recognisable from street level, in a swing and on the atlas. Use measured building outlines, heights and street alignments first. Replace generic survey geometry where the silhouette or public space is distinctive. Preserve playable roofs, paths, tram clearances and river access. Check the same locations in the production build at street and rooftop height. Check the low graphics tier and default city before release.

| District | Current coverage | Remaining work |
| --- | --- | --- |
| Flinders and Swanston | Forum Melbourne, Flinders Street Station, Federation Square with two surveyed riverside pavilions, cathedral, station concourse, Campbell Arcade and Degraves Street subway, Elizabeth Street subway, river ramp, platform stairs, trains beneath the square, Young & Jackson and two metro entrances | Refine heritage façades, platform assignments and Town Hall connection |
| Southbank and Yarra | Melbourne Square twin towers, Freshwater Place, Prima Pearl and three other custom towers, Princes, Evan Walker, Queens and Sandridge bridges, Route 58 segment, western promenade, Crown jetties and eight surveyed flame towers, Ponyfish Island, Flinders Walk, Arbory, Afloat, Queensbridge Square, Crown terraces and Southgate | Wharves, current quay heights and road bridge profiles |
| Melbourne Park | Rod Laver Arena, Margaret Court Arena, Show Courts 2 and 3, ten Western Courts, Garden Square lawn, spectator paths and Centrepiece terrace stairs, entrance plazas, Barak Bridge, treetop approach, Richmond trains and Route 70 with 7B gable shelters | Arena concourses, exact stand profiles, Tennis HQ and eastern boundary |
| Arts precinct and parks | Arts Centre spire, NGV, Hamer Hall terrace and forecourt, St Kilda Road trams, sloped gardens, Queen Victoria Gardens lake with two islands, six paths, waterfall, Lady Clarke rotunda, Queen Victoria Memorial and domed fountain, Birrarung Marr, ArtPlay and Federation Bells | Sculpture, railway landscaping, exact terrace outline and escalators |
| Central grid | 333 Collins Street, Queen and Collins, Collins Arch with centre court, four street links and amphitheatre, Market Street Park with water play terrace, lawns and cycleway, council street and footway outlines, secondary façades on 260 named lanes and side streets, Degraves, Centre Place and Hardware Lane with 2025 dining frontages, Hosier, Rutledge, Town Hall and Block Place | Market Street intersection ties, Collins Arch sky bridge levels, more shopfronts and surveyed road heights |
| Bourke Street Mall | GPO, Myer, David Jones, pedestrians, paving, trams, Royal and Block arcades, Melbourne Walk, Union Lane, The Causeway and the Elizabeth Street corner | Current Centrepoint redevelopment, finer roof ornament and platform layouts |
| Collins and Swanston | Manchester Unity, Regent, Athenaeum, Westin, graded Collins and Little Collins approaches, Town Hall clock tower and ridges, City Square and station canopy | Modern terrace heights, measured canopy layout and the Collins Street edge |
| Swanston lanes | Capitol theatre and arcade, Nicholas Building, Cathedral Arcade, Howey and Presgrave, Manchester Lane, Scott and Cocker alleys | Fine glazing, Manchester Unity through route and rear shopfronts |
| Chinatown | Six Little Bourke heritage exteriors, five gates, lanterns, shopfronts, Cohen Place, Chinese Museum, guardian lions, Tianjin Garden, eight side lanes, Market Lane restaurants, Section 8 courtyard and pedestrians | Other heritage upper storeys, individual murals and remaining passages |
| Northern CBD | Graded library forecourt with surveyed paths, Melbourne Central stop 8, Architectural Fragment, State Library street façades and surveyed roofs, reading room, State Library Station, Melbourne Central and Shot Tower Square, Central Tower pitched crown and aerials, both retail bridges to Emporium, Little Lonsdale slope and stepped awnings, RMIT Storey Hall, Aurora Melbourne Central, Abode318, Sapphire by the Gardens, La Trobe tram corridor, both Flagstaff Station entrances, Flagstaff Gardens paths and furniture, former Royal Mint, Garden Pavilion and open-air car park | Check the library ridge lines and entrance grades, audit street gaps and retail bridge soffit heights, verify the as-built pavilion and model Flagstaff memorial and recreation areas |
| Eastern CBD | Collins Place, 80, 101 and 120 Collins Street, Parliament, Members’ Annexe roof garden and courtyard, Princess Theatre, Old Treasury, Hotel Windsor, five Parliament Station entrances, Gordon Reserve, Burston Reserve and Great Petition, Parliament Gardens and Treasury Gardens paths, furniture, walkers, ornamental lake, Kennedy, Clarke and Burns memorials | Nicholls paving etching, emergency services memorial, rear chambers and detailed rooflines |
| Western CBD | Crown Metropol, Yarra sightseeing launch, South Wharf landing, Melbourne Exhibition Centre, Olderfleet, Route 58 from Flagstaff to Casino, Rialto twin towers, launch and Collins Street plaza, Bourke Place, 530, 555 and 568 Collins Street, Collins House, Meriton Suites, Melbourne Grand, Aspire Melbourne, Premier Tower, Upper West Side and its roof garden, West Side Place, North Wharf towers, Crowne Plaza and river boardwalk, Southern Cross train hall with eight islands, public Bourke footbridge, ticket gates and Collins access, Grand Hotel Melbourne, twin viaducts with Blue Line, Raising the Rattler Pole, moving commuter train, Banana Alley Vaults and jetty, Immigration Museum, Spencer Street Bridge and covered pedestrian crossing with surveyed gradients, Batman Park pavilion and Route 96 from Southern Cross to Normanby Road, Kings Bridge with three surveyed profiles and Crown podium with skew portals, rooftop Aviary, Whiteman footways, Kings Way ramp traffic and City Road, Melbourne Aquarium, Enterprize Wharf and turning basin return, Batman Park, floating helipad and bicycle parking | Measured clearances and roof fittings, Spencer street tie-ins and quay levels, turning basin steps, Spencer outlet frontage, coach terminal, Docklands connection, western towers and through services beyond the Route 96 short workings |
