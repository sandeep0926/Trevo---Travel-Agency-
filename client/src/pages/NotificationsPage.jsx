import React, { useEffect, useState } from 'react'
import api from '../lib/api.js'
import { getSocket, connectSocket } from '../lib/socket.js'
import useAuthStore from '../store/useAuthStore.js'

const NOTIF_ICONS = {
  booking: '🧳',
  payment: '💳',
  promo: '🎁',
  system: '⚙️',
  default: '🔔',
}

export default function NotificationsPage() {
  const user = useAuthStore((s) => s.user)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/users/me/notifications')
      .then(({ data }) => setNotifications(data.notifications || data))
      .catch(() => {})
      .finally(() => setLoading(false))

    connectSocket()
    const socket = getSocket()
    if (!socket) return
    const handler = (notif) => setNotifications((prev) => [notif, ...prev])
    socket.on('notification', handler)
    return () => socket.off('notification', handler)
  }, [user])

  const markRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`)
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n))
    } catch {}
  }

  const markAllRead = async () => {
    const unread = notifications.filter((n) => !n.read)
    await Promise.all(unread.map((n) => api.put(`/api/notifications/${n._id}/read`).catch(() => {})))
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="hero-mesh text-white py-12 px-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-sm font-semibold uppercase tracking-widest mb-2">My Account</p>
            <h1 className="text-3xl font-black">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-blue-100 text-sm mt-1">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="glass rounded-xl px-4 py-2 text-sm font-semibold hover:bg-white/25 transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {notifications.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🔔</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-500 text-sm">No notifications yet. We'll let you know when something happens.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const icon = NOTIF_ICONS[n.type] || NOTIF_ICONS.default
              return (
                <div
                  key={n._id}
                  onClick={() => !n.read && markRead(n._id)}
                  className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    n.read
                      ? 'bg-white border-gray-100 hover:border-gray-200'
                      : 'bg-blue-50 border-blue-200 hover:bg-blue-100 shadow-sm'
                  }`}
                >
                  {/* Icon */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${
                    n.read ? 'bg-gray-100' : 'bg-blue-100'
                  }`}>
                    {icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-relaxed ${n.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                      {n.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(n.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {/* Unread dot */}
                  {!n.read && (
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0 mt-1.5" />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
