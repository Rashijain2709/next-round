import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import JobForm from '@/components/JobForm'
import { today } from '@/lib/dates'

describe('JobForm', () => {
  it('shows what is missing and moves to the first problem', async () => {
    const onSave = vi.fn()
    render(<JobForm onSave={onSave} />)
    await userEvent.click(screen.getByRole('button', { name: 'Add job' }))
    expect(screen.getByText('Enter the company name.')).toBeVisible()
    expect(screen.getByText('Enter the job title.')).toBeVisible()
    expect(screen.getByLabelText(/Company/)).toHaveFocus()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves a new job with its stage and date', async () => {
    const onSave = vi.fn()
    render(<JobForm onSave={onSave} />)
    await userEvent.type(screen.getByLabelText(/Company/), 'Acme')
    await userEvent.type(screen.getByLabelText(/Job title/), 'Developer')
    await userEvent.click(screen.getByRole('combobox', { name: 'Stage' }))
    await userEvent.click(screen.getByRole('option', { name: 'Applied' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add job' }))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ company: 'Acme', role: 'Developer' }), 'applied', today())
  })
})
