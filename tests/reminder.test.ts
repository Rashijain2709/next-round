// @vitest-environment node
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { POST } from '@/app/api/reminder/route'

const send = (fields: Record<string, string>) => {
  const body = new FormData()
  Object.entries(fields).forEach(([key, value]) => body.set(key, value))
  return POST(new NextRequest('http://localhost/api/reminder', { method: 'POST', body }))
}

describe('POST /api/reminder', () => {
  it('returns an all-day calendar event', async () => {
    const response = await send({ title: 'Follow up: Acme, Mumbai', date: '2026-12-31' })
    const text = await response.text()
    expect(response.headers.get('content-type')).toContain('text/calendar')
    expect(text).toContain('DTSTART;VALUE=DATE:20261231')
    expect(text).toContain('DTEND;VALUE=DATE:20270101')
    expect(text).toContain('SUMMARY:Follow up: Acme\\, Mumbai')
  })
  it('cannot be tricked into adding extra calendar lines', async () => {
    const text = await (await send({ title: 'Hi\r\nATTENDEE:x', date: '2026-12-31' })).text()
    expect(text).not.toMatch(/^ATTENDEE/m)
  })
  it('keeps every line within the length limit', async () => {
    const text = await (await send({ title: 'नमस्ते '.repeat(30), date: '2026-12-31' })).text()
    expect(text.split('\r\n').every((line) => Buffer.byteLength(line) <= 75)).toBe(true)
  })
  it('rejects a missing title or a wrong date', async () => {
    expect((await send({ title: '', date: '2026-12-31' })).status).toBe(400)
    expect((await send({ title: 'Hi', date: '2026-02-31' })).status).toBe(400)
  })
})
