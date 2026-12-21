import { fill, SOURCES } from '@twinfile/feeds';
import { defineAdapter, localTime } from '../../../../server/src/core/adapter.ts';
import type { CityEvent } from '../../../../shared/model.ts';

const AT = { lat: 33.95345, lon: -118.33899 };
const START = localTime('2027-02-14 15:30')!;
const OPEN = localTime('2027-02-14 11:30')!;

/** Super Bowl LXI is scheduled at SoFi Stadium on 14 February 2027. Kickoff time is the published 3:30 PM PT. */
export default defineAdapter({
  id: 'super-bowl',
  intervalMs: 12 * 3600e3,
  async poll(ctx) {
    const now = Date.now();
    if (now > START + 8 * 3600e3) { ctx.setEvents([]); return; }
    const ev: CityEvent = {
      id: 'super-bowl:lxi', kind: 'sports', source: 'super-bowl',
      title: now >= OPEN && now <= START + 6 * 3600e3 ? 'Game day at SoFi Stadium' : 'SoFi Stadium hosts the league championship on 14 February 2027',
      detail: 'Kickoff is listed for 3:30 PM Pacific. This is a scheduled public event, not a live score feed.',
      ...AT, place: 'SoFi Stadium', t: now, start: OPEN, end: START + 6 * 3600e3,
      severity: 0, basis: 'scheduled', url: fill(SOURCES.sofi.event, { id: 'super-bowl-lxi' }, false),
      expires: START + 8 * 3600e3, props: { venue: 'sofi' },
    };
    ctx.setEvents([ev]);
  },
});
