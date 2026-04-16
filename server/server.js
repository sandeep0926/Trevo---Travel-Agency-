import 'dotenv/config'
import { createServer } from 'http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import createApp from './app.js'
import connectDB from './config/db.js'
import { setSocketIo } from './services/notification.service.js'

const PORT = process.env.PORT || 5000

async function start() {
  await connectDB()

  const app = createApp()

  // ── HTTP + Socket.io setup ────────────────────────────────────────────────
  const httpServer = createServer(app)

  const io = new Server(httpServer, {
    cors: { origin: '*' },
  })

  // JWT auth middleware for Socket.io connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) {
      return next(new Error('Authentication token required'))
    }
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET)
      socket.userId = payload.sub ?? payload.id ?? payload._id
      next()
    } catch (err) {
      next(new Error('Invalid or expired token'))
    }
  })

  io.on('connection', (socket) => {
    // Join the user's private room so targeted notifications can be emitted
    socket.join(`user:${socket.userId}`)
    console.log(`[Socket.io] User ${socket.userId} connected (${socket.id})`)

    socket.on('disconnect', () => {
      console.log(`[Socket.io] User ${socket.userId} disconnected (${socket.id})`)
    })
  })

  // Share io with NotificationService
  setSocketIo(io)

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
