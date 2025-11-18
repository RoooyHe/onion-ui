<template>
  <div class="sku-spec-module">
    <el-card>
      <template #header>
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
          "
        >
          <span>SKU规格管理</span>
          <div>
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
              @click="openUpdateDialog"
              :disabled="selectedRows.length !== 1"
              style="margin-left: 8px"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              @click="handleDelete"
              :disabled="selectedRows.length === 0"
              style="margin-left: 8px"
            >
              删除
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

      <div class="search-area" style="margin: 12px 0">
        <el-form :model="searchForm" inline>
          <el-form-item label="选项名称">
            <el-input
              v-model="searchForm.itemName"
              placeholder="选项名称"
              clearable
            />
          </el-form-item>
          <el-form-item label="SKU">
            <el-input v-model="searchForm.sku" placeholder="SKU" clearable />
          </el-form-item>
          <el-form-item label="商品名称">
            <el-input
              v-model="searchForm.productName"
              placeholder="商品名称"
              clearable
            />
          </el-form-item>
          <el-form-item label="供应商名称">
            <el-input
              v-model="searchForm.vendorName"
              placeholder="供应商名称"
              clearable
            />
          </el-form-item>
          <el-form-item label="类别">
            <el-input
              v-model="searchForm.category"
              placeholder="类别"
              clearable
            />
          </el-form-item>
        </el-form>
      </div>

      <el-table
        :data="tableData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        row-key="id"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="sku" label="SKU" width="120" />
        <el-table-column
          prop="itemName"
          label="选项名称"
          width="150"
          show-overflow-tooltip
        />
        <el-table-column
          prop="productName"
          label="商品名称"
          width="180"
          show-overflow-tooltip
        />
        <el-table-column prop="vendorName" label="供应商" width="120" />
        <el-table-column prop="category" label="类别" width="100" />
        <el-table-column prop="saleMethod" label="销售方式" width="100" />
        <el-table-column prop="moq" label="MOQ" width="80" align="center" />
        <el-table-column prop="lt" label="LT" width="80" align="center" />
        <el-table-column prop="port" label="港口" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleRowEdit(scope.row)"
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div
        style="
          margin-top: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        "
      >
        <div>已选择 {{ selectedRows.length }} 条</div>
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

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑SKU规格' : '新增SKU规格'"
      width="800px"
      @close="resetForm"
    >
      <!-- 使用说明 -->
      <el-alert
        v-if="!isEditMode"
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
        label-width="120px"
        :rules="rules"
      >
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
                <el-icon><InfoFilled /></el-icon>
                找到 {{ vendorItemOptions.length }} 个匹配商品，请选择其中一个
              </div>
              <div
                v-else-if="vendorItemOptions.length === 1"
                class="sku-query-result success"
              >
                <el-icon><SuccessFilled /></el-icon>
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
                <el-icon><WarningFilled /></el-icon>
                未找到匹配的商品，请检查SKU是否正确
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="选项名称" prop="itemName">
              <el-input
                v-model="formData.itemName"
                placeholder="请输入选项名称"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品ID" prop="sellerProductId">
              <el-input-number
                v-model="formData.sellerProductId"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品名称" prop="productName">
              <el-input
                v-model="formData.productName"
                placeholder="请输入商品名称"
              />
            </el-form-item>
          </el-col>
        </el-row>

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
          <el-col :span="12">
            <el-form-item label="销售方式" prop="saleMethod">
              <el-input
                v-model="formData.saleMethod"
                placeholder="请输入销售方式"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售量" prop="salesMount">
              <el-input-number
                v-model="formData.salesMount"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售预估" prop="salesEstimate">
              <el-input-number
                v-model="formData.salesEstimate"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="类别" prop="category">
              <el-input v-model="formData.category" placeholder="请输入类别" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="vendorName">
              <el-input
                v-model="formData.vendorName"
                placeholder="请输入供应商名称"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider>产品尺寸</el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="长" prop="productLength">
              <el-input-number
                v-model="formData.productLength"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="宽" prop="productHeight">
              <el-input-number
                v-model="formData.productHeight"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="重量" prop="productWeight">
              <el-input-number
                v-model="formData.productWeight"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品CBM" prop="productCbm">
              <el-input
                v-model="formData.productCbm"
                placeholder="请输入产品CBM"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="外洋" prop="outLand">
              <el-input v-model="formData.outLand" placeholder="请输入外洋" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider>包装尺寸</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="箱数" prop="boxPcs">
              <el-input-number
                v-model="formData.boxPcs"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="盒子CBM" prop="boxCbm">
              <el-input v-model="formData.boxCbm" placeholder="请输入盒子CBM" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="盒长" prop="boxLength">
              <el-input-number
                v-model="formData.boxLength"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="盒宽" prop="boxHeight">
              <el-input-number
                v-model="formData.boxHeight"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="盒重" prop="boxWeight">
              <el-input-number
                v-model="formData.boxWeight"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider>其他信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="港口" prop="port">
              <el-input v-model="formData.port" placeholder="请输入港口" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="MOQ" prop="moq">
              <el-input-number
                v-model="formData.moq"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="LT" prop="lt">
              <el-input-number
                v-model="formData.lt"
                :min="0"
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
      title="导入SKU规格数据"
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
            <li>必填字段：<strong>供应商商品ID</strong></li>
            <li>如果供应商商品ID已存在，将更新现有记录；否则创建新记录</li>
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
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 Excel 文件，且不超过 10MB
          </div>
        </template>
      </el-upload>

      <template #footer>
        <el-button @click="importDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleImport" :loading="importLoading">
          确认导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { FormInstance } from "element-plus";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Search,
  InfoFilled,
  SuccessFilled,
  WarningFilled,
  UploadFilled,
} from "@element-plus/icons-vue";
import {
  skuSpecCreate,
  skuSpecDelete,
  skuSpecPage,
  skuSpecUpdate,
  skuSpecExportTemplate,
  skuSpecImport,
} from "@/api/base/skuSpec";
import { getListBySku } from "@/api/base/sku";
import type { SkuSpec, SkuSpecSearchParams } from "@/types/base/skuSpec";
import type { Sku } from "@/types/base/sku";

const formRef = ref<FormInstance>();

const searchForm = ref<SkuSpecSearchParams>({
  itemName: "",
  sku: "",
  productName: "",
  vendorName: "",
  category: "",
});

const formData = ref<SkuSpec>({
  id: undefined,
  vendorItemId: undefined,
  itemName: "",
  sellerProductId: undefined,
  productName: "",
  category: "",
  saleMethod: "",
  salesMount: undefined,
  sku: "",
  productLength: undefined,
  productHeight: undefined,
  productWeight: undefined,
  vendorName: "",
  outLand: "",
  boxPcs: undefined,
  boxLength: undefined,
  boxHeight: undefined,
  boxWeight: undefined,
  port: "",
  moq: undefined,
  lt: undefined,
  salesEstimate: undefined,
  productCbm: "",
  boxCbm: "",
});

const rules = {
  sku: [{ required: true, message: "请输入SKU", trigger: "blur" }],
  itemName: [{ required: true, message: "请输入选项名称", trigger: "blur" }],
};

const tableData = ref<SkuSpec[]>([]);
const loading = ref(false);
const selectedRows = ref<SkuSpec[]>([]);
const dialogVisible = ref(false);
const isEditMode = ref(false);
const vendorItemOptions = ref<Sku[]>([]);
const loadingVendorItems = ref(false);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const params = {
      pageNum: pagination.value.pageNum - 1,
      pageSize: pagination.value.pageSize,
      sortBy: "createTime",
      order: "desc",
      ...(searchForm.value.itemName
        ? { itemName: searchForm.value.itemName }
        : {}),
      ...(searchForm.value.sku ? { sku: searchForm.value.sku } : {}),
      ...(searchForm.value.productName
        ? { productName: searchForm.value.productName }
        : {}),
      ...(searchForm.value.vendorName
        ? { vendorName: searchForm.value.vendorName }
        : {}),
      ...(searchForm.value.category
        ? { category: searchForm.value.category }
        : {}),
    };

    const res = await skuSpecPage(params);
    if (res && res.data) {
      tableData.value = res.data.content || [];
      pagination.value.total = res.data.totalElements || 0;
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  } catch (err) {
    console.error("获取SKU规格列表失败", err);
    ElMessage.error("获取列表失败");
    tableData.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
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
      // 如果只有一个选项，自动选中
      if (res.data.length === 1) {
        const item = res.data[0];
        formData.value.vendorItemId = item.vendorItemId;
        // 同时填充相关信息
        if (item.itemName) formData.value.itemName = item.itemName;
        if (item.sellerProductId)
          formData.value.sellerProductId = item.sellerProductId;
        if (item.sellerProductName)
          formData.value.productName = item.sellerProductName;

        ElMessage.success("已自动填充商品信息");
      } else {
        // 多个选项时清空 vendorItemId，让用户选择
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

// VendorItemId 选择变化时填充相关信息
const handleVendorItemChange = () => {
  const selectedVendorItemId = formData.value.vendorItemId;
  if (selectedVendorItemId) {
    const selectedItem = vendorItemOptions.value.find(
      (item) => item.vendorItemId === selectedVendorItemId,
    );
    if (selectedItem) {
      // 只在字段为空时才自动填充，避免覆盖用户手动输入的内容
      if (!formData.value.itemName && selectedItem.itemName) {
        formData.value.itemName = selectedItem.itemName;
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
    // 清空选择时的处理
    ElMessage.info("已清空商品选择");
  }
};

const resetSearch = () => {
  searchForm.value = {
    itemName: "",
    sku: "",
    productName: "",
    vendorName: "",
    category: "",
  };
  pagination.value.pageNum = 1;
  searchData();
};

const handleSelectionChange = (selection: SkuSpec[]) => {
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
  isEditMode.value = false;
  resetForm();
  dialogVisible.value = true;
};

const openUpdateDialog = () => {
  if (selectedRows.value.length !== 1) {
    ElMessage.warning("请选择一条数据进行编辑");
    return;
  }
  isEditMode.value = true;
  formData.value = { ...selectedRows.value[0] };
  dialogVisible.value = true;
};

const handleRowEdit = (row: SkuSpec) => {
  isEditMode.value = true;
  formData.value = { ...row };
  dialogVisible.value = true;
};

const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      if (isEditMode.value) {
        const res = await skuSpecUpdate(formData.value);
        if (res) {
          ElMessage.success("更新成功");
          dialogVisible.value = false;
          searchData();
        }
      } else {
        const res = await skuSpecCreate(formData.value);
        if (res) {
          ElMessage.success("新增成功");
          dialogVisible.value = false;
          searchData();
        }
      }
    } catch (err) {
      console.error("操作失败", err);
      ElMessage.error("操作失败");
    } finally {
      loading.value = false;
    }
  });
};

const handleDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请选择至少一条数据");
    return;
  }

  ElMessageBox.confirm(
    `确定删除选中的 ${selectedRows.value.length} 条数据吗?`,
    "警告",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(async () => {
      loading.value = true;
      try {
        for (const row of selectedRows.value) {
          if (row.id) {
            await skuSpecDelete(row.id);
          }
        }
        ElMessage.success("删除成功");
        selectedRows.value = [];
        searchData();
      } catch (err) {
        console.error("删除失败", err);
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
    vendorItemId: undefined,
    itemName: "",
    sellerProductId: undefined,
    productName: "",
    category: "",
    saleMethod: "",
    salesMount: undefined,
    sku: "",
    productLength: undefined,
    productHeight: undefined,
    productWeight: undefined,
    vendorName: "",
    outLand: "",
    boxPcs: undefined,
    boxLength: undefined,
    boxHeight: undefined,
    boxWeight: undefined,
    port: "",
    moq: undefined,
    lt: undefined,
    salesEstimate: undefined,
    productCbm: "",
    boxCbm: "",
  };
  vendorItemOptions.value = [];
  isEditMode.value = false;
  if (formRef.value) {
    formRef.value.clearValidate();
  }
};

const exportTemplate = async () => {
  try {
    const blob = await skuSpecExportTemplate();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SKU规格导入模板.xlsx`;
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
  const fileExtension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
  if (fileExtension !== 'xlsx' && fileExtension !== 'xls') {
    ElMessage.error("请选择 Excel 文件 (.xlsx 或 .xls)");
    return;
  }

  importLoading.value = true;
  try {
    const res = await skuSpecImport(importFile.value);
    if (res && res.success !== false) {
      const result = res.data || {};
      const total = result.total || 0;
      const successCount = result.successCount || 0;
      const failCount = result.failCount || 0;
      
      let message = `导入完成！总计: ${total} 条，成功: ${successCount} 条，失败: ${failCount} 条`;
      
      if (failCount > 0 && result.fail) {
        const failList = Array.isArray(result.fail) ? result.fail : [];
        if (failList.length > 0) {
          message += `\n失败详情：\n${failList.slice(0, 5).join('\n')}`;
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
    ElMessage.error(error?.response?.data?.message || "导入失败，请检查文件格式");
  } finally {
    importLoading.value = false;
  }
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.sku-spec-module {
  padding: 16px;
}

.search-area {
  background: var(--el-bg-color-overlay);
  padding: 12px;
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.vendor-item-select {
  .el-select {
    width: 100%;
  }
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
