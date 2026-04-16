import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { addToWishlist, removeFromWishlist, getUserWishlist } from '../services/wishlist.service.js'

const router = Router()

// GET /api/wishlist
router.get('/', authenticate, async (req, res, next) => {
  try {
    const packages = await getUserWishlist(req.user._id)
    res.json(packages)
  } catch (err) {
    next(err)
  }
})

// POST /api/wishlist/:packageId
router.post('/:packageId', authenticate, async (req, res, next) => {
  try {
    const wishlist = await addToWishlist(req.user._id, req.params.packageId)
    res.status(201).json(wishlist)
  } catch (err) {
    next(err)
  }
})

// DELETE /api/wishlist/:packageId
router.delete('/:packageId', authenticate, async (req, res, next) => {
  try {
    await removeFromWishlist(req.user._id, req.params.packageId)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

export default router
