import Package from '../models/Package.js'
import Booking from '../models/Booking.js'

function makeError(message, statusCode, code) {
  const err = new Error(message)
  err.statusCode = statusCode
  err.code = code
  return err
}

/**
 * Create a new package.
 * @param {string} adminId
 * @param {{ type, title, description, price, availabilityCount, destination, origin, travelDates, images }} packageData
 * @returns {Promise<Package>}
 */
async function createPackage(adminId, packageData) {
  const pkg = await Package.create({ ...packageData, createdBy: adminId })
  return pkg
}

/**
 * Update an existing package (non-deleted).
 * @param {string} packageId
 * @param {object} updates
 * @returns {Promise<Package>}
 */
async function updatePackage(packageId, updates) {
  const pkg = await Package.findOne({ _id: packageId, deletedAt: null })
  if (!pkg) {
    throw makeError('Package not found', 404, 'NOT_FOUND')
  }

  Object.assign(pkg, updates)
  await pkg.save()
  return pkg
}

/**
 * Soft-delete a package. Throws 422 if confirmed bookings exist.
 * @param {string} packageId
 * @returns {Promise<void>}
 */
async function deletePackage(packageId) {
  const count = await Booking.countDocuments({ package: packageId, status: 'confirmed' })
  if (count > 0) {
    throw makeError('Cannot delete package with active confirmed bookings', 422, 'UNPROCESSABLE')
  }

  await Package.findByIdAndUpdate(packageId, { deletedAt: new Date() })
}

/**
 * Get a single non-deleted package by ID.
 * @param {string} packageId
 * @returns {Promise<Package>}
 */
async function getPackage(packageId) {
  const pkg = await Package.findOne({ _id: packageId, deletedAt: null })
  if (!pkg) {
    throw makeError('Package not found', 404, 'NOT_FOUND')
  }
  return pkg
}

/**
 * List packages with optional filters and pagination.
 * @param {{ type?, region?, destination?, isAvailable?, minPrice?, maxPrice?, minRating?, search? }} filters
 * @param {{ page?: number, limit?: number }} pagination
 * @returns {Promise<{ packages: Package[], total: number }>}
 */
async function listPackages(filters = {}, pagination = {}) {
  const { type, region, destination, isAvailable, minPrice, maxPrice, minRating, search } = filters
  const page = Math.max(1, parseInt(pagination.page) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(pagination.limit) || 20))
  const skip = (page - 1) * limit

  const query = { deletedAt: null }

  if (type) query.type = type
  if (region) query.region = region
  if (destination) query.destination = { $regex: destination, $options: 'i' }
  if (isAvailable !== undefined) query.isAvailable = isAvailable === true || isAvailable === 'true'
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {}
    if (minPrice !== undefined) query.price.$gte = Number(minPrice)
    if (maxPrice !== undefined) query.price.$lte = Number(maxPrice)
  }
  if (minRating !== undefined) query.averageRating = { $gte: Number(minRating) }

  let dbQuery
  if (search) {
    dbQuery = Package.find({ ...query, $text: { $search: search } })
  } else {
    dbQuery = Package.find(query)
  }

  const [packages, total] = await Promise.all([
    dbQuery.clone().skip(skip).limit(limit).lean(),
    dbQuery.clone().countDocuments(),
  ])

  return { packages, total }
}

export { createPackage, updatePackage, deletePackage, getPackage, listPackages }
