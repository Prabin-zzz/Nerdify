import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { isTmdbConfigured, searchTmdbMulti } from '@/lib/tmdb'

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const query = request.nextUrl.searchParams.get('q') ?? ''
  if (!query.trim()) {
    return NextResponse.json({ results: [], configured: isTmdbConfigured() })
  }

  try {
    const results = await searchTmdbMulti(query)
    return NextResponse.json({ results, configured: isTmdbConfigured() })
  } catch {
    return NextResponse.json(
      { error: "Couldn't reach TMDB. Try again in a moment.", results: [] },
      { status: 502 }
    )
  }
}
