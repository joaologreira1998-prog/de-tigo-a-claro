import { describe, expect, it } from 'vitest';
import { isMobileNumber, parseMobileLines, readRequest } from '../src/lib/request';

describe('mobile lines', () => {
  it('normalises separators, spaces and the country code', () => {
    expect(parseMobileLines('300 123 4567, +57 301-765-4321\n3021112233;')).toEqual([
      '3001234567',
      '3017654321',
      '3021112233',
    ]);
  });

  it('returns nothing for empty input', () => {
    expect(parseMobileLines('  ,\n')).toEqual([]);
  });

  it('rejects numbers that are not 10 digits starting with 3', () => {
    expect(isMobileNumber('3001234567')).toBe(true);
    expect(isMobileNumber('6012345678')).toBe(false);
    expect(isMobileNumber('300123456')).toBe(false);
  });
});

describe('reading the form', () => {
  it('defaults to keeping the number, the Tigo provider and no cut-off day', () => {
    const data = new FormData();
    data.set('mobile', 'on');
    data.set('fullName', '  Ana Pérez  ');
    data.set('docType', 'unknown');
    data.set('cutoffDay', '40');
    expect(readRequest(data)).toMatchObject({
      home: false,
      mobile: true,
      keepNumber: true,
      provider: 'tigo',
      fullName: 'Ana Pérez',
      docType: 'CC',
      cutoffDay: null,
    });
  });
});
