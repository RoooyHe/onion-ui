<template>
  <div class="stock-sku-time-module">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>SKU时间管理</span>
          <div class="button-group">
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
                type="success"
                @click="openCreateDialog"
                style="margin-left: 8px"
            >
              新增
            </el-button>
            <el-button
                type="warning"
                @click="openUpdateDialog()"
                :disabled="selectedRows.length !== 1"
                style="margin-left: 8px"
            >
              编辑
            </el-button>
            <el-button
                type="danger"
                @click="deleteSelected"
                :disabled="selectedRows.length === 0"
                style="margin-left: 8px"
            >
              删除
            </el-button>
            <el-button type="info" @click="exportData" style="margin-left: 8px">
              导出
            </el-button>
            <el-button
                type="primary"
                @click="exportTemplate"
                style="margin-left: 8px"
            >
              导出模板
            </el-button>
            <el-button
                type="success"
                @click="openImportDialog"
                style="margin-left: 8px"
            >
              导入
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索条件 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="SKU">
            <el-input
                v-model="searchForm.sku"
                placeholder="请输入SKU"
                clearable
            />
          </el-form-item>
          <el-form-item label="选项ID">
            <el-input
                v-model.number="searchForm.vendorItemId"
                placeholder="请输入选项ID"
                clearable
            />
          </el-form-item>
          <el-form-item label="仓库类型">
            <el-select
                v-model="searchForm.warehouseType"
                placeholder="请选择仓库类型"
                clearable
            >
              <el-option label="RG" value="RG"/>
              <el-option label="CGF" value="CGF"/>
            </el-select>
          </el-form-item>
          <el-form-item label="运输方式">
            <el-select
                v-model="searchForm.transportMode"
                placeholder="请选择运输方式"
                clearable
            >
              <el-option label="LCL" value="LCL"/>
              <el-option label="集运" value="集运"/>
              <el-option label="20尺普柜" value="20尺普柜"/>
              <el-option label="40尺普柜" value="40尺普柜"/>
              <el-option label="海运快递" value="海运快递"/>
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          v-loading="loading"
          @selection-change="handleSelectionChange"
          row-key="id"
          style="width: 100%; margin-top: 20px"
          max-height="600"
      >
        <el-table-column type="selection" width="50"/>
        <el-table-column
            prop="sku"
            label="SKU"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="vendorItemId"
            label="选项ID"
            width="100"
            align="center"
        />
        <el-table-column
            prop="optionName"
            label="选项名称"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="sellerProductId"
            label="销售商品ID"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="productName"
            label="商品名称"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="productTime"
            label="生产时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="consolidationTime"
            label="整合时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="freightTime"
            label="运费时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="clearanceTime"
            label="清关时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="warehousingTime"
            label="入库时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="launchTime"
            label="发布时间(天)"
            width="100"
            align="center"
        />
        <el-table-column
            prop="leadTime"
            label="提前期(天)"
            width="120"
            align="center"
        >
          <template #default="scope">
            <el-tooltip
                content="生产+整合+运费+清关+入库+发布时间总和"
                placement="top"
            >
              <span style="font-weight: bold; color: #409eff">
                {{ calculateRowLeadTime(scope.row) }}
              </span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column
            prop="warehouseType"
            label="仓库类型"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="transportMode"
            label="运输方式"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="chargePerson"
            label="负责人"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="chargePersonTel"
            label="负责人电话"
            width="120"
            show-overflow-tooltip
        />
        <el-table-column
            prop="viewSort"
            label="显示排序"
            width="100"
            align="center"
        />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                size="small"
                @click="openUpdateDialog(scope.row)"
            >
              编辑
            </el-button>
            <el-button
                type="danger"
                size="small"
                @click="deleteSingle(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <div style="margin-bottom: 12px">
          已选择 {{ selectedRows.length }} 条
        </div>
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="isCreateMode ? '新增SKU时间' : '编辑SKU时间'"
        width="900px"
        @close="resetForm"
    >
      <!-- 使用说明 -->
      <el-alert
          v-if="isCreateMode"
          title="使用说明"
          type="info"
          :closable="false"
          style="margin-bottom: 16px"
      >
        <template #default>
          <ol style="margin: 0; padding-left: 20px; line-height: 1.6">
            <li>首先输入 <strong>SKU</strong>，然后点击"查询"按钮或按回车键</li>
            <li>系统会自动查询该 SKU 对应的所有商品信息</li>
            <li>
              如果找到多个商品，请从下拉列表中选择对应的
              <strong>VendorItemId</strong>
            </li>
            <li>选择后系统会自动填充相关商品信息，您可以继续完善其他字段</li>
          </ol>
        </template>
      </el-alert>

      <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="130px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SKU" prop="sku">
              <el-input
                  v-model="formData.sku"
                  placeholder="请输入SKU"
                  class="sku-input-group"
                  @blur="handleSkuChange"
                  @keyup.enter="handleSkuChange"
              >
                <template #append>
                  <el-button
                      @click="handleSkuChange"
                      :loading="loadingVendorItems"
                      :icon="Search"
                      type="primary"
                  >
                    查询
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选项ID" prop="vendorItemId">
              <el-select
                  v-model="formData.vendorItemId"
                  placeholder="请先输入SKU查询"
                  class="vendor-item-select"
                  :loading="loadingVendorItems"
                  @change="handleVendorItemChange"
                  clearable
                  :disabled="vendorItemOptions.length === 0"
                  style="width: 100%"
              >
                <el-option
                    v-for="item in vendorItemOptions"
                    :key="item.vendorItemId"
                    :label="`${item.vendorItemId} - ${item.itemName}`"
                    :value="item.vendorItemId"
                />
              </el-select>
              <div
                  v-if="vendorItemOptions.length > 1"
                  class="sku-query-result info"
              >
                <el-icon>
                  <InfoFilled/>
                </el-icon>
                找到 {{ vendorItemOptions.length }} 个匹配商品，请选择其中一个
              </div>
              <div
                  v-else-if="vendorItemOptions.length === 1"
                  class="sku-query-result success"
              >
                <el-icon>
                  <SuccessFilled/>
                </el-icon>
                已自动选择唯一匹配商品
              </div>
              <div
                  v-else-if="
                  formData.sku &&
                  vendorItemOptions.length === 0 &&
                  !loadingVendorItems
                "
                  class="sku-query-result warning"
              >
                <el-icon>
                  <WarningFilled/>
                </el-icon>
                未找到匹配的商品，请检查SKU是否正确
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="选项名称">
              <el-input
                  v-model="formData.optionName"
                  placeholder="自动填充"
                  readonly
                  :disabled="vendorItemOptions.length === 0"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售商品ID">
              <el-input
                  v-model="formData.sellerProductId"
                  placeholder="自动填充"
                  readonly
                  :disabled="vendorItemOptions.length === 0"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品名称">
              <el-input
                  v-model="formData.productName"
                  placeholder="自动填充"
                  readonly
                  :disabled="vendorItemOptions.length === 0"
              />
            </el-form-item>
          </el-col>
        </el-row>


        <el-divider>
          <span style="color: #409eff">时间周期配置(天)</span>
        </el-divider>

        <div
            style="
            background: #f5f7fa;
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 20px;
          "
        >
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="生产时间" prop="productTime">
                <el-input-number
                    v-model="formData.productTime"
                    :min="0"
                    style="width: 100%"
                    placeholder="0"
                />
                <div style="font-size: 11px; color: #909399; margin-top: 2px">
                  产品制造耗时
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="整合时间" prop="consolidationTime">
                <el-input-number
                    v-model="formData.consolidationTime"
                    :min="0"
                    style="width: 100%"
                    placeholder="0"
                />
                <div style="font-size: 11px; color: #909399; margin-top: 2px">
                  货物整合耗时
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="运费时间" prop="freightTime">
                <el-input-number
                    v-model="formData.freightTime"
                    :min="0"
                    style="width: 100%"
                    placeholder="0"
                />
                <div style="font-size: 11px; color: #909399; margin-top: 2px">
                  运输在途耗时
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="清关时间" prop="clearanceTime">
                <el-input-number
                    v-model="formData.clearanceTime"
                    :min="0"
                    style="width: 100%"
                    placeholder="0"
                />
                <div style="font-size: 11px; color: #909399; margin-top: 2px">
                  海关通关耗时
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="入库时间" prop="warehousingTime">
                <el-input-number
                    v-model="formData.warehousingTime"
                    :min="0"
                    style="width: 100%"
                    placeholder="0"
                />
                <div style="font-size: 11px; color: #909399; margin-top: 2px">
                  货物入库耗时
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="发布时间" prop="launchTime">
                <el-input-number
                    v-model="formData.launchTime"
                    :min="0"
                    style="width: 100%"
                    placeholder="0"
                />
                <div style="font-size: 11px; color: #909399; margin-top: 2px">
                  商品上架耗时
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="总提前期" prop="leadTime">
              <el-input
                  :value="calculatedLeadTime + ' 天'"
                  readonly
                  style="width: 100%; font-weight: bold"
              >
                <template #prepend>
                  <el-icon style="color: #409eff">
                    <Timer/>
                  </el-icon>
                </template>
              </el-input>
              <div
                  style="
                  font-size: 12px;
                  color: #409eff;
                  margin-top: 4px;
                  font-weight: 500;
                "
              >
                = {{ formData.productTime || 0 }} +
                {{ formData.consolidationTime || 0 }} +
                {{ formData.freightTime || 0 }} +
                {{ formData.clearanceTime || 0 }} +
                {{ formData.warehousingTime || 0 }} +
                {{ formData.launchTime || 0 }}
              </div>
              <div style="font-size: 11px; color: #909399; margin-top: 2px">
                六个时间阶段的总和，自动计算
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库类型" prop="warehouseType">
              <el-select
                  v-model="formData.warehouseType"
                  placeholder="请选择仓库类型"
                  style="width: 100%"
              >
                <el-option label="RG" value="RG"/>
                <el-option label="CGF" value="CGF"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运输方式">
              <el-select
                  v-model="formData.transportMode"
                  placeholder="请选择运输方式"
                  style="width: 100%"
              >
                <el-option label="LCL" value="LCL"/>
                <el-option label="集运" value="集运"/>
                <el-option label="20尺普柜" value="20尺普柜"/>
                <el-option label="40尺普柜" value="40尺普柜"/>
                <el-option label="海运快递" value="海运快递"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="负责人" prop="chargePerson">
              <el-input
                  v-model="formData.chargePerson"
                  placeholder="请输入负责人"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人电话" prop="chargePersonTel">
              <el-input
                  v-model.number="formData.chargePersonTel"
                  placeholder="请输入负责人电话"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="显示排序" prop="viewSort">
              <el-input-number
                  v-model="formData.viewSort"
                  :step="1"
                  :min="0"
                  placeholder="请输入显示排序"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog
        v-model="importDialogVisible"
        title="导入SKU时间数据"
        width="600px"
        @close="importFile = null"
    >
      <el-alert
          title="导入说明"
          type="info"
          :closable="false"
          style="margin-bottom: 16px"
      >
        <template #default>
          <ol style="margin: 0; padding-left: 20px; line-height: 1.6">
            <li>请先下载导入模板，按照模板格式填写数据</li>
            <li>必填字段：<strong>SKU、选项ID</strong></li>
            <li>支持 .xlsx 和 .xls 格式的 Excel 文件</li>
          </ol>
        </template>
      </el-alert>

      <el-upload
          :auto-upload="false"
          :on-change="handleFileChange"
          :file-list="[]"
          accept=".xlsx,.xls"
          :limit="1"
          drag
      >
        <el-icon class="el-icon--upload">
          <upload-filled/>
        </el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">只能上传 Excel 文件，且不超过 10MB</div>
        </template>
      </el-upload>

      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button
            type="primary"
            @click="handleImport"
            :loading="importLoading"
        >
          确认导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref, watch} from "vue";
import type {FormInstance} from "element-plus";
import {ElMessage, ElMessageBox} from "element-plus";
import {InfoFilled, Search, SuccessFilled, Timer, UploadFilled, WarningFilled,} from "@element-plus/icons-vue";
import {
  stockSkuTimeCreate,
  stockSkuTimeDelete,
  stockSkuTimeExport,
  stockSkuTimeExportTemplate,
  stockSkuTimeImport,
  stockSkuTimePage,
  stockSkuTimeUpdate,
} from "@/api/stock/stockSkuTime";
import {getListBySku} from "@/api/base/sku";
import type {StockSkuTime, StockSkuTimeQueryParams,} from "@/types/stock/stockSkuTime";
import type {Sku} from "@/types/base/sku";

const formRef = ref<FormInstance>();

const searchForm = ref<StockSkuTimeQueryParams>({
  sku: "",
  vendorItemId: undefined,
  warehouseType: "",
  transportMode: "",
});

const formData = ref<StockSkuTime>({
  id: undefined,
  sku: "",
  vendorItemId: undefined,
  optionName: undefined,
  sellerProductId: undefined,
  productName: undefined,
  productTime: undefined,
  consolidationTime: undefined,
  freightTime: undefined,
  clearanceTime: undefined,
  warehousingTime: undefined,
  launchTime: undefined,
  leadTime: undefined,
  warehouseType: "",
  chargePerson: "",
  chargePersonTel: undefined,
  transportMode: "",
  viewSort: undefined,
});

const formRules = ref({
  sku: [{required: true, message: "请输入SKU", trigger: "blur"}],
  vendorItemId: [{required: true, message: "请输入项目ID", trigger: "blur"}],
});

const tableData = ref<StockSkuTime[]>([]);
const loading = ref(false);
const selectedRows = ref<StockSkuTime[]>([]);
const dialogVisible = ref(false);
const isCreateMode = ref(true);
const vendorItemOptions = ref<Sku[]>([]);
const loadingVendorItems = ref(false);

// 计算leadTime的计算属性
const calculatedLeadTime = computed(() => {
  const {
    productTime,
    consolidationTime,
    freightTime,
    clearanceTime,
    warehousingTime,
    launchTime,
  } = formData.value;

  return (
      (productTime || 0) +
      (consolidationTime || 0) +
      (freightTime || 0) +
      (clearanceTime || 0) +
      (warehousingTime || 0) +
      (launchTime || 0)
  );
});

// 监听计算结果并更新formData中的leadTime
watch(
    calculatedLeadTime,
    (newValue) => {
      formData.value.leadTime = newValue;
    },
    {immediate: true},
);

// 计算表格行中的leadTime
const calculateRowLeadTime = (row: StockSkuTime) => {
  const {
    productTime,
    consolidationTime,
    freightTime,
    clearanceTime,
    warehousingTime,
    launchTime,
  } = row;

  return (
      (productTime || 0) +
      (consolidationTime || 0) +
      (freightTime || 0) +
      (clearanceTime || 0) +
      (warehousingTime || 0) +
      (launchTime || 0)
  );
};

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const res = await stockSkuTimePage(
        pagination.value.pageNum,
        pagination.value.pageSize,
        searchForm.value,
    );

    if (res && res.data) {
      tableData.value = res.data.content || [];
      pagination.value.total = res.data.totalElements || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  } catch (error) {
    console.error("获取SKU时间列表失败", error);
    ElMessage.error("获取列表失败");
    tableData.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.value = {
    sku: "",
    vendorItemId: undefined,
    warehouseType: "",
    transportMode: "",
  };
  pagination.value.pageNum = 1;
  searchData();
};

// SKU 输入变化时查询 VendorItemId 选项
const handleSkuChange = async () => {
  const sku = formData.value.sku;
  if (!sku || sku.trim() === "") {
    vendorItemOptions.value = [];
    formData.value.vendorItemId = undefined;
    return;
  }

  loadingVendorItems.value = true;
  try {
    const res = await getListBySku(sku.trim());
    if (res && res.data && res.data.length > 0) {
      vendorItemOptions.value = res.data;
      if (res.data.length === 1) {
        const item = res.data[0];
        formData.value.vendorItemId = item.vendorItemId;
        formData.value.optionName = item.itemName;
        formData.value.sellerProductId = item.sellerProductId;
        formData.value.productName = item.sellerProductName;
        ElMessage.success("已自动填充商品信息");
      } else {
        formData.value.vendorItemId = undefined;
        ElMessage.info(`找到 ${res.data.length} 个匹配商品，请选择其中一个`);
      }
    } else {
      vendorItemOptions.value = [];
      formData.value.vendorItemId = undefined;
      ElMessage.warning(`SKU "${sku}" 未找到对应的商品信息`);
    }
  } catch (err) {
    console.error("查询SKU对应商品失败", err);
    ElMessage.error("查询SKU对应商品失败，请检查网络连接或联系管理员");
    vendorItemOptions.value = [];
    formData.value.vendorItemId = undefined;
  } finally {
    loadingVendorItems.value = false;
  }
};

const handleVendorItemChange = () => {
  const selectedVendorItemId = formData.value.vendorItemId;
  if (selectedVendorItemId) {
    const selectedItem = vendorItemOptions.value.find(
        (item) => item.vendorItemId === selectedVendorItemId,
    );
    if (selectedItem) {
      if (!formData.value.optionName && selectedItem.itemName) {
        formData.value.optionName = selectedItem.itemName;
      }
      if (!formData.value.sellerProductId && selectedItem.sellerProductId) {
        formData.value.sellerProductId = selectedItem.sellerProductId;
      }
      if (!formData.value.productName && selectedItem.sellerProductName) {
        formData.value.productName = selectedItem.sellerProductName;
      }
      ElMessage.success("已选择商品并填充相关信息");
    }
  } else {
    ElMessage.info("已清空商品选择");
  }
};

const handleSelectionChange = (selection: StockSkuTime[]) => {
  selectedRows.value = selection;
};

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size;
  pagination.value.pageNum = 1;
  searchData();
};

const handleCurrentChange = (page: number) => {
  pagination.value.pageNum = page;
  searchData();
};

const openCreateDialog = () => {
  isCreateMode.value = true;
  resetForm();
  vendorItemOptions.value = [];
  dialogVisible.value = true;
};

const openUpdateDialog = (row?: StockSkuTime) => {
  isCreateMode.value = false;
  if (row) {
    formData.value = {
      ...row,
    };
  } else if (selectedRows.value.length === 1) {
    formData.value = {
      ...selectedRows.value[0],
    };
  } else {
    ElMessage.warning("请选择一条记录进行编辑");
    return;
  }
  formRef.value?.clearValidate();
  dialogVisible.value = true;
};

const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      if (isCreateMode.value) {
        // Prepare create request data
        const createData = {
          sku: formData.value.sku!,
          vendorItemId: formData.value.vendorItemId!,
          optionName: formData.value.optionName,
          sellerProductId: formData.value.sellerProductId,
          productName: formData.value.productName,
          productTime: formData.value.productTime,
          consolidationTime: formData.value.consolidationTime,
          freightTime: formData.value.freightTime,
          clearanceTime: formData.value.clearanceTime,
          warehousingTime: formData.value.warehousingTime,
          launchTime: formData.value.launchTime,
          leadTime: formData.value.leadTime,
          warehouseType: formData.value.warehouseType,
          chargePerson: formData.value.chargePerson,
          chargePersonTel: formData.value.chargePersonTel?.toString(),
          transportMode: formData.value.transportMode,
          viewSort: formData.value.viewSort,
        };

        const res = await stockSkuTimeCreate(createData);
        if (res) {
          ElMessage.success("新增成功");
          dialogVisible.value = false;
          searchData();
        }
      } else {
        // Prepare update request data
        const updateData = {
          id: formData.value.id!,
          sku: formData.value.sku!,
          vendorItemId: formData.value.vendorItemId!,
          optionName: formData.value.optionName,
          sellerProductId: formData.value.sellerProductId,
          productName: formData.value.productName,
          productTime: formData.value.productTime,
          consolidationTime: formData.value.consolidationTime,
          freightTime: formData.value.freightTime,
          clearanceTime: formData.value.clearanceTime,
          warehousingTime: formData.value.warehousingTime,
          launchTime: formData.value.launchTime,
          leadTime: formData.value.leadTime,
          warehouseType: formData.value.warehouseType,
          chargePerson: formData.value.chargePerson,
          chargePersonTel: formData.value.chargePersonTel?.toString(),
          transportMode: formData.value.transportMode,
          viewSort: formData.value.viewSort,
        };

        const res = await stockSkuTimeUpdate(updateData);
        if (res) {
          ElMessage.success("编辑成功");
          dialogVisible.value = false;
          searchData();
        }
      }
    } catch (error) {
      console.error("操作失败", error);
      ElMessage.error("操作失败");
    } finally {
      loading.value = false;
    }
  });
};

const deleteSingle = (row: StockSkuTime) => {
  if (!row.id) {
    ElMessage.warning("缺少ID信息");
    return;
  }

  ElMessageBox.confirm(`确认删除 "${row.sku}" 吗?`, "删除提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  })
      .then(async () => {
        loading.value = true;
        try {
          const res = await stockSkuTimeDelete(row.id!);
          if (res) {
            ElMessage.success("删除成功");
            searchData();
          }
        } catch (error) {
          console.error("删除失败", error);
          ElMessage.error("删除失败");
        } finally {
          loading.value = false;
        }
      })
      .catch(() => {
        ElMessage.info("已取消删除");
      });
};

const deleteSelected = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要删除的记录");
    return;
  }

  ElMessageBox.confirm(
      `确认删除选中的 ${selectedRows.value.length} 条记录吗?`,
      "删除提示",
      {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
      },
  )
      .then(async () => {
        loading.value = true;
        try {
          const ids = selectedRows.value.map((row) => row.id).filter(Boolean);
          for (const id of ids) {
            await stockSkuTimeDelete(id as string);
          }
          ElMessage.success("删除成功");
          selectedRows.value = [];
          searchData();
        } catch (error) {
          console.error("删除失败", error);
          ElMessage.error("删除失败");
        } finally {
          loading.value = false;
        }
      })
      .catch(() => {
        ElMessage.info("已取消删除");
      });
};

const resetForm = () => {
  formData.value = {
    id: undefined,
    sku: "",
    vendorItemId: undefined,
    optionName: undefined,
    sellerProductId: undefined,
    productName: undefined,
    viewSort: undefined,
    productTime: undefined,
    consolidationTime: undefined,
    freightTime: undefined,
    clearanceTime: undefined,
    warehousingTime: undefined,
    launchTime: undefined,
    leadTime: undefined,
    warehouseType: "",
    chargePerson: "",
    chargePersonTel: undefined,
    transportMode: "",
  };
};

const exportData = async () => {
  try {
    const blob = await stockSkuTimeExport(searchForm.value);

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `SKU时间数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    ElMessage.success("导出成功");
  } catch (error) {
    console.error("导出失败", error);
    ElMessage.error("导出失败");
  }
};

const exportTemplate = async () => {
  try {
    const blob = await stockSkuTimeExportTemplate();

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `SKU时间导入模板.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    ElMessage.success("模板导出成功");
  } catch (error) {
    console.error("导出模板失败", error);
    ElMessage.error("导出模板失败");
  }
};

const importDialogVisible = ref(false);
const importFile = ref<File | null>(null);
const importLoading = ref(false);

const openImportDialog = () => {
  importDialogVisible.value = true;
  importFile.value = null;
};

const handleFileChange = (uploadFile: any) => {
  if (uploadFile && uploadFile.raw) {
    importFile.value = uploadFile.raw as File;
  } else if (uploadFile instanceof File) {
    importFile.value = uploadFile;
  }
  return false; // 阻止自动上传
};

const handleImport = async () => {
  if (!importFile.value) {
    ElMessage.warning("请选择要导入的文件");
    return;
  }

  // 验证文件类型
  const fileName = importFile.value.name;
  const fileExtension = fileName
      .substring(fileName.lastIndexOf(".") + 1)
      .toLowerCase();
  if (fileExtension !== "xlsx" && fileExtension !== "xls") {
    ElMessage.error("请选择 Excel 文件 (.xlsx 或 .xls)");
    return;
  }

  importLoading.value = true;
  try {
    const res = await stockSkuTimeImport(importFile.value);
    if (res && res.success !== false) {
      const result = res.data || {};
      const total = result.total || 0;
      const successCount = result.successCount || 0;
      const failCount = result.failCount || 0;

      let message = `导入完成！总计: ${total} 条，成功: ${successCount} 条，失败: ${failCount} 条`;

      if (failCount > 0 && result.fail) {
        const failList = Array.isArray(result.fail) ? result.fail : [];
        if (failList.length > 0) {
          message += `\n失败详情：\n${failList.slice(0, 5).join("\n")}`;
          if (failList.length > 5) {
            message += `\n... 还有 ${failList.length - 5} 条失败记录`;
          }
        }
      }

      ElMessage.success(message);
      importDialogVisible.value = false;
      importFile.value = null;
      searchData(); // 刷新列表
    } else {
      ElMessage.error(res?.message || "导入失败");
    }
  } catch (error: any) {
    console.error("导入失败", error);
    ElMessage.error(
        error?.response?.data?.message || "导入失败，请检查文件格式",
    );
  } finally {
    importLoading.value = false;
  }
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.stock-sku-time-module {
  padding: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.button-group {
  display: flex;
  gap: 8px;
}

.search-form {
  background: var(--el-bg-color-overlay);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.pagination-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-top: 16px;
  gap: 12px;
}

.vendor-item-select {
  width: 100%;
}

.sku-query-result {
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.2;
}

.sku-query-result.success {
  color: var(--el-color-success);
}

.sku-query-result.info {
  color: var(--el-color-info);
}

.sku-query-result.warning {
  color: var(--el-color-warning);
}

.sku-query-result .el-icon {
  margin-right: 4px;
  vertical-align: middle;
}

.sku-input-group {
  .el-input-group__append {
    padding: 0 8px;
  }
}
</style>