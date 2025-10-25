<template>
  <div class="prop-firms">
    <div class="page-header">
      <h1>Prop Firm 介绍</h1>
      <p>浏览和比较不同的Prop Firm公司</p>
    </div>

    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索Prop Firm..."
            :prefix-icon="Search"
            @keyup.enter="handleSearch"
            clearable
          />
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <el-select v-model="statusFilter" placeholder="状态筛选" clearable>
            <el-option label="全部" value="" />
            <el-option label="活跃" value="active" />
            <el-option label="非活跃" value="inactive" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <el-button type="primary" @click="handleSearch" :loading="loading">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4" v-if="authStore.isAdmin">
          <el-button type="success" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            添加Prop Firm
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- Prop Firm列表 -->
    <el-row :gutter="20" class="firms-grid">
      <el-col
        v-for="firm in firms"
        :key="firm.id"
        :xs="24" :sm="12" :lg="8"
        class="firm-col"
      >
        <el-card class="firm-card" shadow="hover">
          <div class="firm-header">
            <h3 class="firm-name">{{ firm.name }}</h3>
            <el-tag :type="firm.status === 'active' ? 'success' : 'info'">
              {{ firm.status === 'active' ? '活跃' : '非活跃' }}
            </el-tag>
          </div>
          
          <div class="firm-info">
            <div class="info-item" v-if="firm.website">
              <el-icon><Link /></el-icon>
              <a :href="firm.website" target="_blank" class="website-link">
                {{ firm.website }}
              </a>
            </div>
            
            <div class="info-item">
              <el-icon><TrendCharts /></el-icon>
              <span>外汇杠杆: {{ firm.leverage_forex }}x</span>
            </div>
            
            <div class="info-item">
              <el-icon><Coin /></el-icon>
              <span>黄金杠杆: {{ firm.leverage_gold }}x</span>
            </div>
            
            <div class="info-item">
              <el-icon><PieChart /></el-icon>
              <span>回撤类型: {{ getDrawdownTypeText(firm.drawdown_type) }}</span>
            </div>
            
            <div class="info-item">
              <el-icon><Aim /></el-icon>
              <span>利润目标: {{ firm.profit_target }}%</span>
            </div>
          </div>
          
          <div class="firm-description" v-if="firm.description">
            <p>{{ firm.description }}</p>
          </div>
          
          <div class="firm-actions">
            <el-button type="primary" size="small" @click="viewFirmDetail(firm)">
              查看详情
            </el-button>
            <el-button
              v-if="authStore.isAdmin"
              type="warning"
              size="small"
              @click="editFirm(firm)"
            >
              编辑
            </el-button>
            <el-button
              v-if="authStore.isAdmin"
              type="danger"
              size="small"
              @click="deleteFirm(firm)"
            >
              删除
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 空状态 -->
    <el-empty v-if="!loading && firms.length === 0" description="暂无Prop Firm数据" />

    <!-- 分页 -->
    <div class="pagination" v-if="total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 24, 48]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialog"
      :title="selectedFirm?.name"
      width="800px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedFirm" class="firm-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="公司名称">
            {{ selectedFirm.name }}
          </el-descriptions-item>
          <el-descriptions-item label="网站">
            <a :href="selectedFirm.website" target="_blank" v-if="selectedFirm.website">
              {{ selectedFirm.website }}
            </a>
            <span v-else>未提供</span>
          </el-descriptions-item>
          <el-descriptions-item label="外汇杠杆">
            {{ selectedFirm.leverage_forex }}x
          </el-descriptions-item>
          <el-descriptions-item label="黄金杠杆">
            {{ selectedFirm.leverage_gold }}x
          </el-descriptions-item>
          <el-descriptions-item label="回撤类型">
            {{ getDrawdownTypeText(selectedFirm.drawdown_type) }}
          </el-descriptions-item>
          <el-descriptions-item label="日内回撤">
            {{ selectedFirm.daily_drawdown }}%
          </el-descriptions-item>
          <el-descriptions-item label="总体回撤">
            {{ selectedFirm.overall_drawdown }}%
          </el-descriptions-item>
          <el-descriptions-item label="利润目标">
            {{ selectedFirm.profit_target }}%
          </el-descriptions-item>
          <el-descriptions-item label="利润目标奖金">
            {{ selectedFirm.profit_target_bonus }}%
          </el-descriptions-item>
          <el-descriptions-item label="隔夜持仓">
            {{ selectedFirm.overnight_allowed ? '允许' : '禁止' }}
          </el-descriptions-item>
          <el-descriptions-item label="隔周持仓">
            {{ selectedFirm.weekend_allowed ? '允许' : '禁止' }}
          </el-descriptions-item>
          <el-descriptions-item label="出金周期">
            {{ selectedFirm.withdrawal_cycle || '未提供' }}
          </el-descriptions-item>
          <el-descriptions-item label="出金方式">
            {{ selectedFirm.withdrawal_method || '未提供' }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-sections">
          <div v-if="selectedFirm.description" class="detail-section">
            <h4>公司描述</h4>
            <p>{{ selectedFirm.description }}</p>
          </div>
          
          <div v-if="selectedFirm.news_rules" class="detail-section">
            <h4>新闻规则</h4>
            <p>{{ selectedFirm.news_rules }}</p>
          </div>
          
          <div v-if="selectedFirm.risk_recommendations" class="detail-section">
            <h4>风险建议</h4>
            <p>{{ selectedFirm.risk_recommendations }}</p>
          </div>
          
          <div v-if="selectedFirm.refund_policy" class="detail-section">
            <h4>退款政策</h4>
            <p>{{ selectedFirm.refund_policy }}</p>
          </div>
          
          <div v-if="selectedFirm.withdrawal_recommendations" class="detail-section">
            <h4>出金建议</h4>
            <p>{{ selectedFirm.withdrawal_recommendations }}</p>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="createDialog"
      :title="editingFirm ? '编辑Prop Firm' : '添加Prop Firm'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="firmFormRef"
        :model="firmForm"
        :rules="firmRules"
        label-width="120px"
      >
        <el-form-item label="公司名称" prop="name">
          <el-input v-model="firmForm.name" placeholder="请输入公司名称" />
        </el-form-item>
        
        <el-form-item label="网站" prop="website">
          <el-input v-model="firmForm.website" placeholder="请输入网站地址" />
        </el-form-item>
        
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="firmForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入公司描述"
          />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="外汇杠杆" prop="leverage_forex">
              <el-input-number
                v-model="firmForm.leverage_forex"
                :min="1"
                :max="1000"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="黄金杠杆" prop="leverage_gold">
              <el-input-number
                v-model="firmForm.leverage_gold"
                :min="1"
                :max="1000"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="回撤类型" prop="drawdown_type">
          <el-select v-model="firmForm.drawdown_type" placeholder="请选择回撤类型">
            <el-option label="静态" value="static" />
            <el-option label="动态" value="dynamic" />
            <el-option label="伪静态" value="pseudo-static" />
          </el-select>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="日内回撤(%)" prop="daily_drawdown">
              <el-input-number
                v-model="firmForm.daily_drawdown"
                :min="0"
                :max="100"
                :precision="2"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总体回撤(%)" prop="overall_drawdown">
              <el-input-number
                v-model="firmForm.overall_drawdown"
                :min="0"
                :max="100"
                :precision="2"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="利润目标(%)" prop="profit_target">
              <el-input-number
                v-model="firmForm.profit_target"
                :min="0"
                :max="100"
                :precision="2"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="利润目标奖金(%)" prop="profit_target_bonus">
              <el-input-number
                v-model="firmForm.profit_target_bonus"
                :min="0"
                :max="100"
                :precision="2"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="隔夜持仓">
              <el-switch v-model="firmForm.overnight_allowed" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隔周持仓">
              <el-switch v-model="firmForm.weekend_allowed" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="新闻规则" prop="news_rules">
          <el-input
            v-model="firmForm.news_rules"
            type="textarea"
            :rows="2"
            placeholder="请输入新闻规则"
          />
        </el-form-item>
        
        <el-form-item label="风险建议" prop="risk_recommendations">
          <el-input
            v-model="firmForm.risk_recommendations"
            type="textarea"
            :rows="2"
            placeholder="请输入风险建议"
          />
        </el-form-item>
        
        <el-form-item label="退款政策" prop="refund_policy">
          <el-input
            v-model="firmForm.refund_policy"
            type="textarea"
            :rows="2"
            placeholder="请输入退款政策"
          />
        </el-form-item>
        
        <el-form-item label="出金周期" prop="withdrawal_cycle">
          <el-input v-model="firmForm.withdrawal_cycle" placeholder="请输入出金周期" />
        </el-form-item>
        
        <el-form-item label="出金方式" prop="withdrawal_method">
          <el-input v-model="firmForm.withdrawal_method" placeholder="请输入出金方式" />
        </el-form-item>
        
        <el-form-item label="出金建议" prop="withdrawal_recommendations">
          <el-input
            v-model="firmForm.withdrawal_recommendations"
            type="textarea"
            :rows="2"
            placeholder="请输入出金建议"
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-select v-model="firmForm.status" placeholder="请选择状态">
            <el-option label="活跃" value="active" />
            <el-option label="非活跃" value="inactive" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="createDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ editingFirm ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useAuthStore } from '../store/auth'
import api from '../utils/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Link, TrendCharts, Coin, PieChart, Aim, Plus } from '@element-plus/icons-vue'

const authStore = useAuthStore()

// 数据状态
const loading = ref(false)
const firms = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(12)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')

// 对话框状态
const detailDialog = ref(false)
const createDialog = ref(false)
const selectedFirm = ref(null)
const editingFirm = ref(null)
const submitting = ref(false)

// 表单引用
const firmFormRef = ref()

// 表单数据
const firmForm = reactive({
  name: '',
  website: '',
  description: '',
  leverage_forex: 30,
  leverage_gold: 10,
  drawdown_type: 'static',
  daily_drawdown: 5.00,
  overall_drawdown: 10.00,
  profit_target: 10.00,
  profit_target_bonus: 5.00,
  overnight_allowed: true,
  weekend_allowed: false,
  news_rules: '',
  risk_recommendations: '',
  refund_policy: '',
  withdrawal_cycle: '',
  withdrawal_method: '',
  withdrawal_recommendations: '',
  status: 'active'
})

// 表单验证规则
const firmRules = {
  name: [
    { required: true, message: '请输入公司名称', trigger: 'blur' },
    { min: 1, max: 100, message: '公司名称长度必须在1-100个字符之间', trigger: 'blur' }
  ],
  website: [
    { type: 'url', message: '请输入有效的网站地址，格式如：https://example.com', trigger: 'blur' }
  ],
  description: [
    { max: 1000, message: '描述长度不能超过1000个字符', trigger: 'blur' }
  ],
  leverage_forex: [
    { required: true, message: '请输入外汇杠杆', trigger: 'blur' },
    { type: 'number', min: 1, max: 1000, message: '外汇杠杆必须是1-1000之间的整数，如：30', trigger: 'blur' }
  ],
  leverage_gold: [
    { required: true, message: '请输入黄金杠杆', trigger: 'blur' },
    { type: 'number', min: 1, max: 1000, message: '黄金杠杆必须是1-1000之间的整数，如：10', trigger: 'blur' }
  ],
  drawdown_type: [
    { required: true, message: '请选择回撤类型：static(静态)、dynamic(动态)或pseudo-static(伪静态)', trigger: 'change' }
  ],
  daily_drawdown: [
    { required: true, message: '请输入日内回撤', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '日内回撤必须是0-100之间的数字(百分比)，如：5.0', trigger: 'blur' }
  ],
  overall_drawdown: [
    { required: true, message: '请输入总体回撤', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '总体回撤必须是0-100之间的数字(百分比)，如：10.0', trigger: 'blur' }
  ],
  profit_target: [
    { required: true, message: '请输入利润目标', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '利润目标必须是0-100之间的数字(百分比)，如：10.0', trigger: 'blur' }
  ],
  profit_target_bonus: [
    { type: 'number', min: 0, max: 100, message: '利润目标奖金必须是0-100之间的数字(百分比)，如：5.0', trigger: 'blur' }
  ]
}

// 获取回撤类型文本
const getDrawdownTypeText = (type) => {
  const typeMap = {
    'static': '静态',
    'dynamic': '动态',
    'pseudo-static': '伪静态'
  }
  return typeMap[type] || type
}

// 加载数据
const loadFirms = async () => {
  try {
    loading.value = true
    const params = {
      page: currentPage.value,
      limit: pageSize.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    const response = await api.get('/prop-firms', { params })
    firms.value = response.data.data.firms
    total.value = response.data.data.pagination.total
  } catch (error) {
    console.error('加载Prop Firm列表失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = async () => {
  if (searchKeyword.value.trim()) {
    try {
      loading.value = true
      const response = await api.get('/prop-firms/search', {
        params: {
          keyword: searchKeyword.value.trim(),
          page: currentPage.value,
          limit: pageSize.value
        }
      })
      firms.value = response.data.data.firms
      total.value = response.data.data.pagination.total
    } catch (error) {
      console.error('搜索失败:', error)
      ElMessage.error('搜索失败')
    } finally {
      loading.value = false
    }
  } else {
    loadFirms()
  }
}

// 重置搜索
const resetSearch = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  loadFirms()
}

// 查看详情
const viewFirmDetail = (firm) => {
  selectedFirm.value = firm
  detailDialog.value = true
}

// 显示创建对话框
const showCreateDialog = () => {
  editingFirm.value = null
  resetForm()
  createDialog.value = true
}

// 编辑
const editFirm = (firm) => {
  editingFirm.value = firm
  Object.assign(firmForm, firm)
  createDialog.value = true
}

// 删除
const deleteFirm = async (firm) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 "${firm.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await api.delete(`/prop-firms/${firm.id}`)
    ElMessage.success('删除成功')
    loadFirms()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(firmForm, {
    name: '',
    website: '',
    description: '',
    leverage_forex: 30,
    leverage_gold: 10,
    drawdown_type: 'static',
    daily_drawdown: 5.00,
    overall_drawdown: 10.00,
    profit_target: 10.00,
    profit_target_bonus: 5.00,
    overnight_allowed: true,
    weekend_allowed: false,
    news_rules: '',
    risk_recommendations: '',
    refund_policy: '',
    withdrawal_cycle: '',
    withdrawal_method: '',
    withdrawal_recommendations: '',
    status: 'active'
  })
  firmFormRef.value?.clearValidate()
}

// 提交表单
const handleSubmit = async () => {
  if (!firmFormRef.value) return
  
  try {
    await firmFormRef.value.validate()
    
    submitting.value = true
    
    if (editingFirm.value) {
      await api.put(`/prop-firms/${editingFirm.value.id}`, firmForm)
      ElMessage.success('更新成功')
    } else {
      await api.post('/prop-firms', firmForm)
      ElMessage.success('创建成功')
    }
    
    createDialog.value = false
    loadFirms()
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
  loadFirms()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadFirms()
}

// 监听筛选条件变化
watch([statusFilter], () => {
  currentPage.value = 1
  loadFirms()
})

onMounted(() => {
  loadFirms()
})
</script>

<style scoped>
.prop-firms {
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

.search-card {
  margin-bottom: 30px;
}

.firms-grid {
  margin-bottom: 30px;
}

.firm-card {
  height: 100%;
  transition: transform 0.3s;
}

.firm-card:hover {
  transform: translateY(-2px);
}

.firm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.firm-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.firm-info {
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.info-item .el-icon {
  margin-right: 8px;
  color: #999;
}

.website-link {
  color: #409eff;
  text-decoration: none;
}

.website-link:hover {
  text-decoration: underline;
}

.firm-description {
  margin-bottom: 16px;
}

.firm-description p {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.firm-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.firm-detail {
  max-height: 600px;
  overflow-y: auto;
}

.detail-sections {
  margin-top: 20px;
}

.detail-section {
  margin-bottom: 20px;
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
