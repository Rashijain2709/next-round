'use client'

import { useDraggable } from '@dnd-kit/core'
import Link from 'next/link'
import { daysBetween, showDate, today } from '@/lib/dates'
import { stageDate, type Job, type Stage } from '@/lib/jobs'
import StageSelect from './StageSelect'

function daysAgo(date: string) {
  const days = Math.max(0, daysBetween(date, today()))
  return days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`
}

export function CardBody({ job }: { job: Job }) {
  const due = job.followUp && job.followUp <= today() && job.stage !== 'closed'
  return (
    <>
      <Link href={`/jobs/${job.id}`} draggable={false} className="block rounded-sm leading-snug font-bold underline-offset-3 hover:underline">
        {job.role}
      </Link>
      <p className="text-soft">{job.company}</p>
      {(job.location || job.salary) && <p className="mt-2 text-sm">{[job.location, job.salary].filter(Boolean).join(', ')}</p>}
      <p className="mt-1 text-sm text-soft">Moved here {daysAgo(stageDate(job))}</p>
      {job.followUp && job.stage !== 'closed' && (
        <p className={`mt-2 w-fit rounded-md px-2 py-0.5 text-sm font-semibold ${due ? 'bg-sun' : 'bg-paper'}`}>Follow up {showDate(job.followUp)}</p>
      )}
    </>
  )
}

export default function JobCard({ job, onMove }: { job: Job; onMove: (stage: Stage) => void }) {
  // Dragging is for the mouse and touch. The Stage list does the same job for the keyboard.
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: job.id })
  return (
    <li
      ref={setNodeRef}
      {...listeners}
      className={`cursor-grab touch-manipulation rounded-lg border border-line bg-white p-3.5 select-none hover:border-soft ${isDragging ? 'opacity-35' : ''}`}
    >
      <CardBody job={job} />
      <StageSelect stage={job.stage} label={`Stage for ${job.role} at ${job.company}`} onChange={onMove} className="mt-3 min-h-9 py-1 text-sm" />
    </li>
  )
}
