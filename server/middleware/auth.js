import jwt from 'jsonwebtoken'
import User from '../models/User.js'

/**
 * authenticate — Express middleware
 * Extracts the Bearer token from the Authorization header, verifies it,
 * loads the user from the database, and attaches them to req.user.
 *
 * Returns 401 { error: 'UNAUTHORIZED' } when:
 *   - Authorization header is missing or not a Bearer token
 *   - Token is expired or otherwise invalid
 *   - No user found for the token's `sub` claim
 *   - User account is inactive (isActive === false)
 */
export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'UNAUTHORIZED' })
  }

  const token = authHeader.slice(7) // strip "Bearer "

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({ error: 'UNAUTHORIZED' })
  }

  const user = await User.findById(payload.sub)
  if (!user || !user.isActive) {
    return res.status(401).json({ error: 'UNAUTHORIZED' })
  }

  req.user = user
  next()
}

/**
 * requireRole(...roles) — factory that returns an Express middleware.
 * Must be used after `authenticate` (relies on req.user being set).
 *
 * Returns 403 { error: 'FORBIDDEN' } when the authenticated user's role
 * is not included in the allowed roles list.
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ error: 'FORBIDDEN' })
    }
    next()
  }
}
