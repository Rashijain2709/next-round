import Link from 'next/link'
import { daysBetween, today } from '@/lib/dates'
import { dueJobs, type Job } from '@/lib/jobs'
import { clearFollowUp } from '@/lib/store'

export default function Reminders({ jobs }: { jobs: Job[] }) {
  const due = dueJobs(jobs, today())
  if (!due.length) return null
  return (
    <section aria-labelledby="due-title" className="mb-5 rounded-xl bg-sun px-4 py-3">
      <h2 id="due-title" className="font-bold">Follow up now</h2>
      <ul className="sm:flex sm:flex-wrap sm:gap-x-10">
        {due.map((job) => {
          const late = daysBetween(job.followUp, today())
          return (
            <li key={job.id} className="flex flex-wrap items-center gap-x-3">
              <Link href={`/jobs/${job.id}`} className="font-semibold underline underline-offset-3">{job.company}</Link>
              <span>{late === 0 ? 'Due today' : late === 1 ? '1 day late' : `${late} days late`}</span>
              <button type="button" aria-label={`Mark ${job.company} as done`} onClick={() => clearFollowUp(job.id)} className="my-1 ml-auto min-h-9 rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-pine-dark sm:ml-0">
                Done
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
