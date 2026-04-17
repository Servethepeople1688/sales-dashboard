<template>
  <div class="dashboard">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="header-left">
        <h1>电商销量对比系统</h1>
      </div>
      <div class="header-right">
        <span class="username">欢迎, {{ userStore.user?.username }}</span>
        <button class="btn btn-secondary" @click="handleLogout">退出</button>
      </div>
    </header>
    
    <div class="container">
      <!-- 数据统计卡片 -->
      <div class="stats-grid" v-if="stats">
        <div class="stat-card">
          <div class="stat-value">{{ stats.total_records }}</div>
          <div class="stat-label">总记录数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.shop_count }}</div>
          <div class="stat-label">店铺数量</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.style_count }}</div>
          <div class="stat-label">款式数量</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.date_range?.start || '-' }} ~ {{ stats.date_range?.end || '-' }}</div>
          <div class="stat-label">数据日期范围</div>
        </div>
      </div>
      
      <!-- 数据选择区域 -->
      <div class="card">
        <div class="card-title">数据选择</div>
        <div class="select-row">
          <div class="form-group">
            <label class="form-label">选择店铺</label>
            <select v-model="selectedShop" class="form-select" @change="onShopChange">
              <option value="">请选择店铺</option>
              <option v-for="shop in shops" :key="shop" :value="shop">{{ shop }}</option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">选择款式编码</label>
            <select v-model="selectedStyle" class="form-select" @change="onStyleChange">
              <option value="">请选择款式</option>
              <option v-for="style in styles" :key="style" :value="style">{{ style }}</option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">查看天数</label>
            <select v-model="days" class="form-select">
              <option :value="7">近7天</option>
              <option :value="10">近10天</option>
              <option :value="14">近14天</option>
              <option :value="30">近30天</option>
            </select>
          </div>
        </div>
        
        <button class="btn btn-primary" @click="loadData" :disabled="!selectedShop || !selectedStyle || loading">
          {{ loading ? '加载中...' : '查询数据' }}
        </button>
      </div>
      
      <!-- 图表区域 -->
      <div class="card" v-if="chartData">
        <div class="card-title">销量对比曲线</div>
        <div class="chart-legend">
          <span class="legend-item">
            <span class="legend-dot" style="background: #FF8C00;"></span>
            {{ selectedShop }} 销量
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background: #4169E1;"></span>
            全平台销量
          </span>
        </div>
        <div ref="chartRef" class="chart-container"></div>
      </div>
      
      <!-- 数据上传区域 -->
      <div class="card">
        <div class="card-title">数据更新</div>
        <div class="upload-area">
          <input type="file" ref="fileInput" @change="onFileSelect" accept=".xlsx,.xls" style="display: none" />
          <div class="upload-btn" @click="triggerFileInput">
            <span v-if="!selectedFile">点击选择Excel文件</span>
            <span v-else>{{ selectedFile.name }}</span>
          </div>
          <button class="btn btn-primary" @click="uploadFile" :disabled="!selectedFile || uploading">
            {{ uploading ? '上传中...' : '上传数据' }}
          </button>
        </div>
        <p class="upload-tips">支持 .xlsx, .xls 格式，上传后会替换现有数据</p>
        
        <div v-if="uploadMessage" :class="['message', uploadMessageType]">
          {{ uploadMessage }}
        </div>
        
        <div v-if="uploadLog" class="upload-log">
          <p>最近上传: {{ uploadLog.filename }}</p>
          <p>上传时间: {{ uploadLog.uploaded_at }}</p>
          <p>记录数量: {{ uploadLog.record_count }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { dataApi } from '@/api'
import * as echarts from 'echarts'

const router = useRouter()
const userStore = useUserStore()

// 数据
const shops = ref([])
const styles = ref([])
const selectedShop = ref('')
const selectedStyle = ref('')
const days = ref(10)
const stats = ref(null)
const uploadLog = ref(null)
const chartData = ref(null)

// 状态
const loading = ref(false)
const uploading = ref(false)
const selectedFile = ref(null)
const uploadMessage = ref('')
const uploadMessageType = ref('')

// 图表
const chartRef = ref(null)
let chartInstance = null

// 加载店铺和款式列表
const loadLists = async () => {
  try {
    const [shopsRes, stylesRes, statsRes, logRes] = await Promise.all([
      dataApi.getShops(),
      dataApi.getStyles(),
      dataApi.getStats(),
      dataApi.getUploadLog()
    ])
    
    if (shopsRes.data.success) shops.value = shopsRes.data.data
    if (stylesRes.data.success) styles.value = stylesRes.data.data
    if (statsRes.data.success) stats.value = statsRes.data.data
    if (logRes.data.success && logRes.data.data) uploadLog.value = logRes.data.data
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

// 选择变化时清空图表
const onShopChange = () => {
  chartData.value = null
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
}

const onStyleChange = () => {
  chartData.value = null
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
}

// 加载对比数据
const loadData = async () => {
  if (!selectedShop.value || !selectedStyle.value) return
  
  loading.value = true
  try {
    const response = await dataApi.getSalesCompare(selectedShop.value, selectedStyle.value, days.value)
    if (response.data.success) {
      chartData.value = response.data.data
      nextTick(() => {
        renderChart()
      })
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 渲染图表
const renderChart = () => {
  if (!chartRef.value || !chartData.value) return
  
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: [`${selectedShop.value} 销量`, '全平台销量'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: chartData.value.dates,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '销量',
      minInterval: 1
    },
    series: [
      {
        name: `${selectedShop.value} 销量`,
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#FF8C00'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 140, 0, 0.5)' },
            { offset: 1, color: 'rgba(255, 140, 0, 0.1)' }
          ])
        },
        data: chartData.value.shop_sales,
        emphasis: {
          focus: 'series'
        }
      },
      {
        name: '全平台销量',
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#4169E1'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(65, 105, 225, 0.5)' },
            { offset: 1, color: 'rgba(65, 105, 225, 0.1)' }
          ])
        },
        data: chartData.value.total_sales,
        emphasis: {
          focus: 'series'
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
}

// 文件选择
const fileInput = ref(null)
const triggerFileInput = () => {
  fileInput.value.click()
}

const onFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
    uploadMessage.value = ''
  }
}

// 上传文件
const uploadFile = async () => {
  if (!selectedFile.value) return
  
  uploading.value = true
  uploadMessage.value = ''
  
  try {
    const response = await dataApi.uploadData(selectedFile.value)
    if (response.data.success) {
      uploadMessage.value = response.data.message
      uploadMessageType.value = 'message-success'
      selectedFile.value = null
      fileInput.value.value = ''
      
      // 重新加载数据和统计
      await loadLists()
    } else {
      uploadMessage.value = response.data.message
      uploadMessageType.value = 'message-error'
    }
  } catch (error) {
    uploadMessage.value = '上传失败，请重试'
    uploadMessageType.value = 'message-error'
  } finally {
    uploading.value = false
  }
}

// 退出登录
const handleLogout = async () => {
  await userStore.logout()
  router.push('/login')
}

// 窗口调整时重绘图表
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(() => {
  loadLists()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
  }
})
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: var(--bg-color);
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header h1 {
  font-size: 20px;
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.username {
  font-size: 14px;
}

.header .btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.header .btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.select-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.chart-legend {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.chart-container {
  width: 100%;
  height: 400px;
}

.upload-area {
  display: flex;
  gap: 12px;
  align-items: center;
}

.upload-btn {
  flex: 1;
  padding: 12px 16px;
  background: #f5f5f5;
  border: 2px dashed #ddd;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.3s;
}

.upload-btn:hover {
  border-color: var(--primary-color);
}

.upload-tips {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-secondary);
}

.upload-log {
  margin-top: 16px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 13px;
}

.upload-log p {
  margin: 4px 0;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 12px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .select-row {
    grid-template-columns: 1fr;
  }
  
  .upload-area {
    flex-direction: column;
  }
}
</style>
