import { redirect } from 'next/navigation'

// Root path is handled by middleware (authenticated → /feed, public → /login).
// This component is a fallback for cases middleware doesn't catch.
export default function RootPage() {
  redirect('/feed')
}
