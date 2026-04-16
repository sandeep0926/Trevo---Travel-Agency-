import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import User from '../models/User.js'
import * as bookingService from '../services/booking.service.js'
import { getUserNotifications } from '../services/notification.service.js'

const router = Router()

// Fields to strip from user responses
const EXCLUDED_FIELDS = ['passwordHash', 'passwordResetToken', 'passwordResetExpiry', 'refreshTokenHash']

function sanitizeUser(user) {
  const obj = user.toObject()
  for (const field of EXCLUDED_FIELDS) {
    delete obj[field]
  }
  return obj
}

// GET /api/users/me
router.get('/me', authenticate, (req, res) => {
  res.json(sanitizeUser(req.user))
})

// PUT /api/users/me
router.put('/me', authenticate, async (req, res, next) => {
  try {
    const { displayName, phoneNumber, preferences } = req.body

    const updates = {}
    if (displayName !== undefined) updates.displayName = displayName
    if (phoneNumber !== undefined) updates.phoneNumber = phoneNumber
    if (preferences?.currency !== undefined) updates['preferences.currency'] = preferences.currency
    if (preferences?.language !== undefined) updates['preferences.language'] = preferences.language

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    )

    res.json(sanitizeUser(updated))
  } catch (err) {
    next(err)
  }
})

// PUT /api/users/me/photo
router.put('/me/photo', authenticate, async (req, res, next) => {
  try {
    const { profilePhoto } = req.body

    if (!profilePhoto || typeof profilePhoto !== 'string') {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: ['profilePhoto must be a string'] })
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { profilePhoto } },
      { new: true }
    )

    res.json(sanitizeUser(updated))
  } catch (err) {
    next(err)
  }
})

// GET /api/users/me/bookings — get current user's booking history
router.get('/me/bookings', authenticate, async (req, res, next) => {
  try {
    const { bookings, total } = await bookingService.getUserBookings(req.user._id, req.query)
    res.json({ bookings, total })
  } catch (err) {
    next(err)
  }
})

// GET /api/users/me/notifications — get current user's notifications
router.get('/me/notifications', authenticate, async (req, res, next) => {
  try {
    const result = await getUserNotifications(req.user._id, req.query)
    res.json(result)
  } catch (err) {
    next(err)
  }
})

export default router
