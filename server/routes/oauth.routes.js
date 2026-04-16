import { Router } from 'express'
import passport from '../config/passport.js'

const router = Router()

// ── Google OAuth ──────────────────────────────────────────────────────────────

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }))

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    const { user, accessToken, refreshToken } = req.user
    res.status(200).json({ user, accessToken, refreshToken })
  }
)

// ── Facebook OAuth ────────────────────────────────────────────────────────────

router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }))

router.get(
  '/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    const { user, accessToken, refreshToken } = req.user
    res.status(200).json({ user, accessToken, refreshToken })
  }
)

export default router
