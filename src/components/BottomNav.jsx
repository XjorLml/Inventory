'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ShoppingCart, Settings, Bot } from 'lucide-react'

const links = [
  { href: '/',               label: 'Home',     Icon: LayoutDashboard },
  { href: '/shopping-list',  label: 'Shopping', Icon: ShoppingCart },
  { href: '/assistant',      label: 'AI',       Icon: Bot },
  { href: '/settings',       label: 'Settings', Icon: Settings },
]

// Public pages: every nav link needs a session, so there's nothing to show
const HIDDEN_ON = ['/welcome', '/login']

export default function BottomNav() {
  const pathname = usePathname()

  if (HIDDEN_ON.includes(pathname)) return null

  const isActive = (href) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-raised backdrop-blur supports-[backdrop-filter]:bg-card/85"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-1.5">
        {links.map(link => {
          const active = isActive(link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              data-active={active}
              className={`
                flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1
                text-xs transition-colors duration-200
                focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50
                ${active ? 'font-semibold text-primary' : 'font-medium text-muted-foreground hover:text-foreground'}
              `}
            >
              <link.Icon
                size={24}
                strokeWidth={active ? 2.5 : 2}
                aria-hidden="true"
              />
              <span>{link.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
