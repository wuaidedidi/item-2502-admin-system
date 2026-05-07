<template>
  <div class="user-list">
    <div class="page-header">
      <h2>用户管理</h2>
      <a-button type="primary" @click="showModal()">
        <plus-outlined /> 新增用户
      </a-button>
    </div>

    <!-- 搜索区域 -->
    <div class="search-form">
      <a-form layout="inline" :model="searchParams">
        <a-form-item label="关键词">
          <a-input
            v-model:value="searchParams.keyword"
            placeholder="用户名/昵称/邮箱"
            allow-clear
            style="width: 180px"
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="角色">
          <a-select
            v-model:value="searchParams.role"
            placeholder="全部"
            allow-clear
            style="width: 120px"
          >
            <a-select-option value="admin">管理员</a-select-option>
            <a-select-option value="user">普通用户</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="searchParams.status"
            placeholder="全部"
            allow-clear
            style="width: 120px"
          >
            <a-select-option value="active">启用</a-select-option>
            <a-select-option value="disabled">禁用</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleSearch">
              <search-outlined /> 搜索
            </a-button>
            <a-button @click="handleReset">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </div>

    <!-- 用户表格 -->
    <a-table
      :columns="columns"
      :data-source="userList"
      :loading="loading"
      :pagination="pagination"
      @change="handleTableChange"
      row-key="id"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'avatar'">
          <a-avatar :style="{ backgroundColor: getAvatarColor(record.username) }">
            {{ record.nickname?.charAt(0) || record.username?.charAt(0) || 'U' }}
          </a-avatar>
        </template>
        
        <template v-if="column.key === 'role'">
          <a-tag :color="record.role === 'admin' ? 'purple' : 'blue'">
            {{ record.role === 'admin' ? '管理员' : '普通用户' }}
          </a-tag>
        </template>
        
        <template v-if="column.key === 'status'">
          <a-badge
            :status="record.status === 'active' ? 'success' : 'error'"
            :text="record.status === 'active' ? '启用' : '禁用'"
          />
        </template>
        
        <template v-if="column.key === 'created_at'">
          {{ formatDate(record.created_at) }}
        </template>
        
        <template v-if="column.key === 'action'">
          <a-space>
            <a-button type="link" size="small" @click="showModal(record)">
              编辑
            </a-button>
            <a-button
              type="link"
              size="small"
              :disabled="record.id === userStore.user.id"
              @click="handleToggleStatus(record)"
            >
              {{ record.status === 'active' ? '禁用' : '启用' }}
            </a-button>
            <a-popconfirm
              title="确定要删除该用户吗？"
              @confirm="handleDelete(record.id)"
              :disabled="record.id === userStore.user.id"
            >
              <a-button
                type="link"
                size="small"
                danger
                :disabled="record.id === userStore.user.id"
              >
                删除
              </a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 用户表单弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      :confirm-loading="submitLoading"
      @ok="handleSubmit"
      @cancel="handleCancel"
      width="500px"
    >
      <a-form
        ref="formRef"
        :model="formState"
        :rules="formRules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-form-item label="用户名" name="username">
          <a-input
            v-model:value="formState.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </a-form-item>
        
        <a-form-item label="密码" name="password" v-if="!isEdit">
          <a-input-password
            v-model:value="formState.password"
            placeholder="请输入密码"
          />
        </a-form-item>
        
        <a-form-item label="昵称" name="nickname">
          <a-input
            v-model:value="formState.nickname"
            placeholder="请输入昵称"
          />
        </a-form-item>
        
        <a-form-item label="邮箱" name="email">
          <a-input
            v-model:value="formState.email"
            placeholder="请输入邮箱（选填）"
          />
        </a-form-item>
        
        <a-form-item label="手机号" name="phone">
          <a-input
            v-model:value="formState.phone"
            placeholder="请输入手机号（选填）"
          />
        </a-form-item>
        
        <a-form-item label="角色" name="role">
          <a-radio-group
            v-model:value="formState.role"
            :disabled="isEdit && editingUser?.id === userStore.user.id"
          >
            <a-radio value="admin">管理员</a-radio>
            <a-radio value="user">普通用户</a-radio>
          </a-radio-group>
        </a-form-item>
        
        <a-form-item label="状态" name="status">
          <a-radio-group
            v-model:value="formState.status"
            :disabled="isEdit && editingUser?.id === userStore.user.id"
          >
            <a-radio value="active">启用</a-radio>
            <a-radio value="disabled">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { getUsers, createUser, updateUser, deleteUser, toggleUserStatus } from '../../api/user'
import { showSuccess } from '../../api/request'
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()

const loading = ref(false)
const userList = ref([])
const modalVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const editingUser = ref(null)
const formRef = ref(null)

const searchParams = reactive({
  keyword: '',
  role: undefined,
  status: undefined
})

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total) => `共 ${total} 条`
})

const formState = reactive({
  username: '',
  password: '',
  nickname: '',
  email: '',
  phone: '',
  role: 'user',
  status: 'active'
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

const formRules = {
  username: [
    { required: true, message: '请输入用户名' },
    { min: 2, max: 50, message: '用户名长度为2-50个字符' }
  ],
  password: [
    { required: true, message: '请输入密码' },
    { min: 6, max: 50, message: '密码长度为6-50个字符' }
  ],
  email: [{ validator: validateEmail }],
  phone: [{ validator: validatePhone }]
}

const columns = [
  { title: '头像', key: 'avatar', width: 70 },
  { title: '用户名', dataIndex: 'username', key: 'username' },
  { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '角色', key: 'role', width: 100 },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', key: 'created_at', width: 160 },
  { title: '操作', key: 'action', width: 180 }
]

const getAvatarColor = (name) => {
  const colors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae', '#87d068']
  const index = name ? name.charCodeAt(0) % colors.length : 0
  return colors[index]
}

const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const res = await getUsers({
      page: pagination.current,
      pageSize: pagination.pageSize,
      ...searchParams
    })
    if (res.code === 200) {
      userList.value = res.data.list
      pagination.total = res.data.total
    }
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  fetchUsers()
}

const handleReset = () => {
  searchParams.keyword = ''
  searchParams.role = undefined
  searchParams.status = undefined
  handleSearch()
}

const handleTableChange = (pag) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchUsers()
}

const showModal = (user = null) => {
  isEdit.value = !!user
  editingUser.value = user
  
  if (user) {
    formState.username = user.username
    formState.password = ''
    formState.nickname = user.nickname || ''
    formState.email = user.email || ''
    formState.phone = user.phone || ''
    formState.role = user.role
    formState.status = user.status
  } else {
    Object.assign(formState, {
      username: '',
      password: '',
      nickname: '',
      email: '',
      phone: '',
      role: 'user',
      status: 'active'
    })
  }
  
  modalVisible.value = true
}

const handleCancel = () => {
  modalVisible.value = false
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitLoading.value = true
    
    const data = {
      nickname: formState.nickname,
      email: formState.email || undefined,
      phone: formState.phone || undefined,
      role: formState.role,
      status: formState.status
    }
    
    if (isEdit.value) {
      await updateUser(editingUser.value.id, data)
      showSuccess('用户更新成功')
      
      // 如果编辑的是当前登录用户，同步更新用户信息到 store
      if (editingUser.value.id === userStore.user.id) {
        userStore.updateUserInfo({
          nickname: formState.nickname,
          email: formState.email || null,
          phone: formState.phone || null,
          role: formState.role,
          status: formState.status
        })
      }
    } else {
      await createUser({
        ...data,
        username: formState.username,
        password: formState.password
      })
      showSuccess('用户创建成功')
    }
    
    modalVisible.value = false
    fetchUsers()
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    submitLoading.value = false
  }
}

const handleToggleStatus = async (user) => {
  try {
    await toggleUserStatus(user.id)
    const statusText = user.status === 'active' ? '禁用' : '启用'
    showSuccess(`用户已${statusText}`)
    fetchUsers()
  } catch (error) {
    // 错误已在拦截器处理
  }
}

const handleDelete = async (id) => {
  try {
    await deleteUser(id)
    showSuccess('用户删除成功')
    fetchUsers()
  } catch (error) {
    // 错误已在拦截器处理
  }
}

onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.user-list {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.search-form {
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 24px;
}

:deep(.ant-table) {
  border-radius: 8px;
}

:deep(.ant-table-thead > tr > th) {
  background: #fafafa;
  font-weight: 600;
}
</style>
