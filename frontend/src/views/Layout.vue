<template>
  <a-layout class="admin-layout">
    <!-- 侧边栏 -->
    <a-layout-sider
      v-model:collapsed="collapsed"
      :trigger="null"
      collapsible
      class="layout-sider"
      width="240"
    >
      <div class="sider-logo">
        <span class="logo-icon">📊</span>
        <span v-if="!collapsed" class="logo-text">后台管理</span>
      </div>
      
      <a-menu
        v-model:selectedKeys="selectedKeys"
        theme="dark"
        mode="inline"
        class="sider-menu"
      >
        <a-menu-item key="/">
          <template #icon><home-outlined /></template>
          <router-link to="/">首页</router-link>
        </a-menu-item>
        
        <a-menu-item key="/users" v-if="userStore.isAdmin">
          <template #icon><team-outlined /></template>
          <router-link to="/users">用户管理</router-link>
        </a-menu-item>
        
        <a-menu-item key="/products">
          <template #icon><shopping-outlined /></template>
          <router-link to="/products">商品管理</router-link>
        </a-menu-item>
        
        <a-menu-item key="/profile">
          <template #icon><user-outlined /></template>
          <router-link to="/profile">个人中心</router-link>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>

    <a-layout>
      <!-- 顶部导航 -->
      <a-layout-header class="layout-header">
        <div class="header-left">
          <a-button
            type="text"
            @click="collapsed = !collapsed"
            class="trigger-btn"
          >
            <menu-unfold-outlined v-if="collapsed" />
            <menu-fold-outlined v-else />
          </a-button>
          <a-breadcrumb class="breadcrumb">
            <a-breadcrumb-item>
              <router-link to="/">首页</router-link>
            </a-breadcrumb-item>
            <a-breadcrumb-item v-if="currentRoute.meta?.title && currentRoute.path !== '/'">
              {{ currentRoute.meta.title }}
            </a-breadcrumb-item>
          </a-breadcrumb>
        </div>
        
        <div class="header-right">
          <a-dropdown>
            <div class="user-info">
              <a-avatar class="user-avatar">
                {{ userStore.nickname?.charAt(0) || 'U' }}
              </a-avatar>
              <span class="user-name">{{ userStore.nickname }}</span>
              <down-outlined />
            </div>
            <template #overlay>
              <a-menu>
                <a-menu-item key="profile" @click="router.push('/profile')">
                  <user-outlined />
                  <span style="margin-left: 8px">个人中心</span>
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout" @click="handleLogout">
                  <logout-outlined />
                  <span style="margin-left: 8px">退出登录</span>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>

      <!-- 内容区域 -->
      <a-layout-content class="layout-content">
        <router-view />
      </a-layout-content>

      <!-- 页脚 -->
      <a-layout-footer class="layout-footer">
        后台管理系统 ©2024 Created with Vue3 + Ant Design Vue
      </a-layout-footer>
    </a-layout>
  </a-layout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  HomeOutlined,
  TeamOutlined,
  ShoppingOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DownOutlined,
  LogoutOutlined
} from '@ant-design/icons-vue'
import { Modal } from 'ant-design-vue'
import { useUserStore } from '../stores/user'
import { showSuccess } from '../api/request'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const collapsed = ref(false)
const selectedKeys = ref([route.path])

const currentRoute = computed(() => route)

watch(() => route.path, (path) => {
  selectedKeys.value = [path]
})

const handleLogout = () => {
  Modal.confirm({
    title: '确认退出',
    content: '确定要退出登录吗？',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      userStore.logout()
      showSuccess('已退出登录')
      router.push('/login')
    }
  })
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

.layout-sider {
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
}

.sider-logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
}

.sider-menu {
  background: transparent;
  border-right: none;
}

.sider-menu :deep(.ant-menu-item) {
  margin: 4px 8px;
  border-radius: 8px;
  transition: all 0.3s;
}

.sider-menu :deep(.ant-menu-item-selected) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
}

.sider-menu :deep(.ant-menu-item a) {
  color: rgba(255, 255, 255, 0.85);
}

.sider-menu :deep(.ant-menu-item-selected a) {
  color: #fff;
}

.layout-header {
  background: #fff;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.trigger-btn {
  font-size: 18px;
  width: 40px;
  height: 40px;
}

.breadcrumb {
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f5f5;
}

.user-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-weight: 600;
}

.user-name {
  font-weight: 500;
  color: #333;
}

.layout-content {
  margin: 24px;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  min-height: calc(100vh - 200px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.layout-footer {
  text-align: center;
  color: #999;
  font-size: 12px;
  padding: 16px 50px;
}
</style>
