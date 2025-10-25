<template>
  <div class="prop-accounts">
    <div class="page-header">
      <h1>Prop Firm 账号管理</h1>
      <p>管理您的Prop Firm交易账户</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon size="24"><CreditCard /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.total_accounts || 0 }}</div>
              <div class="stat-label">总账户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon active">
              <el-icon size="24"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.active_accounts || 0 }}</div>
              <div class="stat-label">活跃账户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon size">
              <el-icon size="24"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">${{ formatNumber(stats.total_account_size || 0) }}</div>
              <div class="stat-label">总账户规模</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon balance">
              <el-icon size="24"><Wallet /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">${{ formatNumber(stats.total_current_balance || 0) }}</div>
              <div class="stat-label">总余额</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作栏 -->
    <el-card class="action-card">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6">
          <el-button type="primary" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            添加新账户
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-select v-model="statusFilter" placeholder="状态筛选" clearable @change="loadAccounts">
            <el-option label="全部" value="" />
            <el-option label="活跃" value="active" />
            <el-option label="暂停" value="paused" />
            <el-option label="终止" value="terminated" />
            <el-option label="完成" value="completed" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索账户..."
            :prefix-icon="Search"
            @keyup.enter="loadAccounts"
            clearable
          />
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <el-button @click="loadAccounts" :loading="loading">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 账户列表 -->
    <el-card class="accounts-card">
      <el-table
        :data="accounts"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="account_name" label="账户名称" min-width="150">
          <template #default="{ row }">
            <div class="account-name">
              <div class="name">{{ row.account_name }}</div>
              <div class="firm">{{ row.firm_name }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="account_type" label="账户类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getAccountTypeColor(row.account_type)">
              {{ getAccountTypeText(row.account_type) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="account_size" label="账户规模" width="120">
          <template #default="{ row }">
            ${{ formatNumber(row.account_size) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="current_balance" label="当前余额" width="120">
          <template #default="{ row }">
            ${{ formatNumber(row.current_balance) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="profit_target" label="利润目标" width="100">
          <template #default="{ row }">
            {{ row.profit_target }}%
          </template>
        </el-table-column>
        
        <el-table-column prop="current_drawdown" label="当前回撤" width="100">
          <template #default="{ row }">
            {{ row.current_drawdown }}%
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="start_date" label="开始日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.start_date) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewAccount(row)">
              查看
            </el-button>
            <el-button type="warning" size="small" @click="editAccount(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="deleteAccount(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 分页 -->
    <div class="pagination" v-if="total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="createDialog"
      :title="editingAccount ? '编辑账户' : '添加新账户'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="accountFormRef"
        :model="accountForm"
        :rules="accountRules"
        label-width="120px"
      >
        <el-form-item label="Prop Firm" prop="prop_firm_id">
          <el-select
            v-model="accountForm.prop_firm_id"
            placeholder="请选择Prop Firm"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="firm in propFirms"
              :key="firm.id"
              :label="firm.name"
              :value="firm.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="账户名称" prop="account_name">
          <el-input v-model="accountForm.account_name" placeholder="请输入账户名称" />
        </el-form-item>
        
        <el-form-item label="账户类型" prop="account_type">
          <el-select v-model="accountForm.account_type" placeholder="请选择账户类型">
            <el-option label="评估账户" value="assessment" />
            <el-option label="资金账户" value="funded" />
            <el-option label="摇摆账户" value="swing" />
            <el-option label="标准账户" value="standard" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="账户规模" prop="account_size">
          <el-input-number
            v-model="accountForm.account_size"
            :min="0"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="当前余额" prop="current_balance">
          <el-input-number
            v-model="accountForm.current_balance"
            :min="0"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="利润目标(%)" prop="profit_target">
          <el-input-number
            v-model="accountForm.profit_target"
            :min="0"
            :max="100"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="最大回撤(%)" prop="max_drawdown">
          <el-input-number
            v-model="accountForm.max_drawdown"
            :min="0"
            :max="100"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="当前回撤(%)" prop="current_drawdown">
          <el-input-number
            v-model="accountForm.current_drawdown"
            :min="0"
            :max="100"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-select v-model="accountForm.status" placeholder="请选择状态">
            <el-option label="活跃" value="active" />
            <el-option label="暂停" value="paused" />
            <el-option label="终止" value="terminated" />
            <el-option label="完成" value="completed" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="开始日期" prop="start_date">
          <el-date-picker
            v-model="accountForm.start_date"
            type="date"
            placeholder="选择开始日期"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="结束日期" prop="end_date">
          <el-date-picker
            v-model="accountForm.end_date"
            type="date"
            placeholder="选择结束日期"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="accountForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="createDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ editingAccount ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialog"
      :title="selectedAccount?.account_name"
      width="800px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedAccount" class="account-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="账户名称">
            {{ selectedAccount.account_name }}
          </el-descriptions-item>
          <el-descriptions-item label="Prop Firm">
            {{ selectedAccount.firm_name }}
          </el-descriptions-item>
          <el-descriptions-item label="账户类型">
            <el-tag :type="getAccountTypeColor(selectedAccount.account_type)">
              {{ getAccountTypeText(selectedAccount.account_type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="账户规模">
            ${{ formatNumber(selectedAccount.account_size) }}
          </el-descriptions-item>
          <el-descriptions-item label="当前余额">
            ${{ formatNumber(selectedAccount.current_balance) }}
          </el-descriptions-item>
          <el-descriptions-item label="利润目标">
            {{ selectedAccount.profit_target }}%
          </el-descriptions-item>
          <el-descriptions-item label="最大回撤">
            {{ selectedAccount.max_drawdown }}%
          </el-descriptions-item>
          <el-descriptions-item label="当前回撤">
            {{ selectedAccount.current_drawdown }}%
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusColor(selectedAccount.status)">
              {{ getStatusText(selectedAccount.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始日期">
            {{ formatDate(selectedAccount.start_date) }}
          </el-descriptions-item>
          <el-descriptions-item label="结束日期">
            {{ formatDate(selectedAccount.end_date) }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ formatDateTime(selectedAccount.created_at) }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div v-if="selectedAccount.notes" class="detail-section">
          <h4>备注</h4>
          <p>{{ selectedAccount.notes }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useAuthStore } from '../store/auth'
import api from '../utils/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, CreditCard, CircleCheck, Money, Wallet } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const authStore = useAuthStore()

// 数据状态
const loading = ref(false)
const accounts = ref([])
const propFirms = ref([])
const stats = ref({})
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')

// 对话框状态
const createDialog = ref(false)
const detailDialog = ref(false)
const selectedAccount = ref(null)
const editingAccount = ref(null)
const submitting = ref(false)

// 表单引用
const accountFormRef = ref()

// 表单数据
const accountForm = reactive({
  prop_firm_id: '',
  account_name: '',
  account_type: 'assessment',
  account_size: 0,
  current_balance: 0,
  profit_target: 0,
  max_drawdown: 0,
  current_drawdown: 0,
  status: 'active',
  start_date: '',
  end_date: '',
  notes: ''
})

// 表单验证规则
const accountRules = {
  prop_firm_id: [
    { required: true, message: '请选择Prop Firm', trigger: 'change' }
  ],
  account_name: [
    { required: true, message: '请输入账户名称', trigger: 'blur' },
    { min: 1, max: 100, message: '账户名称长度必须在1-100个字符之间', trigger: 'blur' }
  ],
  account_type: [
    { required: true, message: '请选择账户类型：assessment(评估)、funded(资金)、swing(摇摆)或standard(标准)', trigger: 'change' }
  ],
  account_size: [
    { required: true, message: '请输入账户规模', trigger: 'blur' },
    { type: 'number', min: 0, message: '账户规模必须是非负数', trigger: 'blur' }
  ],
  current_balance: [
    { type: 'number', min: 0, message: '当前余额必须是非负数', trigger: 'blur' }
  ],
  profit_target: [
    { type: 'number', min: 0, max: 100, message: '利润目标必须是0-100之间的数字(百分比)', trigger: 'blur' }
  ],
  max_drawdown: [
    { type: 'number', min: 0, max: 100, message: '最大回撤必须是0-100之间的数字(百分比)', trigger: 'blur' }
  ],
  current_drawdown: [
    { type: 'number', min: 0, max: 100, message: '当前回撤必须是0-100之间的数字(百分比)', trigger: 'blur' }
  ],
  status: [
    { required: false, message: '状态必须是：active(活跃)、paused(暂停)、terminated(终止)或completed(完成)', trigger: 'change' }
  ],
  notes: [
    { max: 1000, message: '备注长度不能超过1000个字符', trigger: 'blur' }
  ]
}

// 格式化数字
const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toLocaleString()
}

// 格式化日期
const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD') : '-'
}

// 格式化日期时间
const formatDateTime = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-'
}

// 获取账户类型颜色
const getAccountTypeColor = (type) => {
  const colorMap = {
    'assessment': 'warning',
    'funded': 'success',
    'swing': 'primary',
    'standard': 'info'
  }
  return colorMap[type] || 'info'
}

// 获取账户类型文本
const getAccountTypeText = (type) => {
  const textMap = {
    'assessment': '评估',
    'funded': '资金',
    'swing': '摇摆',
    'standard': '标准'
  }
  return textMap[type] || type
}

// 获取状态颜色
const getStatusColor = (status) => {
  const colorMap = {
    'active': 'success',
    'paused': 'warning',
    'terminated': 'danger',
    'completed': 'info'
  }
  return colorMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    'active': '活跃',
    'paused': '暂停',
    'terminated': '终止',
    'completed': '完成'
  }
  return textMap[status] || status
}

// 加载Prop Firms
const loadPropFirms = async () => {
  try {
    const response = await api.get('/prop-firms?limit=1000')
    propFirms.value = response.data.data.firms
  } catch (error) {
    console.error('加载Prop Firms失败:', error)
  }
}

// 加载账户数据
const loadAccounts = async () => {
  try {
    loading.value = true
    const params = {
      page: currentPage.value,
      limit: pageSize.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    const response = await api.get(`/prop-accounts/user/${authStore.user.id}`, { params })
    accounts.value = response.data.data.accounts
    stats.value = response.data.data.stats
    total.value = response.data.data.pagination.total
  } catch (error) {
    console.error('加载账户列表失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 显示创建对话框
const showCreateDialog = () => {
  editingAccount.value = null
  resetForm()
  createDialog.value = true
}

// 查看详情
const viewAccount = (account) => {
  selectedAccount.value = account
  detailDialog.value = true
}

// 编辑账户
const editAccount = (account) => {
  editingAccount.value = account
  Object.assign(accountForm, {
    ...account,
    start_date: account.start_date ? dayjs(account.start_date).toDate() : '',
    end_date: account.end_date ? dayjs(account.end_date).toDate() : ''
  })
  createDialog.value = true
}

// 删除账户
const deleteAccount = async (account) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除账户 "${account.account_name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await api.delete(`/prop-accounts/${account.id}`)
    ElMessage.success('删除成功')
    loadAccounts()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(accountForm, {
    prop_firm_id: '',
    account_name: '',
    account_type: 'assessment',
    account_size: 0,
    current_balance: 0,
    profit_target: 0,
    max_drawdown: 0,
    current_drawdown: 0,
    status: 'active',
    start_date: '',
    end_date: '',
    notes: ''
  })
  accountFormRef.value?.clearValidate()
}

// 提交表单
const handleSubmit = async () => {
  if (!accountFormRef.value) return
  
  try {
    await accountFormRef.value.validate()
    
    submitting.value = true
    
    const formData = {
      ...accountForm,
      prop_firm_id: parseInt(accountForm.prop_firm_id),
      account_size: parseFloat(accountForm.account_size),
      current_balance: parseFloat(accountForm.current_balance),
      profit_target: parseFloat(accountForm.profit_target),
      max_drawdown: parseFloat(accountForm.max_drawdown),
      current_drawdown: parseFloat(accountForm.current_drawdown),
      start_date: accountForm.start_date ? dayjs(accountForm.start_date).format('YYYY-MM-DD') : null,
      end_date: accountForm.end_date ? dayjs(accountForm.end_date).format('YYYY-MM-DD') : null
    }
    
    if (editingAccount.value) {
      await api.put(`/prop-accounts/${editingAccount.value.id}`, formData)
      ElMessage.success('更新成功')
    } else {
      await api.post('/prop-accounts', formData)
      ElMessage.success('创建成功')
    }
    
    createDialog.value = false
    loadAccounts()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadAccounts()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadAccounts()
}

// 监听筛选条件变化
watch([statusFilter], () => {
  currentPage.value = 1
  loadAccounts()
})

onMounted(() => {
  loadPropFirms()
  loadAccounts()
})
</script>

<style scoped>
.prop-accounts {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 8px;
}

.page-header p {
  color: #666;
  font-size: 16px;
}

.stats-row {
  margin-bottom: 30px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.active {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-icon.size {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.balance {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.action-card {
  margin-bottom: 20px;
}

.accounts-card {
  margin-bottom: 20px;
}

.account-name .name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.account-name .firm {
  font-size: 12px;
  color: #999;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.account-detail {
  max-height: 600px;
  overflow-y: auto;
}

.detail-section {
  margin-top: 20px;
}

.detail-section h4 {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
  font-weight: 600;
}

.detail-section p {
  color: #666;
  line-height: 1.6;
  margin: 0;
}
</style>
