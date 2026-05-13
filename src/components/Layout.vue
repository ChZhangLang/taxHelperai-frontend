<template>
  <div class="layout-container" :class="{ 'admin-theme': isAdmin, 'user-theme': isUser }">
    <!-- 左侧导航栏 -->
    <aside class="sidebar">
      <div class="logo">{{ isAdmin ? '管理员后台' : '用户中心' }}</div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical-demo"
        @select="handleMenuSelect"
        :router="true"
      >
        <!-- 公共菜单 -->
        <template v-if="isUser">
          <el-menu-item index="/user">
            <el-icon><User /></el-icon>
            <span>用户中心</span>
          </el-menu-item>
          <el-menu-item index="/tax">
            <el-icon><Operation /></el-icon>
            <span>办税模块</span>
          </el-menu-item>
          <el-menu-item index="/special-deduction">
            <el-icon><DataAnalysis /></el-icon>
            <span>专项附加扣除</span>
          </el-menu-item>
          <el-menu-item index="/taxRecord">
            <el-icon><DataAnalysis /></el-icon>
            <span>查税模块</span>
          </el-menu-item>
          <el-menu-item index="/analysis">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据分析中心</span>
          </el-menu-item>
          <el-menu-item index="/policy">
            <el-icon><Document /></el-icon>
            <span>公众服务</span>
          </el-menu-item>
          <el-menu-item index="/message">
            <el-icon><Bell /></el-icon>
            <span>消息中心</span>
            <el-badge v-if="unreadCount > 0" :value="unreadCount" class="badge" />
          </el-menu-item>
        </template>
        
        <!-- 管理员菜单 -->
        <template v-if="isAdmin">
          <el-menu-item index="/user">
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </el-menu-item>
          <el-menu-item index="/users">
            <el-icon><UserFilled /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/tax">
            <el-icon><Operation /></el-icon>
            <span>办税模块</span>
          </el-menu-item>
          <el-menu-item index="/special-deduction">
            <el-icon><DataAnalysis /></el-icon>
            <span>专项附加扣除</span>
          </el-menu-item>
          <el-menu-item index="/taxRecord">
            <el-icon><DataAnalysis /></el-icon>
            <span>税收记录</span>
          </el-menu-item>
          <el-menu-item index="/policy">
            <el-icon><Document /></el-icon>
            <span>政策管理</span>
          </el-menu-item>
          <el-menu-item index="/guide">
            <el-icon><List /></el-icon>
            <span>申报指引</span>
          </el-menu-item>
          <el-menu-item index="/admin/income-analysis">
            <el-icon><PieChart /></el-icon>
            <span>收入分析</span>
          </el-menu-item>
          <el-menu-item index="/analysis">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据分析中心</span>
          </el-menu-item>
          <el-menu-item index="/message">
            <el-icon><Bell /></el-icon>
            <span>消息中心</span>
            <el-badge v-if="unreadCount > 0" :value="unreadCount" class="badge" />
          </el-menu-item>
        </template>
      </el-menu>
    </aside>
    
    <!-- 右侧主内容区 -->
    <main class="main-content">
      <!-- 顶部导航栏 -->
      <header class="header">
        <div class="header-left">
          <el-icon class="menu-toggle" @click="toggleSidebar"><Menu /></el-icon>
          {{ currentTitle }}
        </div>
        <div class="header-right">
          <div class="role-tag" :class="{ 'admin-tag': isAdmin, 'user-tag': isUser }">
            {{ isAdmin ? '管理员' : '用户' }}
          </div>
          <el-dropdown @command="handleDropdownCommand">
            <span class="user-info">
              {{ userStore.userInfo.realName ? userStore.userInfo.realName : (userStore.userInfo.userAccount || '用户') }}
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      
      <!-- 内容区域 -->
      <div class="content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Document, List, DataAnalysis, User, UserFilled, ArrowDown, Menu, Operation, PieChart, Bell } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'
import { userApi } from '../api/user'
import { messageApi } from '../api/message'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const sidebarCollapsed = ref(false)
const unreadCount = ref(0)

// 提供刷新未读计数的方法供其他组件调用
window.refreshUnreadCount = async () => {
  try {
    const res = await messageApi.getUnreadCount()
    unreadCount.value = res.unreadCount || 0
  } catch (error) {
    console.error('获取未读消息数量失败:', error)
  }
}

// 计算当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 计算当前页面标题
const currentTitle = computed(() => {
  return route.meta.title || (isAdmin.value ? '管理员后台' : '用户中心')
})

// 计算用户角色
const isAdmin = computed(() => {
  return userStore.userInfo.userRole === 'admin'
})

const isUser = computed(() => {
  return userStore.userInfo.userRole === 'user' || !userStore.userInfo.userRole
})

// 菜单选择处理
const handleMenuSelect = (key) => {
  router.push(key)
}

// 下拉菜单命令处理
const handleDropdownCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/user')
      break
    case 'logout':
      ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 清除本地存储中的用户信息
        localStorage.removeItem('userInfo')
        sessionStorage.removeItem('userInfo')
        userStore.clearUserInfo()
        router.push('/login')
        ElMessage.success('退出登录成功')
      })
      break
  }
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 挂载时获取用户信息
onMounted(() => {
  getUserInfo()
  getUnreadCount()
})

// 获取用户信息
const getUserInfo = async () => {
  try {
    const res = await userApi.getUserInfo()
    // 确保所有字段都有值，避免undefined
    const userInfo = {
      id: res.id || '',
      userAccount: res.userAccount || '',
      realName: res.realName || '',
      idCard: res.idCard || '',
      taxRegion: res.taxRegion || '',
      userRole: res.userRole || '',
      createTime: res.createTime || ''
    }
    userStore.setUserInfo(userInfo)
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

// 获取未读消息数量
const getUnreadCount = async () => {
  try {
    const res = await messageApi.getUnreadCount()
    unreadCount.value = res.unreadCount || 0
  } catch (error) {
    console.error('获取未读消息数量失败:', error)
  }
}
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
  transition: all 0.3s ease;
}

/* 左侧导航栏 */
.sidebar {
  width: 220px;
  background-color: #2c3e50;
  color: #fff;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.sidebar.collapsed {
  width: 64px;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  background-color: #34495e;
  transition: all 0.3s ease;
}

.logo.collapsed {
  font-size: 14px;
}

.el-menu-vertical-demo {
  flex: 1;
  background-color: #2c3e50;
  border-right: none;
}

.el-menu-vertical-demo .el-menu-item {
  color: #ecf0f1;
  height: 56px;
  line-height: 56px;
  margin: 0 10px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.el-menu-vertical-demo .el-menu-item:hover {
  background-color: #34495e;
  transform: translateX(4px);
}

.el-menu-vertical-demo .el-menu-item.is-active {
  background-color: #3498db;
  color: #fff;
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.4);
}

/* 消息徽章 */
.el-menu-vertical-demo .badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #e74c3c;
  color: #fff;
  font-size: 10px;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  border-radius: 8px;
  padding: 0 4px;
}

/* 右侧主内容区 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: all 0.3s ease;
}

/* 顶部导航栏 */
.header {
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  transition: all 0.3s ease;
}

.header-left {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-toggle {
  cursor: pointer;
  font-size: 20px;
  color: #666;
  transition: all 0.3s ease;
}

.menu-toggle:hover {
  color: #3498db;
  transform: rotate(180deg);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.role-tag {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.admin-tag {
  background-color: #e3f2fd;
  color: #1976d2;
  border: 1px solid #bbdefb;
}

.user-tag {
  background-color: #e8f5e8;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.user-info:hover {
  background-color: #f5f7fa;
  border-color: #e0e0e0;
  transform: translateY(-2px);
}

/* 内容区域 */
.content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: #f5f7fa;
  transition: all 0.3s ease;
  min-height: 0;
}

/* 管理员主题 */
.admin-theme .sidebar {
  background-color: #1a237e;
}

.admin-theme .logo {
  background-color: #283593;
}

.admin-theme .el-menu-vertical-demo {
  background-color: #1a237e;
}

.admin-theme .el-menu-vertical-demo .el-menu-item:hover {
  background-color: #283593;
}

.admin-theme .el-menu-vertical-demo .el-menu-item.is-active {
  background-color: #3949ab;
}

.admin-theme .header {
  background-color: #f8f9fa;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

/* 用户主题 */
.user-theme .sidebar {
  background-color: #1b5e20;
}

.user-theme .logo {
  background-color: #2e7d32;
}

.user-theme .el-menu-vertical-demo {
  background-color: #1b5e20;
}

.user-theme .el-menu-vertical-demo .el-menu-item:hover {
  background-color: #2e7d32;
}

.user-theme .el-menu-vertical-demo .el-menu-item.is-active {
  background-color: #388e3c;
}

.user-theme .header {
  background-color: #f1f8e9;
  box-shadow: 0 2px 8px rgba(46, 125, 50, 0.12);
}

/* 滚动条样式 */
.content::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.content::-webkit-scrollbar-thumb {
  background: #c1c1c1c;
  border-radius: 4px;
}

.content::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    height: 100vh;
    z-index: 1000;
    transform: translateX(-100%);
  }
  
  .sidebar.open {
    transform: translateX(0);
  }
  
  .main-content {
    margin-left: 0;
  }
}
</style>
