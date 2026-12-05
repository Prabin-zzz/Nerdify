import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import { getUserById } from '@/lib/data/users'

const UpdateProfileSchema = z.object({
  displayName: z.string().min(1, 'Display name is required').max(50),
  bio: z.string().max(300, 'Bio cannot exceed 300 characters').default(''),
  avatarUrl: z.string().url().nullable().optional(),
})

export async function GET() {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const user = await getUserById(session.userId)
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }
  return NextResponse.json({ user })
}

export async function PATCH(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const parsed = UpdateProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    await connectDB()

    const updateFields: Record<string, unknown> = {
      displayName: parsed.data.displayName.trim(),
      bio: parsed.data.bio.trim(),
    }
    if (parsed.data.avatarUrl !== undefined) {
      updateFields.avatarUrl = parsed.data.avatarUrl
    }

    await User.findByIdAndUpdate(session.userId, { $set: updateFields })
    const user = await getUserById(session.userId)
    return NextResponse.json({ user })
  } catch {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
