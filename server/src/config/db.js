import mongoose from 'mongoose'

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGODB_URI is not set. Create server/.env from server/.env.example and set MONGODB_URI.',
    )
  }

  mongoose.set('strictQuery', true)
  try {
    await mongoose.connect(uri.trim(), {
      serverSelectionTimeoutMS: 5000,
    })
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`)
    return mongoose.connection
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (
      msg.includes('ECONNREFUSED') ||
      msg.includes('EACCES') ||
      msg.includes('Server selection timed out')
    ) {
      throw new Error(
        `Could not connect to MongoDB (${msg}).\n` +
          'Start your local MongoDB service (e.g. `net start MongoDB` in an elevated Windows terminal, or run mongod.exe) ' +
          'or set MONGODB_URI in server/.env to a reachable MongoDB / Atlas connection string.',
      )
    }
    throw err
  }
}
