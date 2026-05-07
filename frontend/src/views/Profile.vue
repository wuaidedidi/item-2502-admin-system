<template>
  <div class="profile-page">
    <a-row :gutter="24">
      <a-col :xs="24" :lg="8">
        <a-card class="profile-card">
          <div class="avatar-section">
            <a-avatar :size="100" class="user-avatar">
              {{ userStore.nickname?.charAt(0) || 'U' }}
            </a-avatar>
            <h2>{{ userStore.nickname || userStore.username }}</h2>
            <a-tag :color="userStore.isAdmin ? 'purple' : 'blue'" class="role-tag">
              {{ userStore.isAdmin ? '管理员' : '普通用户' }}
            </a-tag>
          </div>
          
          <a-divider />
          
          <div class="info-list">
            <div class="info-item">
              <user-outlined />
              <span>{{ userStore.user?.username }}</span>
            </div>
            <div class="info-item">
              <mail-outlined />
              <span>{{ userStore.user?.email || '未设置' }}</span>
            </div>
            <div class="info-item">
              <phone-outlined />
              <span>{{ userStore.user?.phone || '未设置' }}</span>
            </div>
            <div class="info-item">
              <calendar-outlined />
              <span>{{ formatDate(userStore.user?.created_at) }}</span>
            </div>
          </div>
        </a-card>
      </a-col>
      
      <a-col :xs="24" :lg="16">
        <a-card>
          <a-tabs v-model:activeKey="activeTab">
            <a-tab-pane key="profile" tab="个人信息">
              <a-form
                :model="profileForm"
                :rules="profileRules"
                :label-col="{ span: 4 }"
                :wrapper-col="{ span: 16 }"
                @finish="handleUpdateProfile"
              >
                <a-form-item label="用户名">
                  <a-input :value="userStore.username" disabled />
                </a-form-item>
                
                <a-form-item label="昵称" name="nickname">
                  <a-input
                    v-model:value="profileForm.nickname"
                    placeholder="请输入昵称"
                  />
                </a-form-item>
                
                <a-form-item label="邮箱" name="email">
                  <a-input
                    v-model:value="profileForm.email"
                    placeholder="请输入邮箱（选填）"
                  />
                </a-form-item>
                
                <a-form-item label="手机号" name="phone">
                  <a-input
                    v-model:value="profileForm.phone"
                    placeholder="请输入手机号（选填）"
                  />
                </a-form-item>
                
                <a-form-item :wrapper-col="{ offset: 4, span: 16 }">
                  <a-button type="primary" html-type="submit" :loading="profileLoading">
                    保存修改
                  </a-button>
                </a-form-item>
              </a-form>
            </a-tab-pane>
            
            <a-tab-pane key="password" tab="修改密码">
              <a-form
                ref="passwordFormRef"
                :model="passwordForm"
                :rules="passwordRules"
                :label-col="{ span: 4 }"
                :wrapper-col="{ span: 16 }"
                @finish="handleChangePassword"
              >
                <a-form-item label="原密码" name="oldPassword">
                  <a-input-password
                    v-model:value="passwordForm.oldPassword"
                    placeholder="请输入原密码"
                  />
                </a-form-item>
                
                <a-form-item label="新密码" name="newPassword">
                  <a-input-password
                    v-model:value="passwordForm.newPassword"
                    placeholder="请输入新密码（至少6位）"
                  />
                </a-form-item>
                
                <a-form-item label="确认密码" name="confirmPassword">
                  <a-input-password
                    v-model:value="passwordForm.confirmPassword"
                    placeholder="请确认新密码"
                  />
                </a-form-item>
                
                <a-form-item :wrapper-col="{ offset: 4, span: 16 }">
                  <a-button type="primary" html-type="submit" :loading="passwordLoading">
                    修改密码
                  </a-button>
                </a-form-item>
              </a-form>
            </a-tab-pane>
          </a-tabs>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { UserOutlined, MailOutlined, PhoneOutlined, CalendarOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { updateProfile, changePassword } from '../api/auth'
import { showSuccess } from '../api/request'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()

const activeTab = ref('profile')
const profileLoading = ref(false)
const passwordLoading = ref(false)
const passwordFormRef = ref(null)

const profileForm = reactive({
  nickname: '',
  email: '',
  phone: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateEmail = (rule, value) => {
  if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return Promise.reject('邮箱格式不正确')
  }
  return Promise.resolve()
}

const validatePhone = (rule, value) => {
  if (value && !/^1[3-9]\d{9}$/.test(value)) {
    return Promise.reject('手机号格式不正确')
  }
  return Promise.resolve()
}

const validateConfirmPassword = (rule, value) => {
  if (value && value !== passwordForm.newPassword) {
    return Promise.reject('两次输入的密码不一致')
  }
  return Promise.resolve()
}

const profileRules = {
  nickname: [{ max: 50, message: '昵称最多50个字符' }],
  email: [{ validator: validateEmail }],
  phone: [{ validator: validatePhone }]
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码' }],
  newPassword: [
    { required: true, message: '请输入新密码' },
    { min: 6, max: 50, message: '密码长度为6-50个字符' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码' },
    { validator: validateConfirmPassword }
  ]
}

const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD') : '-'
}

const initProfileForm = () => {
  const user = userStore.user
  if (user) {
    profileForm.nickname = user.nickname || ''
    profileForm.email = user.email || ''
    profileForm.phone = user.phone || ''
  }
}

const handleUpdateProfile = async () => {
  profileLoading.value = true
  try {
    const res = await updateProfile({
      nickname: profileForm.nickname,
      email: profileForm.email || undefined,
      phone: profileForm.phone || undefined
    })
    
    if (res.code === 200) {
      userStore.updateUserInfo({
        nickname: profileForm.nickname,
        email: profileForm.email,
        phone: profileForm.phone
      })
      showSuccess('个人信息更新成功')
    }
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    profileLoading.value = false
  }
}

const handleChangePassword = async () => {
  passwordLoading.value = true
  try {
    await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    
    showSuccess('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    passwordFormRef.value?.resetFields()
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    passwordLoading.value = false
  }
}

watch(() => userStore.user, () => {
  initProfileForm()
}, { immediate: true })

onMounted(() => {
  initProfileForm()
})
</script>

<style scoped>
.profile-page {
  padding: 0;
}

.profile-card {
  text-align: center;
  margin-bottom: 24px;
}

.avatar-section {
  padding: 24px 0;
}

.user-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-size: 42px;
  color: #fff;
  margin-bottom: 16px;
}

.avatar-section h2 {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
}

.role-tag {
  font-size: 13px;
}

.info-list {
  text-align: left;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  color: #666;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item :deep(.anticon) {
  font-size: 16px;
  color: #999;
}

:deep(.ant-tabs-content) {
  padding-top: 16px;
}
</style>
