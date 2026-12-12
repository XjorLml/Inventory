'use client'

import { usePathname } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import UserButton from '@/components/UserButton'

// Pages that bring their own full-width layout instead of the app column
const FULL_BLEED = ['/welcome']

export default function AppShell({ children }) {
  const pathname = usePathname()

  if (FULL_BLEED.includes(pathname)) return children

  return (
    <>
      {/* Top header */}
      <header className="sticky top-0 z-40 border-b bg-card/95 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur supports-[backdrop-filter]:bg-card/85">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <h1 className="text-lg font-bold">📦 Inventory</h1>
          <UserButton />
        </div>
      </header>

      {/* Page content */}
      <main className="px-4 py-5 pb-24 max-w-lg mx-auto">{children}</main>

      {/* Bottom navigation */}
      <BottomNav />
    </>
  )
}
