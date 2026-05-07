<template>
  <div class="product-list">
    <div class="page-header">
      <h2>商品管理</h2>
      <a-button type="primary" @click="showModal()" v-if="userStore.isAdmin">
        <plus-outlined /> 新增商品
      </a-button>
    </div>

    <!-- 搜索区域 -->
    <div class="search-form">
      <a-form layout="inline" :model="searchParams">
        <a-form-item label="关键词">
          <a-input
            v-model:value="searchParams.keyword"
            placeholder="商品名称/描述"
            allow-clear
            style="width: 180px"
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="分类">
          <a-select
            v-model:value="searchParams.category"
            placeholder="全部"
            allow-clear
            style="width: 140px"
          >
            <a-select-option v-for="cat in categories" :key="cat" :value="cat">
              {{ cat }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="searchParams.status"
            placeholder="全部"
            allow-clear
            style="width: 120px"
          >
            <a-select-option value="on_sale">在售</a-select-option>
            <a-select-option value="off_sale">下架</a-select-option>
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

    <!-- 商品表格 -->
    <a-table
      :columns="columns"
      :data-source="productList"
      :loading="loading"
      :pagination="pagination"
      @change="handleTableChange"
      row-key="id"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <div class="product-name">
            <a-avatar shape="square" :size="40" :style="{ backgroundColor: getCategoryColor(record.category) }">
              {{ record.name?.charAt(0) || 'P' }}
            </a-avatar>
            <div class="name-info">
              <div class="name">{{ record.name }}</div>
              <div class="category">{{ record.category }}</div>
            </div>
          </div>
        </template>
        
        <template v-if="column.key === 'price'">
          <span class="price">¥{{ formatPrice(record.price) }}</span>
        </template>
        
        <template v-if="column.key === 'stock'">
          <a-tag :color="record.stock > 10 ? 'green' : record.stock > 0 ? 'orange' : 'red'">
            {{ record.stock }}
          </a-tag>
        </template>
        
        <template v-if="column.key === 'status'">
          <a-badge
            :status="record.status === 'on_sale' ? 'success' : 'default'"
            :text="record.status === 'on_sale' ? '在售' : '下架'"
          />
        </template>
        
        <template v-if="column.key === 'created_at'">
          {{ formatDate(record.created_at) }}
        </template>
        
        <template v-if="column.key === 'action'">
          <a-space v-if="userStore.isAdmin">
            <a-button type="link" size="small" @click="showModal(record)">
              编辑
            </a-button>
            <a-button type="link" size="small" @click="handleToggleStatus(record)">
              {{ record.status === 'on_sale' ? '下架' : '上架' }}
            </a-button>
            <a-popconfirm
              title="确定要删除该商品吗？"
              @confirm="handleDelete(record.id)"
            >
              <a-button type="link" size="small" danger>删除</a-button>
            </a-popconfirm>
          </a-space>
          <span v-else class="text-muted">-</span>
        </template>
      </template>
    </a-table>

    <!-- 商品表单弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑商品' : '新增商品'"
      :confirm-loading="submitLoading"
      @ok="handleSubmit"
      @cancel="handleCancel"
      width="550px"
    >
      <a-form
        ref="formRef"
        :model="formState"
        :rules="formRules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-form-item label="商品名称" name="name">
          <a-input
            v-model:value="formState.name"
            placeholder="请输入商品名称"
          />
        </a-form-item>
        
        <a-form-item label="商品描述" name="description">
          <a-textarea
            v-model:value="formState.description"
            placeholder="请输入商品描述"
            :rows="3"
          />
        </a-form-item>
        
        <a-form-item label="价格" name="price">
          <a-input-number
            v-model:value="formState.price"
            :min="0"
            :precision="2"
            :step="0.01"
            style="width: 100%"
            placeholder="请输入价格"
          >
            <template #addonBefore>¥</template>
          </a-input-number>
        </a-form-item>
        
        <a-form-item label="库存" name="stock">
          <a-input-number
            v-model:value="formState.stock"
            :min="0"
            :precision="0"
            style="width: 100%"
            placeholder="请输入库存数量"
          />
        </a-form-item>
        
        <a-form-item label="分类" name="category">
          <a-select
            v-model:value="formState.category"
            placeholder="请选择分类"
            allow-clear
            show-search
          >
            <a-select-option v-for="cat in defaultCategories" :key="cat" :value="cat">
              {{ cat }}
            </a-select-option>
          </a-select>
        </a-form-item>
        
        <a-form-item label="状态" name="status">
          <a-radio-group v-model:value="formState.status">
            <a-radio value="on_sale">在售</a-radio>
            <a-radio value="off_sale">下架</a-radio>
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
import { 
  getProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  toggleProductStatus,
  getCategories 
} from '../../api/product'
import { showSuccess } from '../../api/request'
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()

const loading = ref(false)
const productList = ref([])
const categories = ref([])
const modalVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const editingProduct = ref(null)
const formRef = ref(null)

const defaultCategories = ['手机数码', '电脑办公', '智能穿戴', '家用电器', '生活用品', '未分类']

const searchParams = reactive({
  keyword: '',
  category: undefined,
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
  name: '',
  description: '',
  price: 0,
  stock: 0,
  category: undefined,
  status: 'on_sale'
})

const formRules = {
  name: [
    { required: true, message: '请输入商品名称' },
    { max: 100, message: '商品名称最多100个字符' }
  ],
  price: [{ required: true, message: '请输入价格' }]
}

const columns = [
  { title: '商品信息', key: 'name', width: 280 },
  { title: '价格', key: 'price', width: 120 },
  { title: '库存', key: 'stock', width: 80 },
  { title: '状态', key: 'status', width: 80 },
  { title: '创建时间', key: 'created_at', width: 160 },
  { title: '操作', key: 'action', width: 180 }
]

const getCategoryColor = (category) => {
  const colors = {
    '手机数码': '#1890ff',
    '电脑办公': '#52c41a',
    '智能穿戴': '#722ed1',
    '家用电器': '#fa8c16',
    '生活用品': '#eb2f96'
  }
  return colors[category] || '#666'
}

const formatPrice = (price) => {
  return Number(price).toFixed(2)
}

const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'
}

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await getProducts({
      page: pagination.current,
      pageSize: pagination.pageSize,
      ...searchParams
    })
    if (res.code === 200) {
      productList.value = res.data.list
      pagination.total = res.data.total
    }
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const res = await getCategories()
    if (res.code === 200) {
      categories.value = res.data
    }
  } catch (error) {
    // 错误已在拦截器处理
  }
}

const handleSearch = () => {
  pagination.current = 1
  fetchProducts()
}

const handleReset = () => {
  searchParams.keyword = ''
  searchParams.category = undefined
  searchParams.status = undefined
  handleSearch()
}

const handleTableChange = (pag) => {
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchProducts()
}

const showModal = (product = null) => {
  isEdit.value = !!product
  editingProduct.value = product
  
  if (product) {
    formState.name = product.name
    formState.description = product.description || ''
    formState.price = Number(product.price)
    formState.stock = product.stock
    formState.category = product.category
    formState.status = product.status
  } else {
    Object.assign(formState, {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      category: undefined,
      status: 'on_sale'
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
      name: formState.name,
      description: formState.description,
      price: formState.price,
      stock: formState.stock,
      category: formState.category || '未分类',
      status: formState.status
    }
    
    if (isEdit.value) {
      await updateProduct(editingProduct.value.id, data)
      showSuccess('商品更新成功')
    } else {
      await createProduct(data)
      showSuccess('商品创建成功')
    }
    
    modalVisible.value = false
    fetchProducts()
    fetchCategories()
  } catch (error) {
    // 错误已在拦截器处理
  } finally {
    submitLoading.value = false
  }
}

const handleToggleStatus = async (product) => {
  try {
    await toggleProductStatus(product.id)
    const statusText = product.status === 'on_sale' ? '下架' : '上架'
    showSuccess(`商品已${statusText}`)
    fetchProducts()
  } catch (error) {
    // 错误已在拦截器处理
  }
}

const handleDelete = async (id) => {
  try {
    await deleteProduct(id)
    showSuccess('商品删除成功')
    fetchProducts()
  } catch (error) {
    // 错误已在拦截器处理
  }
}

onMounted(() => {
  fetchProducts()
  fetchCategories()
})
</script>

<style scoped>
.product-list {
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

.product-name {
  display: flex;
  align-items: center;
  gap: 12px;
}

.name-info .name {
  font-weight: 500;
  color: #333;
}

.name-info .category {
  font-size: 12px;
  color: #999;
}

.price {
  font-weight: 600;
  color: #f5222d;
  font-size: 16px;
}

.text-muted {
  color: #999;
}

:deep(.ant-table) {
  border-radius: 8px;
}

:deep(.ant-table-thead > tr > th) {
  background: #fafafa;
  font-weight: 600;
}
</style>
