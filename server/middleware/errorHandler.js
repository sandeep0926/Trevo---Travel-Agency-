/**
 * Global error handler middleware.
 * Handles:
 *  - Custom service errors with err.statusCode + err.code (from auth.service, etc.)
 *  - Mongoose ValidationError (400)
 *  - JWT TokenExpiredError (401)
 *  - MongoDB duplicate key error code 11000 (409)
 *  - Fallback 500
 */
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  // Custom application errors thrown by service layer
  if (err.statusCode && err.code) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
    })
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      details: err.errors,
    })
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'UNAUTHORIZED' })
  }

  if (err.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'unknown'
    return res.status(409).json({ error: 'CONFLICT', field })
  }

  // Log unexpected errors (replace with a proper logger in production)
  console.error('[ErrorHandler]', err)

  return res.status(500).json({ error: 'INTERNAL_ERROR' })
}
