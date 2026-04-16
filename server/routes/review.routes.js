import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { editReview, deleteReview } from '../services/review.service.js'

const router = Router()

// PUT /api/reviews/:id
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const { rating, text } = req.body
    const review = await editReview(req.params.id, req.user._id, rating, text)
    res.json(review)
  } catch (err) {
    if (err.statusCode === 404) return res.status(404).json({ error: 'NOT_FOUND', resource: 'review' })
    next(err)
  }
})

// DELETE /api/reviews/:id
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await deleteReview(req.params.id, req.user._id)
    res.status(204).end()
  } catch (err) {
    if (err.statusCode === 404) return res.status(404).json({ error: 'NOT_FOUND', resource: 'review' })
    next(err)
  }
})

export default router
