import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { markAsRead } from '../services/notification.service.js'

const router = Router()

// PUT /api/notifications/:id/read
router.put('/:id/read', authenticate, async (req, res, next) => {
  try {
    const notification = await markAsRead(req.params.id, req.user._id)
    res.json(notification)
  } catch (err) {
    next(err)
  }
})

export default router
