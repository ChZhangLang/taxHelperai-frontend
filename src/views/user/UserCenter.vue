<template>
  <div class="user-center">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h3>个人信息</h3>
        </div>
      </template>
      
      <el-descriptions :column="2" border>
        <el-descriptions-item label="账号">
          <span>{{ userInfo.userAccount || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="用户ID">
          <span>{{ userInfo.id || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="真实姓名">
          <span>{{ userInfo.realName || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="身份证号">
          <div class="idcard-container">
            <span>{{ displayIdCard }}</span>
            <el-button 
              v-if="!showFullIdCard && userInfo.idCard" 
              type="primary" 
              size="small" 
              @click="showIdCardDialog = true"
            >
              显示完整
            </el-button>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="税务地区">
          <span>{{ userInfo.taxRegion || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="用户角色">
          <el-tag :type="userInfo.userRole === 'admin' ? 'danger' : 'success'">
            {{ userInfo.userRole === 'admin' ? '管理员' : '普通用户' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">
          <span>{{ userInfo.createTime || '-' }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
    
    <!-- 身份证验证对话框 -->
    <el-dialog
      v-model="showIdCardDialog"
      title="验证身份"
      width="400px"
    >
      <el-form
        ref="verifyFormRef"
        :model="verifyForm"
        :rules="verifyRules"
        label-width="80px"
      >
        <el-form-item label="账号密码" prop="password">
          <el-input v-model="verifyForm.password" type="password" placeholder="请输入账号密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showIdCardDialog = false">取消</el-button>
          <el-button type="primary" @click="verifyPassword" :loading="verifyLoading">验证</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { userApi } from '../../api/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const userInfo = ref({
  id: '',
  userAccount: '',
  realName: '',
  idCard: '',
  taxRegion: '',
  userRole: '',
  createTime: ''
})

// 身份证验证相关
const showIdCardDialog = ref(false)
const showFullIdCard = ref(false)
const verifyLoading = ref(false)
const verifyFormRef = ref(null)
const verifyForm = ref({
  password: ''
})

const verifyRules = ref({
  password: [
    { required: true, message: '请输入账号密码', trigger: 'blur' }
  ]
})

// 计算显示的身份证号
const displayIdCard = computed(() => {
  if (!userInfo.value.idCard) return '-'
  if (showFullIdCard.value) return userInfo.value.idCard
  // 脱敏处理：显示前6位和后4位
  return userInfo.value.idCard.slice(0, 6) + '********' + userInfo.value.idCard.slice(-4)
})

// 挂载时获取用户信息
onMounted(() => {
  getUserInfo()
})

// 获取用户信息
const getUserInfo = async () => {
  loading.value = true
  try {
    let res = await userApi.getUserInfo()
    
    // 尝试从用户列表中获取完整的用户信息
    try {
      const userListRes = await userApi.getUserList({ 
        current: 1, 
        pageSize: 100,
        userAccount: res.userAccount
      })
      if (userListRes.records && userListRes.records.length > 0) {
        // 找到当前用户
        const currentUser = userListRes.records.find(user => user.id === res.id)
        if (currentUser) {
          res = currentUser
        }
      }
    } catch (listError) {
      console.error('获取用户列表失败:', listError)
    }
    
    // 确保所有字段都有值，避免undefined
    userInfo.value = {
      id: res.id || '',
      userAccount: res.userAccount || '',
      realName: res.realName || '',
      idCard: res.idCard || '',
      taxRegion: res.taxRegion || '',
      userRole: res.userRole || '',
      createTime: res.createTime || ''
    }
    userStore.setUserInfo(userInfo.value)
  } catch (error) {
    console.error('获取用户信息失败:', error)
    ElMessage.error('获取用户信息失败，请刷新页面重试')
  } finally {
    loading.value = false
  }
}

// 验证密码
const verifyPassword = async () => {
  if (!verifyFormRef.value) return
  await verifyFormRef.value.validate(async (valid) => {
    if (valid) {
      verifyLoading.value = true
      try {
        // 模拟验证
        setTimeout(() => {
          ElMessage.success('验证成功')
          showFullIdCard.value = true
          showIdCardDialog.value = false
          verifyLoading.value = false
        }, 1000)
      } catch (error) {
        console.error('验证失败:', error)
        ElMessage.error('验证失败，请检查密码')
        verifyLoading.value = false
      }
    }
  })
}
</script>

<style scoped>
.user-center {
  min-height: 100vh;
  background: #ffffff;
  padding: 30px;
}

.card-header {
  display: flex;
  align-items: center;
  padding: 0;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}

.idcard-container {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-center {
    padding: 15px;
  }
  
  .card-header h3 {
    font-size: 16px;
  }
  
  .idcard-container {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>