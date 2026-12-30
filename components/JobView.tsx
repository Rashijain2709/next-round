'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { showDate } from '@/lib/dates'
import { isWebLink, STAGE_NAMES } from '@/lib/jobs'
import { deleteJob, editJob, setStage, useStore } from '@/lib/store'
import JobForm from './JobForm'
import StageSelect from './StageSelect'

export default function JobView({ id }: { id: string }) {
  const store = useStore()
  const router = useRouter()
  const [editing, setEditing] = useState(false)

  if (!store) return <p className="py-20 text-center text-soft">Loading this job…</p>

  const job = store.jobs.find((item) => item.id === id)
  if (!job) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-3xl font-bold">This job is not on your board</h1>
        <p className="mt-2 mb-6 text-soft">It was deleted, or it was saved in a different browser.</p>
        <Link href="/" className="btn-main">Go to the board</Link>
      </div>
    )
  }

  const facts = [['Location', job.location], ['Salary', job.salary], ['Follow up', job.followUp && showDate(job.followUp, true)]].filter(([, value]) => value)

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="font-semibold text-pine underline underline-offset-3">Back to the board</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{job.role}</h1>
      <p className="mt-1 text-xl text-soft">{job.company}</p>

      <div className="mt-6 grid items-start gap-5 md:grid-cols-[1fr_18rem]">
        <section className="panel" aria-label="Job details">
          {editing ? (
            <JobForm start={job} onCancel={() => setEditing(false)} onSave={(details) => { editJob(id, details); setEditing(false) }} />
          ) : (
            <>
              {facts.length > 0 && (
                <dl className="mb-5 flex flex-wrap gap-x-10 gap-y-3">
                  {facts.map(([name, value]) => <div key={name}><dt className="text-sm text-soft">{name}</dt><dd className="font-semibold">{value}</dd></div>)}
                </dl>
              )}
              <h2 className="font-bold">Notes</h2>
              <p className="mt-1 mb-6 break-words whitespace-pre-line">{job.notes || <span className="text-soft">No notes yet. Add what you talked about, who you met, and what to prepare.</span>}</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn-main" onClick={() => setEditing(true)}>Edit</button>
                {isWebLink(job.link) && <a className="btn-plain" href={job.link} target="_blank" rel="noreferrer">Open job post</a>}
                {job.followUp && (
                  <form method="post" action="/api/reminder">
                    <input type="hidden" name="title" value={`Follow up with ${job.company}`} />
                    <input type="hidden" name="date" value={job.followUp} />
                    <button type="submit" className="btn-plain">Add reminder to calendar</button>
                  </form>
                )}
                <button type="button" className="btn text-alert hover:bg-alert/10" onClick={() => { deleteJob(id); router.push('/') }}>Delete</button>
              </div>
            </>
          )}
        </section>

        <aside className="panel">
          <h2 className="font-bold">Stage</h2>
          <StageSelect stage={job.stage} label="Stage" onChange={(stage) => setStage(id, stage)} />
          <h2 className="mt-6 mb-2 font-bold">History</h2>
          <ol className="space-y-2">
            {job.history.map((step) => (
              <li key={step.stage} className="flex justify-between gap-3"><span>{STAGE_NAMES[step.stage]}</span><span className="text-soft">{showDate(step.date, true)}</span></li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  )
}
