import mongoose from 'mongoose'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'

export async function GET() {
  try {
    await connectDB()
    return NextResponse.json({
      ok: true,
      readyState: mongoose.connection.readyState,
      database: mongoose.connection.name,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection failed'
    return NextResponse.json({ ok: false, error: message }, { status: 503 })
  }
}
