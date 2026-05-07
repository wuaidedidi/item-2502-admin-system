import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCurrentUser } from '../api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const user = ref(null)

  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const username = computed(() => user.value?.username || '')
  const nickname = computed(() => user.value?.nickname || user.value?.username || '')

  function setToken(newToken) {
    token.value = newToken
  }

  function setUser(newUser) {
    user.value = newUser
  }

  function updateUserInfo(info) {
    if (user.value) {
      user.value = { ...user.value, ...info }
    }
  }

  async function fetchUserInfo() {
    try {
      const res = await getCurrentUser()
      if (res.code === 200) {
        user.value = res.data
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

  function logout() {
    token.value = ''
    user.value = null
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    username,
    nickname,
    setToken,
    setUser,
    updateUserInfo,
    fetchUserInfo,
    logout
  }
}, {
  persist: {
    paths: ['token', 'user']
  }
})
