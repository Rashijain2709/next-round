'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { STAGE_NAMES, STAGES, type Stage } from '@/lib/jobs'

type Props = { stage: Stage; label: string; onChange: (stage: Stage) => void; className?: string }

const stop = (event: React.SyntheticEvent) => event.stopPropagation()

function Arrow({ up = false, className = '' }: { up?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`pointer-events-none shrink-0 fill-none stroke-current stroke-2 ${className}`}>
      <path d={up ? 'm3 10.5 5-5 5 5' : 'm3 5.5 5 5 5-5'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A dropdown you can type in. It opens below the box, or above when there is no room. */
export default function StageSelect({ stage, label, onChange, className = 'bg-paper' }: Props) {
  const id = useId()
  const wrapper = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(0) // the row that Enter will choose

  const matches = STAGES.filter((name) => STAGE_NAMES[name].toLowerCase().includes(search.trim().toLowerCase()))

  const show = (typed = '') => {
    setSearch(typed)
    setActive(typed ? 0 : STAGES.indexOf(stage))
    setOpen(true)
  }
  const choose = (next: Stage) => {
    setOpen(false)
    if (next !== stage) onChange(next)
  }

  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      if (!input.current || !list.current) return
      const box = input.current.getBoundingClientRect()
      const screen = document.documentElement.clientHeight
      const height = list.current.offsetHeight + 8
      const above = box.bottom + height > screen && box.top > height
      Object.assign(list.current.style, {
        width: `${box.width}px`,
        left: `${box.left}px`,
        // Fixed to the side nearest the box, so it stays close when a search makes it shorter.
        top: above ? 'auto' : `${box.bottom + 4}px`,
        bottom: above ? `${screen - box.top + 4}px` : 'auto',
      })
    }
    // A popover is drawn above everything, so the board cannot cut it off.
    list.current?.showPopover?.()
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside, true)
    return () => document.removeEventListener('pointerdown', outside, true)
  }, [open])

  const onKeyDown = (event: React.KeyboardEvent) => {
    const { key } = event
    if (!open) {
      const typed = key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
      if (!typed && !['ArrowDown', 'ArrowUp', 'Enter'].includes(key)) return
      event.preventDefault()
      return show(typed ? key.trim() : '')
    }
    if (key === 'Tab') return setOpen(false)
    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(key)) return
    event.preventDefault()
    if (key === 'Escape') setOpen(false)
    else if (key === 'Enter') { if (matches[active]) choose(matches[active]) }
    else if (matches.length) setActive((active + (key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
  }

  return (
    // The card listens for a press to start dragging, so presses here must not reach it.
    <div ref={wrapper} onMouseDown={stop} onTouchStart={stop} className="relative mt-1 text-sm font-normal">
      <input
        ref={input}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open && matches[active] ? `${id}-${matches[active]}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        readOnly={!open}
        value={open ? search : STAGE_NAMES[stage]}
        placeholder={STAGE_NAMES[stage]}
        // On a phone the keyboard would hide the list, and all the stages fit without a search.
        onPointerDown={(event) => { event.currentTarget.inputMode = event.pointerType === 'touch' ? 'none' : 'text' }}
        onClick={() => { if (!open) show(); else if (!search) setOpen(false) }}
        onChange={(event) => { setSearch(event.target.value); setActive(0) }}
        onKeyDown={onKeyDown}
        className={`block min-h-10 w-full rounded-md pr-9 pl-3 select-text placeholder:text-soft pointer-coarse:min-h-11 pointer-coarse:text-base ${open ? 'cursor-text' : 'cursor-pointer'} ${className}`}
      />
      <Arrow className="absolute top-1/2 right-3 size-4 -translate-y-1/2" />

      {open && (
        <div
          ref={list}
          popover="manual"
          onMouseDown={(event) => event.preventDefault()} // keeps the cursor in the box
          className="fixed inset-auto m-0 overflow-hidden rounded-md bg-white p-0 text-sm font-normal text-ink shadow-[0_1px_10px_rgb(0_0_0/0.18)]"
        >
          <div className="flex justify-center py-1.5 text-closed"><Arrow up className="size-3" /></div>
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="border-y border-line/60 bg-paper/40">
            {matches.map((name, index) => (
              <li
                key={name}
                id={`${id}-${name}`}
                role="option"
                aria-selected={name === stage}
                onClick={() => choose(name)}
                onMouseMove={() => setActive(index)}
                className={`flex min-h-8 cursor-pointer items-center px-3 pointer-coarse:min-h-11 ${index === active ? 'bg-line/60' : ''} ${name === stage ? 'font-semibold' : ''}`}
              >
                {STAGE_NAMES[name]}
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p role="status" className="px-3 py-2 text-center text-soft">No stage found</p>}
          <div className="flex justify-center py-1.5 text-closed"><Arrow className="size-3" /></div>
        </div>
      )}
    </div>
  )
}
