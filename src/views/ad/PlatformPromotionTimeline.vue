<template>
  <div class="platform-promotion-timeline">
    <div class="header">
      <h2>平台推广时间线</h2>
      <el-button type="primary" @click="handleAdd">新增推广</el-button>
    </div>

    <div class="timeline-filters">
      <el-form :model="queryParams" inline>
        <el-form-item label="店铺">
          <el-select v-model="queryParams.vendorId" placeholder="请选择店铺" clearable>
            <el-option v-for="option in vendorOptions" :key="option.value" :label="option.label"
              :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品ID">
          <el-input v-model="queryParams.vendorItemId" placeholder="商品ID" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker v-model="queryParams.promotionStartTime" type="date" placeholder="选择开始时间"
            value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker v-model="queryParams.promotionEndTime" type="date" placeholder="选择结束时间"
            value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">搜索</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="horizontal-timeline-container" v-if="promotions.length > 0">
      <div class="timeline-scroll-wrapper">
        <div class="timeline-line"></div>
        <div class="timeline-groups-container"> <!-- 添加这个容器 -->
          <div class="timeline-group" v-for="(group, groupIndex) in groupedPromotions" :key="group.date">
            <div class="timeline-item" v-for="(promotion, itemIndex) in group.items" :key="promotion.id">
              <div class="timeline-date" v-if="itemIndex === 0">
                {{ formatDate(promotion.promotionStartTime) }}
              </div>

              <!-- 只在第一个卡片上显示黑点 -->
              <div class="timeline-dot" v-if="itemIndex === 0"
                :style="{ backgroundColor: getTimelineColor(promotion) }"></div>

              <div class="promotion-card-wrapper">
                <el-card class="promotion-card" :body-style="{ padding: '15px' }" shadow="hover">
                  <div class="card-content">
                    <h4 class="promotion-title">{{ promotion.promotionName }}</h4>
                    <p class="shop-name">
                      <el-icon>
                        <Shop />
                      </el-icon>
                      {{ promotion.shopName }}
                    </p>
                    <el-button type="primary" size="small" link @click="handleViewDetail(promotion)">
                      查看详情
                    </el-button>
                  </div>
                </el-card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="no-data">
      <el-empty description="暂无推广数据" />
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="pagination.total > 0">
      <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]" :total="pagination.total" layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange" @size-change="handleSizeChange" />
    </div>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailDialogVisible" title="推广详情" width="600px">
      <div class="detail-content" v-if="selectedPromotion">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="推广名称">
            {{ selectedPromotion.promotionName }}
          </el-descriptions-item>
          <el-descriptions-item label="店铺名称">
            {{ selectedPromotion.shopName }}
          </el-descriptions-item>
          <el-descriptions-item label="商品名称">
            {{ selectedPromotion.sellerProductName }}
          </el-descriptions-item>
          <el-descriptions-item label="商品项">
            {{ selectedPromotion.itemName }}
          </el-descriptions-item>
          <el-descriptions-item label="市场建议零售价">
            ¥{{ selectedPromotion.msrp }}
          </el-descriptions-item>
          <el-descriptions-item label="平均销售价格">
            ¥{{ selectedPromotion.asp }}
          </el-descriptions-item>
          <el-descriptions-item label="促销价格">
            <el-tag type="danger" size="large">¥{{ selectedPromotion.promotionPrice }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="库存量">
            {{ selectedPromotion.stockQuantity }}
          </el-descriptions-item>
          <el-descriptions-item label="促销期间">
            {{ selectedPromotion.promotionStartTime }} 至 {{ selectedPromotion.promotionEndTime }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ selectedPromotion.createTime }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleEdit(selectedPromotion)">编辑</el-button>
          <el-button type="danger" @click="handleDelete(selectedPromotion.id)">删除</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Add/Edit Form Dialog -->
    <el-dialog v-model="formDialogVisible" :title="isEdit ? '编辑推广' : '新增推广'" width="600px" :before-close="closeDialog">
      <el-form :model="currentPromotion" :rules="rules" ref="promotionFormRef" label-width="120px">
        <el-form-item label="推广名称" prop="promotionName">
          <el-input v-model="currentPromotion.promotionName" placeholder="请输入推广名称" />
        </el-form-item>
        <el-form-item label="店铺" prop="vendorId">
          <el-select v-model="currentPromotion.vendorId" placeholder="请选择店铺" style="width: 100%">
            <el-option v-for="option in vendorOptions" :key="option.value" :label="option.label"
              :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="选项ID" prop="vendorItemId">
          <el-input-number v-model="currentPromotion.vendorItemId" :min="0" placeholder="请输入选项ID" style="width: 100%" />
        </el-form-item>
        <el-form-item label="市场建议零售价" prop="msrp">
          <el-input-number v-model="currentPromotion.msrp" :precision="2" :min="0" placeholder="请输入市场建议零售价"
            style="width: 100%" />
        </el-form-item>
        <el-form-item label="平均销售价格" prop="asp">
          <el-input-number v-model="currentPromotion.asp" :precision="2" :min="0" placeholder="请输入平均销售价格"
            style="width: 100%" />
        </el-form-item>
        <el-form-item label="促销价格" prop="promotionPrice">
          <el-input-number v-model="currentPromotion.promotionPrice" :precision="2" :min="0" placeholder="请输入促销价格"
            style="width: 100%" />
        </el-form-item>
        <el-form-item label="库存量" prop="stockQuantity">
          <el-input-number v-model="currentPromotion.stockQuantity" :min="0" placeholder="请输入库存量" style="width: 100%" />
        </el-form-item>
        <el-form-item label="促销开始时间" prop="promotionStartTime">
          <el-date-picker v-model="currentPromotion.promotionStartTime" type="datetime" placeholder="选择促销开始时间"
            format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="促销结束时间" prop="promotionEndTime">
          <el-date-picker v-model="currentPromotion.promotionEndTime" type="datetime" placeholder="选择促销结束时间"
            format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  createPlatformPromotion,
  deletePlatformPromotion,
  platformPromotionPage,
  updatePlatformPromotion
} from '@/api/ad/platformPromotion'
import type { PlatformPromotion, PlatformPromotionPageQuery } from '@/types/ad/PlatformPromotion'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Shop } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

// Query parameters
const queryParams = ref<PlatformPromotionPageQuery>({
  vendorId: '',
  vendorItemId: '',
  promotionStartTime: '',
  promotionEndTime: ''
})

// Pagination
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// Promotions data
const promotions = ref<PlatformPromotion[]>([])

// Detail dialog
const detailDialogVisible = ref(false)
const selectedPromotion = ref<PlatformPromotion | null>(null)

// Form dialog
const formDialogVisible = ref(false)
const isEdit = ref(false)
const currentPromotion = ref<PlatformPromotion>({
  id: '',
  promotionName: '',
  vendorId: '',
  vendorItemId: 0,
  shopName: '',
  sellerProductName: '',
  itemName: '',
  msrp: 0,
  asp: 0,
  promotionPrice: 0,
  stockQuantity: 0,
  promotionStartTime: '',
  promotionEndTime: '',
  createTime: '',
  updateTime: '',
  deleteTime: ''
})

// Form validation rules
const rules = {
  promotionName: [
    { required: true, message: '请输入推广名称', trigger: 'blur' }
  ],
  vendorId: [
    { required: true, message: '请选择供应商ID', trigger: 'change' }
  ],
  vendorItemId: [
    { required: true, message: '请输入供应商商品ID', trigger: 'blur' },
    { type: 'number', message: '供应商商品ID必须为数字', trigger: 'blur' }
  ],
  msrp: [
    { required: true, message: '请输入市场建议零售价', trigger: 'blur' },
    { type: 'number', message: '价格必须为数字', trigger: 'blur' }
  ],
  asp: [
    { required: true, message: '请输入平均销售价格', trigger: 'blur' },
    { type: 'number', message: '价格必须为数字', trigger: 'blur' }
  ],
  promotionPrice: [
    { required: true, message: '请输入促销价格', trigger: 'blur' },
    { type: 'number', message: '价格必须为数字', trigger: 'blur' }
  ],
  stockQuantity: [
    { required: true, message: '请输入库存量', trigger: 'blur' },
    { type: 'number', message: '库存量必须为数字', trigger: 'blur' }
  ],
  promotionStartTime: [
    { required: true, message: '请选择促销开始时间', trigger: 'change' }
  ],
  promotionEndTime: [
    { required: true, message: '请选择促销结束时间', trigger: 'change' }
  ]
}

// Form reference
const promotionFormRef = ref()

// Vendor options
const vendorOptions = ref([
  { label: 'MAIJIN', value: 'C00556181' },
  { label: 'AOZE', value: 'C01080988' },
  { label: 'haofang', value: 'C00484556' },
  { label: 'A', value: 'A01165005' }
])

// Fetch promotions data
const fetchPromotions = async () => {
  try {
    const params = {
      ...queryParams.value,
      page: pagination.value.currentPage.toString(),
      size: pagination.value.pageSize.toString()
    }

    const response = await platformPromotionPage(params)

    if (response.code === 200) {
      promotions.value = response.data?.content || []
      pagination.value.total = response.data?.totalElements || 0
    } else {
      ElMessage.error(response.msg || '获取推广数据失败')
    }
  } catch (error) {
    console.error('获取推广数据失败:', error)
    ElMessage.error('获取推广数据失败')
  }
}

// Format date for timeline
const formatDate = (time: string) => {
  return dayjs(time).format('MM/DD')
}

// Get timeline color based on promotion status
const getTimelineColor = (promotion: PlatformPromotion) => {
  const now = dayjs()
  const startTime = dayjs(promotion.promotionStartTime)
  const endTime = dayjs(promotion.promotionEndTime)

  if (now.isBefore(startTime)) {
    return '#409EFF' // Blue for upcoming promotions
  } else if (now.isAfter(startTime) && now.isBefore(endTime)) {
    return '#67C23A' // Green for ongoing promotions
  } else {
    return '#909399' // Gray for past promotions
  }
}

// 获取时间组的位置
const getGroupLeftPosition = (groupIndex: number) => {
  const horizontalSpacing = 250; // 水平间距
  return `${groupIndex * horizontalSpacing}px`;
}
// 获取时间项的位置
const getItemTopPosition = (itemIndex: number) => {
  const verticalSpacing = 120; // 垂直间距
  return `${itemIndex * verticalSpacing}px`;
}

// 按开始时间分组计算属性
const groupedPromotions = computed(() => {
  const groups: { [key: string]: PlatformPromotion[] } = {};

  promotions.value.forEach(promotion => {
    const dateKey = dayjs(promotion.promotionStartTime).format('YYYY-MM-DD');
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(promotion);
  });

  // 转换为数组并按日期排序
  return Object.entries(groups)
    .sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime())
    .map(([date, items]) => ({
      date,
      items: items.sort((a, b) => new Date(a.promotionStartTime).getTime() - new Date(b.promotionStartTime).getTime())
    }));
});

// Handle view detail
const handleViewDetail = (promotion: PlatformPromotion) => {
  selectedPromotion.value = promotion
  detailDialogVisible.value = true
}

// Search handler
const onSearch = () => {
  pagination.value.currentPage = 1
  fetchPromotions()
}

// Reset handler
const onReset = () => {
  queryParams.value = {
    vendorId: '',
    vendorItemId: '',
    promotionStartTime: '',
    promotionEndTime: ''
  }
  pagination.value.currentPage = 1
  fetchPromotions()
}

// Handle pagination page change
const handlePageChange = (page: number) => {
  pagination.value.currentPage = page
  fetchPromotions()
}

// Handle pagination size change
const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.currentPage = 1
  fetchPromotions()
}

// Handle add new promotion
const handleAdd = () => {
  isEdit.value = false
  currentPromotion.value = {
    id: '',
    promotionName: '',
    vendorId: '',
    vendorItemId: 0,
    shopName: '',
    sellerProductName: '',
    itemName: '',
    msrp: 0,
    asp: 0,
    promotionPrice: 0,
    stockQuantity: 0,
    promotionStartTime: '',
    promotionEndTime: '',
    createTime: '',
    updateTime: '',
    deleteTime: ''
  }
  formDialogVisible.value = true
}

// Handle edit promotion
const handleEdit = (promotion: PlatformPromotion) => {
  isEdit.value = true
  currentPromotion.value = { ...promotion }
  detailDialogVisible.value = false
  formDialogVisible.value = true
}

// Handle delete promotion
const handleDelete = async (id: string) => {
  try {
    await ElMessageBox.confirm(
      '确认要删除这个推广吗？',
      '删除提醒',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await deletePlatformPromotion(id)

    if (response.code === 200) {
      ElMessage.success('删除成功')
      detailDialogVisible.value = false
      fetchPromotions()
    } else {
      ElMessage.error(response.msg || '删除失败')
    }
  } catch (error) {
    console.error('删除推广失败:', error)
  }
}

// Close dialog
const closeDialog = () => {
  formDialogVisible.value = false
}

// Submit form
const submitForm = async () => {
  if (!promotionFormRef.value) return
  await promotionFormRef.value.validate((valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        updatePromotion()
      } else {
        createPromotion()
      }
    } else {
      ElMessage.error('请填写正确的表单信息')
    }
  })
}

// Create new promotion
const createPromotion = async () => {
  try {
    const response = await createPlatformPromotion(currentPromotion.value)
    if (response.code === 200) {
      ElMessage.success('新增推广成功')
      formDialogVisible.value = false
      fetchPromotions()
    } else {
      ElMessage.error(response.msg || '新增推广失败')
    }
  } catch (error) {
    console.error('新增推广失败:', error)
    ElMessage.error('新增推广失败')
  }
}

// Update existing promotion
const updatePromotion = async () => {
  try {
    const response = await updatePlatformPromotion(currentPromotion.value)
    if (response.code === 200) {
      ElMessage.success('更新推广成功')
      formDialogVisible.value = false
      fetchPromotions()
    } else {
      ElMessage.error(response.msg || '更新推广失败')
    }
  } catch (error) {
    console.error('更新推广失败:', error)
    ElMessage.error('更新推广失败')
  }
}

// Initialize data on component mount
onMounted(() => {
  fetchPromotions()
})
</script>

<style scoped>
.platform-promotion-timeline {
  padding: 20px;
  background-color: var(--el-bg-color);
  min-height: calc(100vh - 120px);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.timeline-filters {
  margin-bottom: 30px;
  padding: 20px;
  background-color: var(--el-bg-color-overlay);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);
}

.horizontal-timeline-container {
  margin: 40px 0;
  padding: 20px 0;
  background-color: var(--el-bg-color-overlay);
  border-radius: 8px;
  overflow-x: auto;
  overflow-y: visible;
  position: relative;
}

.timeline-scroll-wrapper {
  position: relative;
  min-height: 500px;
  padding: 60px 0 20px 0;
  display: flex; /* 添加弹性布局 */
  flex-direction: row; /* 水平排列时间组 */
}

.timeline-groups-container {
  display: flex; /* 添加弹性布局容器 */
  position: relative;
}

.timeline-group {
  position: relative;
  width: 220px;
  margin-right: 30px; /* 添加组间距 */
}

/* 修改时间项样式 */
.timeline-item {
  position: relative; /* 改为相对定位 */
  width: 100%;
  text-align: center;
  margin-bottom: 20px; /* 添加垂直间距 */
  transition: all 0.3s ease;
}

/* 调整时间线位置 */
.timeline-line {
  position: absolute;
  top: 30px;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(to right, #e4e7ed, #409EFF, #e4e7ed);
  z-index: 1;
}

/* 其他样式保持不变 */
.timeline-date {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 15px;
  background: var(--el-bg-color);
  padding: 8px 12px;
  border-radius: 6px;
  display: inline-block;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 3;
}

.timeline-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin: 0 auto 15px;
  border: 3px solid var(--el-bg-color);
  box-shadow: 0 0 0 2px currentColor;
  position: relative;
  z-index: 2;
  transition: all 0.3s ease;
}

/* 黑点悬停效果 */
.timeline-dot:hover {
  transform: scale(1.3);
  box-shadow: 0 0 0 4px currentColor, 0 0 12px currentColor;
}

/* 确保卡片不会被时间线遮挡 */
.promotion-card-wrapper {
  margin-top: 10px;
  position: relative;
  z-index: 2;
}

/* 卡片悬停效果 */
.timeline-item:hover .promotion-card {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.promotion-card {
  border-radius: 8px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.promotion-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.card-content {
  text-align: left;
}

.promotion-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0 0 10px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shop-name {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 5px;
}

.no-data {
  text-align: center;
  padding: 60px 0;
}

.pagination {
  text-align: center;
  margin-top: 30px;
}

.detail-content {
  padding: 10px 0;
}

:deep(.el-descriptions__label) {
  font-weight: 600;
}
</style>