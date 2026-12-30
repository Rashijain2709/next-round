'use client'

import { useRef, useState } from 'react'
import { addJob } from '@/lib/store'
import JobForm from './JobForm'

export default function AddJob() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [formKey, setFormKey] = useState(0) // a new key gives an empty form each time

  const open = () => {
    setFormKey((key) => key + 1)
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" className="btn-main" onClick={open}>Add job</button>
      <dialog ref={dialog} aria-labelledby="add-title" className="m-auto w-[min(44rem,calc(100%-2rem))] rounded-xl bg-paper p-5 text-ink sm:p-7">
        <h2 id="add-title" className="mb-5 text-2xl font-bold">Add a job</h2>
        <JobForm key={formKey} onCancel={close} onSave={(details, stage, date) => { addJob(details, stage, date); close() }} />
      </dialog>
    </>
  )
}
