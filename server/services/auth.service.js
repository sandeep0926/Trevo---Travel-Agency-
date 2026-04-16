import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../models/User.js'

const SALT_ROUNDS = 10

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeError(message, statusCode, code) {
  const err = new Error(message)
  err.statusCode = statusCode
  err.code = code
  return err
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

/**
 * Signs an access token.
 * @param {string} userId
 * @returns {string} accessToken
 */
function generateToken(userId) {
  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// ── Public functions ──────────────────────────────────────────────────────────

/**
 * Register a new user.
 * @param {string} email
 * @param {string} password
 * @returns {{ user: object, message: string }}
 */
async function register(email, password) {
  if (!isValidEmail(email)) {
    throw makeError('Invalid email format', 400, 'VALIDATION_ERROR')
  }
  if (!password || password.length < 8) {
    throw makeError('Password must be at least 8 characters', 400, 'VALIDATION_ERROR')
  }

  const existing = await User.findOne({ email })
  if (existing) {
    throw makeError('Email already in use', 409, 'CONFLICT')
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
  const user = await User.create({ email, passwordHash })

  // We are NOT logging them in right away per user's request.
  // Instead of returning tokens, we return a success message.
  return { user, message: 'Registration successful! Please log in.' }
}

/**
 * Log in an existing user.
 * @param {string} email
 * @param {string} password
 * @returns {{ user: object, accessToken: string }}
 */
async function login(email, password) {
  const user = await User.findOne({ email })
  if (!user) {
    throw makeError('Invalid credentials', 401, 'UNAUTHORIZED')
  }

  if (!user.isActive) {
    throw makeError('Account is deactivated', 403, 'ACCOUNT_DEACTIVATED')
  }

  const match = await bcrypt.compare(password, user.passwordHash)
  if (!match) {
    throw makeError('Invalid credentials', 401, 'UNAUTHORIZED')
  }

  const accessToken = generateToken(user._id)

  return { user, accessToken }
}

/**
 * Re-issue an access token if the provided token is still valid.
 * @param {string} token
 * @returns {{ accessToken: string }}
 */
async function refreshAccessToken(token) {
  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw makeError('Invalid or expired token', 401, 'UNAUTHORIZED')
  }

  const user = await User.findById(payload.sub)
  if (!user || !user.isActive) {
    throw makeError('User not found or deactivated', 401, 'UNAUTHORIZED')
  }

  return { accessToken: generateToken(user._id) }
}

/**
 * Initiate a password reset — generates a token and stores its hash on the user.
 * @param {string} email
 * @returns {string|undefined} plain reset token, or undefined if user not found
 */
async function initiatePasswordReset(email) {
  const user = await User.findOne({ email })
  if (!user) return undefined

  const plainToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashToken(plainToken)

  user.passwordResetToken = tokenHash
  user.passwordResetExpiry = new Date(Date.now() + 30 * 60 * 1000) // 30 min
  await user.save()

  return plainToken
}

/**
 * Complete a password reset using the plain token.
 * @param {string} token
 * @param {string} newPassword
 */
async function resetPassword(token, newPassword) {
  const tokenHash = hashToken(token)

  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpiry: { $gt: new Date() },
  })

  if (!user) {
    throw makeError('Invalid or expired reset token', 400, 'VALIDATION_ERROR')
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS)
  user.passwordResetToken = undefined
  user.passwordResetExpiry = undefined
  await user.save()
}

/**
 * Handle an OAuth provider callback.
 * @param {{ id: string, emails: Array<{value:string}>, displayName: string }} profile
 * @param {'google'|'facebook'} provider
 * @returns {{ user: object, accessToken: string }}
 */
async function oauthCallback(profile, provider) {
  const providerId = profile.id
  const email = profile.emails?.[0]?.value
  const displayName = profile.displayName

  let user = await User.findOne({
    oauthProviders: { $elemMatch: { provider, providerId } },
  })

  if (!user && email) {
    user = await User.findOne({ email })
  }

  if (!user) {
    user = await User.create({
      email,
      displayName,
      passwordHash: null,
      oauthProviders: [{ provider, providerId }],
    })
  } else {
    const alreadyLinked = user.oauthProviders.some(
      (p) => p.provider === provider && p.providerId === providerId
    )
    if (!alreadyLinked) {
      user.oauthProviders.push({ provider, providerId })
      await user.save()
    }
  }

  const accessToken = generateToken(user._id)

  return { user, accessToken }
}

export { register, login, refreshAccessToken, initiatePasswordReset, resetPassword, oauthCallback }
