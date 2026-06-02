import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

// attach token via interceptor
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('loms_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (e) {
    // ignore
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status
    if (status === 401 || status === 403) {
      // simple session-expired handling: remove token and reload to trigger route guard
      localStorage.removeItem('loms_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export default api
