import { MongoMemoryServer } from 'mongodb-memory-server'

/**
 * Jest globalSetup — starts an in-memory MongoDB instance and
 * writes its URI into process.env.MONGO_URI so all tests share it.
 */
export default async function globalSetup() {
  const mongod = await MongoMemoryServer.create()
  const uri = mongod.getUri()

  // Make the URI available to worker processes via the global scope
  process.env.MONGO_URI = uri

  // Persist the instance reference so globalTeardown can stop it
  global.__MONGOD__ = mongod
}
