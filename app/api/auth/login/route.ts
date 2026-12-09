import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import { createSession } from '@/lib/auth'

const LoginBodySchema = z.object({
  email: z.string().trim().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = LoginBodySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Email/username and password are required' }, { status: 400 })
    }

    await connectDB()
    const identifier = parsed.data.email.toLowerCase()
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    })
    if (!user) {
      return NextResponse.json({ error: 'Invalid email/username or password' }, { status: 401 })
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email/username or password' }, { status: 401 })
    }

    await createSession(user._id.toString())

    return NextResponse.json({
      user: {
        _id: user._id.toString(),
        username: user.username,
        displayName: user.displayName,
      },
    })
  } catch (err) {
    console.error('[POST /api/auth/login]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
