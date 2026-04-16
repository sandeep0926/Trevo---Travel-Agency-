import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { authenticate, requireRole } from '../middleware/auth.js'
import * as packageService from '../services/package.service.js'
import * as bookingService from '../services/booking.service.js'
import * as analyticsService from '../services/analytics.service.js'
import Booking from '../models/Booking.js'
import User from '../models/User.js'

const router = Router()

// All admin routes require authentication and admin role
router.use(authenticate, requireRole('admin'))

// ── Package routes ────────────────────────────────────────────────────────────

// GET /api/admin/packages
router.get('/packages', async (req, res, next) => {
  try {
    const result = await packageService.listPackages(req.query, req.query)
    res.json(result)
  } catch (err) {
    next(err)
  }
})

// POST /api/admin/packages
router.post('/packages', async (req, res, next) => {
  try {
    const pkg = await packageService.createPackage(req.user._id, req.body)
    res.status(201).json(pkg)
  } catch (err) {
    next(err)
  }
})

// PUT /api/admin/packages/:id
router.put('/packages/:id', async (req, res, next) => {
  try {
    const pkg = await packageService.updatePackage(req.params.id, req.body)
    res.json(pkg)
  } catch (err) {
    next(err)
  }
})

// DELETE /api/admin/packages/:id
router.delete('/packages/:id', async (req, res, next) => {
  try {
    await packageService.deletePackage(req.params.id)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

// ── Booking routes ────────────────────────────────────────────────────────────

// GET /api/admin/bookings
router.get('/bookings', async (req, res, next) => {
  try {
    const result = await bookingService.getAllBookings(req.query, req.query)
    res.json(result)
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/bookings/:id
router.get('/bookings/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'displayName email')
      .populate('package')
    if (!booking) {
      return res.status(404).json({ error: 'NOT_FOUND', resource: 'booking' })
    }
    res.json(booking)
  } catch (err) {
    next(err)
  }
})

// PUT /api/admin/bookings/:id/confirm
router.put('/bookings/:id/confirm', async (req, res, next) => {
  try {
    const booking = await bookingService.confirmBooking(req.params.id, req.user._id)
    res.json(booking)
  } catch (err) {
    next(err)
  }
})

// PUT /api/admin/bookings/:id/cancel
router.put(
  '/bookings/:id/cancel',
  body('reason').notEmpty().withMessage('reason is required'),
  async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: errors.array() })
    }
    try {
      const booking = await bookingService.cancelBooking(
        req.params.id,
        'admin',
        req.body.reason
      )
      res.json(booking)
    } catch (err) {
      next(err)
    }
  }
)

// ── User management routes ────────────────────────────────────────────────────

// GET /api/admin/users — paginated, searchable by name/email
router.get('/users', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.max(1, parseInt(req.query.limit) || 20)
    const skip = (page - 1) * limit

    const query = {}
    if (req.query.search) {
      const regex = new RegExp(req.query.search, 'i')
      query.$or = [{ displayName: regex }, { email: regex }]
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash -refreshTokenHash -passwordResetToken -passwordResetExpiry')
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ])

    res.json({ users, total })
  } catch (err) {
    next(err)
  }
})

// PUT /api/admin/users/:id/deactivate
router.put('/users/:id/deactivate', async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ error: 'SELF_DEACTIVATION', message: 'Admins cannot deactivate themselves' })
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-passwordHash -refreshTokenHash -passwordResetToken -passwordResetExpiry')
    if (!user) return res.status(404).json({ error: 'NOT_FOUND', resource: 'user' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// PUT /api/admin/users/:id/reactivate
router.put('/users/:id/reactivate', async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    ).select('-passwordHash -refreshTokenHash -passwordResetToken -passwordResetExpiry')
    if (!user) return res.status(404).json({ error: 'NOT_FOUND', resource: 'user' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// ── Analytics routes ──────────────────────────────────────────────────────────

// GET /api/admin/analytics/revenue?startDate=&endDate=
router.get('/analytics/revenue', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query
    const data = await analyticsService.getRevenueByType({ start: startDate, end: endDate })
    res.json(data)
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/analytics/bookings?startDate=&endDate=
router.get('/analytics/bookings', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query
    const data = await analyticsService.getBookingsByStatus({ start: startDate, end: endDate })
    res.json(data)
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/analytics/top-packages?startDate=&endDate=
router.get('/analytics/top-packages', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query
    const data = await analyticsService.getTopPackages({ start: startDate, end: endDate })
    res.json(data)
  } catch (err) {
    next(err)
  }
})

// GET /api/admin/analytics/export-csv?startDate=&endDate=
router.get('/analytics/export-csv', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query
    const csv = await analyticsService.exportRevenueCSV({ start: startDate, end: endDate })
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="revenue.csv"')
    res.send(csv)
  } catch (err) {
    next(err)
  }
})

export default router
