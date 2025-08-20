import axios from 'axios'

// 使用同源路径以便在开发环境通过 Vite 代理，避免 CORS
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export const http = axios.create({
  baseURL: API_BASE,
  // AI 可能耗时较长，将默认超时放宽到 120s
  timeout: 120000
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('im_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (res) => {
    // 后端统一返回 { code, message, data }
    const data = res.data
    if (data && typeof data.code !== 'undefined') {
      if (data.code === 0) return data.data
      return Promise.reject(new Error(data.message || '请求失败'))
    }
    return res.data
  },
  (err) => {
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      localStorage.removeItem('im_token')
      location.href = '/auth/login'
    }
    return Promise.reject(err)
  }
)
