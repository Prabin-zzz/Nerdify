'use client'

import { createContext, useContext } from 'react'
import type { PublicUser } from '@/types/user'

interface AuthContextValue {
  user: PublicUser | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Client-side Auth Context (adapted from Wanderly's AuthProvider pattern).
 * Unlike Wanderly, which fetches `/api/me` in `useEffect`, Nerdify reads the
 * authenticated user on the server in `app/(app)/layout.tsx` and passes it in
 * as `user` prop — avoiding an extra client-side loading flash.
 */
export function AuthProvider({
  user,
  children,
}: {
  user: PublicUser | null
  children: React.ReactNode
}) {
  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>
}

/** Access the current authenticated user inside any Client Component. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
