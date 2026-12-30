'use client'

import Link from 'next/link'
import { showDate, today } from '@/lib/dates'
import { getStats } from '@/lib/jobs'
import { useStore } from '@/lib/store'

const jobsText = (count: number) => `${count} ${count === 1 ? 'job' : 'jobs'}`

export default function Stats() {
  const store = useStore()
  if (!store) return <p className="py-20 text-center text-soft">Loading your numbers…</p>

  const { applied, interviews, offers, interviewRate, averageWait, weeks } = getStats(store.jobs, today())

  if (!applied) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-3xl font-bold">No applications yet</h1>
        <p className="mt-2 mb-6 text-soft">Move a job to Applied, and your numbers will show here.</p>
        <Link href="/" className="btn-main">Go to the board</Link>
      </div>
    )
  }

  const steps = [
    { name: 'Applied', count: applied, colour: 'bg-applied' },
    { name: 'Got an interview', count: interviews, colour: 'bg-interview' },
    { name: 'Got an offer', count: offers, colour: 'bg-offer' },
  ]
  const most = Math.max(...weeks.map((week) => week.count), 1)

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl font-extrabold tracking-tight">How it is going</h1>
      <p className="mt-2 max-w-prose text-lg">
        You get an interview from <strong>{interviewRate}%</strong> of your applications
        {averageWait !== null && <>, about <strong>{averageWait} {averageWait === 1 ? 'day' : 'days'}</strong> after you apply</>}.
      </p>

      <section className="panel mt-6" aria-labelledby="steps-title">
        <h2 id="steps-title" className="mb-4 text-xl font-bold">From application to offer</h2>
        <ul className="space-y-4">
          {steps.map(({ name, count, colour }) => (
            <li key={name}>
              <div className="mb-1 flex justify-between font-semibold"><span>{name}</span><span>{count}</span></div>
              <div className="h-7 rounded-md bg-paper"><div className={`h-full rounded-md ${colour}`} style={{ width: `${(count / applied) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel mt-5" aria-labelledby="weeks-title">
        <h2 id="weeks-title" className="text-xl font-bold">Applications each week</h2>
        <p className="mb-4 text-soft">The date is the Monday of that week.</p>
        <ol className="flex h-52 items-end gap-2 sm:gap-4">
          {weeks.map(({ start, count }) => (
            <li key={start} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end" aria-label={`Week of ${showDate(start)}: ${jobsText(count)}`}>
              <span aria-hidden="true" className="font-semibold">{count || ''}</span>
              <span aria-hidden="true" className="mt-1 w-full max-w-16 rounded-t-md bg-pine" style={{ height: count ? `${(count / most) * 70}%` : '2px' }} />
              <span aria-hidden="true" className="mt-2 text-center text-xs leading-tight text-soft sm:text-sm">{showDate(start)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
