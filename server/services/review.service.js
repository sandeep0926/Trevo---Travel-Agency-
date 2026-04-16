import mongoose from 'mongoose'
import Review from '../models/Review.js'
import Booking from '../models/Booking.js'
import Package from '../models/Package.js'

/**
 * Recalculate and update Package.averageRating and Package.reviewCount
 * based on all current reviews for the given packageId.
 * @param {import('mongoose').Types.ObjectId|string} packageId
 */
async function recalculateRating(packageId) {
  const id =
    packageId instanceof mongoose.Types.ObjectId
      ? packageId
      : new mongoose.Types.ObjectId(String(packageId))

  const [result] = await Review.aggregate([
    { $match: { package: id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])

  const averageRating = result ? Math.round(result.avg * 100) / 100 : 0
  const reviewCount = result ? result.count : 0

  await Package.findByIdAndUpdate(packageId, { averageRating, reviewCount })
}

/**
 * Submit a review for a package.
 * Requires the user to have a confirmed booking for the package.
 * @param {string} userId
 * @param {string} packageId
 * @param {number} rating - 1–5
 * @param {string} text
 * @returns {Promise<import('../models/Review.js').default>}
 */
export async function submitReview(userId, packageId, rating, text) {
  const confirmedBooking = await Booking.findOne({
    user: userId,
    package: packageId,
    status: 'confirmed',
  })

  if (!confirmedBooking) {
    const err = new Error('You must have a confirmed booking to review this package')
    err.statusCode = 403
    throw err
  }

  const review = await Review.create({ user: userId, package: packageId, rating, text })
  await recalculateRating(packageId)
  return review
}

/**
 * Edit an existing review owned by the user.
 * @param {string} reviewId
 * @param {string} userId
 * @param {number} rating
 * @param {string} text
 * @returns {Promise<import('../models/Review.js').default>}
 */
export async function editReview(reviewId, userId, rating, text) {
  const review = await Review.findOne({ _id: reviewId, user: userId })

  if (!review) {
    const err = new Error('Review not found')
    err.statusCode = 404
    throw err
  }

  review.rating = rating
  review.text = text
  await review.save()

  await recalculateRating(review.package)
  return review
}

/**
 * Delete a review owned by the user.
 * @param {string} reviewId
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function deleteReview(reviewId, userId) {
  const review = await Review.findOne({ _id: reviewId, user: userId })

  if (!review) {
    const err = new Error('Review not found')
    err.statusCode = 404
    throw err
  }

  const packageId = review.package
  await review.deleteOne()
  await recalculateRating(packageId)
}

/**
 * Get paginated reviews for a package.
 * @param {string} packageId
 * @param {{ page?: number, limit?: number }} pagination
 * @returns {Promise<{ reviews: object[], averageRating: number, total: number }>}
 */
export async function getPackageReviews(packageId, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit

  const [reviews, total, pkg] = await Promise.all([
    Review.find({ package: packageId })
      .populate('user', 'displayName profilePhoto')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ package: packageId }),
    Package.findById(packageId).select('averageRating'),
  ])

  return {
    reviews,
    averageRating: pkg ? pkg.averageRating : 0,
    total,
  }
}
