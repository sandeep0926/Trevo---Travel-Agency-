/**
 * Jest globalTeardown — stops the in-memory MongoDB instance
 * that was started in mongoSetup.js.
 */
export default async function globalTeardown() {
  if (global.__MONGOD__) {
    await global.__MONGOD__.stop()
  }
}
