<template>
  <div class="login-container">
    <div class="login-left">
      <div class="login-left-content">
        <h1 class="login-logo">税收管理系统</h1>
        <p class="login-slogan">智能税务助手，让办税更简单</p>
        <div class="login-features">
          <div class="feature-item">
            <el-icon><DataAnalysis /></el-icon>
            <span>智能税收计算</span>
          </div>
          <div class="feature-item">
            <el-icon><Document /></el-icon>
            <span>政策法规查询</span>
          </div>
          <div class="feature-item">
            <el-icon><List /></el-icon>
            <span>申报流程指引</span>
          </div>
        </div>
      </div>
    </div>
    <div class="login-right">
      <div class="login-card">
        <h2 class="login-title">{{ isLogin ? '欢迎登录' : '用户注册' }}</h2>
        <p class="login-subtitle">{{ isLogin ? '请输入您的账号和密码' : '请填写注册信息' }}</p>
        
        <!-- 登录表单 -->
        <el-form
          v-if="isLogin"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-width="80px"
          class="login-form"
        >
          <el-form-item label="账号" prop="userAccount">
            <el-input v-model="loginForm.userAccount" placeholder="请输入手机号" :prefix-icon="User" />
          </el-form-item>
          <el-form-item label="密码" prop="userPassword">
            <el-input
              v-model="loginForm.userPassword"
              type="password"
              placeholder="请输入密码"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>
          <el-form-item>
            <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              class="login-button"
              @click="handleLogin"
              :loading="loading"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 注册表单 -->
        <el-form
          v-else
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          label-width="100px"
          class="login-form"
        >
          <el-form-item label="账号" prop="userAccount">
            <el-input v-model="registerForm.userAccount" placeholder="请输入手机号" :prefix-icon="User" />
          </el-form-item>
          <el-form-item label="密码" prop="userPassword">
            <el-input
              v-model="registerForm.userPassword"
              type="password"
              placeholder="请输入密码"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>
          <el-form-item label="确认密码" prop="checkPassword">
            <el-input
              v-model="registerForm.checkPassword"
              type="password"
              placeholder="请再次输入密码"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>
          <el-form-item label="真实姓名" prop="realName">
            <el-input v-model="registerForm.realName" placeholder="请输入真实姓名" />
          </el-form-item>
          <el-form-item label="身份证号" prop="idCard">
            <el-input v-model="registerForm.idCard" placeholder="请输入身份证号" />
          </el-form-item>
          <el-form-item label="税务地区" prop="taxRegion">
            <el-input v-model="registerForm.taxRegion" placeholder="请输入税务地区（选填）" />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              class="login-button"
              @click="handleRegister"
              :loading="loading"
            >
              注册
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="switch-auth">
          <span>{{ isLogin ? '还没有账号？' : '已有账号？' }}</span>
          <el-button type="text" @click="switchAuthMode">
            {{ isLogin ? '立即注册' : '立即登录' }}
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { userApi } from '../api/user'
import { ElMessage } from 'element-plus'
import { User, Lock, DataAnalysis, Document, List } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const registerFormRef = ref(null)
const loading = ref(false)
const isLogin = ref(true)

// 登录表单
const loginForm = ref({
  userAccount: '',
  userPassword: '',
  remember: false
})

// 注册表单
const registerForm = ref({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
  realName: '',
  idCard: '',
  taxRegion: ''
})

// 登录表单验证规则
const loginRules = ref({
  userAccount: [
    { required: true, message: '请输入账号', trigger: 'blur' }
  ],
  userPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
})

// 注册表单验证规则
const registerRules = ref({
  userAccount: [
    { required: true, message: '请输入账号', trigger: 'blur' }
  ],
  userPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  checkPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.value.userPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' }
  ]
})

// 切换登录/注册模式
const switchAuthMode = () => {
  isLogin.value = !isLogin.value
  // 清空表单
  if (loginFormRef.value) {
    loginFormRef.value.resetFields()
  }
  if (registerFormRef.value) {
    registerFormRef.value.resetFields()
  }
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await userApi.login({ 
          userAccount: loginForm.value.userAccount,
          userPassword: loginForm.value.userPassword
        })
        
        // 登录成功后，获取完整的用户信息
        let userInfo = await userApi.getUserInfo()
        
        userStore.setUserInfo(userInfo)
        
        if (loginForm.value.remember) {
          localStorage.setItem('userInfo', JSON.stringify(userInfo))
        } else {
          sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
        }
        
        router.push('/user')
        ElMessage.success('登录成功')
      } catch (error) {
        console.error('登录失败:', error)
        ElMessage.error('登录失败，请检查账号和密码')
      } finally {
        loading.value = false
      }
    }
  })
}

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await userApi.register({
          userAccount: registerForm.value.userAccount,
          userPassword: registerForm.value.userPassword,
          checkPassword: registerForm.value.checkPassword,
          realName: registerForm.value.realName,
          idCard: registerForm.value.idCard,
          taxRegion: registerForm.value.taxRegion
        })
        
        ElMessage.success('注册成功，请登录')
        switchAuthMode()
      } catch (error) {
        console.error('注册失败:', error)
        ElMessage.error('注册失败，请检查输入信息')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧内容区 */
.login-left {
  flex: 1;
  background: linear-gradient(135deg, #1976d2 0%, #2196f3 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  padding: 0 50px;
  animation: fadeInLeft 0.8s ease-out;
}

.login-left-content {
  max-width: 400px;
  text-align: center;
}

.login-logo {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 20px;
  animation: slideUp 0.6s ease-out 0.2s both;
}

.login-slogan {
  font-size: 18px;
  margin-bottom: 40px;
  opacity: 0.9;
  animation: slideUp 0.6s ease-out 0.4s both;
}

.login-features {
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: slideUp 0.6s ease-out 0.6s both;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  opacity: 0.9;
  transition: transform 0.3s ease;
}

.feature-item:hover {
  transform: translateX(10px);
}

.feature-item el-icon {
  font-size: 20px;
}

/* 右侧登录区 */
.login-right {
  width: 450px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
  animation: fadeInRight 0.8s ease-out;
}

.login-card {
  width: 85%;
  max-width: 400px;
  padding: 40px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  animation: slideUp 0.6s ease-out 0.3s both;
}

.login-title {
  text-align: center;
  margin-bottom: 10px;
  color: #333;
  font-size: 28px;
  font-weight: bold;
}

.login-subtitle {
  text-align: center;
  margin-bottom: 30px;
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-top: 20px;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: bold;
  margin-top: 20px;
  transition: all 0.3s ease;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.4);
}

.switch-auth {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.switch-auth el-button {
  color: #409eff;
  font-weight: bold;
}

.switch-auth el-button:hover {
  color: #66b1ff;
  text-decoration: underline;
}

/* 动画效果 */
@keyframes fadeInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-left {
    display: none;
  }
  
  .login-right {
    width: 100%;
  }
  
  .login-card {
    width: 90%;
    padding: 30px;
  }
}
</style>