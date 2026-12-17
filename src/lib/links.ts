import type { IsoDate } from './business-days';

export const mailtoLink = (to: string, subject: string, body: string): string =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;

export const gmailLink = (to: string, subject: string, body: string): string =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: 'cm', fs: '1', to, su: subject, body })}`;

export const outlookLink = (to: string, subject: string, body: string): string =>
  `https://outlook.live.com/mail/0/deeplink/compose?${new URLSearchParams({ to, subject, body })}`;

export const whatsAppLink = (number: string, text: string): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

const icsText = (value: string): string =>
  value.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\n/g, '\\n');
const icsDate = (iso: IsoDate): string => iso.replaceAll('-', '');

/** All-day iCalendar event (RFC 5545). */
export function calendarEvent(
  title: string,
  date: IsoDate,
  description: string,
  now = new Date(),
): string {
  const nextDay = new Date(`${date}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//tigo-to-claro//ES',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${icsDate(date)}`,
    `DTEND;VALUE=DATE:${icsDate(nextDay.toISOString().slice(0, 10))}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
