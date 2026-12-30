import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StageSelect from '@/components/StageSelect'

const setup = async () => {
  const onChange = vi.fn()
  render(<StageSelect stage="interview" label="Stage" onChange={onChange} />)
  await userEvent.click(screen.getByRole('combobox', { name: 'Stage' }))
  return onChange
}

describe('StageSelect', () => {
  it('finds a stage by typing and chooses it with Enter', async () => {
    const onChange = await setup()
    await userEvent.keyboard('off')
    expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual(['Offer'])
    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith('offer')
    expect(screen.queryByRole('listbox')).toBeNull()
  })
  it('moves with the arrow keys from the current stage', async () => {
    const onChange = await setup()
    await userEvent.keyboard('{ArrowUp}{Enter}')
    expect(onChange).toHaveBeenCalledWith('applied')
  })
  it('says when nothing matches, and Escape changes nothing', async () => {
    const onChange = await setup()
    await userEvent.keyboard('xyz')
    expect(screen.getByText('No stage found')).toBeVisible()
    await userEvent.keyboard('{Enter}{Escape}')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('combobox')).toHaveFocus()
    expect(screen.getByRole('combobox')).toHaveValue('Interview')
  })
})
