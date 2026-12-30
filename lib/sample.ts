import { addDays } from './dates'
import { EMPTY_DETAILS, type Job, type JobDetails, type Stage } from './jobs'

type Step = [stage: Stage, daysAgo: number]

/** Example jobs with invented companies, dated around today so the board always looks current. */
export function sampleJobs(today: string): Job[] {
  const job = (id: string, details: Partial<JobDetails>, steps: Step[], followUpIn?: number): Job => ({
    ...EMPTY_DETAILS,
    ...details,
    id: `sample-${id}`,
    sample: true,
    followUp: followUpIn === undefined ? '' : addDays(today, followUpIn),
    stage: steps[steps.length - 1][0],
    history: steps.map(([stage, daysAgo]) => ({ stage, date: addDays(today, -daysAgo) })),
  })

  return [
    job('1', { company: 'Kavya Health', role: 'React Developer', location: 'Pune', salary: '9 to 12 LPA', notes: 'Needs React Query. Update my resume before applying.' }, [['saved', 1]], 1),
    job('2', { company: 'Tidewater Labs', role: 'Frontend Engineer', location: 'Remote', salary: '14 LPA' }, [['saved', 3]]),
    job('3', { company: 'Nimbus Pay', role: 'Frontend Developer', location: 'Mumbai', salary: '12 to 15 LPA', notes: 'Payments team. Meera from HR said she would reply this week.' }, [['saved', 10], ['applied', 8]], 0),
    job('4', { company: 'Bluebrick Homes', role: 'UI Developer', location: 'Navi Mumbai' }, [['applied', 4]], 3),
    job('5', { company: 'Orbit Learning', role: 'React Developer', location: 'Bengaluru', salary: '11 LPA' }, [['applied', 15]]),
    job('6', { company: 'Saffron Studio', role: 'Frontend Developer', location: 'Mumbai', salary: '10 to 13 LPA', notes: 'Round 2 is a live task: build a small table with sorting.' }, [['applied', 20], ['interview', 6]], 2),
    job('7', { company: 'Quickcart', role: 'Next.js Developer', location: 'Remote', salary: '13 LPA' }, [['applied', 24], ['interview', 12]], -1),
    job('8', { company: 'Greenleaf Foods', role: 'Frontend Developer', location: 'Thane', salary: '12 LPA', notes: 'Offer letter received. Ask about the joining date.' }, [['applied', 38], ['interview', 27], ['offer', 5]], 1),
    job('9', { company: 'Harbour Travel', role: 'Web Developer', location: 'Mumbai' }, [['applied', 45], ['interview', 36], ['closed', 28]]),
    job('10', { company: 'Pixel & Paper', role: 'UI Engineer', location: 'Hyderabad' }, [['applied', 50], ['closed', 33]]),
  ]
}
