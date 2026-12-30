'use client'

import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { useState } from 'react'
import { today } from '@/lib/dates'
import { searchJobs, STAGE_NAMES, STAGES, toCsv, type Job, type Stage } from '@/lib/jobs'
import { removeSamples, setStage, useStore } from '@/lib/store'
import AddJob from './AddJob'
import JobCard, { CardBody } from './JobCard'
import Reminders from './Reminders'

// Full class names, because Tailwind only finds names that are written out.
const COLOURS: Record<Stage, string> = {
  saved: 'bg-saved', applied: 'bg-applied', interview: 'bg-interview', offer: 'bg-offer', closed: 'bg-closed',
}

function Column({ stage, jobs, searching }: { stage: Stage; jobs: Job[]; searching: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })
  return (
    <section
      ref={setNodeRef}
      aria-labelledby={`stage-${stage}`}
      className={`flex w-[80vw] max-w-80 shrink-0 snap-start flex-col rounded-xl p-2.5 transition-colors lg:w-auto lg:max-w-none lg:shrink ${isOver ? 'bg-pine/20' : 'bg-pine/7'}`}
    >
      <h2 id={`stage-${stage}`} className="flex items-center gap-2 px-1 pb-3 font-bold">
        <span className={`size-3 rounded-full ${COLOURS[stage]}`} aria-hidden="true" />
        {STAGE_NAMES[stage]}
        <span className="ml-auto font-semibold text-soft">{jobs.length}</span>
      </h2>
      <ul className="flex min-h-24 flex-1 flex-col gap-2.5">
        {jobs.map((job) => <JobCard key={job.id} job={job} onMove={(next) => setStage(job.id, next)} />)}
        {jobs.length === 0 && <li className="px-1 text-sm text-soft">{searching ? 'No match here' : 'Drop a job here'}</li>}
      </ul>
    </section>
  )
}

function download(jobs: Job[]) {
  // The first character tells Excel that the file is UTF-8.
  const url = URL.createObjectURL(new Blob(['\uFEFF', toCsv(jobs)], { type: 'text/csv;charset=utf-8' }))
  Object.assign(document.createElement('a'), { href: url, download: `my-jobs-${today()}.csv` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function Board() {
  const store = useStore()
  const [search, setSearch] = useState('')
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const sensors = useSensors(
    // A small distance or a short press first, so a click or a scroll is not taken for a drag.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  )

  const jobs = store?.jobs ?? []
  const shown = searchJobs(jobs, search)
  const dragged = jobs.find((job) => job.id === draggedId)

  const dropped = ({ active, over }: DragEndEvent) => {
    setDraggedId(null)
    if (over) setStage(String(active.id), over.id as Stage)
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-extrabold tracking-tight">My applications</h1>
        <input
          type="search"
          aria-label="Search jobs"
          placeholder="Search company, title or city"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="field mt-0 w-full sm:w-72"
        />
        <button type="button" className="btn-plain" onClick={() => download(jobs)} disabled={!jobs.length}>Download as CSV</button>
        <AddJob />
      </div>

      {jobs.some((job) => job.sample) && (
        <p className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-white px-4 py-3">
          These are example jobs, so you can try the board.
          <button type="button" className="min-h-9 font-semibold text-pine underline underline-offset-3" onClick={removeSamples}>Remove examples</button>
        </p>
      )}

      {store && <Reminders jobs={jobs} />}

      {!store ? (
        <p className="py-20 text-center text-soft">Loading your jobs…</p>
      ) : (
        <DndContext id="board" sensors={sensors} onDragStart={({ active }) => setDraggedId(String(active.id))} onDragEnd={dropped} onDragCancel={() => setDraggedId(null)}>
          <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {STAGES.map((stage) => <Column key={stage} stage={stage} searching={Boolean(search.trim())} jobs={shown.filter((job) => job.stage === stage)} />)}
          </div>
          <DragOverlay dropAnimation={null}>
            {dragged && <div className="rotate-2 cursor-grabbing rounded-lg border border-soft bg-white p-3.5 shadow-xl"><CardBody job={dragged} /></div>}
          </DragOverlay>
        </DndContext>
      )}
    </>
  )
}
