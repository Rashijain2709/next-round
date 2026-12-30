import { addDays } from './dates'

const plain = (text: string) => text.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\r\n|\r|\n/g, '\\n')

/** A calendar line may be at most 75 bytes long. Longer ones continue on a new line that starts with a space. */
function fold(line: string): string {
  const encoder = new TextEncoder()
  let out = ''
  let size = 0
  for (const letter of line) {
    const bytes = encoder.encode(letter).length
    if (size + bytes > 74) {
      out += '\r\n '
      size = 1
    }
    out += letter
    size += bytes
  }
  return out
}

/** An all-day event in the .ics format, which Google, Apple and Outlook calendars can open. */
export function calendarFile(title: string, date: string, now = new Date()): string {
  const day = (value: string) => value.replaceAll('-', '')
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Next Round//Job tracker//EN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@next-round`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(date)}`,
    `DTEND;VALUE=DATE:${day(addDays(date, 1))}`,
    `SUMMARY:${plain(title)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(fold).join('\r\n')
}
