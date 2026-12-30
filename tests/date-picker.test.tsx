import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DatePicker from '@/components/DatePicker'
import { addMonths, calendarDays } from '@/lib/dates'

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))

const setup = async () => {
  const onChange = vi.fn()
  render(<DatePicker name="date" label="Date" value="2026-03-10" max="2026-03-20" onChange={onChange} clearable />)
  await click('Date: 10 Mar 2026')
  return onChange
}

describe('DatePicker', () => {
  it('saves the chosen day only after Done', async () => {
    const onChange = await setup()
    await click('15 Mar 2026')
    expect(onChange).not.toHaveBeenCalled()
    await click('Done')
    expect(onChange).toHaveBeenCalledWith('2026-03-15')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('does not allow days after the limit', async () => {
    await setup()
    expect(screen.getByRole('button', { name: '20 Mar 2026' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '21 Mar 2026' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })
  it('goes to another year and month', async () => {
    const onChange = await setup()
    await click('2026')
    await click('2025')
    await click('Aug')
    await click('4 Aug 2025')
    await click('Done')
    expect(onChange).toHaveBeenCalledWith('2025-08-04')
  })
  it('clears the date, and Escape changes nothing', async () => {
    const onChange = await setup()
    await userEvent.keyboard('{Escape}')
    expect(onChange).not.toHaveBeenCalled()
    await click('Date: 10 Mar 2026')
    await click('Clear')
    expect(onChange).toHaveBeenCalledWith('')
  })
})

describe('calendar pages', () => {
  it('are full weeks from Sunday', () => {
    expect(calendarDays('2026-12-01')).toHaveLength(35)
    expect(calendarDays('2026-12-01')[0]).toBe('2026-11-29')
    expect(calendarDays('2026-02-01')).toHaveLength(28)
  })
  it('move across the end of a year', () => {
    expect(addMonths('2026-12-01', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-01', -1)).toBe('2025-12-01')
  })
})
