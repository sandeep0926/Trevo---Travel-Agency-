import nodemailer from 'nodemailer'
import Notification from '../models/Notification.js'

// ── Socket.io reference ───────────────────────────────────────────────────────

let _io = null

/**
 * Set the Socket.io server instance so notifications can be pushed in real time.
 * Called from server.js after io is created.
 * @param {import('socket.io').Server} io
 */
export function setSocketIo(io) {
  _io = io
}

// ── Email ─────────────────────────────────────────────────────────────────────

/**
 * Build a Nodemailer transporter.
 * Uses SendGrid SMTP when SENDGRID_API_KEY is set; falls back to Ethereal for dev.
 */
async function createTransporter() {
  if (process.env.SENDGRID_API_KEY) {
    return nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY,
      },
    })
  }

  // Ethereal fallback for development / testing
  const testAccount = await nodemailer.createTestAccount()
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  })
}

/**
 * Send a transactional email with exponential-backoff retry (up to 3 attempts).
 * Failures are logged but never thrown — email is best-effort.
 *
 * @param {string} to            - Recipient email address
 * @param {string} subject       - Email subject line
 * @param {string} templateName  - Logical template name (used in text body)
 * @param {object} templateData  - Data to include in the plain-text body
 */
export async function sendEmail(to, subject, templateName, templateData) {
  const MAX_ATTEMPTS = 3

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const transporter = await createTransporter()

      const text = `${subject}\n\n${JSON.stringify(templateData, null, 2)}`

      await transporter.sendMail({
        from: process.env.EMAIL_FROM ?? 'noreply@travelagency.com',
        to,
        subject,
        text,
      })

      return // success — exit
    } catch (err) {
      const isLastAttempt = attempt === MAX_ATTEMPTS
      if (isLastAttempt) {
        console.error(`[NotificationService] sendEmail failed after ${MAX_ATTEMPTS} attempts:`, err.message)
        return // best-effort — don't throw
      }

      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, attempt - 1) * 1000
      console.warn(`[NotificationService] sendEmail attempt ${attempt} failed, retrying in ${delay}ms…`)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

// ── In-app notifications ──────────────────────────────────────────────────────

/**
 * Persist an in-app notification and push it to the user's Socket.io room.
 *
 * @param {string|import('mongoose').Types.ObjectId} userId
 * @param {string} type       - Notification type enum value
 * @param {string} message    - Human-readable message
 * @param {string|import('mongoose').Types.ObjectId} bookingId
 * @returns {Promise<import('mongoose').Document>} The saved Notification document
 */
export async function createInAppNotification(userId, type, message, bookingId) {
  const notification = await Notification.create({
    user: userId,
    type,
    message,
    booking: bookingId,
  })

  if (_io) {
    _io.to(`user:${userId}`).emit('notification', notification.toObject())
  }

  return notification
}

/**
 * Mark a single notification as read.
 * Throws a 404 error if the notification doesn't belong to the user.
 *
 * @param {string} notificationId
 * @param {string|import('mongoose').Types.ObjectId} userId
 * @returns {Promise<import('mongoose').Document>}
 */
export async function markAsRead(notificationId, userId) {
  const notification = await Notification.findOne({ _id: notificationId, user: userId })
  if (!notification) {
    const err = new Error('Notification not found')
    err.statusCode = 404
    err.code = 'NOT_FOUND'
    throw err
  }
  notification.isRead = true
  await notification.save()
  return notification
}

/**
 * Retrieve paginated notifications for a user plus their unread count.
 *
 * @param {string|import('mongoose').Types.ObjectId} userId
 * @param {{ page?: number, limit?: number }} pagination
 * @returns {Promise<{ notifications: object[], unreadCount: number }>}
 */
export async function getUserNotifications(userId, pagination = {}) {
  const page = parseInt(pagination.page ?? 1, 10)
  const limit = parseInt(pagination.limit ?? 20, 10)
  const skip = (page - 1) * limit

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ user: userId, isRead: false }),
  ])

  return { notifications, unreadCount }
}
