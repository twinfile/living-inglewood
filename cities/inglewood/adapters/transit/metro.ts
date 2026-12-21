import { gtfsRoutes, vehiclePositions, type GtfsRoute } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { inBounds, type Entity, type EntityKind } from '../../../../shared/model.ts';
import { kindOf } from '../../../../server/src/adapters/transit/gtfs-rt.ts';

const OCC = ['EMPTY', 'MANY_SEATS_AVAILABLE', 'FEW_SEATS_AVAILABLE', 'STANDING_ROOM_ONLY', 'CRUSHED_STANDING_ROOM_ONLY', 'FULL', 'NOT_ACCEPTING_PASSENGERS'];

type Agency = { id: string; name: string; agency: string; rail: boolean };

const AGENCIES: Agency[] = [
  { id: 'metro-bus', name: 'LA Metro Bus', agency: 'metroBus', rail: false },
  { id: 'metro-rail', name: 'LA Metro Rail', agency: 'metroRail', rail: true },
];

const auth = (key: string) => ({ authorization: /^bearer\s/i.test(key) ? key : `Bearer ${key}` });

/** LA Metro GTFS-realtime. Swiftly requires a key, so the feeds stay dormant until SWIFTLY_API_KEY is set. */
export default AGENCIES.map((f) => {
  let routes: { at: number; r: Record<string, GtfsRoute> } | undefined;
  return defineAdapter({
    id: f.id,
    intervalMs: 15e3,
    staleAfterMs: 120e3,
    requires: ['SWIFTLY_API_KEY'],
    async poll(ctx) {
      const key = ctx.secret('SWIFTLY_API_KEY'); if (!key) throw new Error('SWIFTLY_API_KEY is missing');
      const d = await vehiclePositions({ agency: f.agency, timeoutMs: 12e3, headers: auth(key) }), now = Date.now();
      if (!routes || now - routes.at > 24 * 3600e3) {
        const r = await gtfsRoutes({ agency: f.agency, timeoutMs: 60e3 }).catch(() => undefined);
        routes = r ? { at: now, r } : { at: now - 23 * 3600e3, r: routes?.r ?? {} };
      }
      const out: Entity[] = [];
      for (const v of d.vehicles) {
        if (!v.vehicleId || !inBounds(v.lat, v.lon, 0.05)) continue;
        const t = v.t ?? d.t ?? now; if (now - t > 10 * 60e3) continue;
        const r = v.route ? routes?.r[v.route] : undefined, kind: EntityKind = f.rail ? kindOf(r?.type ?? 0) : 'bus';
        const short = r?.short ?? v.route ?? '', name = r?.name || short;
        out.push({
          id: `${f.id}:${v.vehicleId}`, kind, source: f.id, basis: 'observed', label: f.rail ? name || f.name : short || f.name,
          lat: v.lat, lon: v.lon, heading: v.bearing, speed: v.speed, t, expires: now + 90e3,
          props: {
            route: f.rail ? v.route : short || v.route, routeName: name || undefined, agency: f.name, vehicle: v.label ?? v.vehicleId, color: r?.color, trip: v.trip,
            occupancy: v.occupancy == null ? undefined : OCC[v.occupancy]?.toLowerCase().replace(/_/g, ' '),
          },
        });
      }
      ctx.setEntities(out);
    },
  });
});
