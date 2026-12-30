import type { NextRequest } from 'next/server'
import { calendarFile } from '@/lib/calendar'
import { isDate } from '@/lib/dates'

// POST keeps the company name out of the address, so it is not saved in server logs.
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null)
  const title = form?.get('title')
  const date = form?.get('date')

  if (typeof title !== 'string' || !title.trim() || title.length > 300 || !isDate(date)) {
    return Response.json({ error: 'Send a title and a date like 2026-12-31.' }, { status: 400 })
  }

  return new Response(calendarFile(title.trim(), date), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="follow-up.ics"',
      'Cache-Control': 'no-store',
    },
  })
}
