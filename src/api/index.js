import axios from 'axios'

// Auth API (Spring Boot - Port 8080)
export const authApi = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 30000,
})

// Data API (Node.js Prometheus - Port 3000)
export const dataApi = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 30000,
})

// Set token untuk data API juga
authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    // Set juga ke data API
    dataApi.defaults.headers.common['Authorization'] = `Bearer ${token}`
  }
  return config
})

// ===== AUTH ENDPOINTS (Spring Boot) =====
export const login = (username, password) => 
  authApi.post('/auth/login', { username, password })

export const logout = () => 
  authApi.post('/auth/logout')

export const getCurrentUser = () => 
  authApi.get('/auth/me')

export const changePassword = (currentPassword, newPassword) =>
  authApi.post('/auth/change-password', { 
    current_password: currentPassword, 
    new_password: newPassword 
  })

export const getAllUsers = () => 
  authApi.get('/users')

export const createUser = (data) => 
  authApi.post('/users', data)

export const updateUser = (id, data) => 
  authApi.put(`/users/${id}`, data)

export const deleteUser = (id) => 
  authApi.delete(`/users/${id}`)

export const toggleUserStatus = (id) => 
  authApi.post(`/users/${id}/toggle-status`)

export const resetUserPassword = (id, newPassword) => 
  authApi.post(`/users/${id}/reset-password`, { new_password: newPassword })

// ===== DATA ENDPOINTS (Node.js) =====
export const getDevices = () => dataApi.get('/devices')

export const getDevice = (instance) => 
  dataApi.get(`/devices/${encodeURIComponent(instance)}`)

export const getDeviceInterfaces = (instance) => 
  dataApi.get(`/devices/${encodeURIComponent(instance)}/interfaces`)

export const getTrafficBytes = (instance, params = {}) => 
  dataApi.get(`/traffic/${encodeURIComponent(instance)}/bytes`, { params })

export const getTrafficPackets = (instance, params = {}) => 
  dataApi.get(`/traffic/${encodeURIComponent(instance)}/packets`, { params })

export const getTrafficErrors = (instance, params = {}) => 
  dataApi.get(`/traffic/${encodeURIComponent(instance)}/errors`, { params })

export const getBandwidth = (instance, params = {}) => 
  dataApi.get(`/traffic/${encodeURIComponent(instance)}/bandwidth`, { params })

export const getCpu = (instance, params = {}) => 
  dataApi.get(`/system/${encodeURIComponent(instance)}/cpu`, { params })

export const getMemory = (instance, params = {}) => 
  dataApi.get(`/system/${encodeURIComponent(instance)}/memory`, { params })

export const getTemperature = (instance, params = {}) => 
  dataApi.get(`/system/${encodeURIComponent(instance)}/temperature`, { params })

export const getSystemOverview = (instance) => 
  dataApi.get(`/system/${encodeURIComponent(instance)}/overview`)