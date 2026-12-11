import { NextRequest, NextResponse } from 'next/server'
import { decrypt, SESSION_COOKIE_NAME } from '@/lib/session'

/** Routes that unauthenticated users are allowed to access. */
const PUBLIC_ROUTES = ['/login', '/register', '/forgot-password']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await decrypt(token)
  const isAuthenticated = !!session?.userId

  // Root path — send straight to the right place.
  if (pathname === '/') {
    return NextResponse.redirect(
      new URL(isAuthenticated ? '/feed' : '/login', request.url)
    )
  }

  const isPublicRoute = PUBLIC_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  )

  // Authenticated user hitting a public route (login/register) → go to feed.
  if (isPublicRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/feed', request.url))
  }

  // Unauthenticated user hitting a protected route → go to login.
  if (!isPublicRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Run on all paths except API routes, Next.js internals, and static image/icon files.
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
