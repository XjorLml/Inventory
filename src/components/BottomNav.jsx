'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ShoppingCart, Settings, Bot } from 'lucide-react'

// `also` lists the pages reached from that tab, so it stays highlighted there
const links = [
  { href: '/',              label: 'Home',     Icon: LayoutDashboard, also: ['/low-stocks'] },
  { href: '/shopping-list', label: 'Shopping', Icon: ShoppingCart },
  { href: '/assistant',     label: 'AI',       Icon: Bot },
  { href: '/settings',      label: 'Settings', Icon: Settings, also: ['/products', '/categories', '/units'] },
]

// Public pages: every nav link needs a session, so there's nothing to show
const HIDDEN_ON = ['/welcome', '/login']

const within = (pathname, base) => pathname === base || pathname.startsWith(`${base}/`)

function isActive(link, pathname) {
  if (link.href === '/') {
    if (pathname === '/') return true
  } else if (within(pathname, link.href)) {
    return true
  }
  return (link.also ?? []).some((base) => within(pathname, base))
}

export default function BottomNav() {
  const pathname = usePathname()

  if (HIDDEN_ON.includes(pathname)) return null

  const active = links.findIndex((link) => isActive(link, pathname))

  return (
    // Full-width strip that lets taps through, holding a floating pill bar
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[var(--nav-gap)]"
    >
      <div className="pointer-events-auto relative mx-auto grid max-w-sm grid-cols-4 rounded-[24px] border bg-card/90 p-1.5 shadow-raised backdrop-blur-md supports-[backdrop-filter]:bg-card/80">
        {/* One indicator that slides between tabs. Concentric: 24px - 6px = 18px */}
        {active >= 0 && (
          <span
            aria-hidden="true"
            data-testid="nav-indicator"
            className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/4)] rounded-[18px] bg-primary/10 transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${active * 100}%)` }}
          />
        )}
        {links.map((link, index) => {
          const current = index === active
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? 'page' : undefined}
              data-active={current}
              className={`
                relative z-10 flex h-14 flex-col items-center justify-center gap-0.5 rounded-[18px]
                text-xs transition-[color,transform] duration-200 motion-safe:active:scale-95
                outline-none focus-visible:ring-3 focus-visible:ring-ring/60
                ${current ? 'font-semibold text-primary' : 'font-medium text-muted-foreground hover:text-foreground'}
              `}
            >
              <link.Icon size={24} strokeWidth={current ? 2.5 : 2} aria-hidden="true" />
              <span>{link.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
