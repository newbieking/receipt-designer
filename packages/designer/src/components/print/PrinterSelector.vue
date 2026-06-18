<script setup lang="ts">
import { onMounted } from 'vue';
import { useCLODOP } from '../../composables/useCLODOP';

const { printers, isAvailable, isLoading, isLoadingScript, loadError, loadPrinters, initCLODOP } = useCLODOP();

const model = defineModel<string>({ default: '' });

onMounted(async () => {
  await initCLODOP();
});

async function refresh() {
  await loadPrinters();
}
</script>

<template>
  <div class="printer-selector">
    <label class="field required">
      <span class="label">打印机 <span class="req">*</span></span>
    </label>
    <div class="row">
      <select v-model="model" :disabled="!isAvailable" class="select" required>
        <option value="" disabled>
          -- 请选择打印机 --
        </option>
        <option v-for="(name, i) in printers" :key="i" :value="name">
          {{ name }}
        </option>
      </select>
      <button class="btn-refresh" :disabled="isLoading || isLoadingScript" @click="refresh">
        {{ isLoading || isLoadingScript ? '加载中...' : '刷新' }}
      </button>
    </div>
    <p v-if="isLoadingScript" class="loading">
      正在连接 CLODOP 打印服务...
    </p>
    <p v-else-if="loadError" class="fallback">
      {{ loadError }}
    </p>
    <p v-else-if="!isAvailable && !isLoading" class="fallback">
      CLODOP 未检测到，请确认已安装并启动 CLODOP 打印服务
    </p>
    <p v-else-if="isAvailable && printers.length === 0 && !isLoading" class="hint">
      未检测到打印机，请检查打印机连接
    </p>
  </div>
</template>

<style scoped>
.printer-selector {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.req {
  color: #e53935;
  font-weight: 700;
}

.required .label {
  color: #333;
  font-weight: 600;
}

.row {
  display: flex;
  gap: 8px;
}

.select {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #b0bec5;
  border-radius: 4px;
  font-size: 13px;
  background: #fafafa;
}

.select:focus {
  outline: none;
  border-color: #2196f3;
  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.15);
}

.btn-refresh {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
}

.btn-refresh:hover {
  background: #f0f0f0;
}

.btn-refresh:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading {
  color: #2196f3;
  font-size: 12px;
  margin: 0;
}

.fallback {
  color: #e53935;
  font-size: 12px;
  margin: 0;
}

.hint {
  color: #ff9800;
  font-size: 12px;
  margin: 0;
}
</style>
