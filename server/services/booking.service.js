import Booking from '../models/Booking.js'
import Package from '../models/Package.js'
import User from '../models/User.js'
import { createInAppNotification, sendEmail } from './notification.service.js'

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeError(message, statusCode, code) {
  const err = new Error(message)
  err.statusCode = statusCode
  err.code = code
  return err
}

/**
 * Generate a booking reference number: "TRV-YYYYMMDD-XXXX"
 * XXXX = 4 random uppercase alphanumeric characters
 * @returns {string}
 */
function generateReferenceNumber() {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)]
  }
  return `TRV-${yyyy}${mm}${dd}-${suffix}`
}

/**
 * Build a WhatsApp enquiry link for a booking.
 * @param {object} booking  - Mongoose booking document (with travelDates, referenceNumber)
 * @param {object} pkg      - Mongoose package document (title, price)
 * @param {object} user     - Mongoose user document (displayName, phoneNumber, preferences)
 * @returns {string}
 */
function generateWhatsAppLink(booking, pkg, user) {
  const currency = user.preferences?.currency ?? 'USD'
  const start = booking.travelDates?.start
    ? new Date(booking.travelDates.start).toDateString()
    : 'N/A'
  const end = booking.travelDates?.end
    ? new Date(booking.travelDates.end).toDateString()
    : 'N/A'

  const message =
    `Hi, I'd like to enquire about booking:\n` +
    `Package: ${pkg.title}\n` +
    `Ref: ${booking.referenceNumber}\n` +
    `Dates: ${start} → ${end}\n` +
    `Price: ${pkg.price} ${currency}\n` +
    `Name: ${user.displayName ?? ''}\n` +
    `Phone: ${user.phoneNumber ?? ''}`

  const phone = process.env.WHATSAPP_PHONE_NUMBER ?? ''
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

// ── Service functions ─────────────────────────────────────────────────────────

/**
 * Create a new booking for a user and package.
 * @param {string} userId
 * @param {string} packageId
 * @param {{ start: Date, end: Date }} travelDates
 * @returns {{ booking: object, whatsappLink: string }}
 */
async function createBooking(userId, packageId, travelDates) {
  const pkg = await Package.findById(packageId)
  if (!pkg || pkg.deletedAt != null) {
    throw makeError('Package not found', 404, 'NOT_FOUND')
  }
  if (!pkg.isAvailable) {
    throw makeError('Package is not available', 422, 'UNPROCESSABLE')
  }

  const user = await User.findById(userId)
  if (!user) {
    throw makeError('User not found', 404, 'NOT_FOUND')
  }

  const referenceNumber = generateReferenceNumber()

  const booking = new Booking({
    referenceNumber,
    user: userId,
    package: packageId,
    status: 'pending',
    travelDates,
  })

  const whatsappLink = generateWhatsAppLink(booking, pkg, user)
  booking.whatsappLink = whatsappLink

  await booking.save()

  return { booking, whatsappLink }
}

/**
 * Transition a booking from 'pending' → 'enquiry_sent'.
 * Only the booking owner may call this.
 * @param {string} bookingId
 * @param {string} userId
 * @returns {object} updated booking
 */
async function markEnquirySent(bookingId, userId) {
  const booking = await Booking.findOne({ _id: bookingId, user: userId })
  if (!booking) {
    throw makeError('Booking not found', 404, 'NOT_FOUND')
  }
  if (booking.status !== 'pending') {
    throw makeError(
      `Cannot transition from '${booking.status}' to 'enquiry_sent'`,
      422,
      'UNPROCESSABLE'
    )
  }
  booking.status = 'enquiry_sent'
  await booking.save()
  return booking
}

/**
 * Transition a booking from 'enquiry_sent' → 'confirmed' (admin only).
 * @param {string} bookingId
 * @param {string} adminId
 * @returns {object} updated booking
 */
async function confirmBooking(bookingId, adminId) {
  const booking = await Booking.findById(bookingId)
  if (!booking) {
    throw makeError('Booking not found', 404, 'NOT_FOUND')
  }
  if (booking.status !== 'enquiry_sent') {
    throw makeError(
      `Cannot transition from '${booking.status}' to 'confirmed'`,
      422,
      'UNPROCESSABLE'
    )
  }
  booking.status = 'confirmed'
  booking.confirmedBy = adminId
  await booking.save()

  // Notify the booking owner
  const user = await User.findById(booking.user)
  await Promise.all([
    createInAppNotification(
      booking.user,
      'booking_confirmed',
      'Your booking has been confirmed',
      booking._id
    ),
    sendEmail(
      user?.email,
      'Booking Confirmed',
      'booking_confirmed',
      { booking }
    ),
  ])

  return booking
}

/**
 * Cancel a booking (user or admin).
 * Allowed from 'enquiry_sent' or 'confirmed' only.
 * @param {string} bookingId
 * @param {'user'|'admin'} cancelledBy
 * @param {string} reason
 * @returns {object} updated booking
 */
async function cancelBooking(bookingId, cancelledBy, reason) {
  const booking = await Booking.findById(bookingId)
  if (!booking) {
    throw makeError('Booking not found', 404, 'NOT_FOUND')
  }
  if (!['enquiry_sent', 'confirmed'].includes(booking.status)) {
    throw makeError(
      `Cannot cancel a booking with status '${booking.status}'`,
      422,
      'UNPROCESSABLE'
    )
  }
  booking.status = 'cancelled'
  booking.cancellationReason = reason
  booking.cancelledBy = cancelledBy
  await booking.save()

  // Notify the booking owner
  const user = await User.findById(booking.user)
  await Promise.all([
    createInAppNotification(
      booking.user,
      'booking_cancelled',
      'Your booking has been cancelled',
      booking._id
    ),
    sendEmail(
      user?.email,
      'Booking Cancelled',
      'booking_cancelled',
      { booking }
    ),
  ])

  return booking
}

/**
 * Get all bookings for a user with optional status filter and pagination.
 * @param {string} userId
 * @param {{ status?: string, page?: number, limit?: number }} filters
 * @returns {{ bookings: object[], total: number }}
 */
async function getUserBookings(userId, filters = {}) {
  const { status, page = 1, limit = 20 } = filters
  const query = { user: userId }
  if (status) query.status = status

  const skip = (page - 1) * limit

  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('package', 'title type destination price images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(query),
  ])

  return { bookings, total }
}

/**
 * Get all bookings (admin) with optional filters and pagination.
 * @param {{ status?: string, packageType?: string, startDate?: Date, endDate?: Date }} filters
 * @param {{ page?: number, limit?: number }} pagination
 * @returns {{ bookings: object[], total: number }}
 */
async function getAllBookings(filters = {}, pagination = {}) {
  const { status, packageType, startDate, endDate } = filters
  const { page = 1, limit = 20 } = pagination

  const query = {}
  if (status) query.status = status
  if (startDate || endDate) {
    query.createdAt = {}
    if (startDate) query.createdAt.$gte = new Date(startDate)
    if (endDate) query.createdAt.$lte = new Date(endDate)
  }

  const skip = (page - 1) * limit

  // If filtering by packageType we need to match after populating — use aggregation
  if (packageType) {
    const pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'packages',
          localField: 'package',
          foreignField: '_id',
          as: 'package',
        },
      },
      { $unwind: '$package' },
      { $match: { 'package.type': packageType } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          bookings: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: 'count' }],
        },
      },
    ]

    const [result] = await Booking.aggregate(pipeline)
    const bookings = result?.bookings ?? []
    const total = result?.totalCount?.[0]?.count ?? 0
    return { bookings, total }
  }

  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('user', 'displayName email')
      .populate('package', 'title type')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(query),
  ])

  return { bookings, total }
}

export {
  createBooking,
  generateWhatsAppLink,
  markEnquirySent,
  confirmBooking,
  cancelBooking,
  getUserBookings,
  getAllBookings,
}
