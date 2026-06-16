<script setup lang="ts">
import type { PrintSettings } from '@/types'

const props = defineProps<{
  settings: PrintSettings
}>()

const emit = defineEmits<{
  update: [settings: Partial<PrintSettings>]
}>()

interface PaperPreset {
  label: string
  paperType: 'receipt' | 'standard'
  lodopName: string
  w: number
  h: number
}

const presets: PaperPreset[] = [
  { label: '58mm 小票', paperType: 'receipt', lodopName: '', w: 58, h: 0 },
  { label: '76mm 小票', paperType: 'receipt', lodopName: '', w: 76, h: 0 },
  { label: '80mm 小票', paperType: 'receipt', lodopName: '', w: 80, h: 0 },
  { label: '自定义小票宽度', paperType: 'receipt', lodopName: '', w: 0, h: 0 },
  { label: 'A4（210×297mm）', paperType: 'standard', lodopName: 'A4', w: 210, h: 297 },
  { label: 'A5（148×210mm）', paperType: 'standard', lodopName: 'A5', w: 148, h: 210 },
  { label: '三等分（241×93mm）', paperType: 'standard', lodopName: '', w: 241, h: 93 },
  { label: '自定义纸张大小', paperType: 'standard', lodopName: '', w: 0, h: 0 },
]

const systemPaperNames = [
  'A3', 'A4', 'A5', 'A6',
  'B4 (JIS)', 'B5 (JIS)',
  'Letter', 'Legal', 'Tabloid',
  'Executive',
]

function currentPresetLabel(): string {
  const ps = props.settings
  if (ps.lodopName && ps.lodopName !== 'CreateCustomPage') {
    const match = presets.find((p) => p.lodopName === ps.lodopName)
    if (match) return match.label
  }
  const match = presets.find((p) =>
    !p.lodopName && p.w > 0 && p.w === ps.paperWidth && ps.paperType === p.paperType,
  )
  return match?.label ?? ''
}

function onPresetChange(label: string) {
  const preset = presets.find((p) => p.label === label)
  if (!preset) return
  const updates: Partial<PrintSettings> = {
    paperType: preset.paperType,
    lodopName: preset.lodopName,
    paperHeight: preset.h,
  }
  if (preset.w > 0) updates.paperWidth = preset.w
  if (preset.paperType === 'receipt') updates.orientation = 0
  emit('update', updates)
}

function onSystemPaperChange(name: string) {
  if (name) {
    emit('update', { lodopName: name, paperType: 'standard' })
  } else {
    emit('update', { lodopName: 'CreateCustomPage', paperType: 'standard' })
  }
}

function update(key: string, value: any) {
  emit('update', { [key]: value })
}

const selectedPreset = currentPresetLabel()
const selectedPresetObj = presets.find((p) => p.label === selectedPreset)
const isReceipt = selectedPresetObj?.paperType === 'receipt'
const isCustomReceipt = isReceipt && selectedPresetObj?.w === 0
const isCustomStandard = !isReceipt && selectedPresetObj?.w === 0
const usesSystemName = !isReceipt && !!props.settings.lodopName && props.settings.lodopName !== 'CreateCustomPage'
</script>

<template>
  <div class="paper-settings">
    <label class="field required">
      <span class="label">纸张类型 <span class="req">*</span></span>
      <select :value="selectedPreset" @change="onPresetChange(($event.target as HTMLSelectElement).value)">
        <optgroup label="小票（宽度固定，高度不限）">
          <option v-for="p in presets.filter(p => p.paperType === 'receipt')" :key="p.label" :value="p.label">{{ p.label }}</option>
        </optgroup>
        <optgroup label="标准纸张（固定尺寸）">
          <option v-for="p in presets.filter(p => p.paperType === 'standard')" :key="p.label" :value="p.label">{{ p.label }}</option>
        </optgroup>
      </select>
    </label>

    <!-- Receipt custom width -->
    <div v-if="isCustomReceipt" class="row">
      <label class="field half">
        <span class="label">小票宽度 (mm)</span>
        <input type="number" :value="settings.paperWidth" min="20" max="200"
          @input="update('paperWidth', Math.max(20, Math.min(200, Number(($event.target as HTMLInputElement).value))))" />
      </label>
    </div>
    <p v-if="isReceipt" class="hint">高度由打印内容自动决定</p>

    <!-- Standard custom size / system paper name -->
    <div v-if="isCustomStandard">
      <label class="field">
        <span class="label">系统纸张规格</span>
        <select :value="settings.lodopName" @change="onSystemPaperChange(($event.target as HTMLSelectElement).value)">
          <option value="">-- 自定义尺寸 --</option>
          <option v-for="name in systemPaperNames" :key="name" :value="name">{{ name }}</option>
        </select>
      </label>
      <div v-if="!usesSystemName" class="row" style="margin-top:8px;">
        <label class="field half">
          <span class="label">宽度 (mm)</span>
          <input type="number" :value="settings.paperWidth" min="20" max="500"
            @input="update('paperWidth', Math.max(20, Math.min(500, Number(($event.target as HTMLInputElement).value))))" />
        </label>
        <label class="field half">
          <span class="label">高度 (mm)</span>
          <input type="number" :value="settings.paperHeight" min="20" max="1000"
            @input="update('paperHeight', Math.max(20, Math.min(1000, Number(($event.target as HTMLInputElement).value))))" />
        </label>
      </div>
      <p v-if="usesSystemName" class="hint">使用系统纸张: {{ settings.lodopName }}</p>
    </div>

    <!-- Orientation (standard only) -->
    <label v-if="!isReceipt" class="field required">
      <span class="label">打印方向 <span class="req">*</span></span>
      <select :value="settings.orientation" required @change="update('orientation', Number(($event.target as HTMLSelectElement).value))">
        <option :value="1">纵向</option>
        <option :value="2">横向</option>
      </select>
    </label>

    <label class="field required">
      <span class="label">打印份数 <span class="req">*</span></span>
      <input type="number" :value="settings.copies" min="1" max="99" required
        @input="update('copies', Math.max(1, Math.min(99, Math.round(Number(($event.target as HTMLInputElement).value)))))" />
    </label>

    <div class="section-label">边距设置（mm）</div>
    <div class="row">
      <label class="field quarter">
        <span class="label">上</span>
        <input type="number" :value="settings.marginTop" min="0" max="50"
          @input="update('marginTop', Math.max(0, Math.min(50, Number(($event.target as HTMLInputElement).value))))" />
      </label>
      <label class="field quarter">
        <span class="label">下</span>
        <input type="number" :value="settings.marginBottom" min="0" max="50"
          @input="update('marginBottom', Math.max(0, Math.min(50, Number(($event.target as HTMLInputElement).value))))" />
      </label>
      <label class="field quarter">
        <span class="label">左</span>
        <input type="number" :value="settings.marginLeft" min="0" max="50"
          @input="update('marginLeft', Math.max(0, Math.min(50, Number(($event.target as HTMLInputElement).value))))" />
      </label>
      <label class="field quarter">
        <span class="label">右</span>
        <input type="number" :value="settings.marginRight" min="0" max="50"
          @input="update('marginRight', Math.max(0, Math.min(50, Number(($event.target as HTMLInputElement).value))))" />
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
.hint { font-size: 11px; color: #2196f3; margin: 0; padding: 4px 8px; background: #e3f2fd; border-radius: 4px; }
.section-label { font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 8px; margin-top: 4px; }
.row { display: flex; gap: 8px; }
.half { flex: 1; }
.quarter { flex: 1; }
input, select { padding: 6px 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px; }
.required input, .required select { border-color: #b0bec5; background: #fafafa; }
input:focus, select:focus { outline: none; border-color: #2196f3; box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.15); }
</style>
