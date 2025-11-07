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
            <el-input
                v-model="searchForm.sku"
                placeholder="SKU"
                clearable
            />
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
        <el-table-column type="selection" width="55"/>
        <el-table-column prop="sku" label="SKU" width="120"/>
        <el-table-column prop="itemName" label="选项名称" width="150" show-overflow-tooltip/>
        <el-table-column prop="productName" label="商品名称" width="180" show-overflow-tooltip/>
        <el-table-column prop="vendorName" label="供应商" width="120"/>
        <el-table-column prop="category" label="类别" width="100"/>
        <el-table-column prop="saleMethod" label="销售方式" width="100"/>
        <el-table-column prop="moq" label="MOQ" width="80" align="center"/>
        <el-table-column prop="lt" label="LT" width="80" align="center"/>
        <el-table-column prop="port" label="港口" width="100"/>
        <el-table-column prop="createTime" label="创建时间" width="180"/>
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
      <el-form
          ref="formRef"
          :model="formData"
          label-width="120px"
          :rules="rules"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="选项ID" prop="vendorItemId">
              <el-input-number
                  v-model="formData.vendorItemId"
                  :min="0"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="选项名称" prop="itemName">
              <el-input v-model="formData.itemName" placeholder="请输入选项名称"/>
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
              <el-input v-model="formData.productName" placeholder="请输入商品名称"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SKU" prop="sku">
              <el-input v-model="formData.sku" placeholder="请输入SKU"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售方式" prop="saleMethod">
              <el-input v-model="formData.saleMethod" placeholder="请输入销售方式"/>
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
              <el-input v-model="formData.category" placeholder="请输入类别"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="vendorName">
              <el-input v-model="formData.vendorName" placeholder="请输入供应商名称"/>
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
              <el-input v-model="formData.productCbm" placeholder="请输入产品CBM"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="外洋" prop="outLand">
              <el-input v-model="formData.outLand" placeholder="请输入外洋"/>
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
              <el-input v-model="formData.boxCbm" placeholder="请输入盒子CBM"/>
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
              <el-input v-model="formData.port" placeholder="请输入港口"/>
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
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue";
import type {FormInstance} from "element-plus";
import {ElMessage, ElMessageBox} from "element-plus";
import {skuSpecCreate, skuSpecDelete, skuSpecPage, skuSpecUpdate,} from "@/api/base/skuSpec";
import type {SkuSpec, SkuSpecSearchParams} from "@/types/base/skuSpec";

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
  sku: [{required: true, message: "请输入SKU", trigger: "blur"}],
  itemName: [{required: true, message: "请输入选项名称", trigger: "blur"}],
};

const tableData = ref<SkuSpec[]>([]);
const loading = ref(false);
const selectedRows = ref<SkuSpec[]>([]);
const dialogVisible = ref(false);
const isEditMode = ref(false);

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const searchData = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.value.pageNum - 1,
      size: pagination.value.pageSize,
      ...(searchForm.value.itemName ? {itemName: searchForm.value.itemName} : {}),
      ...(searchForm.value.sku ? {sku: searchForm.value.sku} : {}),
      ...(searchForm.value.productName
          ? {productName: searchForm.value.productName}
          : {}),
      ...(searchForm.value.vendorName
          ? {vendorName: searchForm.value.vendorName}
          : {}),
      ...(searchForm.value.category ? {category: searchForm.value.category} : {}),
    };

    const res = await skuSpecPage(
        pagination.value.pageNum - 1,
        pagination.value.pageSize
    );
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
  formData.value = {...selectedRows.value[0]};
  dialogVisible.value = true;
};

const handleRowEdit = (row: SkuSpec) => {
  isEditMode.value = true;
  formData.value = {...row};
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
      }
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
  formRef.value?.clearValidate();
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
</style>