import { defineStore } from 'pinia'
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
})

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    isAuthenticated: false,
    loading: false
  }),
  
  actions: {
    async login(username, password) {
      this.loading = true
      try {
        const response = await api.post('/auth/login', { username, password })
        if (response.data.success) {
          this.user = response.data.user || { username }
          this.isAuthenticated = true
          return { success: true, needsPassword: response.data.needs_password }
        }
        return { success: false, message: response.data.message }
      } catch (error) {
        return { success: false, message: error.response?.data?.message || '登录失败' }
      } finally {
        this.loading = false
      }
    },
    
    async setPassword(username, password) {
      this.loading = true
      try {
        const response = await api.post('/auth/register', { username, password })
        if (response.data.success) {
          this.user = { username }
          this.isAuthenticated = true
          return { success: true }
        }
        return { success: false, message: response.data.message }
      } catch (error) {
        return { success: false, message: error.response?.data?.message || '设置密码失败' }
      } finally {
        this.loading = false
      }
    },
    
    async checkAuth() {
      try {
        const response = await api.get('/auth/check')
        if (response.data.authenticated) {
          this.user = response.data.user
          this.isAuthenticated = true
        } else {
          this.user = null
          this.isAuthenticated = false
        }
      } catch (error) {
        this.user = null
        this.isAuthenticated = false
      }
    },
    
    async logout() {
      try {
        await api.post('/auth/logout')
      } finally {
        this.user = null
        this.isAuthenticated = false
      }
    }
  }
})
