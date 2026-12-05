import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import { createSession } from '@/lib/auth'

const RegisterBodySchema = z.object({
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/),
  displayName: z.string().min(1).max(50),
  email: z.string().email(),
  password: z.string().min(8),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = RegisterBodySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    await connectDB()
    const normalEmail = parsed.data.email.toLowerCase()
    const normalUsername = parsed.data.username.toLowerCase()

    const existing = await User.findOne({
      $or: [{ email: normalEmail }, { username: normalUsername }],
    }).lean()

    if (existing) {
      return NextResponse.json(
        { error: 'Email or username is already registered' },
        { status: 409 }
      )
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12)
    const user = await User.create({
      username: normalUsername,
      displayName: parsed.data.displayName.trim(),
      email: normalEmail,
      passwordHash,
    })

    await createSession(user._id.toString())

    return NextResponse.json(
      {
        user: {
          _id: user._id.toString(),
          username: user.username,
          displayName: user.displayName,
        },
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
