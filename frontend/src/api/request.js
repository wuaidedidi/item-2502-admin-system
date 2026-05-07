import axios from 'axios'
import { message } from 'ant-design-vue'
import { useUserStore } from '../stores/user'
import router from '../router'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 消息去重
const recentMessages = new Set()
const showError = (msg) => {
  if (recentMessages.has(msg)) return
  recentMessages.add(msg)
  setTimeout(() => recentMessages.delete(msg), 2000)
  message.error({ content: msg, key: msg })
}

const showSuccess = (msg) => {
  message.success({ content: msg, key: msg })
}

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data
    
    // 业务错误
    if (res.code !== 200) {
      showError(res.message || '操作失败')
      const error = new Error(res.message)
      error._isBusinessError = true
      return Promise.reject(error)
    }
    
    return res
  },
  (error) => {
    // 已处理的业务错误
    if (error._isBusinessError) {
      return Promise.reject(error)
    }

    let msg = '操作失败'
    
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          msg = data?.message || '登录已过期，请重新登录'
          const userStore = useUserStore()
          userStore.logout()
          router.push('/login')
          break
        case 403:
          msg = data?.message || '权限不足'
          break
        case 404:
          msg = data?.message || '请求的资源不存在'
          break
        case 500:
          msg = data?.message || '服务器错误，请稍后重试'
          break
        default:
          msg = data?.message || `请求失败 (${status})`
      }
    } else if (error.code === 'ECONNABORTED') {
      msg = '请求超时，请稍后重试'
    } else if (!navigator.onLine) {
      msg = '网络错误，请检查网络连接'
    }

    showError(msg)
    return Promise.reject(error)
  }
)

export { showSuccess, showError }
export default request
