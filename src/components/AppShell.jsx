'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import UserButton from '@/components/UserButton'
import Logo from '@/components/brand/Logo'

// Pages that bring their own full-screen layout instead of the app column
const FULL_BLEED = ['/welcome', '/login', '/auth/callback']

export default function AppShell({ children }) {
  const pathname = usePathname()

  if (FULL_BLEED.includes(pathname)) return children

  return (
    <>
      {/* Top header */}
      <header className="sticky top-0 z-40 border-b bg-card/95 px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur supports-[backdrop-filter]:bg-card/85">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="-mx-1.5 flex min-h-11 items-center rounded-xl px-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Logo />
          </Link>
          <UserButton />
        </div>
      </header>

      {/* Page content */}
      {/* Bottom padding clears the floating nav (see --nav-space in globals.css) */}
      <main className="mx-auto max-w-lg px-4 pt-5 pb-[var(--nav-space)]">{children}</main>

      {/* Bottom navigation */}
      <BottomNav />
    </>
  )
}
