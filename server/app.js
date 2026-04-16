import express from 'express'
import cors from 'cors'
import errorHandler from './middleware/errorHandler.js'
import authRoutes from './routes/auth.routes.js'
import oauthRoutes from './routes/oauth.routes.js'
import userRoutes from './routes/user.routes.js'
import packageRoutes from './routes/package.routes.js'
import bookingRoutes from './routes/booking.routes.js'
import reviewRoutes from './routes/review.routes.js'
import wishlistRoutes from './routes/wishlist.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import adminRoutes from './routes/admin.routes.js'
import itineraryRoutes from './routes/itinerary.routes.js'
import pdfRoutes from './routes/pdf.routes.js'
import chatRoutes from './routes/chat.routes.js'
import passport, { configurePassport } from './config/passport.js'

/**
 * Express app factory.
 * Does NOT call app.listen() — that is handled by server.js.
 */
export default function createApp() {
  const app = express()

  // ── Core middleware ──────────────────────────────────────────────────────────
  app.use(cors())
  app.use(express.json())

  // ── Passport initialisation ───────────────────────────────────────────────────
  configurePassport()
  app.use(passport.initialize())

  // ── Health check ─────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => res.json({ status: 'ok' }))

  // ── API routes ────────────────────────────────────────────────────────────────
  app.use('/api/auth', authRoutes)
  app.use('/api/auth', oauthRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/packages', packageRoutes)
  app.use('/api/bookings', bookingRoutes)
  app.use('/api/reviews', reviewRoutes)
  app.use('/api/wishlist', wishlistRoutes)
  app.use('/api/notifications', notificationRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/itinerary', itineraryRoutes)
  app.use('/api/pdf', pdfRoutes)
  app.use('/api/chat', chatRoutes)

  // ── Global error handler (must be last) ──────────────────────────────────────
  app.use(errorHandler)

  return app
}
