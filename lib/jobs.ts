import { addDays, daysBetween, isDate, weekStart } from './dates'

// The order matters: a job normally moves from left to right.
export const STAGES = ['saved', 'applied', 'interview', 'offer', 'closed'] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_NAMES: Record<Stage, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  closed: 'Closed',
}

export type Job = {
  id: string
  company: string
  role: string
  location: string
  salary: string
  link: string
  notes: string
  followUp: string // "YYYY-MM-DD", or "" when there is no reminder
  stage: Stage
  history: { stage: Stage; date: string }[] // every stage the job reached, oldest first
  sample?: boolean // true for the example jobs a new visitor sees
}

export type JobDetails = Pick<Job, 'company' | 'role' | 'location' | 'salary' | 'link' | 'notes' | 'followUp'>

export const EMPTY_DETAILS: JobDetails = { company: '', role: '', location: '', salary: '', link: '', notes: '', followUp: '' }

// ---------- Checking a form ----------

export type Errors = Partial<Record<keyof JobDetails, string>>

export function checkDetails(details: JobDetails): Errors {
  const errors: Errors = {}
  if (!details.company.trim()) errors.company = 'Enter the company name.'
  if (!details.role.trim()) errors.role = 'Enter the job title.'
  if (details.link.trim() && !isWebLink(details.link)) errors.link = 'Enter a full link that starts with https://'
  if (details.followUp && !isDate(details.followUp)) errors.followUp = 'Choose a date from the calendar.'
  return errors
}

/** Only http and https, so a saved link can never run code. */
export function isWebLink(text: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(text.trim()).protocol)
  } catch {
    return false
  }
}

export function tidyDetails(details: JobDetails): JobDetails {
  return Object.fromEntries(Object.entries(details).map(([key, value]) => [key, value.trim()])) as JobDetails
}

// ---------- Moving a job ----------

const place = (stage: Stage) => STAGES.indexOf(stage)

/**
 * Moves a job and keeps its history honest. Moving forward adds a step.
 * Moving back is treated as fixing a mistake, so the later steps are removed.
 */
export function moveJob(job: Job, stage: Stage, date: string): Job {
  if (job.stage === stage) return job
  const reached = job.history.findIndex((step) => step.stage === stage)
  const history =
    reached >= 0
      ? job.history.slice(0, reached + 1)
      : [...job.history.filter((step) => place(step.stage) < place(stage)), { stage, date }]
  return { ...job, stage, history }
}

/** The day a job reached its current stage. */
export const stageDate = (job: Job) => job.history[job.history.length - 1].date

// ---------- Finding jobs ----------

export function searchJobs(jobs: Job[], text: string): Job[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  return jobs.filter((job) => {
    const all = [job.company, job.role, job.location, job.notes].join(' ').toLowerCase()
    return words.every((word) => all.includes(word))
  })
}

/** Reminders for today and earlier, oldest first. Closed jobs need no follow-up. */
export function dueJobs(jobs: Job[], date: string): Job[] {
  return jobs
    .filter((job) => job.followUp && job.followUp <= date && job.stage !== 'closed')
    .sort((a, b) => a.followUp.localeCompare(b.followUp))
}

// ---------- Numbers for the stats page ----------

/** The day the job was applied for. An interview or offer also counts, if "Applied" was skipped. */
export function appliedDate(job: Job): string | undefined {
  return job.history.find((step) => ['applied', 'interview', 'offer'].includes(step.stage))?.date
}

const reachedInterview = (job: Job) => job.history.find((step) => step.stage === 'interview' || step.stage === 'offer')

export function getStats(jobs: Job[], date: string, weekCount = 8) {
  const applied = jobs.filter(appliedDate)
  const interviewed = applied.filter(reachedInterview)
  const offers = applied.filter((job) => job.history.some((step) => step.stage === 'offer'))

  const waits = interviewed.map((job) => daysBetween(appliedDate(job)!, reachedInterview(job)!.date))
  const averageWait = waits.length ? Math.round(waits.reduce((sum, days) => sum + days, 0) / waits.length) : null

  const thisWeek = weekStart(date)
  const weeks = Array.from({ length: weekCount }, (_, i) => {
    const start = addDays(thisWeek, (i - weekCount + 1) * 7)
    return { start, count: applied.filter((job) => weekStart(appliedDate(job)!) === start).length }
  })

  return {
    applied: applied.length,
    interviews: interviewed.length,
    offers: offers.length,
    interviewRate: applied.length ? Math.round((interviewed.length / applied.length) * 100) : null,
    averageWait,
    weeks,
  }
}

// ---------- Saving to a file ----------

function csvCell(value: string): string {
  // Excel runs text that starts with these as a formula, so make it plain text.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export function toCsv(jobs: Job[]): string {
  const rows = jobs.map((job) => [
    job.company, job.role, job.location, job.salary, STAGE_NAMES[job.stage], appliedDate(job) ?? '', job.followUp, job.link, job.notes,
  ])
  const header = ['Company', 'Job title', 'Location', 'Salary', 'Stage', 'Applied on', 'Follow up on', 'Link', 'Notes']
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

// ---------- Reading saved jobs ----------

/** Checks that something read from the browser really is a job. */
export function isJob(value: unknown): value is Job {
  if (typeof value !== 'object' || value === null) return false
  const job = value as Record<string, unknown>
  const isStage = (stage: unknown) => STAGES.includes(stage as Stage)
  return (
    ['id', 'company', 'role', 'location', 'salary', 'link', 'notes', 'followUp'].every((key) => typeof job[key] === 'string') &&
    isStage(job.stage) &&
    Array.isArray(job.history) &&
    job.history.length > 0 &&
    job.history.every((step) => isStage(step?.stage) && isDate(step?.date))
  )
}
