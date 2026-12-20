# Living Inglewood

**A miniature Inglewood that runs on the real city's live data, from SoFi Stadium to the Pacific.** Culver CityBus, Metro Bike Share docks, aircraft at LAX, the tide on Santa Monica Bay and the weather at LAX move with the real city. Super Bowl LXI is scheduled at SoFi Stadium on 14 February 2027.

Part of [Living World](https://world.pja.fyi), a globe of places other people have built. Built on [Living Boston](https://github.com/RealMithrandir/living-boston).

**Build your own city:** [Start a city](docs/NEW_CITY.md). One folder holds the place; the worldwide bake builds its map from open data.

## What it does

- **A real place.** Buildings, streets, rail, LAX, Hollywood Park and the coast come from OpenStreetMap, Overture Maps and USGS elevation, baked for Inglewood and the nearby bay.
- **Real motion.** Culver CityBus vehicles move where they are. LA Metro buses and the K Line appear when a Swiftly key is set. Aircraft around LAX and vessels in Santa Monica Bay come from the worldwide feeds. Metro Bike Share docks fill and empty with the live station list.
- **Real conditions.** Sun, moon, cloud, rain, visibility and wind shape the scene. The 48-hour forecast, precipitation radar and air quality follow the same live feeds. The bay in the model rises and falls with the NOAA tide gauge at Santa Monica.
- **A city that notices things.** Rules read across sources: an NWS warning, gusts at LAX, a high tide, a satellite fire detection, game day at SoFi Stadium. Each note says whether it is observed and what it rests on.
- **Roads and venues.** Caltrans District 7 lane closures sit on the map. SoFi Stadium, Intuit Dome and the Forum are marked as venues. CHP incident pages stay off: there is no documented machine feed. Satellite fire detections appear when a pass sees one inside the city. Safecast is watched and drawn only if a current local reading appears.
- **Also:** search, saved views, weather and time previews, playback, ambient mode, source health.

Every item shows its source, its age, and whether it is *observed, estimated, scheduled, historical* or *simulated*.

## Run it

Needs Node 22.12 or newer. Node 20.19 and later 20 releases also work.

```sh
git clone https://github.com/twinfile/living-inglewood && cd living-inglewood
npm install
npm run bake      # needs uv; builds the map from the Southern California OSM extract
npm run build
npm start         # http://localhost:8787
```

`.env.example` already sets `CITY=inglewood`. Culver CityBus needs no key. LA Metro live vehicles need `SWIFTLY_API_KEY`. `npm run dev` gives hot reload on port 5173.

The bake needs [uv](https://docs.astral.sh/uv/), several GB of disk, and a few minutes. All of it runs on Linux and macOS, and on Windows inside WSL.

**Deploy it** on a small server with Docker and Cloudflare: [docs/DEPLOY.md](docs/DEPLOY.md).

## How it works

```
 public sources ──► adapters ──► store ──► one shared stream ──► browser
                       │           ├──► rules ──► observations
                       │           └──► SQLite history
 OSM · Overture · elevation ──► bake ──► compressed tiles ──► browser
```

Three.js with hand-written shaders, one Node process, SQLite, server-sent events. Everything about this place is in `cities/inglewood/`. `cities/boston/` and `cities/seattle/` stay as engine references. Details: [ARCHITECTURE.md](ARCHITECTURE.md), [writing an adapter](docs/ADAPTERS.md).

## Data

The records live in `cities/inglewood/registry/` and `registry/engine.json`. Probe one with `CITY=inglewood npm run probe -- '<id>' 10`.

Inglewood feeds in use: Culver CityBus vehicle positions, weather at KLAX, the 48-hour forecast, radar, air quality, NWS alerts for the inland coast, beaches and Los Angeles County, storm reports from LOX, the Santa Monica tide, USGS stream gauges, Metro Bike Share, Caltrans District 7 lane closures, FIRMS fire detections, a Safecast watch, NOAA space weather, US holidays that apply in California, Hollywood Park venues, and the scheduled championship game at SoFi Stadium. The bake lays USGS 3DEP LiDAR ground elevation over the worldwide elevation tiles where those rasters cover the city.

Worldwide feeds: aircraft, ships, Open-Meteo, sky, earthquakes and iNaturalist.

Privacy: no named people, no 311 street addresses, no camera video, no CHP narrative logs.

## Other cities

A city is one folder, `cities/<id>/`. To start yours, follow [docs/NEW_CITY.md](docs/NEW_CITY.md). The engine default remains Boston when `CITY` is unset; this fork sets Inglewood in `.env.example`, the Dockerfile and Compose.

Keep the OpenStreetMap attribution with the tiles. The default aircraft feed is for personal, non-commercial use.

About still shows **Built on Living Boston** and **Part of Living World**. That credit is how people find the other places.

## Using it

Drag to pan, right-drag to turn and tilt, scroll to zoom. On touch, pinch and twist. Click anything; double-click a vehicle to ride along.
`/` search · `L` layers · `P` places · `T` time and playback · `M` ambient · `H` hide interface · `?` about

## Known limits

- Building heights come from mapped values or from the kind of building. Trees, lit windows and some street detail are stylized.
- Culver CityBus vehicles follow GTFS-realtime. LA Metro live vehicles wait for a Swiftly key. Baked Metro lines still appear on the map.
- Tide is the NOAA gauge at Santa Monica, not a survey of every beach.
- No CHP incident map, and no live score feed.

## Development

`npm test` · `npm run typecheck` · `CITY=inglewood npm run probe -- 'culver|tide|bike|caltrans' 20`

Code is [MIT](LICENSE). Data keeps its own licenses. Not affiliated with or endorsed by the City of Inglewood, LA Metro, the NFL or any data provider. Not for navigation or safety decisions.
