import type { Metadata, Viewport } from 'next'
import { Hanken_Grotesk } from 'next/font/google'
import Header from '@/components/Header'
import Messages from '@/components/Messages'
import './globals.css'

const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken' })

export const metadata: Metadata = {
  title: { default: 'Next Round, a job application tracker', template: '%s | Next Round' },
  description: 'Keep every job application in one place, from saved to offer. Free, with no sign-up.',
}

export const viewport: Viewport = { themeColor: '#0d4f3c' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-[96rem] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        <footer className="mx-auto w-full max-w-[96rem] px-4 pb-8 text-sm text-soft sm:px-6 lg:px-8">
          Your jobs are saved only in this browser. Made by{' '}
          <a className="font-semibold text-ink underline underline-offset-3" href="https://rashi-jain-portfolio.vercel.app/">Rashi Jain</a>
        </footer>
        <Messages />
      </body>
    </html>
  )
}
