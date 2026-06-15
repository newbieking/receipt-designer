<script setup lang="ts">
import type { PrintSettings, PaperType } from '@/types'

const props = defineProps<{
  settings: PrintSettings
}>()

const emit = defineEmits<{
  update: [settings: Partial<PrintSettings>]
}>()

interface PaperPreset {
  label: string
  paperType: PaperType
  w: number
  h: number
  lodopName: string
}

const presets: PaperPreset[] = [
  { label: '58mm 小票', paperType: 'receipt', w: 58, h: 150, lodopName: '' },
  { label: '80mm 小票', paperType: 'receipt', w: 80, h: 200, lodopName: '' },
  { label: '自定义小票', paperType: 'receipt', w: 0, h: 200, lodopName: '' },
  { label: 'A4（210mm × 297mm）', paperType: 'A4', w: 210, h: 297, lodopName: 'A4' },
  { label: 'A5（148mm × 210mm）', paperType: 'A5', w: 148, h: 210, lodopName: 'A5' },
  { label: '三等分（241mm × 93mm）', paperType: 'third', w: 241, h: 93, lodopName: '' },
]

const isReceiptType = (t?: PaperType) => !t || t === 'receipt'

function onPresetChange(label: string) {
  const preset = presets.find(p => p.label === label)
  if (!preset) return
  const updates: Partial<PrintSettings> = {
    paperType: preset.paperType,
    paperHeight: preset.h,
    lodopName: preset.lodopName,
  }
  if (preset.w > 0) {
    updates.paperWidth = preset.w
  }
  console.log('[Paper] preset:', label, '→ emit:', JSON.stringify(updates))
  emit('update', updates)
}

function update(key: string, value: any) {
  console.log('[Paper] input:', key, '=', value)
  emit('update', { [key]: value })
}

function validateCopies(val: number) {
  if (val < 1) return 1
  if (val > 99) return 99
  return Math.round(val)
}

function validateMargin(val: number) {
  if (val < 0) return 0
  if (val > 50) return 50
  return val
}
</script>

<template>
  <div class="paper-settings">
    <label class="field required">
      <span class="label">纸张类型 <span class="req">*</span></span>
      <select @change="onPresetChange(($event.target as HTMLSelectElement).value)">
        <optgroup label="小票（仅宽度）">
          <option v-for="p in presets.filter(p => p.paperType === 'receipt')" :key="p.label" :value="p.label">{{ p.label }}</option>
        </optgroup>
        <optgroup label="标准纸张（宽 × 高）">
          <option v-for="p in presets.filter(p => p.paperType !== 'receipt')" :key="p.label" :value="p.label">{{ p.label }}</option>
        </optgroup>
      </select>
    </label>

    <div class="row">
      <label class="field" :class="isReceiptType(settings.paperType) ? 'full' : 'half'">
        <span class="label">宽度 (mm) <span class="req">*</span></span>
        <input
          type="number"
          :value="settings.paperWidth"
          min="20"
          max="500"
          required
          @input="update('paperWidth', Math.max(20, Math.min(500, Number(($event.target as HTMLInputElement).value))))"
        />
      </label>
      <label v-if="!isReceiptType(settings.paperType)" class="field half">
        <span class="label">高度 (mm) <span class="req">*</span></span>
        <input
          type="number"
          :value="settings.paperHeight"
          min="20"
          max="1000"
          required
          @input="update('paperHeight', Math.max(20, Math.min(1000, Number(($event.target as HTMLInputElement).value))))"
        />
      </label>
    </div>
    <p v-if="isReceiptType(settings.paperType)" class="auto-height-hint">
      高度由模板内容自动决定
    </p>

    <label class="field required">
      <span class="label">打印方向 <span class="req">*</span></span>
      <select :value="settings.orientation" required @change="update('orientation', Number(($event.target as HTMLSelectElement).value))">
        <option :value="0">纵向（Portrait）</option>
        <option :value="1">横向（Landscape）</option>
      </select>
    </label>

    <label class="field required">
      <span class="label">打印份数 <span class="req">*</span></span>
      <input
        type="number"
        :value="settings.copies"
        min="1"
        max="99"
        required
        @input="update('copies', validateCopies(Number(($event.target as HTMLInputElement).value)))"
      />
    </label>

    <div class="section-label">边距设置（mm）</div>
    <div class="row">
      <label class="field quarter">
        <span class="label">上</span>
        <input type="number" :value="settings.marginTop" min="0" max="50" @input="update('marginTop', validateMargin(Number(($event.target as HTMLInputElement).value)))" />
      </label>
      <label class="field quarter">
        <span class="label">下</span>
        <input type="number" :value="settings.marginBottom" min="0" max="50" @input="update('marginBottom', validateMargin(Number(($event.target as HTMLInputElement).value)))" />
      </label>
      <label class="field quarter">
        <span class="label">左</span>
        <input type="number" :value="settings.marginLeft" min="0" max="50" @input="update('marginLeft', validateMargin(Number(($event.target as HTMLInputElement).value)))" />
      </label>
      <label class="field quarter">
        <span class="label">右</span>
        <input type="number" :value="settings.marginRight" min="0" max="50" @input="update('marginRight', validateMargin(Number(($event.target as HTMLInputElement).value)))" />
      </label>
    </div>
  </div>
</template>

<style scoped>
.paper-settings { display: flex; flex-direction: column; gap: 10px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.label { font-size: 12px; color: #666; font-weight: 500; }
.req { color: #e53935; font-weight: 700; }
.required .label { color: #333; font-weight: 600; }
.section-label { font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 8px; margin-top: 4px; }
.row { display: flex; gap: 8px; }
.half { flex: 1; }
.full { flex: 1; }
.quarter { flex: 1; }
.auto-height-hint { font-size: 11px; color: #2196f3; margin: 0; padding: 4px 8px; background: #e3f2fd; border-radius: 4px; }
input, select { padding: 6px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; }
.required input, .required select { border-color: #b0bec5; background: #fafafa; }
input:focus, select:focus { outline: none; border-color: #2196f3; box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.15); }
</style>
