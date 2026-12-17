import { describe, expect, it } from 'vitest';
import { calendarEvent, gmailLink, mailtoLink, outlookLink, whatsAppLink } from '../src/lib/links';

describe('send links', () => {
  it('encodes accents, ampersands and line breaks in mailto', () => {
    const link = mailtoLink('pqr@example.com', 'Terminación & cierre', 'Línea 1\nLínea 2');
    expect(link).toBe(
      'mailto:pqr@example.com?subject=Terminaci%C3%B3n%20%26%20cierre&body=L%C3%ADnea%201%0D%0AL%C3%ADnea%202',
    );
    const url = new URL(link);
    expect(url.searchParams.get('subject')).toBe('Terminación & cierre');
    expect(url.searchParams.get('body')).toBe('Línea 1\r\nLínea 2');
  });

  it('pre-fills Gmail and Outlook web compose with recipient, subject and body', () => {
    const gmail = new URL(gmailLink('pqr@example.com', 'Terminación & cierre', 'Línea 1\nLínea 2'));
    expect(gmail.origin + gmail.pathname).toBe('https://mail.google.com/mail/');
    expect(Object.fromEntries(gmail.searchParams)).toEqual({
      view: 'cm',
      fs: '1',
      to: 'pqr@example.com',
      su: 'Terminación & cierre',
      body: 'Línea 1\nLínea 2',
    });
    const outlook = new URL(outlookLink('pqr@example.com', 'Terminación & cierre', 'Línea 1'));
    expect(outlook.pathname).toBe('/mail/0/deeplink/compose');
    expect(Object.fromEntries(outlook.searchParams)).toEqual({
      to: 'pqr@example.com',
      subject: 'Terminación & cierre',
      body: 'Línea 1',
    });
  });

  it('builds a WhatsApp link whose text survives decoding', () => {
    const url = new URL(whatsAppLink('573001234567', '¿Me llaman? Sí & ya'));
    expect(url.origin + url.pathname).toBe('https://wa.me/573001234567');
    expect(url.searchParams.get('text')).toBe('¿Me llaman? Sí & ya');
  });
});

describe('calendar reminder', () => {
  it('creates an all-day event with escaped text', () => {
    const event = calendarEvent(
      'Vence: Tigo, hogar',
      '2026-12-31',
      'CUN: 1;2\nfin',
      new Date('2026-12-16T10:00:00Z'),
    );
    expect(event).toContain('DTSTART;VALUE=DATE:20261231\r\n');
    expect(event).toContain('DTEND;VALUE=DATE:20270101\r\n');
    expect(event).toContain('DTSTAMP:20261216T100000Z\r\n');
    expect(event).toContain('SUMMARY:Vence: Tigo\\, hogar\r\n');
    expect(event).toContain('DESCRIPTION:CUN: 1\\;2\\nfin\r\n');
  });
});
