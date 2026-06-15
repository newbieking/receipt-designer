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
  const w = ps.paperWidth * 10
  const h = isReceipt ? 0 : ps.paperHeight * 10
  const orient = isReceipt ? 3 : (ps.orientation || 1)

  console.log('[TEST] === CLODOP API 测试开始 ===')
  console.log('[TEST] 参数:', JSON.stringify({ orient, w, h, lodopName: ps.lodopName, printer: ps.printerName }))

  // Step 1: PRINT_INIT
  LODOP.PRINT_INIT('CLODOP-API-Test')
  console.log('[TEST] 1. PRINT_INIT ✓')

  // Step 2: SET_PRINTER_INDEX (if selected)
  if (ps.printerName) {
    LODOP.SET_PRINTER_INDEX(ps.printerName)
    console.log('[TEST] 2. SET_PRINTER_INDEX(' + ps.printerName + ') ✓')
  } else {
    console.log('[TEST] 2. SET_PRINTER_INDEX 跳过(未选择打印机)')
  }

  // Step 3: SET_PRINT_PAGESIZE
  LODOP.SET_PRINT_PAGESIZE(orient, w, h, ps.lodopName || '')
  console.log('[TEST] 3. SET_PRINT_PAGESIZE(' + orient + ', ' + w + ', ' + h + ', "' + (ps.lodopName || '') + '") ✓')

  // Step 4: ADD_PRINT_HTM (simple test content)
  const testHTML = '<div style="font-size:14px;padding:10mm;">'
    + '<h2>CLODOP API 测试</h2>'
    + '<p>纸张宽度: ' + ps.paperWidth + 'mm (' + w + ' 0.1mm)</p>'
    + '<p>纸张高度: ' + (isReceipt ? '自适应' : ps.paperHeight + 'mm (' + h + ' 0.1mm)') + '</p>'
    + '<p>打印方向: ' + orient + ' (' + (orient === 3 ? '纵向自适应' : orient === 1 ? '纵向固定' : orient === 2 ? '横向固定' : '不定') + ')</p>'
    + '<p>纸张名: "' + (ps.lodopName || '(空)') + '"</p>'
    + '<p>打印机: ' + (ps.printerName || '默认') + '</p>'
    + '<hr/><p>如果纸张大小正确应用，请继续调试正式打印流程。</p>'
    + '</div>'
  LODOP.ADD_PRINT_HTM('10mm', '10mm', '100%', '100%', testHTML)
  console.log('[TEST] 4. ADD_PRINT_HTM ✓')

  // Step 5: PREVIEW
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
