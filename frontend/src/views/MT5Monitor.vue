<template>
  <div class="min-h-screen bg-gray-50">
    <div class="container mx-auto p-4">
      <!-- 顶部搜索栏 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div class="flex items-center space-x-4">
          <!-- 订单编号下拉框 -->
          <div class="w-48">
            <el-select
              v-model="selectedOrderNumber"
              placeholder="订单编号"
              filterable
              clearable
              class="w-full"
            >
              <el-option
                v-for="order in orderNumbers"
                :key="order"
                :label="order"
                :value="order"
              />
            </el-select>
          </div>
          
          <!-- 搜索框 -->
          <div class="flex-1">
            <el-input
              v-model="searchKeyword"
              placeholder=""
              clearable
            />
          </div>
          
          <!-- 搜索按钮 -->
          <el-button
            type="primary"
            :icon="Search"
            @click="handleSearch"
            class="px-6"
          >
            搜索
          </el-button>
          
          <!-- 刷新按钮 -->
          <el-button
            type="primary"
            :icon="RefreshRight"
            @click="handleRefresh"
            :loading="loading"
            circle
            class="ml-2"
          />
        </div>
      </div>

      <!-- 标签页 -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="border-b border-gray-200">
          <el-tabs v-model="activeTab" class="demo-tabs">
            <el-tab-pane label="正在持仓" name="positions">
              <template #label>
                <span>正在持仓</span>
              </template>
            </el-tab-pane>
            <el-tab-pane label="历史订单" name="history">
              <template #label>
                <span class="flex items-center space-x-2">
                  <Clock class="h-4 w-4" />
                  <span>历史订单</span>
                </span>
              </template>
            </el-tab-pane>
          </el-tabs>
        </div>

        <!-- 正在持仓标签页 -->
        <div v-if="activeTab === 'positions'">
          <div v-if="positions.length === 0" class="text-center py-12">
            <div class="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Clock class="h-12 w-12 text-gray-400" />
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">没有数据</h3>
            <p class="text-gray-500">当前没有持仓订单</p>
          </div>
          <div v-else>
            <!-- 数据表格 -->
            <el-table
              :data="positions"
              style="width: 100%"
              class="order-table"
              :header-cell-style="{ background: '#f8f9fa', color: '#374151' }"
            >
              <el-table-column prop="sno" label="S.NO" width="80" align="center" sortable>
                <template #header>
                  <div class="flex items-center justify-center">
                    <span>S.NO</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="account" label="交易账号" width="120" sortable>
                <template #header>
                  <div class="flex items-center">
                    <span>交易账号</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="orderNumber" label="订单编号" width="120" sortable>
                <template #header>
                  <div class="flex items-center">
                    <span>订单编号</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="currency" label="货币" width="100" align="center" sortable>
                <template #header>
                  <div class="flex items-center justify-center">
                    <span>货币</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="type" label="类型" width="100" align="center" sortable>
                <template #header>
                  <div class="flex items-center justify-center">
                    <span>类型</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
                <template #default="scope">
                  <el-tag :type="scope.row.type === 'BUY' ? 'success' : 'danger'" size="small">
                    {{ scope.row.type }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lots" label="手数" width="100" align="center" sortable>
                <template #header>
                  <div class="flex items-center justify-center">
                    <span>手数</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="openTime" label="开仓时间" width="160" sortable>
                <template #header>
                  <div class="flex items-center">
                    <span>开仓时间</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="price" label="价格" width="100" align="right" sortable>
                <template #header>
                  <div class="flex items-center justify-end">
                    <span>价格</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="stopLoss" label="S/L" width="100" align="right" sortable>
                <template #header>
                  <div class="flex items-center justify-end">
                    <span>S/L</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="takeProfit" label="T/P" width="100" align="right" sortable>
                <template #header>
                  <div class="flex items-center justify-end">
                    <span>T/P</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="currentPrice" label="价格" width="100" align="right" sortable>
                <template #header>
                  <div class="flex items-center justify-end">
                    <span>价格</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="profit" label="盈利" width="100" align="right" sortable>
                <template #header>
                  <div class="flex items-center justify-end">
                    <span>盈利</span>
                    <div class="ml-1 flex flex-col">
                      <el-icon class="h-3 w-3 text-gray-400"><ArrowUp /></el-icon>
                      <el-icon class="h-3 w-3 text-gray-400 -mt-1"><ArrowDown /></el-icon>
                    </div>
                  </div>
                </template>
                <template #default="scope">
                  <span :class="scope.row.profit >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ scope.row.profit >= 0 ? '+' : '' }}{{ scope.row.profit }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 历史订单标签页 -->
        <div v-if="activeTab === 'history'">
          <div v-if="historyOrders.length === 0" class="text-center py-12">
            <div class="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Clock class="h-12 w-12 text-gray-400" />
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">没有数据</h3>
            <p class="text-gray-500">当前没有历史订单</p>
          </div>
          <div v-else>
            <!-- 历史订单表格 -->
            <el-table
              :data="historyOrders"
              style="width: 100%"
              class="order-table"
              :header-cell-style="{ background: '#f8f9fa', color: '#374151' }"
            >
              <el-table-column prop="sno" label="S.NO" width="80" align="center" />
              <el-table-column prop="account" label="交易账号" width="120" />
              <el-table-column prop="orderNumber" label="订单编号" width="120" />
              <el-table-column prop="currency" label="货币" width="100" align="center" />
              <el-table-column prop="type" label="类型" width="100" align="center">
                <template #default="scope">
                  <el-tag :type="scope.row.type === 'BUY' ? 'success' : 'danger'" size="small">
                    {{ scope.row.type }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lots" label="手数" width="100" align="center" />
              <el-table-column prop="openTime" label="开仓时间" width="160" />
              <el-table-column prop="closeTime" label="平仓时间" width="160" />
              <el-table-column prop="openPrice" label="开仓价格" width="120" align="right" />
              <el-table-column prop="closePrice" label="平仓价格" width="120" align="right" />
              <el-table-column prop="profit" label="盈利" width="100" align="right">
                <template #default="scope">
                  <span :class="scope.row.profit >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ scope.row.profit >= 0 ? '+' : '' }}{{ scope.row.profit }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Search,
  RefreshRight,
  Clock,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'

export default {
  name: 'OrderManagement',
  setup() {
    // 数据状态
    const positions = ref([])
    const historyOrders = ref([])
    const orderNumbers = ref([])
    const loading = ref(false)
    const activeTab = ref('positions')
    
    // 搜索相关
    const selectedOrderNumber = ref('')
    const searchKeyword = ref('')

    // 获取持仓数据
    const fetchPositions = async () => {
      try {
        loading.value = true
        const response = await fetch('/api/mt5/positions')
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const result = await response.json()
        
        if (result.success) {
          positions.value = result.data || []
          // 更新订单编号列表
          orderNumbers.value = positions.value.map(pos => pos.orderNumber)
          console.log('持仓数据获取成功:', positions.value.length, '条记录')
        } else {
          console.error('获取持仓数据失败:', result.error || '未知错误')
          ElMessage.error(`获取持仓数据失败: ${result.error || '服务器返回错误'}`)
          positions.value = []
        }
      } catch (error) {
        console.error('获取持仓数据错误:', error.message || error)
        ElMessage.error(`获取持仓数据失败: ${error.message || '网络连接错误'}`)
        positions.value = []
      } finally {
        loading.value = false
      }
    }

    // 获取历史订单数据
    const fetchHistoryOrders = async () => {
      try {
        loading.value = true
        const response = await fetch('/api/mt5/history')
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const result = await response.json()
        
        if (result.success) {
          historyOrders.value = result.data || []
          console.log('历史订单数据获取成功:', historyOrders.value.length, '条记录')
        } else {
          console.error('获取历史订单失败:', result.error || '未知错误')
          ElMessage.error(`获取历史订单失败: ${result.error || '服务器返回错误'}`)
          historyOrders.value = []
        }
      } catch (error) {
        console.error('获取历史订单错误:', error.message || error)
        ElMessage.error(`获取历史订单失败: ${error.message || '网络连接错误'}`)
        historyOrders.value = []
      } finally {
        loading.value = false
      }
    }

    // 搜索功能
    const handleSearch = () => {
      if (activeTab.value === 'positions') {
        fetchPositions()
      } else {
        fetchHistoryOrders()
      }
    }

    // 刷新数据
    const handleRefresh = async () => {
      if (activeTab.value === 'positions') {
        await fetchPositions()
      } else {
        await fetchHistoryOrders()
      }
    }

    // 格式化时间
    const formatTime = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }

    // 初始化数据
    onMounted(() => {
      fetchPositions()
    })

    return {
      // 数据
      positions,
      historyOrders,
      orderNumbers,
      loading,
      activeTab,
      selectedOrderNumber,
      searchKeyword,
      
      // 图标组件
      Search,
      RefreshRight,
      Clock,
      ArrowUp,
      ArrowDown,
      
      // 方法
      fetchPositions,
      fetchHistoryOrders,
      handleSearch,
      handleRefresh,
      formatTime
    }
  }
}
</script>

<style scoped>
/* 表格样式 */
.order-table {
  border: 1px solid #e5e7eb;
}

.order-table :deep(.el-table__header) {
  background-color: #f8f9fa;
}

.order-table :deep(.el-table__header th) {
  background-color: #f8f9fa;
  color: #374151;
  font-weight: 600;
  border-bottom: 1px solid #e5e7eb;
}

.order-table :deep(.el-table__body tr:hover) {
  background-color: #f9fafb;
}

.order-table :deep(.el-table__body td) {
  border-bottom: 1px solid #f3f4f6;
}

/* 搜索栏样式 */
.el-select {
  width: 100%;
}

.el-input {
  width: 100%;
}

/* 标签页样式 */
.demo-tabs :deep(.el-tabs__header) {
  margin: 0;
  border-bottom: 1px solid #e5e7eb;
}

.demo-tabs :deep(.el-tabs__nav-wrap) {
  padding: 0 24px;
}

.demo-tabs :deep(.el-tabs__item) {
  padding: 0 20px;
  font-weight: 500;
}

.demo-tabs :deep(.el-tabs__item.is-active) {
  color: #3b82f6;
  font-weight: 600;
}

.demo-tabs :deep(.el-tabs__active-bar) {
  background-color: #3b82f6;
}
</style>
