import { gbfsStations, SOURCES } from '@twinfile/feeds';
import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { BOUNDS, type Entity } from '../../../../shared/model.ts';

/** Metro Bike Share docks (GBFS 1.1). */
export default defineAdapter({
  id: 'metro-bikes',
  intervalMs: 60e3,
  async poll(ctx) {
    const rows = await gbfsStations({ system: 'metroBikes', bounds: BOUNDS });
    const out: Entity[] = rows.map((row) => {
      const out0 = !row.renting && !row.returning;
      return {
        id: 'metro-bikes:' + row.id.replace(/^gbfs:/, ''), kind: 'bikeshare', source: 'metro-bikes', label: row.name, lat: row.lat, lon: row.lon, t: row.t, basis: 'observed', expires: Date.now() + 15 * 60e3,
        props: { bikes: row.bikes, ebikes: row.ebikes, docks: row.docks, status: out0 ? 'Out of service' : !row.renting ? 'Returns only' : !row.returning ? 'Rentals only' : undefined, url: SOURCES.gbfs.systems.metroBikes.page },
      };
    });
    if (!out.length) throw new Error('no Metro Bike Share stations in bounds');
    ctx.setEntities(out);
  },
});
