import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getSession } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import Notification from '@/models/Notification'
import {
  getNotificationsForUser,
  getUnreadNotificationCount,
} from '@/lib/data/notifications'

export async function GET() {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [notifications, unreadCount] = await Promise.all([
    getNotificationsForUser(session.userId),
    getUnreadNotificationCount(session.userId),
  ])

  return NextResponse.json({ notifications, unreadCount })
}

export async function PATCH() {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await connectDB()
  await Notification.updateMany(
    { recipientId: new mongoose.Types.ObjectId(session.userId), isRead: false },
    { $set: { isRead: true } }
  )

  return NextResponse.json({ ok: true, unreadCount: 0 })
}
