import { defineAdapter } from '../../../../server/src/core/adapter.ts';

const CHECKED = Date.parse('2026-12-20T12:00:00Z');
const VENUES = [
  { key: 'sofi', name: 'SoFi Stadium', kind: 'stadium', capacity: 70240, lat: 33.95345, lon: -118.33899 },
  { key: 'intuit-dome', name: 'Intuit Dome', kind: 'arena', capacity: 18000, lat: 33.9447, lon: -118.3428 },
  { key: 'forum', name: 'Kia Forum', kind: 'arena', capacity: 17500, lat: 33.9583, lon: -118.3419 },
];

/** Hollywood Park venues. Points are the mapped stadium and arena locations. */
export default defineAdapter({
  id: 'venues',
  intervalMs: 24 * 3600e3,
  async poll(ctx) {
    ctx.setEntities(VENUES.map((v) => ({
      id: 'venues:' + v.key, kind: 'venue' as const, source: 'venues', label: v.name, lat: v.lat, lon: v.lon, t: CHECKED, basis: 'observed' as const,
      props: { venue: v.key, kind: v.kind, capacity: v.capacity },
    })));
  },
});
