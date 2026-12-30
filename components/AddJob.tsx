'use client'

import { useRef, useState } from 'react'
import { addJob } from '@/lib/store'
import JobForm from './JobForm'

export default function AddJob() {
  const dialog = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  const [formKey, setFormKey] = useState(0) // a new key gives an empty form

  const close = () => dialog.current?.close()
  const finish = () => {
    close()
    setFormKey((key) => key + 1)
  }

  const isOutside = (event: React.MouseEvent) => {
    const box = dialog.current!.getBoundingClientRect()
    return event.target === dialog.current && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
  }

  return (
    <>
      <button type="button" className="btn-main" onClick={() => dialog.current?.showModal()}>Add job</button>
      {/* Closing by accident keeps what was typed. Only Cancel and Add job empty the form. */}
      <dialog
        ref={dialog}
        aria-labelledby="add-title"
        // The press must start outside too, so selecting text past the edge does not close it.
        onPointerDown={(event) => { pressedOutside.current = isOutside(event) }}
        onClick={(event) => {
          if (pressedOutside.current && isOutside(event)) close()
          pressedOutside.current = false
        }}
        className="m-auto w-[min(44rem,calc(100%-2rem))] rounded-xl bg-paper p-5 text-ink sm:p-7"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="add-title" className="text-2xl font-bold">Add a job</h2>
          <button type="button" aria-label="Close" onClick={close} className="-mr-2 grid size-11 place-items-center rounded-full text-soft hover:bg-line/60">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2"><path d="m3 3 10 10M13 3 3 13" strokeLinecap="round" /></svg>
          </button>
        </div>
        <JobForm key={formKey} onCancel={finish} onSave={(details, stage, date) => { addJob(details, stage, date); finish() }} />
      </dialog>
    </>
  )
}
