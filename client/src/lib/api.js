import axios from 'axios'

const api = axios.create({ withCredentials: true })

let getToken = () => null
let setToken = () => { }
let doLogout = () => { }

export function initApiStore(store) {
  getToken = () => store.getState().accessToken
  setToken = (t) => store.getState().setToken(t)
  doLogout = () => store.getState().logout()
}

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Single token interception: Simple forced logout on unauthorized instead of queue/refresh loops
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      // Token is expired or invalid in a single-token system
      doLogout() // Clear auth store token 
    }
    return Promise.reject(error)
  }
)

export default api
