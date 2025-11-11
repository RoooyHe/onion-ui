<template>
  <div class="sku-module">
    <el-card>
      <template #header>
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
          "
        >
          <span>SKU 管理</span>
          <div>
            <el-button type="primary" @click="searchData">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
            <el-button
              type="warning"
              @click="openUpdatePriceDialog"
              :disabled="selectedRows.length !== 1"
              style="margin-left: 8px"
            >
              更新当前价格
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-area" style="margin: 12px 0">
        <el-form :model="searchForm" inline>
          <el-form-item label="商品名称">
            <el-input
              v-model="searchForm.sellerProductName"
              placeholder="商品名称"
              clearable
            />
          </el-form-item>
          <el-form-item label="注册商品ID">
            <el-input
              v-model="searchForm.sellerProductId"
              placeholder="注册商品ID"
              clearable
            />
          </el-form-item>
          <el-form-item label="选项ID">
            <el-input
              v-model="searchForm.vendorItemId"
              placeholder="选项ID"
              clearable
            /> </el-form-item
          ><el-form-item label="选项名称">
            <el-input
              v-model="searchForm.itemName"
              placeholder="选项名称"
              clearable
            /> </el-form-item
          ><el-form-item label="商品ID">
            <el-input
              v-model="searchForm.productId"
              placeholder="商品ID"
              clearable
            /> </el-form-item
          ><el-form-item label="SKU">
            <el-input
              v-model="searchForm.externalVendorSku"
              placeholder="SKU"
              clearable
            />
          </el-form-item>
        </el-form>
      </div>

      <el-table
        :data="tableData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        row-key="uuid"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="externalVendorSku" label="SKU" width="140" />
        <el-table-column
          prop="sellerProductId"
          label="注册商品id"
          width="120"
        />
        <el-table-column
          prop="sellerProductName"
          label="商品名称"
          width="200"
          show-overflow-tooltip
        />

        <el-table-column prop="vendorItemId" label="选项ID" width="120" />

        <el-table-column
          prop="itemName"
          label="选项名称"
          min-width="120"
          align="right"
        />
        <el-table-column prop="vendorId" label="店铺ID" width="150" />
        <el-table-column
          prop="salePrice"
          label="标准到手价"
          width="120"
          align="right"
        />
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

      <el-dialog
        v-model="updatePriceDialogVisible"
        title="更新当前价格"
        width="420px"
      >
        <div v-if="selectedRows.length === 1" style="padding: 8px 0">
          <p>
            <strong>SKU:</strong> {{ selectedRows[0].externalVendorSku }} ·
            <strong>UUID:</strong> {{ selectedRows[0].uuid }}
          </p>
          <el-form>
            <el-form-item label="新价格">
              <el-input-number
                v-model="newPrice"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-form>
        </div>
        <div v-else style="padding: 16px 0">请选择一条记录进行价格更新</div>
        <template #footer>
          <el-button @click="updatePriceDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitUpdatePrice"
            >确认更新</el-button
          >
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { skuPage, updateCurrentPrice } from "@/api/base/sku";
import type { Sku, SkuPageQueryParams } from "@/types/base/sku";
import { ElMessage } from "element-plus";

const searchForm = ref<SkuPageQueryParams>({
  sellerProductId: null,
  productId: null,
  vendorItemId: null,
  sellerProductName: "",
  externalVendorSku: "",
  itemName: "",
});

const tableData = ref<Sku[]>([]);
const loading = ref(false);
const selectedRows = ref<Sku[]>([]);
const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

// 新增：更新价格相关状态
const updatePriceDialogVisible = ref(false);
const newPrice = ref<number | null>(null);

const searchData = async () => {
  loading.value = true;
  try {
    const params = {
      pageNum: pagination.value.pageNum - 1,
      pageSize: pagination.value.pageSize,
      // 将非空搜索项加入参数
      ...(searchForm.value.sellerProductName
        ? { sellerProductName: searchForm.value.sellerProductName }
        : {}),
      ...(searchForm.value.externalVendorSku
        ? { externalVendorSku: searchForm.value.externalVendorSku }
        : {}),
      ...(searchForm.value.itemName
        ? { itemName: searchForm.value.itemName }
        : {}),

      ...(searchForm.value.sellerProductId !== null &&
      searchForm.value.sellerProductId !== ""
        ? { sellerProductId: searchForm.value.sellerProductId }
        : {}),
      ...(searchForm.value.productId !== null &&
      searchForm.value.productId !== ""
        ? { productId: searchForm.value.productId }
        : {}),
      ...(searchForm.value.vendorItemId !== null &&
      searchForm.value.vendorItemId !== ""
        ? { vendorItemId: searchForm.value.vendorItemId }
        : {}),
    };
    const res = await skuPage(params);
    if (res && (res as any).success !== false) {
      // 兼容后端返回结构：假设 data 为 page response
      const page = (res as any).data || {};
      tableData.value = page.content || [];
      pagination.value.total = page.totalElements ?? page.numberOfElements ?? 0;
      // 如果后端返回 pageable 结构，可根据需要调整 pageNum/pageSize
    } else {
      tableData.value = [];
      pagination.value.total = 0;
    }
  } catch (err) {
    console.error("获取 SKU 列表失败", err);
    tableData.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.value = {
    sellerProductId: null,
    productId: null,
    vendorItemId: null,
    sellerProductName: "",
    externalVendorSku: "",
    itemName: "",
  };
  pagination.value.pageNum = 1;
  searchData();
};

const handleSelectionChange = (selection: Sku[]) => {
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

// 新增：打开弹窗（要求单选）
const openUpdatePriceDialog = () => {
  if (selectedRows.value.length !== 1) {
    ElMessage.warning("请先选择一条数据进行更新（仅支持单条）");
    return;
  }
  newPrice.value = null;
  updatePriceDialogVisible.value = true;
};

// 新增：提交更新
const submitUpdatePrice = async () => {
  if (selectedRows.value.length !== 1) {
    ElMessage.warning("请选择一条记录");
    return;
  }
  if (newPrice.value === null || isNaN(Number(newPrice.value))) {
    ElMessage.warning("请输入合法的新价格");
    return;
  }
  const uuid = selectedRows.value[0].uuid;
  try {
    const res = await updateCurrentPrice(uuid, Number(newPrice.value));
    if (res && (res as any).success !== false) {
      ElMessage.success("更新成功");
      updatePriceDialogVisible.value = false;
      // 刷新列表
      searchData();
    } else {
      ElMessage.error((res as any).message || "更新失败");
    }
  } catch (err) {
    console.error("更新价格失败", err);
    ElMessage.error("更新失败");
  }
};

onMounted(() => {
  searchData();
});
</script>

<style scoped>
.sku-module {
  padding: 16px;
}
.search-area {
  background: var(--el-bg-color-overlay);
  padding: 12px;
  border-radius: 8px;
}
</style>