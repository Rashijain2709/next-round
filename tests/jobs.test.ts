import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, isDate, weekStart } from '@/lib/dates'
import { checkDetails, dueJobs, EMPTY_DETAILS, getStats, isJob, moveJob, searchJobs, toCsv, type Job } from '@/lib/jobs'
import { sampleJobs } from '@/lib/sample'

const make = (change: Partial<Job> = {}): Job => ({
  ...EMPTY_DETAILS, id: '1', company: 'Acme', role: 'Developer', stage: 'applied', history: [{ stage: 'applied', date: '2026-01-05' }], ...change,
})

describe('dates', () => {
  it('rejects days that do not exist', () => {
    expect(isDate('2026-02-28')).toBe(true)
    expect(isDate('2026-02-31')).toBe(false)
    expect(isDate('tomorrow')).toBe(false)
  })
  it('counts across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-02-27', '2026-03-02')).toBe(3)
  })
  it('starts the week on Monday', () => {
    expect(weekStart('2026-12-30')).toBe('2026-12-28')
    expect(weekStart('2026-12-28')).toBe('2026-12-28')
    expect(weekStart('2027-01-03')).toBe('2026-12-28')
  })
})

describe('checkDetails', () => {
  it('needs a company and a job title', () => {
    expect(Object.keys(checkDetails({ ...EMPTY_DETAILS, company: '  ' }))).toEqual(['company', 'role'])
  })
  it('only accepts web links', () => {
    const link = (value: string) => checkDetails({ ...EMPTY_DETAILS, company: 'A', role: 'B', link: value }).link
    expect(link('https://example.com/job')).toBeUndefined()
    expect(link('javascript:alert(1)')).toBeDefined()
    expect(link('example.com')).toBeDefined()
  })
})

describe('moveJob', () => {
  it('adds a step when a job moves forward', () => {
    const job = moveJob(make(), 'interview', '2026-01-12')
    expect(job.stage).toBe('interview')
    expect(job.history).toEqual([{ stage: 'applied', date: '2026-01-05' }, { stage: 'interview', date: '2026-01-12' }])
  })
  it('removes later steps when a job moves back, and keeps the first date', () => {
    const job = moveJob(moveJob(make(), 'interview', '2026-01-12'), 'applied', '2026-01-13')
    expect(job.history).toEqual([{ stage: 'applied', date: '2026-01-05' }])
  })
  it('can reopen a closed job', () => {
    const closed = moveJob(make(), 'closed', '2026-01-20')
    expect(moveJob(closed, 'offer', '2026-01-25').history.map((step) => step.stage)).toEqual(['applied', 'offer'])
  })
  it('does nothing when the stage is the same', () => {
    const job = make()
    expect(moveJob(job, 'applied', '2026-01-12')).toBe(job)
  })
})

describe('finding jobs', () => {
  it('matches every word, in any field', () => {
    const jobs = [make({ location: 'Mumbai' }), make({ id: '2', location: 'Pune' })]
    expect(searchJobs(jobs, 'acme MUMBAI').map((job) => job.id)).toEqual(['1'])
    expect(searchJobs(jobs, '  ')).toHaveLength(2)
  })
  it('lists due reminders, oldest first, without closed jobs', () => {
    const jobs = [
      make({ id: 'today', followUp: '2026-01-10' }),
      make({ id: 'late', followUp: '2026-01-02' }),
      make({ id: 'later', followUp: '2026-01-11' }),
      make({ id: 'closed', followUp: '2026-01-01', stage: 'closed' }),
    ]
    expect(dueJobs(jobs, '2026-01-10').map((job) => job.id)).toEqual(['late', 'today'])
  })
})

describe('getStats', () => {
  it('counts what each job reached, even after it closed', () => {
    const jobs = [
      make({ stage: 'saved', history: [{ stage: 'saved', date: '2026-01-05' }] }),
      make(),
      make({ stage: 'closed', history: [{ stage: 'applied', date: '2026-01-01' }, { stage: 'interview', date: '2026-01-11' }, { stage: 'closed', date: '2026-01-15' }] }),
      make({ stage: 'offer', history: [{ stage: 'applied', date: '2026-01-06' }, { stage: 'interview', date: '2026-01-10' }, { stage: 'offer', date: '2026-01-12' }] }),
    ]
    const stats = getStats(jobs, '2026-01-14')
    expect(stats).toMatchObject({ applied: 3, interviews: 2, offers: 1, interviewRate: 67, averageWait: 7 })
    expect(stats.weeks).toHaveLength(8)
    expect(stats.weeks.at(-1)).toEqual({ start: '2026-01-12', count: 0 })
    expect(stats.weeks.at(-2)).toEqual({ start: '2026-01-05', count: 2 })
  })
  it('has no rate before the first application', () => {
    expect(getStats([], '2026-01-14')).toMatchObject({ applied: 0, interviewRate: null, averageWait: null })
  })
})

describe('toCsv', () => {
  it('escapes quotes and stops formulas', () => {
    const csv = toCsv([make({ company: 'The "Best"', notes: '=HYPERLINK("x")' })])
    expect(csv).toContain('"The ""Best"""')
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`)
  })
})

describe('saved data', () => {
  it('accepts the example jobs and rejects broken ones', () => {
    expect(sampleJobs('2026-12-30').every(isJob)).toBe(true)
    expect(isJob({ ...make(), stage: 'hired' })).toBe(false)
    expect(isJob({ ...make(), history: [] })).toBe(false)
    expect(isJob(null)).toBe(false)
  })
})
