'use client'

import { useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export default function ShoppingListClient({ products }) {
  const router = useRouter()
  const supabase = createSupabaseClient()
  const [restocking, setRestocking] = useState(null)
  const [qty, setQty] = useState('')

  const handleRestock = async (product) => {
    const qtyNum = Number(qty)
    if (isNaN(qtyNum) || qtyNum < 0) {
      toast.error('Please enter a valid quantity')
      return
    }
    const newQty = product.quantity + qtyNum
    const { error } = await supabase
      .from('products')
      .update({ quantity: newQty })
      .eq('id', product.id)
    if (error) {
      toast.error('Failed to restock. Please try again.')
      return
    }
    setRestocking(null)
    setQty('')
    router.refresh()
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Shopping List</h2>
        <Badge variant="warning">{products.length} items</Badge>
      </div>

      {/* All stocked */}
      {products.length === 0 && (
        <div className="text-center py-24 text-muted-foreground">
          <p className="text-5xl mb-3">✅</p>
          <p className="font-medium">All stocked up!</p>
          <p className="text-sm mt-1">Nothing needs restocking</p>
        </div>
      )}

      {/* Low stock items */}
      <div className="flex flex-col gap-3">
        {products.map(product => (
          <div
            key={product.id}
            className="bg-card rounded-xl border border-border px-4 py-3"
          >
            {/* Top row */}
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-sm">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {product.categories?.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-warning tabular-nums">
                  {product.quantity} {product.units?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Current
                </p>
              </div>
            </div>

            {/* Restock input */}
            {restocking?.id === product.id ? (
              <div className="flex gap-2 mt-2">
                <Input
                  type="number"
                  placeholder="Add quantity"
                  value={qty}
                  onChange={e => setQty(e.target.value)}
                  className="flex-1 text-sm"
                />
                <Button
                  size="sm"
                  onClick={() => handleRestock(product)}
                >
                  Update
                </Button>
              </div>
            ) : (
              <button
                onClick={() => { setRestocking(product); setQty('') }}
                className="w-full text-xs border border-border
                           text-foreground/80 rounded-lg py-2 font-medium
                           hover:bg-muted transition-colors mt-1"
              >
                Restock to how many?
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
