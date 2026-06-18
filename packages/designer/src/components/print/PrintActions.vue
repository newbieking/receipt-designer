<script setup lang="ts">
import type { LayoutItem, PrintSettings } from '../../typings';
import { useCLODOP } from '../../composables/useCLODOP';
import { directPrint, previewPrint } from '../../utils/printTaskBuilder';

const props = defineProps<{
  layout: LayoutItem[];
  printSettings: PrintSettings;
}>();

const emit = defineEmits<{
  updateRemote: [value: boolean];
}>();

const { isAvailable, isLoadingScript, loadError, initCLODOP } = useCLODOP();

async function handlePreview() {
  if (!isAvailable.value) {
    await initCLODOP();
  }
  if (!isAvailable.value) {
    return;
  }
  previewPrint(props.layout, props.printSettings);
}

async function handlePrint() {
  if (!isAvailable.value) {
    await initCLODOP();
  }
  if (!isAvailable.value) {
    return;
  }
  directPrint(props.layout, props.printSettings);
}
</script>

<template>
  <div class="print-actions">
    <div class="row">
      <button class="btn-preview" :disabled="isLoadingScript" @click="handlePreview">
        {{ isLoadingScript ? '连接中...' : '打印预览' }}
      </button>
      <button class="btn-print" :disabled="isLoadingScript" @click="handlePrint">
        {{ isLoadingScript ? '连接中...' : '直接打印' }}
      </button>
    </div>
    <label class="remote-toggle">
      <input
        type="checkbox"
        :checked="printSettings.remotePreview"
        @change="emit('updateRemote', ($event.target as HTMLInputElement).checked)"
      >
      <span>远程预览</span>
    </label>
    <p v-if="!isAvailable && !isLoadingScript && loadError" class="error">
      {{ loadError }}
    </p>
  </div>
</template>

<style scoped>
.print-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.row {
  display: flex;
  gap: 8px;
}

.btn-preview,
.btn-print {
  flex: 1;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.btn-preview {
  background: #2196f3;
  color: #fff;
}

.btn-preview:hover {
  background: #1976d2;
}

.btn-print {
  background: #4caf50;
  color: #fff;
}

.btn-print:hover {
  background: #388e3c;
}

.btn-preview:disabled,
.btn-print:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.remote-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
}

.remote-toggle input {
  width: 16px;
  height: 16px;
}

.error {
  color: #e53935;
  font-size: 12px;
  margin: 0;
}
</style>
