<script setup lang="ts">
import { computed } from 'vue'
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

    <div class="dock-bar">
      <div class="dock-spacer" />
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
</style>
