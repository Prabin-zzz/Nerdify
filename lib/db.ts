import mongoose from 'mongoose'

/**
 * Connect to MongoDB using Mongoose (adapted from Wanderly's `lib/db.ts`).
 * Skips reconnecting if Mongoose already has an active connection.
 */
export async function connectDB() {
  // MANUAL SETUP: Paste your MongoDB Atlas connection string into MONGODB_URI in .env.local
  const MONGODB_URI = process.env.MONGODB_URI

  if (!MONGODB_URI) {
    console.error('MONGODB_URI not found')
    throw new Error('MONGODB_URI is not defined. Add it to .env.local.')
  }

  if (mongoose.connection.readyState >= 1) {
    return
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      dbName: process.env.MONGODB_DB || 'nerdify',
    })
    console.log('Connection to DB successful')
  } catch (error) {
    console.error('Error while connecting to DB:', error)
    throw error
  }
}
