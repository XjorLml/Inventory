'use client'

import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Plus } from 'lucide-react'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import PageHeader from '@/components/patterns/PageHeader'
import EmptyState from '@/components/patterns/EmptyState'
import StatusPill from '@/components/patterns/StatusPill'
import RainyNudge from '@/components/patterns/RainyNudge'
import ListGroup from '@/components/patterns/ListGroup'
import { isLow, isOut } from '@/lib/mood'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'

// How long the check-off plays before the list refreshes
const CHECK_OFF_MS = 450

export default function ShoppingListClient({ products }) {
  const router = useRouter()
  const supabase = createSupabaseClient()
  const [restocking, setRestocking] = useState(null)
  const [qty, setQty] = useState('')
  const [checkedOff, setCheckedOff] = useState(() => new Set())
  const inputId = useId()

  // A fresh list from the server replaces any rows mid check-off
  const [seen, setSeen] = useState(products)
  if (products !== seen) {
    setSeen(products)
    setCheckedOff(new Set())
  }

  const handleRestock = async (product) => {
    const qtyNum = Number(qty)
    if (isNaN(qtyNum) || qtyNum < 0) {
      notify.error('Please enter a valid quantity')
      return
    }
    const newQty = product.quantity + qtyNum
    const { error } = await supabase
      .from('products')
      .update({ quantity: newQty })
      .eq('id', product.id)
    if (error) {
      notify.error('Failed to restock. Please try again.')
      return
    }
    setRestocking(null)
    setQty('')

    // Same rule as everywhere else: at or below the minimum is low
    if (isLow({ ...product, quantity: newQty })) {
      notify.warning(`${product.name} is still low`)
      router.refresh()
      return
    }
    // Tick it off, let the row slide away, then refresh the list
    notify.success(`${product.name} restocked`)
    setCheckedOff((ids) => new Set(ids).add(product.id))
    setTimeout(() => router.refresh(), CHECK_OFF_MS)
  }

  return (
    <div>
      <PageHeader title="Shopping list" count={products.length} countVariant="warning" />

      {products.length === 0 ? (
        <EmptyState
          pose="cheer"
          title="All stocked up!"
          description="Nothing needs restocking right now."
        />
      ) : (
        <>
          <RainyNudge products={products} showLink={false} />

          <ListGroup>
            {products.map((product) => {
              const done = checkedOff.has(product.id)
              const open = restocking?.id === product.id
              const unit = product.units?.name ?? ''
              return (
                <li
                  key={product.id}
                  data-state={done ? 'checked-off' : undefined}
                  className={cn(
                    'px-4 py-3.5',
                    done &&
                      'motion-safe:animate-out motion-safe:fade-out motion-safe:slide-out-to-right-8 motion-safe:fill-mode-forwards motion-safe:duration-300 motion-safe:delay-150',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={cn('font-medium', done && 'text-muted-foreground line-through')}>
                        {product.name}
                      </p>
                      {product.categories?.name && (
                        <p className="text-sm text-muted-foreground">{product.categories.name}</p>
                      )}
                    </div>
                    {done ? (
                      <span className="inline-flex size-7 items-center justify-center rounded-full bg-success-soft text-success motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-200">
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                        <span className="sr-only">Restocked</span>
                      </span>
                    ) : (
                      <StatusPill status={isOut(product) ? 'out' : 'low'} />
                    )}
                  </div>

                  <div className="mt-1.5 flex min-h-9 items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground tabular-nums">
                      Have{' '}
                      <span className="font-semibold text-foreground">
                        {product.quantity} {unit}
                      </span>
                      {product.low_stock_threshold != null && (
                        <>
                          {' · '}Min {product.low_stock_threshold}
                        </>
                      )}
                    </p>
                    {!done && !open && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRestocking(product)
                          setQty('')
                        }}
                      >
                        <Plus aria-hidden="true" />
                        Add stock
                      </Button>
                    )}
                  </div>

                  {!done && open && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        handleRestock(product)
                      }}
                      className="mt-3"
                    >
                      <label htmlFor={inputId} className="sr-only">
                        How many {unit || 'items'} did you buy?
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          {/* The amount adds to what's there, so it reads as "+ 3" */}
                          <Plus
                            size={16}
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                          />
                          <Input
                            id={inputId}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            placeholder="How many?"
                            value={qty}
                            onChange={(e) => setQty(e.target.value)}
                            className="pl-9"
                            autoFocus
                          />
                        </div>
                        <Button type="submit">Add</Button>
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        Adds to the {product.quantity} {unit} you have.
                      </p>
                    </form>
                  )}
                </li>
              )
            })}
          </ListGroup>
        </>
      )}
    </div>
  )
}
