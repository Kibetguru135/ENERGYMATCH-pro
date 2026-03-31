import axios from 'axios'

// When your backend is running locally it will be on port 5000.
// When deployed, replace this with your Render.com URL e.g:
// https://energymatch-api.onrender.com
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // sends the JWT cookie automatically on every request
})

// ── Auth ──────────────────────────────────────────────────────
export const loginUser    = (data) => api.post('/auth/login', data)
export const registerUser = (data) => api.post('/auth/register', data)
export const logoutUser   = ()     => api.post('/auth/logout')

// ── Tasks ─────────────────────────────────────────────────────
export const getTasks     = ()          => api.get('/tasks')
export const createTask   = (data)      => api.post('/tasks', data)
export const updateTask   = (id, data)  => api.put(`/tasks/${id}`, data)
export const deleteTask   = (id)        => api.delete(`/tasks/${id}`)

// ── Analytics ─────────────────────────────────────────────────
export const getAnalytics = () => api.get('/analytics')

// ── User ──────────────────────────────────────────────────────
export const getMe        = ()     => api.get('/users/me')
export const updateMe     = (data) => api.put('/users/me', data)

export default api