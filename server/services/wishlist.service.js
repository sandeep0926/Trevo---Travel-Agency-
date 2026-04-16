import Wishlist from '../models/Wishlist.js'

/**
 * Add a package to the user's wishlist.
 * Creates the wishlist document if it doesn't exist yet (upsert).
 * @param {string} userId
 * @param {string} packageId
 * @returns {Promise<import('../models/Wishlist.js').default>}
 */
export async function addToWishlist(userId, packageId) {
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: userId },
    { $addToSet: { packages: packageId }, $set: { updatedAt: new Date() } },
    { upsert: true, new: true }
  )
  return wishlist
}

/**
 * Remove a package from the user's wishlist.
 * @param {string} userId
 * @param {string} packageId
 * @returns {Promise<void>}
 */
export async function removeFromWishlist(userId, packageId) {
  await Wishlist.findOneAndUpdate(
    { user: userId },
    { $pull: { packages: packageId }, $set: { updatedAt: new Date() } }
  )
}

/**
 * Get all packages in the user's wishlist, fully populated.
 * @param {string} userId
 * @returns {Promise<object[]>} Array of populated Package documents
 */
export async function getUserWishlist(userId) {
  const wishlist = await Wishlist.findOne({ user: userId }).populate('packages')
  if (!wishlist) return []
  return wishlist.packages
}
