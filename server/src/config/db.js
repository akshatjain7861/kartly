import mongoose from 'mongoose';

let memoryServer;

/**
 * Connects to MONGO_URI. When it is not set (local development), starts an
 * in-memory MongoDB so the app runs without any setup. Returns true when the
 * in-memory database was used, so the caller can seed it.
 */
export async function connectDB() {
  let uri = process.env.MONGO_URI;
  let inMemory = false;

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI is required in production');
    }
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
    } catch (err) {
      throw new Error(
        `Could not start the in-memory MongoDB (${err.message}). Set MONGO_URI in server/.env to a MongoDB Atlas connection string instead.`
      );
    }
    uri = memoryServer.getUri('kartly');
    inMemory = true;
    console.log('Using in-memory MongoDB (set MONGO_URI to use a real database)');
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return inMemory;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
