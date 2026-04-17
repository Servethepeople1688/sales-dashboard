<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>电商销量对比系统</h1>
        <p>对比单店铺与全平台款式销量</p>
      </div>
      
      <!-- 设置密码页面 -->
      <div v-if="needsSetPassword" class="login-form">
        <h2>设置密码</h2>
        <p class="tips">首次登录，请为用户 <strong>{{ username }}</strong> 设置密码</p>
        
        <div class="form-group">
          <label class="form-label">输入密码</label>
          <input 
            type="password" 
            v-model="password" 
            class="form-input" 
            placeholder="请输入密码（至少6位）"
            @keyup.enter="handleSetPassword"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">确认密码</label>
          <input 
            type="password" 
            v-model="confirmPassword" 
            class="form-input" 
            placeholder="请再次输入密码"
            @keyup.enter="handleSetPassword"
          />
        </div>
        
        <div v-if="message" :class="['message', messageType]">
          {{ message }}
        </div>
        
        <button class="btn btn-primary btn-block" @click="handleSetPassword" :disabled="loading">
          {{ loading ? '设置中...' : '确认设置' }}
        </button>
        
        <button class="btn btn-secondary btn-block" @click="handleBack">
          返回登录
        </button>
      </div>
      
      <!-- 登录页面 -->
      <div v-else class="login-form">
        <h2>用户登录</h2>
        
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input 
            type="text" 
            v-model="username" 
            class="form-input" 
            placeholder="请输入用户名"
            @keyup.enter="handleLogin"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">密码</label>
          <input 
            type="password" 
            v-model="password" 
            class="form-input" 
            placeholder="请输入密码"
            @keyup.enter="handleLogin"
          />
        </div>
        
        <div v-if="message" :class="['message', messageType]">
          {{ message }}
        </div>
        
        <button class="btn btn-primary btn-block" @click="handleLogin" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        
        <div class="tips-box">
          <p class="tips-title">默认用户:</p>
          <p class="tips-text">admin, user1, user2, user3, user4</p>
          <p class="tips-text">首次登录无需密码，点击登录即可</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const message = ref('')
const messageType = ref('')
const loading = ref(false)
const needsSetPassword = ref(false)

const showMessage = (text, type = 'message-error') => {
  message.value = text
  messageType.value = type
  setTimeout(() => { message.value = '' }, 3000)
}

const handleLogin = async () => {
  if (!username.value.trim()) {
    showMessage('请输入用户名')
    return
  }
  
  loading.value = true
  try {
    const result = await userStore.login(username.value.trim(), password.value || null)
    
    if (result.success) {
      if (result.needsPassword) {
        needsSetPassword.value = true
        message.value = ''
      } else {
        router.push('/dashboard')
      }
    } else {
      showMessage(result.message)
    }
  } finally {
    loading.value = false
  }
}

const handleSetPassword = async () => {
  if (!password.value) {
    showMessage('请输入密码')
    return
  }
  
  if (password.value.length < 6) {
    showMessage('密码至少6位')
    return
  }
  
  if (password.value !== confirmPassword.value) {
    showMessage('两次密码不一致')
    return
  }
  
  loading.value = true
  try {
    const result = await userStore.setPassword(username.value, password.value)
    
    if (result.success) {
      router.push('/dashboard')
    } else {
      showMessage(result.message)
    }
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  needsSetPassword.value = false
  password.value = ''
  confirmPassword.value = ''
  userStore.logout()
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.login-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  text-align: center;
  color: #fff;
}

.login-header h1 {
  font-size: 24px;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 14px;
  opacity: 0.9;
}

.login-form {
  padding: 30px;
}

.login-form h2 {
  font-size: 20px;
  text-align: center;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.tips {
  font-size: 14px;
  color: var(--text-secondary);
  text-align: center;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.btn-block {
  width: 100%;
  margin-top: 8px;
}

.tips-box {
  margin-top: 20px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 12px;
}

.tips-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.tips-text {
  color: var(--text-secondary);
  margin: 2px 0;
}
</style>
