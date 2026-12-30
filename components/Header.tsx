'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [['/', 'Board'], ['/stats', 'Stats']]

export default function Header() {
  const path = usePathname()
  return (
    <header className="bg-pine text-white">
      <div className="mx-auto flex max-w-[96rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-extrabold tracking-tight">Next Round</Link>
        <nav aria-label="Main" className="flex gap-1">
          {LINKS.map(([href, name]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? 'page' : undefined}
              className="rounded-lg px-4 py-2 font-semibold hover:bg-white/15 aria-[current=page]:bg-white aria-[current=page]:text-pine"
            >
              {name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
