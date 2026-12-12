export default function ShoppingListLoading() {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="h-7 w-32 bg-muted rounded-lg animate-pulse" />
        <div className="h-5 w-20 bg-muted rounded-full animate-pulse" />
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="bg-card rounded-xl border border-border px-4 py-3 animate-pulse"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="space-y-2">
                <div className="h-4 w-28 bg-muted rounded" />
                <div className="h-3 w-16 bg-muted rounded" />
              </div>
              <div className="text-right space-y-1">
                <div className="h-3 w-12 bg-muted rounded" />
                <div className="h-3 w-10 bg-muted rounded" />
              </div>
            </div>
            <div className="h-9 w-full bg-muted rounded-lg mt-2" />
          </div>
        ))}
      </div>
    </div>
  )
}
