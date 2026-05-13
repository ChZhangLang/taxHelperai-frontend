<template>
  <div class="user-management">
    <el-card class="user-card">
      <template #header>
        <div class="card-header">
          <h3>用户管理</h3>
          <p class="card-subtitle">管理系统用户信息</p>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :model="searchForm" class="search-form" label-width="80px">
        <el-form-item label="用户账号">
          <el-input v-model="searchForm.userAccount" placeholder="请输入用户账号" />
        </el-form-item>
        <el-form-item label="用户角色">
          <el-select v-model="searchForm.userRole" placeholder="请选择用户角色" style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="管理员" value="admin" />
            <el-option label="普通用户" value="user" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchUsers">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 用户列表 -->
      <el-table :data="userList" style="width: 100%" border>
        <el-table-column prop="id" label="用户ID" width="180" />
        <el-table-column prop="userAccount" label="用户账号" width="180" />
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column prop="idCard" label="身份证号" width="200">
          <template #default="scope">
            {{ scope.row.idCard ? maskIdCard(scope.row.idCard) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="taxRegion" label="税务地区" width="150" />
        <el-table-column prop="userRole" label="用户角色" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.userRole === 'admin' ? 'danger' : 'success'">
              {{ scope.row.userRole === 'admin' ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="editUser(scope.row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="deleteUser(scope.row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 编辑用户对话框 -->
      <el-dialog
        v-model="dialogVisible"
        title="编辑用户"
        width="500px"
      >
        <el-form
          ref="userFormRef"
          :model="editForm"
          :rules="editRules"
          label-width="100px"
        >
          <el-form-item label="用户账号" prop="userAccount">
            <el-input v-model="editForm.userAccount" placeholder="请输入用户账号" />
          </el-form-item>
          <el-form-item label="真实姓名" prop="realName">
            <el-input v-model="editForm.realName" placeholder="请输入真实姓名" />
          </el-form-item>
          <el-form-item label="身份证号" prop="idCard">
            <el-input v-model="editForm.idCard" placeholder="请输入身份证号" />
          </el-form-item>
          <el-form-item label="税务地区" prop="taxRegion">
            <el-input v-model="editForm.taxRegion" placeholder="请输入税务地区" />
          </el-form-item>
          <el-form-item label="用户角色" prop="userRole">
            <el-select v-model="editForm.userRole" placeholder="请选择用户角色">
              <el-option label="管理员" value="admin" />
              <el-option label="普通用户" value="user" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveUser">保存</el-button>
          </span>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useFormDataStore } from '../../stores/formData'
import { ElMessage, ElMessageBox } from 'element-plus'
import { userApi } from '../../api/user'

const formDataStore = useFormDataStore()
const userList = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const userFormRef = ref(null)

// 搜索表单 - 从 store 加载
const searchForm = ref({
  ...formDataStore.userManagement.searchForm
})

// 分页信息 - 从 store 加载
const pagination = ref({
  currentPage: formDataStore.userManagement.pagination.currentPage,
  pageSize: formDataStore.userManagement.pagination.pageSize,
  total: 0
})

// 监听搜索表单变化
watch(searchForm, (newVal) => {
  formDataStore.updateUserManagement({
    searchForm: newVal,
    pagination: pagination.value
  })
}, { deep: true })

// 监听分页变化
watch(pagination, (newVal) => {
  formDataStore.updateUserManagement({
    searchForm: searchForm.value,
    pagination: { currentPage: newVal.currentPage, pageSize: newVal.pageSize }
  })
}, { deep: true })

// 编辑表单
const editForm = ref({
  id: '',
  userAccount: '',
  realName: '',
  idCard: '',
  taxRegion: '',
  userRole: ''
})

// 编辑表单验证规则
const editRules = ref({
  userAccount: [
    { required: true, message: '请输入用户账号', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' }
  ],
  userRole: [
    { required: true, message: '请选择用户角色', trigger: 'change' }
  ]
})

// 身份证脱敏
const maskIdCard = (idCard) => {
  if (!idCard || idCard.length < 10) return idCard
  return idCard.slice(0, 6) + '********' + idCard.slice(-4)
}

// 搜索用户
const searchUsers = async () => {
  loading.value = true
  try {
    const res = await userApi.getUserList({
      current: pagination.value.currentPage,
      pageSize: pagination.value.pageSize,
      userAccount: searchForm.value.userAccount || undefined,
      userRole: searchForm.value.userRole || undefined
    })
    userList.value = res.records || []
    pagination.value.total = res.total || 0
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    userAccount: '',
    userRole: ''
  }
  pagination.value.currentPage = 1
  searchUsers()
}

// 编辑用户
const editUser = (user) => {
  editForm.value = { ...user }
  dialogVisible.value = true
}

// 保存用户
const saveUser = async () => {
  if (!userFormRef.value) return
  await userFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await userApi.updateUser(editForm.value)
        ElMessage.success('用户信息更新成功')
        dialogVisible.value = false
        searchUsers()
      } catch (error) {
        console.error('更新用户失败:', error)
        ElMessage.error('更新用户失败')
      }
    }
  })
}

// 删除用户
const deleteUser = async (id) => {
  ElMessageBox.confirm('确定要删除这个用户吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await userApi.deleteUser(id)
      ElMessage.success('用户删除成功')
      searchUsers()
    } catch (error) {
      console.error('删除用户失败:', error)
      ElMessage.error('删除用户失败')
    }
  })
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.value.pageSize = size
  searchUsers()
}

const handleCurrentChange = (current) => {
  pagination.value.currentPage = current
  searchUsers()
}

// 挂载时加载用户数据
onMounted(() => {
  searchUsers()
})
</script>

<style scoped>
.user-management {
  padding: 20px 0;
}

.user-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.card-subtitle {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.search-form {
  margin-bottom: 20px;
  display: flex;
  align-items: end;
  gap: 10px;
  flex-wrap: wrap;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .card-header h3 {
    font-size: 16px;
  }
}
</style>