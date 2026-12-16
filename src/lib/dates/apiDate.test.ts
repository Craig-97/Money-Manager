import { afterEach, describe, expect, it } from 'vitest';
import { daysBetween, msUntilUkMidnight, startOfToday } from './apiDate';
import { toIsoDate } from './isoDate';

const deviceZone = process.env.TZ;
const setDeviceZone = (zone: string) => {
  process.env.TZ = zone;
};

// The device's time zone is faked by setting TZ, which Node applies to every Date from then on
describe('startOfToday', () => {
  afterEach(() => {
    if (deviceZone === undefined) delete process.env.TZ;
    else process.env.TZ = deviceZone;
  });

  it('is the UK day when the device is behind the UK, still on the day before', () => {
    setDeviceZone('America/New_York');
    // 23:30 on 15 Dec in New York, 04:30 on 16 Dec in London
    const now = new Date('2026-12-16T04:30:00Z');
    expect(now.getDate()).toBe(15);

    const today = startOfToday(now);
    expect(toIsoDate(today)).toBe('2026-12-16');
    // A local midnight, so display code is unaffected
    expect([today.getHours(), today.getMinutes()]).toEqual([0, 0]);
  });

  it('is the UK day when the device is ahead of the UK, already on the next day', () => {
    setDeviceZone('Pacific/Auckland');
    // 10:30 on 16 Dec in Auckland, 21:30 on 15 Dec in London
    const now = new Date('2026-12-15T21:30:00Z');
    expect(now.getDate()).toBe(16);

    expect(toIsoDate(startOfToday(now))).toBe('2026-12-15');
  });

  it('follows British Summer Time: 00:30 in London is already the next day in UTC terms', () => {
    setDeviceZone('UTC');
    // 23:30 on 15 Jun in UTC, 00:30 on 16 Jun in London (UTC+1)
    const now = new Date('2026-06-15T23:30:00Z');
    expect(now.getUTCDate()).toBe(15);

    expect(toIsoDate(startOfToday(now))).toBe('2026-06-16');
  });

  it('is the same as the device day when the device is in the UK', () => {
    setDeviceZone('Europe/London');
    expect(toIsoDate(startOfToday(new Date('2026-12-15T23:59:59Z')))).toBe('2026-12-15');
    expect(toIsoDate(startOfToday(new Date('2026-12-16T00:00:00Z')))).toBe('2026-12-16');
    expect(toIsoDate(startOfToday(new Date('2026-06-15T22:59:59Z')))).toBe('2026-06-15');
    expect(toIsoDate(startOfToday(new Date('2026-06-15T23:00:00Z')))).toBe('2026-06-16');
  });

  it('counts whole days between local dates whatever the device zone', () => {
    setDeviceZone('America/New_York');
    expect(daysBetween(new Date(2026, 2, 7), new Date(2026, 2, 9))).toBe(2);
  });
});

describe('msUntilUkMidnight', () => {
  it('counts to midnight in London, not on the device', () => {
    process.env.TZ = 'America/New_York';
    try {
      // 23:30:00 on 15 Dec in London, 18:30 in New York
      expect(msUntilUkMidnight(new Date('2026-12-15T23:30:00Z'))).toBe(30 * 60_000);
      // 23:59:30.500 in London
      expect(msUntilUkMidnight(new Date('2026-12-15T23:59:30.500Z'))).toBe(29_500);
    } finally {
      if (deviceZone === undefined) delete process.env.TZ;
      else process.env.TZ = deviceZone;
    }
  });

  it('never waits more than an hour, so a clock change is caught', () => {
    expect(msUntilUkMidnight(new Date('2026-12-15T09:00:00Z'))).toBe(3_600_000);
  });
});
