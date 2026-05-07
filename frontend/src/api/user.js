import request from './request'

// 获取用户列表
export const getUsers = (params) => {
  return request.get('/users', { params })
}

// 获取单个用户
export const getUser = (id) => {
  return request.get(`/users/${id}`)
}

// 创建用户
export const createUser = (data) => {
  return request.post('/users', data)
}

// 更新用户
export const updateUser = (id, data) => {
  return request.put(`/users/${id}`, data)
}

// 删除用户
export const deleteUser = (id) => {
  return request.delete(`/users/${id}`)
}

// 切换用户状态
export const toggleUserStatus = (id) => {
  return request.patch(`/users/${id}/status`)
}
