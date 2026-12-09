import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { encrypt, decrypt, SESSION_COOKIE_NAME, SESSION_DURATION_MS } from '@/lib/session'
import type { SessionPayload } from '@/types/user'

/** Read and verify the current session from the request cookie at request time. */
export async function getSession(): Promise<SessionPayload | null> {
  await connection()
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return decrypt(token)
}

/** Create an encrypted session cookie after successful authentication. */
export async function createSession(userId: string): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)
  const token = await encrypt({ userId, expiresAt })
  const cookieStore = await cookies()

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && Boolean(process.env.VERCEL),
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

/** Remove the session cookie (logout). */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

/** Slide the session expiry forward — call in middleware or layout to keep active users logged in. */
export async function updateSession(): Promise<void> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  const payload = await decrypt(token)
  if (!payload) return

  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)
  const refreshed = await encrypt({ userId: payload.userId, expiresAt })

  cookieStore.set(SESSION_COOKIE_NAME, refreshed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && Boolean(process.env.VERCEL),
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

/**
 * Assert the request is authenticated.
 * Redirects to /login if there is no valid session — never returns null.
 */
export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession()
  if (!session?.userId) redirect('/login')
  return session
}
