import { create } from 'zustand'
import api from '../lib/api.js'

const useAuthStore = create((set) => ({
  accessToken: null,
  user: null,

  login: async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    set({ accessToken: data.accessToken, user: data.user })
    return data
  },

  register: async (payload) => {
    const { data } = await api.post('/api/auth/register', payload)
    // We intentionally DO NOT set token or user here, 
    // to enforce login page redirect per user request.
    return data
  },

  logout: async () => {
    try { await api.post('/api/auth/logout') } catch (_) { }
    set({ accessToken: null, user: null })
  },

  setUser: (user) => set({ user }),
  setToken: (accessToken) => set({ accessToken }),
}))

export default useAuthStore
