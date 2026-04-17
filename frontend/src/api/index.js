import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
})

// 认证相关
export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  setPassword: (username, password) => api.post('/auth/register', { username, password }),
  logout: () => api.post('/auth/logout'),
  checkAuth: () => api.get('/auth/check')
}

// 数据相关
export const dataApi = {
  getShops: () => api.get('/shops'),
  getStyles: () => api.get('/styles'),
  getSalesCompare: (shop, styleCode, days = 10) => 
    api.get('/sales/compare', { params: { shop, style_code: styleCode, days } }),
  getStats: () => api.get('/data/stats'),
  getUploadLog: () => api.get('/data/upload-log'),
  uploadData: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/data/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

export default api
