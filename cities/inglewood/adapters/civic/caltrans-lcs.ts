import { defineAdapter, localTime, plain } from '../../../../server/src/core/adapter.ts';
import { inBounds, type CityEvent } from '../../../../shared/model.ts';

const URL = 'https://cwwp2.dot.ca.gov/data/d7/lcs/lcsStatusD07.json';

const when = (date?: string, time?: string) => (date && time ? localTime(`${date} ${time.slice(0, 5)}`) : date ? localTime(`${date} 00:00`) : undefined);

/** Caltrans District 7 lane and road closures, clipped to the city. */
export default defineAdapter({
  id: 'caltrans-lcs',
  intervalMs: 5 * 60e3,
  async poll(ctx) {
    const d = await ctx.json<any>(URL, { timeoutMs: 40000, maxBytes: 20_000_000 });
    const now = Date.now(), out: CityEvent[] = [], seen = new Set<string>();
    for (const wrap of d.data ?? []) {
      const r = wrap.lcs ?? wrap, b = r.location?.begin ?? {}, c = r.closure ?? {};
      const lat = +b.beginLatitude, lon = +b.beginLongitude, id = String(c.closureID ?? r.index ?? '');
      if (!id || !Number.isFinite(lat) || !Number.isFinite(lon) || !inBounds(lat, lon) || seen.has(id)) continue;
      const start = when(c.closureTimestamp?.closureStartDate, c.closureTimestamp?.closureStartTime);
      const end = when(c.closureTimestamp?.closureEndDate, c.closureTimestamp?.closureEndTime);
      if (end && end < now) continue;
      if (start && start > now + 2 * 864e5) continue;
      seen.add(id);
      const closed = /full/i.test(String(c.typeOfClosure ?? ''));
      const road = [b.beginRoute, r.location?.travelFlowDirection].filter(Boolean).join(' ');
      out.push({
        id: 'caltrans-lcs:' + id, kind: closed ? 'road-closure' : 'traffic', source: 'caltrans-lcs',
        title: plain(`${c.typeOfClosure || 'Lane'} closure${road ? ' on ' + road : ''}${b.beginLocationName ? ' at ' + b.beginLocationName : ''}`, 140),
        detail: plain([c.typeOfWork, c.facility, b.beginNearbyPlace].filter(Boolean).join(' · '), 240) || undefined,
        lat, lon, place: b.beginNearbyPlace, t: when(r.recordTimestamp?.recordDate, r.recordTimestamp?.recordTime) ?? now,
        start, end, severity: closed ? 2 : 1, basis: start && start > now ? 'scheduled' : 'observed',
        url: 'https://cwwp2.dot.ca.gov/', props: { type: c.typeOfClosure, work: c.typeOfWork, lanes: c.lanesClosed },
      });
    }
    ctx.setEvents(out);
  },
});
