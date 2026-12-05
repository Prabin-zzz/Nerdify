import Link from 'next/link'
import Badge from '@/components/ui/Badge'
import type { TmdbMediaSummary } from '@/types/tmdb'

export default function MediaCard({ item }: { item: TmdbMediaSummary }) {
  const posterUrl = item.posterPath
    ? `https://image.tmdb.org/t/p/w342${item.posterPath}`
    : null
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : null

  return (
    <Link
      href={`/${item.mediaType}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl hover:shadow-black/40"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface-elevated">
        {posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-foreground-muted">
            No Poster
          </div>
        )}
        <div className="absolute left-2.5 top-2.5">
          <Badge variant={item.mediaType === 'movie' ? 'primary' : 'secondary'}>
            {item.mediaType === 'movie' ? 'Movie' : 'TV'}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-foreground group-hover:text-accent transition-colors">
          {item.title}
        </h3>
        {year && (
          <p className="mt-1 text-xs text-foreground-muted">{year}</p>
        )}
      </div>
    </Link>
  )
}
