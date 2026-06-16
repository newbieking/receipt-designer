<script setup lang="ts">
import type { LayoutItem, PrintSettings } from '@/types'
import { useCLODOP } from '@/composables/useCLODOP'
import { previewPrint, directPrint } from '@/utils/printTaskBuilder'

const props = defineProps<{
  layout: LayoutItem[]
  printSettings: PrintSettings
  receiptWidth: number
}>()

const emit = defineEmits<{
  updateRemote: [value: boolean]
}>()

const { isAvailable, isLoadingScript, loadError, getLODOP, initCLODOP } = useCLODOP()

async function handlePreview() {
  if (!isAvailable.value) await initCLODOP()
  if (!isAvailable.value) return
  previewPrint(props.layout, props.printSettings, props.receiptWidth)
}

async function handlePrint() {
  if (!isAvailable.value) await initCLODOP()
  if (!isAvailable.value) return
  directPrint(props.layout, props.printSettings, props.receiptWidth)
}

async function handleTest() {
  if (!isAvailable.value) await initCLODOP()
  const LODOP = getLODOP()
  if (!LODOP) { console.error('[TEST] CLODOP not available'); return }

  const ps = props.printSettings
  const isReceipt = !ps.lodopName

  console.log('[TEST] === CLODOP API 测试开始 ===')
  console.log('[TEST] 参数:', JSON.stringify({
    lodopName: ps.lodopName, paperWidth: ps.paperWidth, paperHeight: ps.paperHeight,
    orientation: ps.orientation, printer: ps.printerName,
  }))

  LODOP.PRINT_INIT('CLODOP-API-Test')
  console.log('[TEST] 1. PRINT_INIT ✓')

  if (ps.printerName) {
    LODOP.SET_PRINTER_INDEX(ps.printerName)
    console.log('[TEST] 2. SET_PRINTER_INDEX(' + ps.printerName + ') ✓')
  } else {
    console.log('[TEST] 2. SET_PRINTER_INDEX 跳过(未选择打印机)')
  }

  // SET_PRINT_PAGESIZE per CLODOP doc:
  //   Standard paper: orient, 0, 0, "A4"  (name resolves system size)
  //   Receipt:        3, width*10, 0, ""   (width fixed, height auto)
  if (ps.lodopName) {
    const orient = ps.orientation || 1
    LODOP.SET_PRINT_PAGESIZE(orient, 0, 0, ps.lodopName)
    console.log('[TEST] 3. SET_PRINT_PAGESIZE(' + orient + ', 0, 0, "' + ps.lodopName + '") ✓')
  } else {
    const w = ps.paperWidth * 10
    LODOP.SET_PRINT_PAGESIZE(3, w, 0, '')
    console.log('[TEST] 3. SET_PRINT_PAGESIZE(3, ' + w + ', 0, "") ✓')
  }

  const testHTML = '<div style="font-size:14px;padding:10mm;">'
    + '<h2>CLODOP API 测试</h2>'
    + '<p>纸张名: ' + (ps.lodopName || '(空=receipt)') + '</p>'
    + '<p>纸张宽度: ' + ps.paperWidth + 'mm</p>'
    + '<p>纸张高度: ' + ps.paperHeight + 'mm' + (isReceipt ? ' (自适应)' : '') + '</p>'
    + '<p>打印方向: ' + (ps.lodopName ? (ps.orientation === 1 ? '纵向' : '横向') : '3(自适应高)') + '</p>'
    + '<p>打印机: ' + (ps.printerName || '默认') + '</p>'
    + '<hr/><p>请检查纸张大小是否与所选预设匹配。</p>'
    + '</div>'
  if (isReceipt) {
    LODOP.ADD_PRINT_HTM('10mm', '10mm', (ps.paperWidth - 20) + 'mm', '100%', testHTML)
  } else {
    LODOP.ADD_PRINT_HTM('10mm', '10mm', (ps.paperWidth - 20) + 'mm', (ps.paperHeight - 20) + 'mm', testHTML)
  }
  console.log('[TEST] 4. ADD_PRINT_HTM ✓')

  LODOP.PREVIEW()
  console.log('[TEST] 5. PREVIEW() ✓')
  console.log('[TEST] === CLODOP API 测试结束 ===')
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
    <button class="btn-test" :disabled="isLoadingScript" @click="handleTest">
      🧪 CLODOP API 测试
    </button>
    <label class="remote-toggle">
      <input
        type="checkbox"
        :checked="printSettings.remotePreview"
        @change="emit('updateRemote', ($event.target as HTMLInputElement).checked)"
      />
      <span>远程预览</span>
    </label>
    <p v-if="!isAvailable && !isLoadingScript && loadError" class="error">{{ loadError }}</p>
  </div>
</template>

<style scoped>
.print-actions { display: flex; flex-direction: column; gap: 8px; }
.row { display: flex; gap: 8px; }
.btn-preview, .btn-print {
  flex: 1;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}
.btn-preview { background: #2196f3; color: #fff; }
.btn-preview:hover { background: #1976d2; }
.btn-print { background: #4caf50; color: #fff; }
.btn-print:hover { background: #388e3c; }
.btn-preview:disabled, .btn-print:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-test {
  padding: 8px 16px;
  border: 2px dashed #ff9800;
  border-radius: 4px;
  background: #fff3e0;
  color: #e65100;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}
.btn-test:hover { background: #ffe0b2; }
.btn-test:disabled { opacity: 0.5; cursor: not-allowed; }
.remote-toggle { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #666; cursor: pointer; }
.remote-toggle input { width: 16px; height: 16px; }
.error { color: #e53935; font-size: 12px; margin: 0; }
</style>
