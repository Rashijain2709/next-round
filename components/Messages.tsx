'use client'

import { useEffect } from 'react'
import { forgetDeleted, undoDelete, useStore } from '@/lib/store'

/** The Undo message after a delete, and a warning if the browser cannot save. */
export default function Messages() {
  const store = useStore()
  const deleted = store?.deleted

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(forgetDeleted, 8000)
    return () => clearTimeout(timer)
  }, [deleted])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex flex-col items-center gap-2">
      {store?.saveFailed && (
        <p className="rounded-lg bg-alert px-4 py-3 font-semibold text-white">This browser could not save your last change. Its storage may be full or turned off.</p>
      )}
      {deleted && (
        <p className="pointer-events-auto flex items-center gap-4 rounded-lg bg-ink py-2 pr-2 pl-4 text-white shadow-lg">
          {deleted.job.company} deleted
          <button type="button" onClick={undoDelete} className="min-h-10 rounded-md bg-white/15 px-4 font-semibold hover:bg-white/25">Undo</button>
        </p>
      )}
    </div>
  )
}
