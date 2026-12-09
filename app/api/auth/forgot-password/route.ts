import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/db'
import User from '@/models/User'

const ForgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  username: z.string().min(3, 'Enter your username'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = ForgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      const details = parsed.error.flatten().fieldErrors
      const firstError = Object.values(details).flat()[0]
      return NextResponse.json(
        { error: firstError ?? 'Validation failed' },
        { status: 400 }
      )
    }

    await connectDB()

    const normalEmail = parsed.data.email.toLowerCase().trim()
    const normalUsername = parsed.data.username.toLowerCase().trim()

    // Note: Without an email provider configured, we verify both email and username
    // before updating `passwordHash`. In production, replace this with an emailed reset token.
    const user = await User.findOne({
      email: normalEmail,
      username: normalUsername,
    })

    if (!user) {
      return NextResponse.json(
        { error: 'No account found matching that email and username' },
        { status: 404 }
      )
    }

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
    await user.save()

    return NextResponse.json({
      ok: true,
      message: 'Password updated successfully. You can now sign in.',
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
