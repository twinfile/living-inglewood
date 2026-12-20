#!/bin/sh
# Inglewood uses the worldwide bake on the Southern California OSM extract, then lays USGS 3DEP
# ground elevation over Terrarium where those LiDAR tiles cover the city. Run through `npm run bake`.
set -e
: "${ROOT:?run this with: npm run bake}"; cd "$ROOT"
export PATH="$HOME/.local/bin:$PATH"
B=tools/bake
mkdir -p "$G/osm" "$G/overture" "$G/ras" "$G/ras3dep" "$G/misc" "$OUT" "$ROOT/data"
V=$ROOT/.geo/venv-world
[ -x "$V/bin/python" ] || { uv venv -q --python 3.12 "$V"; uv pip install -q --python "$V/bin/python" -r $B/requirements.txt; }
[ -n "$(ls "$G/ras3dep"/*.tif 2>/dev/null)" ] || "$V/bin/python" cities/inglewood/bake/fetch_3dep.py "$G/ras3dep"
exec sh tools/bake/world.sh
