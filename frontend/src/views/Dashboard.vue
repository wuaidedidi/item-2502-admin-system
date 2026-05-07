<template>
  <div class="dashboard">
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1>欢迎回来，{{ userStore.nickname }}！</h1>
        <p>今天是 {{ currentDate }}，祝您工作愉快！</p>
      </div>
      <div class="welcome-illustration">
        🎯
      </div>
    </div>

    <a-row :gutter="24" class="stat-cards">
      <a-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card card-users">
          <div class="stat-icon">
            <team-outlined />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.userCount }}</div>
            <div class="stat-label">用户总数</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card card-products">
          <div class="stat-icon">
            <shopping-outlined />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.productCount }}</div>
            <div class="stat-label">商品总数</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card card-online">
          <div class="stat-icon">
            <rise-outlined />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.onSaleCount }}</div>
            <div class="stat-label">在售商品</div>
          </div>
        </div>
      </a-col>
      
      <a-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card card-admin">
          <div class="stat-icon">
            <crown-outlined />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.adminCount }}</div>
            <div class="stat-label">管理员数</div>
          </div>
        </div>
      </a-col>
    </a-row>

    <a-row :gutter="24" class="content-cards">
      <a-col :xs="24" :lg="16">
        <a-card title="快捷操作" class="quick-actions-card">
          <a-row :gutter="16">
            <a-col :span="8" v-if="userStore.isAdmin">
              <div class="action-item" @click="router.push('/users')">
                <div class="action-icon users">
                  <user-add-outlined />
                </div>
                <div class="action-text">用户管理</div>
              </div>
            </a-col>
            <a-col :span="8">
              <div class="action-item" @click="router.push('/products')">
                <div class="action-icon products">
                  <shopping-cart-outlined />
                </div>
                <div class="action-text">商品管理</div>
              </div>
            </a-col>
            <a-col :span="8">
              <div class="action-item" @click="router.push('/profile')">
                <div class="action-icon profile">
                  <setting-outlined />
                </div>
                <div class="action-text">个人设置</div>
              </div>
            </a-col>
          </a-row>
        </a-card>
      </a-col>
      
      <a-col :xs="24" :lg="8">
        <a-card title="系统信息" class="system-info-card">
          <div class="info-item">
            <span class="info-label">系统版本</span>
            <span class="info-value">v1.0.0</span>
          </div>
          <div class="info-item">
            <span class="info-label">当前用户</span>
            <a-tag :color="userStore.isAdmin ? 'purple' : 'blue'">
              {{ userStore.isAdmin ? '管理员' : '普通用户' }}
            </a-tag>
          </div>
          <div class="info-item">
            <span class="info-label">技术栈</span>
            <span class="info-value">Vue3 + Ant Design Vue</span>
          </div>
          <div class="info-item">
            <span class="info-label">后端技术</span>
            <span class="info-value">Node.js + Express</span>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  TeamOutlined,
  ShoppingOutlined,
  RiseOutlined,
  CrownOutlined,
  UserAddOutlined,
  ShoppingCartOutlined,
  SettingOutlined
} from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { useUserStore } from '../stores/user'
import { getUsers } from '../api/user'
import { getProducts } from '../api/product'

const router = useRouter()
const userStore = useUserStore()

const currentDate = computed(() => dayjs().format('YYYY年MM月DD日 dddd'))

const stats = ref({
  userCount: 0,
  productCount: 0,
  onSaleCount: 0,
  adminCount: 0
})

const fetchStats = async () => {
  try {
    // 获取用户统计
    if (userStore.isAdmin) {
      const userRes = await getUsers({ page: 1, pageSize: 1 })
      if (userRes.code === 200) {
        stats.value.userCount = userRes.data.total
      }
      
      const adminRes = await getUsers({ page: 1, pageSize: 1, role: 'admin' })
      if (adminRes.code === 200) {
        stats.value.adminCount = adminRes.data.total
      }
    }
    
    // 获取商品统计
    const productRes = await getProducts({ page: 1, pageSize: 1 })
    if (productRes.code === 200) {
      stats.value.productCount = productRes.data.total
    }
    
    const onSaleRes = await getProducts({ page: 1, pageSize: 1, status: 'on_sale' })
    if (onSaleRes.code === 200) {
      stats.value.onSaleCount = onSaleRes.data.total
    }
  } catch (error) {
    // 错误已在拦截器处理
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #fff;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);
}

.welcome-content h1 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #fff;
}

.welcome-content p {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

.welcome-illustration {
  font-size: 64px;
}

.stat-cards {
  margin-bottom: 24px;
}

.stat-card {
  padding: 24px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s;
  cursor: pointer;
  margin-bottom: 16px;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.card-users {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);
}

.card-products {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  box-shadow: 0 8px 24px rgba(17, 153, 142, 0.3);
}

.card-online {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 8px 24px rgba(245, 87, 108, 0.3);
}

.card-admin {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  box-shadow: 0 8px 24px rgba(79, 172, 254, 0.3);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 4px;
}

.content-cards {
  margin-bottom: 24px;
}

.quick-actions-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.action-item {
  text-align: center;
  padding: 24px 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: #f8f9fa;
}

.action-item:hover {
  background: #e8f4fd;
  transform: translateY(-2px);
}

.action-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 12px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
}

.action-icon.users {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.action-icon.products {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.action-icon.profile {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.action-text {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.system-info-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #666;
}

.info-value {
  color: #333;
  font-weight: 500;
}
</style>
