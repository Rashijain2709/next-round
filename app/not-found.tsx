import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold">This page does not exist</h1>
      <p className="mt-2 mb-6 text-soft">The link may be old or typed wrongly.</p>
      <Link href="/" className="btn-main">Go to the board</Link>
    </div>
  )
}
