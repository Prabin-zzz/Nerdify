// Note: Nerdify uses `jose` instead of `jsonwebtoken` (used in Wanderly) because
// `jose` relies on Web Crypto APIs, making it compatible with Next.js Edge `proxy.ts`.
// This file must NOT import `next/headers` or Node.js-only modules.
import { SignJWT, jwtVerify } from 'jose'
import type { SessionPayload } from '@/types/user'

const ALGORITHM = 'HS256'
const EXPIRATION = '7d'

export const SESSION_COOKIE_NAME = 'nerdify-session'
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

function getEncodedKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET
  if (!secret) {
    throw new Error('SESSION_SECRET environment variable is not defined.')
  }
  return new TextEncoder().encode(secret)
}

/** Sign a session payload into a JWT string. */
export async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(EXPIRATION)
    .sign(getEncodedKey())
}

/** Verify and decode a JWT string. Returns null on any failure. */
export async function decrypt(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify<SessionPayload>(token, getEncodedKey(), {
      algorithms: [ALGORITHM],
    })
    return payload
  } catch {
    return null
  }
}
