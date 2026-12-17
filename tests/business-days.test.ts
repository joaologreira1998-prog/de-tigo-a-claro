import { describe, expect, it } from 'vitest';
import {
  addBusinessDays,
  colombianHolidays,
  isBusinessDay,
  terminationCutoff,
} from '../src/lib/business-days';

describe('Colombian holidays', () => {
  it('lists the 18 official holidays of 2026 on their observed dates', () => {
    expect([...colombianHolidays(2026)].sort()).toEqual([
      '2026-01-01',
      '2026-01-12',
      '2026-03-23',
      '2026-04-02',
      '2026-04-03',
      '2026-05-01',
      '2026-05-18',
      '2026-06-08',
      '2026-06-15',
      '2026-06-29',
      '2026-07-20',
      '2026-08-07',
      '2026-08-17',
      '2026-10-12',
      '2026-11-02',
      '2026-11-16',
      '2026-12-08',
      '2026-12-25',
    ]);
  });

  it('treats weekends and holidays as non-business days', () => {
    expect(isBusinessDay('2026-12-19')).toBe(false);
    expect(isBusinessDay('2026-12-20')).toBe(false);
    expect(isBusinessDay('2026-12-25')).toBe(false);
    expect(isBusinessDay('2026-12-24')).toBe(true);
  });
});

describe('PQR response deadline', () => {
  it('skips weekends, Christmas and New Year across the year boundary', () => {
    expect(addBusinessDays('2026-12-16', 15)).toBe('2027-01-08');
  });
});

describe('termination cut-off', () => {
  it('takes effect on the next cut-off when requested three business days before it', () => {
    expect(terminationCutoff('2026-12-22', 28)).toEqual({
      cutoff: '2026-12-28',
      lastRequestDay: '2026-12-22',
    });
  });

  it('moves to the following cut-off when requested too late', () => {
    expect(terminationCutoff('2026-12-23', 28)).toEqual({
      cutoff: '2027-01-28',
      lastRequestDay: '2027-01-25',
    });
  });

  it('uses the last day of the month when the cut-off day does not exist in it', () => {
    expect(terminationCutoff('2027-02-01', 31).cutoff).toBe('2027-02-28');
  });
});
