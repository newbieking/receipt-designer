<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTemplateStore } from '@/stores/templateStore'
import PrinterSelector from '@/components/print/PrinterSelector.vue'
import PaperSettings from '@/components/print/PaperSettings.vue'
import PrintActions from '@/components/print/PrintActions.vue'

const props = defineProps<{
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const store = useTemplateStore()
const showSaveDialog = ref(false)

const printSettings = computed(() => store.activeTemplate?.printSettings ?? {
  printerName: '', paperType: 'receipt' as const, paperWidth: 80, paperHeight: 200, lodopName: 'CreateCustomPage', orientation: 1 as const,
  marginTop: 5, marginBottom: 5, marginLeft: 5, marginRight: 5,
  copies: 1, remotePreview: false,
})

const savePayload = computed(() => {
  const t = store.activeTemplate
  if (!t) return null
  return {
    templateId: t.id,
    name: t.name,
    version: t.version,
    receiptWidth: t.receiptWidth,
    printSettings: { ...t.printSettings },
    layout: t.layout.map((item) => ({
      id: item.id,
      type: item.type,
      props: { ...item.props },
      visible: item.visible,
      rowId: item.rowId ?? null,
      widthRatio: item.widthRatio ?? null,
    })),
    fieldCount: t.layout.length,
    updatedAt: t.updatedAt,
  }
})

function openSave() {
  showSaveDialog.value = true
}

function closeSave() {
  showSaveDialog.value = false
}

function handleSave() {
  // TODO: POST savePayload.value to backend API
  console.log('[Save] payload:', JSON.stringify(savePayload.value, null, 2))
  showSaveDialog.value = false
}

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
  <div class="bottom-dock">
    <transition name="slide-up">
      <div v-if="expanded" class="dock-drawer">
        <div class="drawer-content">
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
    </transition>

    <transition name="fade">
      <div v-if="showSaveDialog" class="save-overlay" @click.self="closeSave">
        <div class="save-dialog">
          <div class="save-header">
            <h3>保存模板</h3>
            <button class="btn-close" @click="closeSave">✕</button>
          </div>
          <div class="save-body">
            <p class="save-hint">以下为将上传至后端的主要参数：</p>
            <pre class="save-json">{{ JSON.stringify(savePayload, null, 2) }}</pre>
          </div>
          <div class="save-footer">
            <button class="btn-cancel" @click="closeSave">取消</button>
            <button class="btn-confirm" @click="handleSave">确认保存</button>
          </div>
        </div>
      </div>
    </transition>

    <div class="dock-bar">
      <div class="dock-spacer" />
      <button class="dock-btn save-btn" @click="openSave">💾 保存模板</button>
      <button class="dock-btn" :class="{ active: expanded }" @click="emit('toggle')">
        🖨️ 打印设置
      </button>
    </div>
  </div>
</template>

<style scoped>
.bottom-dock {
  grid-column: 1 / -1;
  grid-row: 2;
  z-index: 200;
  position: relative;
}

.dock-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #fafafa;
  border-top: 1px solid #e0e0e0;
}

.dock-spacer {
  flex: 1;
}

.dock-btn {
  padding: 8px 20px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: #555;
  transition: all 0.2s;
}
.dock-btn:hover {
  border-color: #2196f3;
  color: #2196f3;
}
.dock-btn.active {
  background: #e3f2fd;
  border-color: #2196f3;
  color: #1565c0;
}

.dock-drawer {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -2px 12px rgba(0,0,0,0.08);
  max-height: 60vh;
  overflow-y: auto;
}

.drawer-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 700px;
  margin: 0 auto;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Save dialog */
.save-overlay {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.save-dialog {
  width: 520px;
  max-width: 90vw;
  max-height: 80vh;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.save-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid #eee;
}
.save-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}
.btn-close {
  border: none;
  background: none;
  font-size: 16px;
  cursor: pointer;
  color: #999;
  padding: 4px;
}
.btn-close:hover {
  color: #333;
}

.save-body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}
.save-hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: #888;
}
.save-json {
  margin: 0;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 6px;
  font-size: 11px;
  line-height: 1.5;
  overflow-x: auto;
  max-height: 45vh;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: 'Menlo', 'Consolas', monospace;
}

.save-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #eee;
}
.btn-cancel {
  padding: 6px 16px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  color: #666;
}
.btn-cancel:hover {
  background: #f5f5f5;
}
.btn-confirm {
  padding: 6px 16px;
  border: none;
  border-radius: 5px;
  background: #2196f3;
  cursor: pointer;
  font-size: 13px;
  color: #fff;
  font-weight: 500;
}
.btn-confirm:hover {
  background: #1976d2;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
