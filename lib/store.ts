'use client'

import { useSyncExternalStore } from 'react'
import { today } from './dates'
import { isJob, moveJob, tidyDetails, type Job, type JobDetails, type Stage } from './jobs'
import { sampleJobs } from './sample'

// Jobs are kept in this browser only. Nothing is sent to a server.
const KEY = 'next-round:jobs'

type State = {
  jobs: Job[]
  deleted: { job: Job; index: number } | null // for the Undo button
  saveFailed: boolean
}

let state: State | null = null
const listeners = new Set<() => void>()

function read(): Job[] {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === null) return sampleJobs(today())
    const list: unknown = JSON.parse(saved)
    return Array.isArray(list) ? list.filter(isJob) : []
  } catch {
    return sampleJobs(today())
  }
}

function getState(): State {
  state ??= { jobs: read(), deleted: null, saveFailed: false }
  return state
}

function setState(change: Partial<State>) {
  let next = { ...getState(), ...change }
  if (change.jobs) {
    try {
      localStorage.setItem(KEY, JSON.stringify(change.jobs))
      next = { ...next, saveFailed: false }
    } catch {
      next = { ...next, saveFailed: true }
    }
  }
  state = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  // Another tab changed the jobs, so read them again.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return
    state = { ...getState(), jobs: read(), deleted: null }
    listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** The saved jobs, or null while the page is still loading on the server. */
export const useStore = () => useSyncExternalStore<State | null>(subscribe, getState, () => null)

const update = (id: string, change: (job: Job) => Job) =>
  setState({ jobs: getState().jobs.map((job) => (job.id === id ? change(job) : job)) })

export function addJob(details: JobDetails, stage: Stage, date: string) {
  const job: Job = { ...tidyDetails(details), id: crypto.randomUUID(), stage, history: [{ stage, date }] }
  setState({ jobs: [job, ...getState().jobs] })
}

// Editing an example job makes it yours, so "Remove examples" keeps it.
export const editJob = (id: string, details: JobDetails) =>
  update(id, (job) => ({ ...job, ...tidyDetails(details), sample: undefined }))

export const setStage = (id: string, stage: Stage) => update(id, (job) => moveJob(job, stage, today()))

export const clearFollowUp = (id: string) => update(id, (job) => ({ ...job, followUp: '' }))

export function deleteJob(id: string) {
  const { jobs } = getState()
  const index = jobs.findIndex((job) => job.id === id)
  if (index < 0) return
  setState({ jobs: jobs.filter((job) => job.id !== id), deleted: { job: jobs[index], index } })
}

export function undoDelete() {
  const { jobs, deleted } = getState()
  if (deleted) setState({ jobs: jobs.toSpliced(deleted.index, 0, deleted.job), deleted: null })
}

export const forgetDeleted = () => setState({ deleted: null })

export const removeSamples = () => setState({ jobs: getState().jobs.filter((job) => !job.sample), deleted: null })
