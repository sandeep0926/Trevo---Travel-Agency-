import { Router } from 'express'
import { listPackages, getPackage } from '../services/package.service.js'
import { authenticate } from '../middleware/auth.js'
import { submitReview, getPackageReviews } from '../services/review.service.js'

const router = Router()

// GET /api/packages
router.get('/', async (req, res, next) => {
  try {
    const { type, region, destination, isAvailable, minPrice, maxPrice, minRating, search, page, limit } = req.query
    const filters = { type, region, destination, isAvailable, minPrice, maxPrice, minRating, search }
    const pagination = { page, limit }
    const result = await listPackages(filters, pagination)
    res.json(result)
  } catch (err) {
    next(err)
  }
})

// GET /api/packages/:id
router.get('/:id', async (req, res, next) => {
  try {
    const pkg = await getPackage(req.params.id)
    res.json(pkg)
  } catch (err) {
    next(err)
  }
})

// POST /api/packages/:id/reviews
router.post('/:id/reviews', authenticate, async (req, res, next) => {
  try {
    const { rating, text } = req.body
    const review = await submitReview(req.user._id, req.params.id, rating, text)
    res.status(201).json(review)
  } catch (err) {
    if (err.statusCode === 403) return res.status(403).json({ error: 'FORBIDDEN', message: err.message })
    next(err)
  }
})

// GET /api/packages/:id/reviews
router.get('/:id/reviews', async (req, res, next) => {
  try {
    const { page, limit } = req.query
    const result = await getPackageReviews(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 })
    res.json(result)
  } catch (err) {
    next(err)
  }
})

export default router
