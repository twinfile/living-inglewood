import { fill, SOURCES, tide as fetchTide, waterGauges } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { BOUNDS, type Entity } from '../../../../shared/model.ts';
import { readings } from '../../../../server/src/adapters/env/_readings.ts';

const STATION = 9410840, AT = { lat: 34.0083, lon: -118.5000 };
const title = (s: string) => s.toLowerCase().replace(/(^|[\s,(/-])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(At|Near|Nr|In|Of|On|To|The|Below|Above)\b/g, (w) => (w === 'Nr' ? 'near' : w.toLowerCase())).replace(/,?\s+(Ca|CA)$/, '');

const tide = defineAdapter({
  id: 'tide-santa-monica',
  intervalMs: 6 * 60e3,
  staleAfterMs: 45 * 60e3,
  async poll(ctx) {
    const rec = await fetchTide({ station: STATION });
    ctx.env('tide', { levelMsl: +rec.levelMsl.toFixed(2), trend: rec.trend, rateMPerH: +rec.rateMPerH.toFixed(2), datum: 'MSL', station: `NOAA ${STATION} Santa Monica` }, rec.t);
    ctx.setEntities([{
      id: `tide-santa-monica:${STATION}`, kind: 'gauge', source: 'tide-santa-monica', basis: 'observed', label: 'Santa Monica tide gauge', ...AT, t: rec.t,
      props: { readings: readings([['Water level', rec.levelMsl, 'm above mean sea level'], ['Change', rec.rateMPerH, 'm an hour']]), status: rec.trend, url: fill(SOURCES.coops.stationPage, { station: STATION }, false) },
    }]);
  },
});

const usgs = defineAdapter({
  id: 'usgs-water',
  intervalMs: 15 * 60e3,
  optional: ['USGS_API_KEY'],
  async poll(ctx) {
    const rows = await waterGauges({ bounds: BOUNDS, apiKey: ctx.secret('USGS_API_KEY'), skipWells: true, timeoutMs: 60_000 });
    const out: Entity[] = rows.map((row) => ({
      id: row.id, kind: 'gauge', source: 'usgs-water', basis: 'observed',
      label: row.name ? title(row.name) : 'USGS ' + row.id.replace('usgs-water:USGS-', ''),
      lat: row.lat, lon: row.lon, t: row.t,
      props: { readings: readings(row.readings.map((x) => [x.param, x.value, x.unit])), status: row.siteType, url: fill(SOURCES.usgsWater.sitePage, { site: row.id.replace('usgs-water:', '') }, false) },
    }));
    ctx.setEntities(out);
  },
});

export default [tide, usgs];
