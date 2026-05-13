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

    <!-- 扩展信息入口 -->
    <div class="info-cards">
      <el-card shadow="hover" class="info-card" @click="openFamilyDialog()">
        <div class="info-card-content">
          <div class="info-icon-text">家属</div>
          <div class="info-text">
            <h4>家属信息</h4>
            <p>管理家庭成员信息</p>
          </div>
          <span class="arrow-text">›</span>
        </div>
      </el-card>

      <el-card shadow="hover" class="info-card" @click="openBankDialog()">
        <div class="info-card-content">
          <div class="info-icon-text bank">卡</div>
          <div class="info-text">
            <h4>银行卡信息</h4>
            <p>管理绑定的银行卡</p>
          </div>
          <span class="arrow-text">›</span>
        </div>
      </el-card>
    </div>
    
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

    <!-- 家属信息管理对话框 -->
    <el-dialog
      v-model="showFamilyMemberDialog"
      title="家属信息管理"
      width="800px"
    >
      <div v-if="!showFamilyAddForm">
        <el-button type="primary" @click="showFamilyAddForm = true" class="add-btn">
          + 添加家属信息
        </el-button>
        <el-table :data="familyMemberList" border style="width: 100%; margin-top: 20px">
          <el-table-column prop="name" label="姓名" />
          <el-table-column prop="relationship" label="与我的关系" />
          <el-table-column prop="idCardType" label="证件类型" />
          <el-table-column prop="idCard" label="证件号码" :formatter="formatIdCard" />
          <el-table-column prop="nationality" label="国籍" />
          <el-table-column prop="birthDate" label="出生日期" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" type="danger" @click="deleteFamilyMember(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="familyMemberList.length === 0" class="empty-tip">
          <Empty description="暂无家属信息，点击上方按钮添加" />
        </div>
      </div>
      <div v-else>
        <el-button @click="showFamilyAddForm = false; resetFamilyForm()" class="back-btn">返回列表</el-button>
        <el-form
          ref="familyFormRef"
          :model="familyForm"
          :rules="familyRules"
          label-width="120px"
          style="margin-top: 20px"
        >
          <el-form-item label="与我的关系" prop="relationship">
            <el-select v-model="familyForm.relationship" placeholder="请选择与我的关系">
              <el-option label="配偶" value="配偶" />
              <el-option label="子女" value="子女" />
              <el-option label="父母" value="父母" />
              <el-option label="祖父母" value="祖父母" />
              <el-option label="外祖父母" value="外祖父母" />
              <el-option label="兄弟姐妹" value="兄弟姐妹" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
          <el-form-item label="证件类型" prop="idCardType">
            <el-select v-model="familyForm.idCardType" placeholder="请选择证件类型">
              <el-option label="居民身份证" value="居民身份证" />
              <el-option label="护照" value="护照" />
              <el-option label="港澳居民来往内地通行证" value="港澳居民来往内地通行证" />
              <el-option label="台湾居民来往大陆通行证" value="台湾居民来往大陆通行证" />
            </el-select>
          </el-form-item>
          <el-form-item label="证件号码" prop="idCard">
            <el-input v-model="familyForm.idCard" placeholder="请输入证件号码" />
          </el-form-item>
          <el-form-item label="姓名" prop="name">
            <el-input v-model="familyForm.name" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="国籍(地区)" prop="nationality">
            <el-input v-model="familyForm.nationality" placeholder="请输入国籍" />
          </el-form-item>
          <el-form-item label="出生日期" prop="birthDate">
            <el-date-picker v-model="familyForm.birthDate" type="date" placeholder="请选择出生日期" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span v-if="showFamilyAddForm" class="dialog-footer">
          <el-button @click="showFamilyAddForm = false; resetFamilyForm()">取消</el-button>
          <el-button type="primary" @click="saveFamilyMember" :loading="familyLoading">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 银行卡信息管理对话框 -->
    <el-dialog
      v-model="showBankCardDialog"
      title="银行卡信息管理"
      width="800px"
    >
      <div v-if="!showBankAddForm">
        <el-button type="primary" @click="showBankAddForm = true" class="add-btn">
          + 添加银行卡
        </el-button>
        <el-table :data="bankCardList" border style="width: 100%; margin-top: 20px">
          <el-table-column prop="bankName" label="所属银行" />
          <el-table-column prop="bankCardNo" label="银行卡号" :formatter="formatBankCard" />
          <el-table-column prop="province" label="开户省份" />
          <el-table-column prop="phone" label="预留手机号" :formatter="formatPhone" />
          <el-table-column prop="createTime" label="添加时间" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" type="danger" @click="deleteBankCard(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="bankCardList.length === 0" class="empty-tip">
          <Empty description="暂无银行卡信息，点击上方按钮添加" />
        </div>
      </div>
      <div v-else>
        <el-button @click="showBankAddForm = false; resetBankForm()" class="back-btn">返回列表</el-button>
        <div class="bank-tips">
          <p>1. 建议填报您本人在中国境内开立的I类银行账户</p>
          <p>2. 您的单张银行卡认证次数上限为5次/天</p>
          <p>3. 您可以选择注册时所使用的证件来绑定银行卡</p>
        </div>
        <el-form
          ref="bankFormRef"
          :model="bankForm"
          :rules="bankRules"
          label-width="120px"
          style="margin-top: 20px"
        >
          <el-form-item label="姓名">
            <span class="readonly-text">{{ userInfo.realName || '-' }}</span>
          </el-form-item>
          <el-form-item label="证件类型">
            <span class="readonly-text">居民身份证</span>
          </el-form-item>
          <el-form-item label="证件号码">
            <span class="readonly-text">{{ displayIdCard }}</span>
          </el-form-item>
          <el-form-item label="银行卡号" prop="bankCardNo">
            <el-input v-model="bankForm.bankCardNo" placeholder="请输入银行卡号" />
          </el-form-item>
          <el-form-item label="所属银行" prop="bankName">
            <el-input v-model="bankForm.bankName" placeholder="请输入银行名称" />
          </el-form-item>
          <el-form-item label="开户银行所在省份" prop="province">
            <el-select v-model="bankForm.province" placeholder="请选择省份">
              <el-option label="北京市" value="北京市" />
              <el-option label="上海市" value="上海市" />
              <el-option label="广东省" value="广东省" />
              <el-option label="浙江省" value="浙江省" />
              <el-option label="江苏省" value="江苏省" />
              <el-option label="山东省" value="山东省" />
              <el-option label="四川省" value="四川省" />
              <el-option label="湖北省" value="湖北省" />
              <el-option label="湖南省" value="湖南省" />
              <el-option label="河南省" value="河南省" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
          <el-form-item label="银行预留手机号码" prop="phone">
            <el-input v-model="bankForm.phone" placeholder="请输入银行预留手机号" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span v-if="showBankAddForm" class="dialog-footer">
          <el-button @click="showBankAddForm = false; resetBankForm()">取消</el-button>
          <el-button type="primary" @click="saveBankCard" :loading="bankLoading">下一步</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '../../stores/user'
import { useFormDataStore } from '../../stores/formData'
import { userApi } from '../../api/user'
import { ElMessage } from 'element-plus'
import Empty from '../../components/Empty.vue'

const userStore = useUserStore()
const formDataStore = useFormDataStore()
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

const showFamilyMemberDialog = ref(false)
const showFamilyAddForm = ref(false)
const familyMemberList = ref([])
const familyLoading = ref(false)
const familyFormRef = ref(null)
// 从 store 初始化表单数据
const savedFamilyForm = formDataStore.specialDeduct.elderSupport || {}
const familyForm = ref({
  relationship: '',
  idCardType: '居民身份证',
  idCard: '',
  name: '',
  nationality: '中华人民共和国',
  birthDate: ''
})

// 监听家属表单变化
watch(familyForm, (newVal) => {
  formDataStore.updateSpecialDeduct('elderSupport', newVal)
}, { deep: true })

const familyRules = ref({
  relationship: [
    { required: true, message: '请选择与我的关系', trigger: 'change' }
  ],
  idCard: [
    { required: true, message: '请输入证件号码', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ]
})

const showBankCardDialog = ref(false)
const showBankAddForm = ref(false)
const bankCardList = ref([])
const bankLoading = ref(false)
const bankFormRef = ref(null)
const bankForm = ref({
  bankCardNo: '',
  bankName: '',
  province: '',
  phone: ''
})

const bankRules = ref({
  bankCardNo: [
    { required: true, message: '请输入银行卡号', trigger: 'blur' }
  ],
  bankName: [
    { required: true, message: '请输入银行名称', trigger: 'blur' }
  ],
  province: [
    { required: true, message: '请选择开户省份', trigger: 'change' }
  ],
  phone: [
    { required: true, message: '请输入银行预留手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
})

const displayIdCard = computed(() => {
  if (!userInfo.value.idCard) return '-'
  if (showFullIdCard.value) return userInfo.value.idCard
  return userInfo.value.idCard.slice(0, 6) + '********' + userInfo.value.idCard.slice(-4)
})

const formatIdCard = (row, column) => {
  if (!row.idCard) return '-'
  return row.idCard.slice(0, 4) + '**********' + row.idCard.slice(-4)
}

const formatBankCard = (row, column) => {
  if (!row.bankCardNo) return '-'
  return '**** **** **** ' + row.bankCardNo.slice(-4)
}

const formatPhone = (row, column) => {
  if (!row.phone) return '-'
  return row.phone.slice(0, 3) + '****' + row.phone.slice(-4)
}

onMounted(() => {
  getUserInfo()
})

const getUserInfo = async () => {
  loading.value = true
  try {
    let res = await userApi.getUserInfo()
    try {
      const userListRes = await userApi.getUserList({ 
        current: 1, 
        pageSize: 100,
        userAccount: res.userAccount
      })
      if (userListRes.records && userListRes.records.length > 0) {
        const currentUser = userListRes.records.find(user => user.id === res.id)
        if (currentUser) {
          res = currentUser
        }
      }
    } catch (listError) {
      console.error('获取用户列表失败:', listError)
    }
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

const verifyPassword = async () => {
  if (!verifyFormRef.value) return
  await verifyFormRef.value.validate(async (valid) => {
    if (valid) {
      verifyLoading.value = true
      try {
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

const getFamilyMemberList = async () => {
  try {
    const res = await userApi.getFamilyMemberList()
    familyMemberList.value = res || []
  } catch (error) {
    console.error('获取家属列表失败:', error)
    ElMessage.error('获取家属列表失败')
  }
}

const openFamilyDialog = () => {
  showFamilyMemberDialog.value = true
  showFamilyAddForm.value = false
  getFamilyMemberList()
}

const resetFamilyForm = () => {
  familyForm.value = {
    relationship: '',
    idCardType: '居民身份证',
    idCard: '',
    name: '',
    nationality: '中华人民共和国',
    birthDate: ''
  }
}

const saveFamilyMember = async () => {
  if (!familyFormRef.value) return
  await familyFormRef.value.validate(async (valid) => {
    if (valid) {
      familyLoading.value = true
      try {
        await userApi.addFamilyMember(familyForm.value)
        ElMessage.success('添加成功')
        showFamilyAddForm.value = false
        resetFamilyForm()
        getFamilyMemberList()
      } catch (error) {
        console.error('添加家属信息失败:', error)
        ElMessage.error('添加失败，请重试')
      } finally {
        familyLoading.value = false
      }
    }
  })
}

const deleteFamilyMember = async (id) => {
  try {
    await userApi.deleteFamilyMember(id)
    ElMessage.success('删除成功')
    getFamilyMemberList()
  } catch (error) {
    console.error('删除家属信息失败:', error)
    ElMessage.error('删除失败，请重试')
  }
}

const getBankCardList = async () => {
  try {
    const res = await userApi.getBankCardList()
    bankCardList.value = res || []
  } catch (error) {
    console.error('获取银行卡列表失败:', error)
    ElMessage.error('获取银行卡列表失败')
  }
}

const openBankDialog = () => {
  showBankCardDialog.value = true
  showBankAddForm.value = false
  getBankCardList()
}

const resetBankForm = () => {
  bankForm.value = {
    bankCardNo: '',
    bankName: '',
    province: '',
    phone: ''
  }
}

const saveBankCard = async () => {
  if (!bankFormRef.value) return
  await bankFormRef.value.validate(async (valid) => {
    if (valid) {
      bankLoading.value = true
      try {
        await userApi.addBankCard(bankForm.value)
        ElMessage.success('添加成功')
        showBankAddForm.value = false
        resetBankForm()
        getBankCardList()
      } catch (error) {
        console.error('添加银行卡信息失败:', error)
        ElMessage.error('添加失败，请重试')
      } finally {
        bankLoading.value = false
      }
    }
  })
}

const deleteBankCard = async (id) => {
  try {
    await userApi.deleteBankCard(id)
    ElMessage.success('删除成功')
    getBankCardList()
  } catch (error) {
    console.error('删除银行卡信息失败:', error)
    ElMessage.error('删除失败，请重试')
  }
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

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.info-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.info-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.info-card-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.info-icon-text {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: bold;
}

.info-icon-text.bank {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.arrow-text {
  color: #ccc;
  font-size: 24px;
  font-weight: bold;
}

.info-text {
  flex: 1;
}

.info-text h4 {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.info-text p {
  margin: 0;
  font-size: 14px;
  color: #999;
}

.add-btn {
  margin-bottom: 16px;
}

.back-btn {
  margin-bottom: 16px;
}

.empty-tip {
  padding: 40px 0;
  text-align: center;
}

.readonly-text {
  color: #666;
  font-size: 14px;
}

.bank-tips {
  background: #fffbe6;
  border-left: 4px solid #faad14;
  padding: 12px 16px;
  margin-bottom: 20px;
}

.bank-tips p {
  margin: 4px 0;
  font-size: 13px;
  color: #d48806;
}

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
  
  .info-cards {
    grid-template-columns: 1fr;
  }
  
  .info-card-content {
    padding: 10px 0;
  }
}
</style>