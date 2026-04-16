import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import crypto from 'crypto'
import * as authService from '../services/auth.service.js'

const router = Router()

// ── Helpers ──────────────────────────────────────────────────────────────────

function handleValidation(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const err = new Error('Validation failed')
    err.statusCode = 400
    err.name = 'ValidationError'
    err.errors = errors.array()
    return next(err)
  }
  next()
}

// ── Validation rules ──────────────────────────────────────────────────────────

const registerValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
]

const loginValidation = [
  body('email').notEmpty().withMessage('Email is required'),
  body('password').notEmpty().withMessage('Password is required'),
]

// ── Routes ────────────────────────────────────────────────────────────────────

// POST /api/auth/register
router.post('/register', registerValidation, handleValidation, async (req, res, next) => {
  try {
    const { email, password } = req.body
    const result = await authService.register(email, password)
    res.status(201).json(result)
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/login
router.post('/login', loginValidation, handleValidation, async (req, res, next) => {
  try {
    const { email, password } = req.body
    const result = await authService.login(email, password)
    res.status(200).json(result)
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/refresh — re-issue access token using the stored token
// In this single-token system the client just re-sends the current token;
// if it's still valid we return a fresh one so the client can extend its session.
router.post('/refresh', async (req, res, next) => {
  try {
    const { token } = req.body
    if (!token) return res.status(400).json({ error: 'VALIDATION_ERROR', details: ['token is required'] })
    const result = await authService.refreshAccessToken(token)
    res.status(200).json(result)
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/logout
router.post('/logout', async (req, res, next) => {
  try {
    // Single token system is stateless so we just safely return 200 to clear out the frontend client
    res.status(200).json({ message: 'Logged out' })
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body
    const plainToken = await authService.initiatePasswordReset(email)
    if (plainToken) {
      console.log(`[Password Reset] Token for ${email}: ${plainToken}`)
    }
    res.status(200).json({ message: 'If that email exists, a reset link has been sent' })
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/reset-password/:token
router.post('/reset-password/:token', async (req, res, next) => {
  try {
    const { token } = req.params
    const { password } = req.body
    await authService.resetPassword(token, password)
    res.status(200).json({ message: 'Password reset successful' })
  } catch (err) {
    next(err)
  }
})

export default router
