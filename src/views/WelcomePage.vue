<template>
  <div class="welcome-page">
    <div class="welcome-header">
      <h1>欢迎使用麦进数据中台</h1>
      <p>高效的数据管理和分析平台</p>
    </div>
    
    <div class="quick-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><DataAnalysis /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">12</div>
                <div class="stat-label">数据报表</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">8</div>
                <div class="stat-label">竞品分析</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Shop /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">156</div>
                <div class="stat-label">品牌管理</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Collection /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">89</div>
                <div class="stat-label">供应商</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="quick-actions">
      <h3>快速导航</h3>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="action-card" @click="navigateTo('/report-display')">
            <div class="action-content">
              <el-icon class="action-icon"><DataAnalysis /></el-icon>
              <h4>报表展示</h4>
              <p>查看各类数据报表和分析结果</p>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="action-card" @click="navigateTo('/competitive-data')">
            <div class="action-content">
              <el-icon class="action-icon"><TrendCharts /></el-icon>
              <h4>竞品数据</h4>
              <p>分析竞争对手数据和市场趋势</p>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="action-card" @click="navigateTo('/brand-management')">
            <div class="action-content">
              <el-icon class="action-icon"><Shop /></el-icon>
              <h4>品牌管理</h4>
              <p>管理品牌信息和相关数据</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import '@/components/common/CommonStyle.css'
import { DataAnalysis, TrendCharts, Shop, Collection } from '@element-plus/icons-vue'

const emit = defineEmits(['navigate'])

const navigateTo = (path) => {
  emit('navigate', path)
}
</script>

<style scoped>
.welcome-page {
  padding: 20px;
}

.welcome-header {
  text-align: center;
  margin-bottom: 40px;
}

.welcome-header h1 {
  color: #262626;
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 8px;
}

.welcome-header p {
  color: #8c8c8c;
  font-size: 16px;
}

.quick-stats {
  margin-bottom: 40px;
}

.stat-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  font-size: 48px;
  color: #409EFF;
  margin-right: 20px;
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: 600;
  color: #262626;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #8c8c8c;
  margin-top: 4px;
}

.quick-actions h3 {
  color: #262626;
  font-size: 20px;
  font-weight: 500;
  margin-bottom: 20px;
}

.action-card {
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.action-content {
  padding: 30px 20px;
}

.action-icon {
  font-size: 48px;
  color: #409EFF;
  margin-bottom: 16px;
}

.action-content h4 {
  color: #262626;
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
}

.action-content p {
  color: #8c8c8c;
  font-size: 14px;
  line-height: 1.5;
}
</style> 