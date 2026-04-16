import mongoose from 'mongoose'

/**
 * Connect to MongoDB using MONGO_URI env var.
 * In tests, mongodb-memory-server sets MONGO_URI before this is called.
 */
export default async function connectDB() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    throw new Error('MONGO_URI environment variable is not set')
  }

  await mongoose.connect(uri)
  console.log('MongoDB connected')
}
