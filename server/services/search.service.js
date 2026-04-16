import Package from '../models/Package.js'

/**
 * Search for flight packages.
 * @param {string} [origin]
 * @param {string} [destination]
 * @param {string|Date} [departureDate]
 * @param {string|Date} [returnDate]
 * @param {number} [passengers]
 * @returns {Promise<Package[]>}
 */
export async function searchFlights(origin, destination, departureDate, returnDate, passengers) {
  const query = { type: 'flight', deletedAt: null, isAvailable: true }

  if (origin) {
    query.origin = { $regex: origin, $options: 'i' }
  }
  if (destination) {
    query.destination = { $regex: destination, $options: 'i' }
  }
  if (departureDate) {
    query['travelDates.start'] = { $lte: new Date(departureDate) }
  }
  if (returnDate) {
    query['travelDates.end'] = { $gte: new Date(returnDate) }
  }

  return Package.find(query).lean()
}

/**
 * Search for hotel packages.
 * @param {string} [destination]
 * @param {string|Date} [checkIn]
 * @param {string|Date} [checkOut]
 * @param {number} [guests]
 * @returns {Promise<Package[]>}
 */
export async function searchHotels(destination, checkIn, checkOut, guests) {
  const query = { type: 'hotel', deletedAt: null, isAvailable: true }

  if (destination) {
    query.destination = { $regex: destination, $options: 'i' }
  }
  if (checkIn) {
    query['travelDates.start'] = { $lte: new Date(checkIn) }
  }
  if (checkOut) {
    query['travelDates.end'] = { $gte: new Date(checkOut) }
  }

  return Package.find(query).lean()
}

/**
 * Search for tour packages.
 * @param {string} [destination]
 * @param {{ start?: string|Date, end?: string|Date }} [dateRange]
 * @returns {Promise<Package[]>}
 */
export async function searchTours(destination, dateRange) {
  const query = { type: 'tour', deletedAt: null, isAvailable: true }

  if (destination) {
    query.destination = { $regex: destination, $options: 'i' }
  }
  if (dateRange?.start) {
    query['travelDates.start'] = { $gte: new Date(dateRange.start) }
  }
  if (dateRange?.end) {
    query['travelDates.end'] = { $lte: new Date(dateRange.end) }
  }

  return Package.find(query).lean()
}

/**
 * Apply additional filters on top of a base query object.
 * @param {object} baseQuery - Mongoose query conditions to start from
 * @param {{ priceRange?: { min?: number, max?: number }, rating?: number, availability?: boolean }} filters
 * @returns {Promise<Package[]>}
 */
export async function filterPackages(baseQuery, { priceRange, rating, availability } = {}) {
  const query = { ...baseQuery }

  if (priceRange) {
    query.price = {}
    if (priceRange.min != null) query.price.$gte = priceRange.min
    if (priceRange.max != null) query.price.$lte = priceRange.max
  }
  if (rating != null) {
    query.averageRating = { $gte: rating }
  }
  if (availability != null) {
    query.isAvailable = availability
  }

  return Package.find(query).lean()
}
