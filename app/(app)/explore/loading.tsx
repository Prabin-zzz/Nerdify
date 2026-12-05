export default function ExploreLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:py-8">
      <div className="h-8 w-36 animate-pulse rounded-lg bg-surface" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[2/3] animate-pulse rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    </div>
  )
}
