'use client'

import { useId, useRef, useState } from 'react'
import { isDate, today } from '@/lib/dates'
import { checkDetails, EMPTY_DETAILS, type Errors, type JobDetails, type Stage } from '@/lib/jobs'
import DatePicker from './DatePicker'
import StageSelect from './StageSelect'

type Props = {
  start?: JobDetails // leave out for a new job
  onSave: (details: JobDetails, stage: Stage, date: string) => void
  onCancel?: () => void
}

type FieldProps = {
  name: keyof JobDetails
  label: string
  required?: boolean
  type?: string
  placeholder?: string
  maxLength?: number
}

export default function JobForm({ start, onSave, onCancel }: Props) {
  const isNew = !start
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const [details, setDetails] = useState<JobDetails>(start ?? EMPTY_DETAILS)
  const [stage, setStage] = useState<Stage>('saved')
  const [date, setDate] = useState(today)
  const [errors, setErrors] = useState<Errors & { date?: string }>({})

  const change = (name: keyof JobDetails, value: string) => {
    setDetails((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: undefined }))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const found: Errors & { date?: string } = checkDetails(details)
    if (isNew && (!isDate(date) || date > today())) found.date = 'Choose today or an earlier date.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
    else onSave(details, stage, date)
  }

  const errorText = (name: keyof typeof errors) =>
    errors[name] && <span id={`${id}-${name}`} className="mt-1 block text-sm font-semibold text-alert">{errors[name]}</span>

  const field = ({ name, label, required, type = 'text', placeholder, maxLength = 120 }: FieldProps) => (
    <label className="block font-semibold">
      {label}{required && <span className="text-alert"> *</span>}
      <input
        className="field font-normal"
        name={name}
        type={type}
        autoFocus={isNew && name === 'company'}
        placeholder={placeholder}
        maxLength={maxLength}
        value={details[name]}
        onChange={(event) => change(name, event.target.value)}
        aria-required={required}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${id}-${name}` : undefined}
      />
      {errorText(name)}
    </label>
  )

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {field({ name: 'company', label: 'Company', required: true })}
      {field({ name: 'role', label: 'Job title', required: true })}
      {field({ name: 'location', label: 'Location', placeholder: 'Mumbai or Remote' })}
      {field({ name: 'salary', label: 'Salary', placeholder: '10 to 12 LPA' })}
      {isNew && (
        <>
          <div className="font-semibold">
            Stage
            <StageSelect stage={stage} label="Stage" onChange={setStage} className="min-h-11 border border-soft/50 bg-white text-base" />
          </div>
          <div className="font-semibold">
            Date it reached this stage
            <DatePicker
              name="date"
              label="Date it reached this stage"
              value={date}
              max={today()}
              onChange={(value) => { setDate(value); setErrors((old) => ({ ...old, date: undefined })) }}
              error={errors.date && `${id}-date`}
            />
            {errorText('date')}
          </div>
        </>
      )}
      {field({ name: 'link', label: 'Link to the job post', type: 'url', placeholder: 'https://', maxLength: 2000 })}
      <div className="font-semibold">
        Remind me to follow up on
        <DatePicker
          name="followUp"
          label="Remind me to follow up on"
          value={details.followUp}
          onChange={(value) => change('followUp', value)}
          clearable
          error={errors.followUp && `${id}-followUp`}
        />
        {errorText('followUp')}
      </div>
      <label className="block font-semibold sm:col-span-2">
        Notes
        <textarea className="field font-normal" name="notes" rows={4} maxLength={4000} value={details.notes} onChange={(event) => change('notes', event.target.value)} />
      </label>
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" className="btn-main">{isNew ? 'Add job' : 'Save changes'}</button>
        {onCancel && <button type="button" className="btn-plain" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}
