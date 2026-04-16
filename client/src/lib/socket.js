import { io } from 'socket.io-client'
import useAuthStore from '../store/useAuthStore.js'

let socket = null

export function connectSocket() {
  const token = useAuthStore.getState().accessToken
  if (!token || socket?.connected) return
  socket = io('/', {
    auth: { token },
    transports: ['websocket'],
  })
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}

export function getSocket() {
  return socket
}
