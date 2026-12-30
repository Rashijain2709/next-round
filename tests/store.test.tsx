import { act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_DETAILS } from '@/lib/jobs'

const KEY = 'next-round:jobs'
const details = { ...EMPTY_DETAILS, company: ' Acme ', role: 'Developer' }

// Each test gets a fresh copy of the store, like a new visit.
async function openStore() {
  vi.resetModules()
  const store = await import('@/lib/store')
  const { renderHook: hook } = await import('@testing-library/react')
  const { result } = hook(() => store.useStore())
  return { ...store, jobs: () => result.current!.jobs, state: () => result.current! }
}

beforeEach(() => localStorage.clear())

describe('store', () => {
  it('starts with examples, and removing them keeps your own jobs', async () => {
    const store = await openStore()
    expect(store.jobs()).toHaveLength(10)
    act(() => store.addJob(details, 'applied', '2026-01-05'))
    act(() => store.removeSamples())
    expect(store.jobs().map((job) => job.company)).toEqual(['Acme'])
  })
  it('keeps jobs for the next visit', async () => {
    const first = await openStore()
    act(() => first.removeSamples())
    act(() => first.addJob(details, 'saved', '2026-01-05'))
    const second = await openStore()
    expect(second.jobs()).toHaveLength(1)
  })
  it('puts a deleted job back in the same place', async () => {
    const store = await openStore()
    const before = store.jobs().map((job) => job.id)
    act(() => store.deleteJob(before[3]))
    expect(store.jobs()).toHaveLength(9)
    act(() => store.undoDelete())
    expect(store.jobs().map((job) => job.id)).toEqual(before)
  })
  it('ignores damaged saved data', async () => {
    localStorage.setItem(KEY, '[{"id":"1"}, null]')
    expect((await openStore()).jobs()).toEqual([])
  })
  it('says so when the browser cannot save', async () => {
    const store = await openStore()
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full') })
    act(() => store.addJob(details, 'saved', '2026-01-05'))
    full.mockRestore()
    expect(store.state().saveFailed).toBe(true)
    expect(store.jobs()).toHaveLength(11)
  })
})
