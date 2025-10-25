<template>
  <div class="dashboard">
    <!-- 头部 -->
    <div class="dashboard-header">
      <h1>仪表盘</h1>
      <p>欢迎回来，{{ authStore.user?.username }}！今天是 {{ currentDate }}</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon prop-firms">
              <el-icon size="24"><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.propFirms || 0 }}</div>
              <div class="stat-label">Prop Firms</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon accounts">
              <el-icon size="24"><CreditCard /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.propAccounts || 0 }}</div>
              <div class="stat-label">我的账户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total-size">
              <el-icon size="24"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">${{ formatNumber(stats.totalAccountSize || 0) }}</div>
              <div class="stat-label">总账户规模</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon balance">
              <el-icon size="24"><Wallet /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">${{ formatNumber(stats.totalBalance || 0) }}</div>
              <div class="stat-label">总余额</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近活动 -->
    <el-row :gutter="20" class="content-row">
      <el-col :xs="24" :lg="12">
        <el-card class="recent-card">
          <template #header>
            <div class="card-header">
              <span>最近创建的账户</span>
              <el-button type="text" @click="$router.push('/prop-accounts')">
                查看全部
              </el-button>
            </div>
          </template>
          <div v-if="recentAccounts.length > 0" class="recent-list">
            <div
              v-for="account in recentAccounts"
              :key="account.id"
              class="recent-item"
            >
              <div class="item-info">
                <div class="item-name">{{ account.account_name }}</div>
                <div class="item-firm">{{ account.firm_name }}</div>
              </div>
              <div class="item-status">
                <el-tag :type="getStatusType(account.status)">
                  {{ getStatusText(account.status) }}
                </el-tag>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无数据" />
        </el-card>
      </el-col>
      
      <el-col :xs="24" :lg="12">
        <el-card class="overview-card">
          <template #header>
            <span>账户概览</span>
          </template>
          <div v-if="accountOverview.length > 0" class="overview-list">
            <div
              v-for="item in accountOverview"
              :key="item.status"
              class="overview-item"
            >
              <div class="overview-label">{{ getStatusText(item.status) }}</div>
              <div class="overview-value">{{ item.count }} 个账户</div>
              <div class="overview-size">${{ formatNumber(item.total_size) }}</div>
            </div>
          </div>
          <el-empty v-else description="暂无数据" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 快速操作 -->
    <el-card class="quick-actions">
      <template #header>
        <span>快速操作</span>
      </template>
      <el-row :gutter="20">
        <el-col :xs="24" :sm="8">
          <el-button
            type="primary"
            size="large"
            @click="$router.push('/prop-accounts')"
            class="action-btn"
          >
            <el-icon><Plus /></el-icon>
            添加新账户
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="8">
          <el-button
            type="success"
            size="large"
            @click="$router.push('/prop-firms')"
            class="action-btn"
          >
            <el-icon><Search /></el-icon>
            浏览Prop Firms
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="8">
          <el-button
            v-if="authStore.isAdmin"
            type="warning"
            size="large"
            @click="$router.push('/user-management')"
            class="action-btn"
          >
            <el-icon><User /></el-icon>
            用户管理
          </el-button>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../store/auth'
import api from '../utils/api'
import { ElMessage } from 'element-plus'

const authStore = useAuthStore()

// 统计数据
const stats = ref({
  propFirms: 0,
  propAccounts: 0,
  totalAccountSize: 0,
  totalBalance: 0
})

// 最近账户
const recentAccounts = ref([])

// 账户概览
const accountOverview = ref([])

// 当前日期
const currentDate = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

// 加载数据
const loadData = async () => {
  try {
    // 加载Prop Firm统计
    const firmsResponse = await api.get('/prop-firms/stats')
    stats.value.propFirms = firmsResponse.data.data.stats.total_firms

    // 加载账户统计
    const accountsResponse = await api.get('/prop-accounts/stats')
    const accountStats = accountsResponse.data.data.stats
    stats.value.propAccounts = accountStats.total_accounts
    stats.value.totalAccountSize = accountStats.total_account_size
    stats.value.totalBalance = accountStats.total_current_balance

    // 加载最近账户
    const recentResponse = await api.get('/prop-accounts/recent?limit=5')
    recentAccounts.value = recentResponse.data.data.accounts

    // 加载账户概览
    const overviewResponse = await api.get(`/prop-accounts/user/${authStore.user.id}`)
    accountOverview.value = overviewResponse.data.data.overview || []
  } catch (error) {
    console.error('加载仪表盘数据失败:', error)
    ElMessage.error('加载数据失败')
  }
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

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    active: 'success',
    paused: 'warning',
    terminated: 'danger',
    completed: 'info'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    active: '活跃',
    paused: '暂停',
    terminated: '终止',
    completed: '完成'
  }
  return statusMap[status] || status
}

// 格式化时间
const formatTime = (date) => {
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 8px;
}

.dashboard-header p {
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

.stat-icon.prop-firms {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.accounts {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.total-size {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.balance {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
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

.content-row {
  margin-bottom: 30px;
}

.recent-card,
.overview-card {
  height: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.recent-list {
  max-height: 300px;
  overflow-y: auto;
}

.recent-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.recent-item:last-child {
  border-bottom: none;
}

.item-info {
  flex: 1;
}

.item-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.item-firm {
  font-size: 12px;
  color: #999;
}

.overview-list {
  max-height: 300px;
  overflow-y: auto;
}

.overview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.overview-item:last-child {
  border-bottom: none;
}

.overview-label {
  font-weight: 500;
  color: #333;
}

.overview-value {
  color: #666;
}

.overview-size {
  color: #999;
  font-size: 12px;
}

.quick-actions {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.action-btn {
  width: 100%;
  height: 50px;
  font-size: 16px;
  margin-bottom: 10px;
}

.action-btn .el-icon {
  margin-right: 8px;
}
</style>
