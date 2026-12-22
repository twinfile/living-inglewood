import { describe, expect, it } from 'vitest';
import { loadAdapters, loadRegistry } from '../../../server/src/core/load.ts';
import { localTime } from '../../../server/src/core/adapter.ts';
import { Intelligence } from '../../../server/src/intel/engine.ts';
import { Store } from '../../../server/src/core/store.ts';
import { RULES } from '../rules.ts';

describe('time', () => {
  it('parses times in Inglewood across DST', () => {
    expect(localTime('2026-11-30 19:05')).toBe(Date.parse('2026-11-30T19:05:00-08:00'));
    expect(localTime('2026-07-04T21:30:00')).toBe(Date.parse('2026-07-04T21:30:00-07:00'));
  });
});

describe('feeds', () => {
  it('does not load Boston or Chattanooga feed ids', async () => {
    const ids = (await loadAdapters()).map((a) => a.id);
    expect(ids.filter((id) => /boston|mbta|bluebikes|logan|kbos|carta|chattanooga/i.test(id))).toEqual([]);
    expect(ids).toEqual(expect.arrayContaining(['transit-culvercity', 'metro-bus', 'metro-rail', 'weather-now', 'weather-forecast', 'air-quality', 'radar', 'nws-alerts', 'tide-santa-monica', 'usgs-water', 'metro-bikes', 'caltrans-lcs', 'safecast', 'safecast-air', 'firms-fires', 'space-weather', 'us-holidays', 'venues', 'super-bowl']));
  });
  it('keeps Metro realtime waiting for a Swiftly key', async () => {
    const ad = await loadAdapters(), reg = loadRegistry();
    expect(ad.find((a) => a.id === 'metro-bus')?.requires).toEqual(['SWIFTLY_API_KEY']);
    expect(reg.find((r) => r.id === 'metro-bus')?.status).toBe('needs-key');
    expect(reg.find((r) => r.id === 'chp-cad')?.status).toBe('restricted');
  });
  it('notices a strong geomagnetic storm, a holiday and game day', () => {
    const now = Date.parse('2027-02-14T20:00:00Z'), s = new Store();
    s.setEnv({ key: 'aurora', value: { kp: 7 }, t: now, source: 'space-weather', basis: 'observed' });
    s.setEvents('us-holidays', '', [{ id: 'us-holidays:2026-12-25:Christmas Day', kind: 'community', source: 'us-holidays', title: 'Christmas Day', t: now, start: now - 3600e3, end: now + 3600e3, severity: 0, basis: 'scheduled', props: { allDay: true } }]);
    s.setEvents('super-bowl', '', [{ id: 'super-bowl:lxi', kind: 'sports', source: 'super-bowl', title: 'Game day at SoFi Stadium', t: now, start: Date.parse('2027-02-14T19:30:00Z'), end: Date.parse('2027-02-15T03:30:00Z'), lat: 33.95345, lon: -118.33899, severity: 0, basis: 'scheduled', props: { venue: 'sofi' } }]);
    new Intelligence(s, null, RULES).tick(now);
    expect([...s.observations.values()].map((o) => o.id)).toEqual(expect.arrayContaining(['aurora', 'holiday:us-holidays:2026-12-25:Christmas Day', 'game-day']));
  });
});
