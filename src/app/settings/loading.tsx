export default function SettingsLoading() {
  return (
    <div>
      <div className="h-7 w-24 bg-muted rounded-lg animate-pulse mb-4" />

      <div className="flex gap-2 mb-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 h-9 bg-muted rounded-lg animate-pulse"
          />
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="h-7 w-24 bg-muted rounded-lg animate-pulse" />
        <div className="h-5 w-16 bg-muted rounded-full animate-pulse" />
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-card rounded-xl border border-transparent px-4 py-3 animate-pulse"
          >
            <div className="flex items-start justify-between mb-1">
              <div className="h-4 w-36 bg-muted rounded" />
              <div className="h-5 w-16 bg-muted rounded-full" />
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-3 w-16 bg-muted rounded" />
              <div className="h-3 w-1 bg-muted rounded" />
              <div className="h-3 w-14 bg-muted rounded" />
              <div className="h-3 w-1 bg-muted rounded" />
              <div className="h-3 w-12 bg-muted rounded" />
            </div>
            <div className="flex gap-2">
              <div className="h-8 flex-1 bg-muted rounded-lg" />
              <div className="h-8 flex-1 bg-muted rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
