import request from './request'

// 获取商品列表
export const getProducts = (params) => {
  return request.get('/products', { params })
}

// 获取单个商品
export const getProduct = (id) => {
  return request.get(`/products/${id}`)
}

// 创建商品
export const createProduct = (data) => {
  return request.post('/products', data)
}

// 更新商品
export const updateProduct = (id, data) => {
  return request.put(`/products/${id}`, data)
}

// 删除商品
export const deleteProduct = (id) => {
  return request.delete(`/products/${id}`)
}

// 切换商品状态
export const toggleProductStatus = (id) => {
  return request.patch(`/products/${id}/status`)
}

// 获取分类列表
export const getCategories = () => {
  return request.get('/products/categories')
}
