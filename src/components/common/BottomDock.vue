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
  printerName: '', paperType: 'receipt' as const, paperWidth: 80, paperHeight: 200, lodopName: '', orientation: 0,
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
    <!-- Drawer: expands upward -->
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

    <!-- Dock bar -->
    <div class="dock-bar">
      <button class="dock-btn dock-btn-settings" :class="{ active: expanded }" @click="emit('toggle')">
        🖨️ 打印设置
      </button>
      <button class="dock-btn dock-btn-preview" @click="handlePreview">
        💾 保存并预览打印
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { previewPrint } from '@/utils/printTaskBuilder'

export default {
  methods: {
    handlePreview() {
      const store = useTemplateStore()
      if (!store.activeTemplate) return
      previewPrint(
        store.activeLayout,
        store.activeTemplate.printSettings,
        store.activeTemplate.receiptWidth,
      )
    },
  },
}
</script>

<style scoped>
.bottom-dock {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 200;
}

.dock-bar {
  display: flex;
  gap: 8px;
  padding: 10px 16px;
  background: #263238;
  box-shadow: 0 -2px 8px rgba(0,0,0,0.2);
}

.dock-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background 0.2s;
}

.dock-btn-settings {
  background: #37474f;
  color: #b0bec5;
}
.dock-btn-settings:hover,
.dock-btn-settings.active {
  background: #455a64;
  color: #fff;
}

.dock-btn-preview {
  background: #2196f3;
  color: #fff;
  flex: 1;
}
.dock-btn-preview:hover {
  background: #1976d2;
}

.dock-drawer {
  background: #fff;
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -4px 16px rgba(0,0,0,0.15);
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
