<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTemplateStore } from '@/stores/templateStore'
import PrinterSelector from './PrinterSelector.vue'
import PaperSettings from './PaperSettings.vue'
import PrintActions from './PrintActions.vue'

const store = useTemplateStore()
const expanded = ref(false)

const printSettings = computed(() => store.activeTemplate?.printSettings ?? {
  printerName: '', paperType: 'receipt' as const, paperWidth: 80, paperHeight: 200, lodopName: 'CreateCustomPage', orientation: 1 as const,
  marginTop: 5, marginBottom: 5, marginLeft: 5, marginRight: 5,
  copies: 1, remotePreview: false,
})

function onUpdate(settings: Record<string, any>) {
  store.updatePrintSettings(settings)
}

function onUpdatePrinter(name: string) {
  store.updatePrintSettings({ printerName: name })
}

function onUpdateRemote(value: boolean) {
  store.updatePrintSettings({ remotePreview: value })
}
</script>

<template>
  <div class="print-settings-panel">
    <button class="accordion-header" @click="expanded = !expanded">
      <span>🖨️ 打印设置</span>
      <span class="arrow" :class="{ open: expanded }">▼</span>
    </button>
    <div v-show="expanded" class="accordion-body">
      <PrinterSelector :model-value="printSettings.printerName" @update:model-value="onUpdatePrinter" />
      <PaperSettings :settings="printSettings" @update="onUpdate" />
      <PrintActions
        :layout="store.activeLayout"
        :print-settings="printSettings"
        :receipt-width="store.activeTemplate?.receiptWidth ?? 80"
        @update-remote="onUpdateRemote"
      />
    </div>
  </div>
</template>

<style scoped>
.print-settings-panel {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
}
.accordion-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border: none;
  background: #fafafa;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}
.accordion-header:hover { background: #f0f0f0; }
.arrow { font-size: 10px; transition: transform 0.2s; }
.arrow.open { transform: rotate(180deg); }
.accordion-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1px solid #e0e0e0;
}
</style>
