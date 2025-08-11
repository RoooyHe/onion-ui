<template>
  <div class="middleware-dashboard">
    <div class="container">
      <!-- 头部 -->
      <div class="header">
        <h1>🚀 中间件管理中心</h1>
        <p>一站式访问所有中间件管理页面</p>
        <div class="header-actions">
          <button class="config-btn" @click="showConfig = !showConfig">
            ⚙️ 配置管理
          </button>
        </div>
      </div>

      <!-- 配置面板 -->
      <div v-if="showConfig" class="config-panel">
        <h3>中间件配置</h3>
        <div class="config-grid">
          <div
              v-for="middleware in middlewares"
              :key="middleware.id"
              class="config-item"
          >
            <label>{{ middleware.name }}</label>
            <input
                v-model="middleware.url"
                type="text"
                :placeholder="`输入 ${middleware.name} 管理页面地址`"
            >
            <label class="switch">
              <input
                  v-model="middleware.enabled"
                  type="checkbox"
              >
              <span class="slider"></span>
            </label>
          </div>
        </div>
        <div class="config-actions">
          <button class="save-btn" @click="saveConfig">保存配置</button>
          <button class="cancel-btn" @click="showConfig = false">取消</button>
        </div>
      </div>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <input
            v-model="searchTerm"
            type="text"
            class="search-input"
            placeholder="🔍 搜索中间件..."
            @keydown.ctrl.k.prevent="focusSearch"
        >
      </div>

      <!-- 中间件网格 -->
      <div class="middleware-grid">
        <div
            v-for="middleware in filteredMiddlewares"
            :key="middleware.id"
            :class="['middleware-card', middleware.type]"
            @click="handleCardClick(middleware)"
        >
          <div class="card-status" :class="{ online: isOnline(middleware) }"></div>
          <div class="card-icon">{{ middleware.icon }}</div>
          <h3 class="card-title">{{ middleware.name }}</h3>
          <p class="card-description">{{ middleware.description }}</p>
          <div class="card-footer">
            <span class="card-url">{{ formatUrl(middleware.url) }}</span>
            <button
                class="card-link"
                @click.stop="openMiddleware(middleware)"
            >
              访问管理页面
            </button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredMiddlewares.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>未找到相关中间件</h3>
        <p>请尝试调整搜索关键词</p>
      </div>

      <!-- 页脚 -->
      <div class="footer">
        <p>Made with ❤️ for Developers | 中间件管理平台</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref, watch} from 'vue'

// 状态管理
const searchTerm = ref('')
const showConfig = ref(false)
const onlineStatus = ref({})

// 中间件数据
const middlewares = ref([
  {
    id: 1,
    name: 'XXL-JOB',
    type: 'xxl-job',
    icon: '📊',
    description: '分布式任务调度平台，提供任务管理、调度、监控等功能。',
    url: 'http://8.220.211.177:9913/xxl-job-admin',
    enabled: true
  },
  {
    id: 2,
    name: 'RabbitMQ',
    type: 'rabbitmq',
    icon: '🐰',
    description: '高性能消息队列系统，支持多种消息协议和模式。',
    url: 'http://8.220.211.177:15672',
    enabled: true
  },
  {
    id: 3,
    name: 'Redis',
    type: 'redis',
    icon: '🧠',
    description: '高性能内存数据库，支持多种数据结构和持久化。',
    url: 'http://localhost:8081',
    enabled: true
  },
  {
    id: 4,
    name: 'Elasticsearch',
    type: 'elasticsearch',
    icon: '🔍',
    description: '分布式搜索引擎，提供全文检索和数据分析功能。',
    url: 'http://localhost:9200',
    enabled: true
  }
])

// 过滤后的中间件列表
const filteredMiddlewares = computed(() => {
  if (!searchTerm.value) {
    return middlewares.value.filter(item => item.enabled)
  }

  const term = searchTerm.value.toLowerCase()
  return middlewares.value.filter(item =>
          item.enabled && (
              item.name.toLowerCase().includes(term) ||
              item.description.toLowerCase().includes(term)
          )
  )
})

// 检查中间件是否在线
const isOnline = (middleware) => {
  return onlineStatus.value[middleware.id] || false
}

// 格式化URL显示
const formatUrl = (url) => {
  if (!url) return '未配置'
  try {
    const urlObj = new URL(url)
    return `${urlObj.hostname}:${urlObj.port || '80'}`
  } catch {
    return url
  }
}

// 打开中间件管理页面
const openMiddleware = async (middleware) => {
  if (!middleware.url || middleware.url === 'http://') {
    alert(`请先配置 ${middleware.name} 的管理页面地址！`)
    return
  }

  try {
    // 先检查URL是否可达
    const response = await fetch(middleware.url, {method: 'HEAD', mode: 'no-cors'})
    window.open(middleware.url, '_blank')
  } catch (error) {
    if (confirm(`${middleware.name} 可能不可达，是否仍要访问？`)) {
      window.open(middleware.url, '_blank')
    }
  }
}

// 处理卡片点击
const handleCardClick = (middleware) => {
  openMiddleware(middleware)
}

// 聚焦搜索框
const focusSearch = () => {
  document.querySelector('.search-input')?.focus()
}

// 保存配置
const saveConfig = () => {
  localStorage.setItem('middleware-config', JSON.stringify(middlewares.value))
  showConfig.value = false
  alert('配置保存成功！')
}

// 加载配置
const loadConfig = () => {
  const savedConfig = localStorage.getItem('middleware-config')
  if (savedConfig) {
    const parsed = JSON.parse(savedConfig)
    // 合并默认配置和保存的配置
    middlewares.value = middlewares.value.map(defaultItem => {
      const savedItem = parsed.find(item => item.id === defaultItem.id)
      return savedItem ? {...defaultItem, ...savedItem} : defaultItem
    })
  }
}

// 检查在线状态
const checkOnlineStatus = async () => {
  for (const middleware of middlewares.value.filter(m => m.enabled && m.url)) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3000)

      const response = await fetch(middleware.url, {
        method: 'HEAD',
        mode: 'no-cors',
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      onlineStatus.value[middleware.id] = true
    } catch (error) {
      onlineStatus.value[middleware.id] = false
    }
  }
}

// 页面加载完成
onMounted(() => {
  console.log('中间件管理中心已加载')
  loadConfig()
  checkOnlineStatus()

  // 定期检查在线状态
  const interval = setInterval(checkOnlineStatus, 30000)

  // 清理定时器
  return () => clearInterval(interval)
})

// 监听配置变化
watch(middlewares, () => {
  checkOnlineStatus()
}, {deep: true})
</script>

<style scoped>
.middleware-dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 30px;
  color: white;
  position: relative;
}

.header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.header p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin-bottom: 20px;
}

.header-actions {
  margin-top: 15px;
}

.config-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.config-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.config-panel {
  background: white;
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.config-panel h3 {
  margin-bottom: 20px;
  color: #333;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item label {
  font-weight: 500;
  color: #333;
}

.config-item input {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
}

.config-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.save-btn, .cancel-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
}

.save-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.cancel-btn {
  background: #f1f3f4;
  color: #333;
}

.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #667eea;
}

input:checked + .slider:before {
  transform: translateX(26px);
}

.search-bar {
  background: white;
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
  margin-bottom: 30px;
}

.search-input {
  width: 100%;
  padding: 15px;
  border: 2px solid #e1e5e9;
  border-radius: 10px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
}

.middleware-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 25px;
  margin-bottom: 40px;
}

.middleware-card {
  background: white;
  border-radius: 15px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.middleware-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.card-status {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #ccc;
}

.card-status.online {
  background-color: #26de81;
  box-shadow: 0 0 10px #26de81;
}

.card-icon {
  font-size: 3rem;
  margin-bottom: 20px;
  text-align: center;
}

.card-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
}

.card-description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
  font-size: 0.9rem;
}

.card-footer {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.card-url {
  font-size: 0.8rem;
  color: #888;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-link {
  display: inline-block;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  text-decoration: none;
  border-radius: 25px;
  font-weight: 500;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  text-align: center;
}

.card-link:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.middleware-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

/* 不同中间件的颜色主题 */
.xxl-job::before {
  background: linear-gradient(90deg, #ff6b6b, #ee5a52);
}

.rabbitmq::before {
  background: linear-gradient(90deg, #4ecdc4, #44a08d);
}

.redis::before {
  background: linear-gradient(90deg, #ff9f43, #ff9233);
}

.elasticsearch::before {
  background: linear-gradient(90deg, #a55eea, #954ce9);
}

.empty-state {
  text-align: center;
  color: white;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.footer {
  text-align: center;
  color: white;
  margin-top: 40px;
  opacity: 0.8;
}

@media (max-width: 768px) {
  .middleware-grid {
    grid-template-columns: 1fr;
  }

  .header h1 {
    font-size: 2rem;
  }

  .config-grid {
    grid-template-columns: 1fr;
  }
}
</style>
