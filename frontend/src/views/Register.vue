<template>
  <div class="register-container">
    <div class="register-bg">
      <div class="register-bg-shape shape-1"></div>
      <div class="register-bg-shape shape-2"></div>
    </div>
    
    <div class="register-card">
      <div class="register-header">
        <div class="register-logo">
          <span class="logo-icon">✨</span>
        </div>
        <h1 class="register-title">创建账户</h1>
        <p class="register-subtitle">加入我们，开始您的管理之旅</p>
      </div>
      
      <a-form
        :model="formState"
        :rules="rules"
        @finish="handleRegister"
        layout="vertical"
        class="register-form"
      >
        <a-form-item name="username">
          <a-input
            v-model:value="formState.username"
            size="large"
            placeholder="请输入用户名"
            autocomplete="username"
          >
            <template #prefix>
              <user-outlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="formState.password"
            size="large"
            placeholder="请输入密码（至少6位）"
            autocomplete="new-password"
          >
            <template #prefix>
              <lock-outlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item name="confirmPassword">
          <a-input-password
            v-model:value="formState.confirmPassword"
            size="large"
            placeholder="请确认密码"
            autocomplete="new-password"
          >
            <template #prefix>
              <lock-outlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item name="nickname">
          <a-input
            v-model:value="formState.nickname"
            size="large"
            placeholder="请输入昵称（选填）"
          >
            <template #prefix>
              <smile-outlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="email">
          <a-input
            v-model:value="formState.email"
            size="large"
            placeholder="请输入邮箱（选填）"
          >
            <template #prefix>
              <mail-outlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            :loading="loading"
            block
            class="register-btn"
          >
            注 册
          </a-button>
        </a-form-item>
      </a-form>

      <div class="register-footer">
        <span>已有账户？</span>
        <router-link to="/login">立即登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserOutlined, LockOutlined, SmileOutlined, MailOutlined } from '@ant-design/icons-vue'
import { register } from '../api/auth'
import { showSuccess, showError } from '../api/request'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)

const formState = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  nickname: '',
  email: ''
})

const validatePassword = (rule, value) => {
  if (value && value.length < 6) {
    return Promise.reject('密码长度至少6位')
  }
  return Promise.resolve()
}

const validateConfirmPassword = (rule, value) => {
  if (value && value !== formState.password) {
    return Promise.reject('两次输入的密码不一致')
  }
  return Promise.resolve()
}

const validateEmail = (rule, value) => {
  if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return Promise.reject('邮箱格式不正确')
  }
  return Promise.resolve()
}

const rules = {
  username: [
    { required: true, message: '请输入用户名' },
    { min: 2, max: 50, message: '用户名长度为2-50个字符' }
  ],
  password: [
    { required: true, message: '请输入密码' },
    { validator: validatePassword }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码' },
    { validator: validateConfirmPassword }
  ],
  email: [{ validator: validateEmail }]
}

const handleRegister = async () => {
  loading.value = true
  try {
    const res = await register({
      username: formState.username,
      password: formState.password,
      nickname: formState.nickname || formState.username,
      email: formState.email || undefined
    })
    
    userStore.setToken(res.data.token)
    userStore.setUser(res.data.user)
    showSuccess('注册成功')
    router.push('/')
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.register-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.register-bg-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.1;
  background: #fff;
}

.shape-1 {
  width: 500px;
  height: 500px;
  top: -150px;
  left: -150px;
  animation: float 8s ease-in-out infinite;
}

.shape-2 {
  width: 350px;
  height: 350px;
  bottom: -100px;
  right: -100px;
  animation: float 6s ease-in-out infinite reverse;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.register-card {
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 1;
}

.register-header {
  text-align: center;
  margin-bottom: 24px;
}

.register-logo {
  width: 70px;
  height: 70px;
  margin: 0 auto 12px;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(17, 153, 142, 0.4);
}

.logo-icon {
  font-size: 32px;
}

.register-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 6px;
}

.register-subtitle {
  color: #666;
  font-size: 14px;
}

.register-form :deep(.ant-input-affix-wrapper) {
  border-radius: 10px;
  padding: 10px 14px;
  background: #f8f9fa;
  border: 2px solid transparent;
  transition: all 0.3s;
}

.register-form :deep(.ant-input-affix-wrapper:hover),
.register-form :deep(.ant-input-affix-wrapper-focused) {
  background: #fff;
  border-color: #11998e;
}

.register-form :deep(.ant-input) {
  background: transparent;
}

.register-form :deep(.ant-form-item) {
  margin-bottom: 16px;
}

.register-btn {
  height: 48px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  border: none;
  box-shadow: 0 8px 24px rgba(17, 153, 142, 0.4);
  transition: all 0.3s;
}

.register-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 32px rgba(17, 153, 142, 0.5);
}

.register-footer {
  text-align: center;
  color: #666;
  margin-top: 16px;
}

.register-footer a {
  color: #11998e;
  font-weight: 600;
  margin-left: 4px;
}
</style>
