import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import * as bookingService from '../services/booking.service.js'
import Booking from '../models/Booking.js'

const router = Router()

// POST /api/bookings — create a booking
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { packageId, travelDates } = req.body
    if (!packageId || !travelDates?.start || !travelDates?.end) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        details: ['packageId, travelDates.start, and travelDates.end are required'],
      })
    }
    const { booking, whatsappLink } = await bookingService.createBooking(
      req.user._id,
      packageId,
      travelDates
    )
    res.status(201).json({ booking, whatsappLink })
  } catch (err) {
    next(err)
  }
})

// GET /api/bookings/:id — get a single booking (owner or admin)
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('package')
      .populate('user', '-passwordHash -passwordResetToken -passwordResetExpiry -refreshTokenHash')

    if (!booking) {
      return res.status(404).json({ error: 'NOT_FOUND', resource: 'booking' })
    }

    const isOwner = booking.user._id.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'FORBIDDEN' })
    }

    res.json(booking)
  } catch (err) {
    next(err)
  }
})

// PUT /api/bookings/:id/enquiry-sent — mark enquiry as sent
router.put('/:id/enquiry-sent', authenticate, async (req, res, next) => {
  try {
    const booking = await bookingService.markEnquirySent(req.params.id, req.user._id)
    res.json(booking)
  } catch (err) {
    next(err)
  }
})

// DELETE /api/bookings/:id — cancel a booking (user)
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(
      req.params.id,
      'user',
      req.body.reason
    )
    res.json(booking)
  } catch (err) {
    next(err)
  }
})

export default router
