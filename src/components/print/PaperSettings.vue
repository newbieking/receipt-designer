<script setup lang="ts">
import type { PrintSettings } from '@/types'

const props = defineProps<{
  settings: PrintSettings
}>()

const emit = defineEmits<{
  update: [settings: Partial<PrintSettings>]
}>()

const presets = [
  { label: '58mm × 50mm（小票）', w: 58, h: 50 },
  { label: '80mm × 100mm（标准）', w: 80, h: 100 },
  { label: '80mm × 150mm（长小票）', w: 80, h: 150 },
  { label: '80mm × 200mm（超长小票）', w: 80, h: 200 },
  { label: 'A4（210mm × 297mm）', w: 210, h: 297 },
  { label: '自定义尺寸', w: 0, h: 0 },
]

function update(key: string, value: any) {
  emit('update', { [key]: value })
}

function onPresetChange(label: string) {
  const preset = presets.find(p => p.label === label)
  if (preset && preset.w > 0) {
    emit('update', { paperWidth: preset.w, paperHeight: preset.h })
  }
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
    <!-- 纸张大小（必选） -->
    <label class="field required">
      <span class="label">纸张大小 <span class="req">*</span></span>
      <select @change="onPresetChange(($event.target as HTMLSelectElement).value)">
        <option v-for="p in presets" :key="p.label" :value="p.label">{{ p.label }}</option>
      </select>
    </label>
    <div class="row">
      <label class="field half">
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
      <label class="field half">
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

    <!-- 打印方向（必选） -->
    <label class="field required">
      <span class="label">打印方向 <span class="req">*</span></span>
      <select :value="settings.orientation" required @change="update('orientation', Number(($event.target as HTMLSelectElement).value))">
        <option :value="0">纵向（Portrait）</option>
        <option :value="1">横向（Landscape）</option>
      </select>
    </label>

    <!-- 份数（必选） -->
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

    <!-- 边距（选填，有默认值） -->
    <div class="section-label">边距设置（mm）</div>
    <div class="row">
      <label class="field quarter">
        <span class="label">上</span>
        <input
          type="number"
          :value="settings.marginTop"
          min="0"
          max="50"
          @input="update('marginTop', validateMargin(Number(($event.target as HTMLInputElement).value)))"
        />
      </label>
      <label class="field quarter">
        <span class="label">下</span>
        <input
          type="number"
          :value="settings.marginBottom"
          min="0"
          max="50"
          @input="update('marginBottom', validateMargin(Number(($event.target as HTMLInputElement).value)))"
        />
      </label>
      <label class="field quarter">
        <span class="label">左</span>
        <input
          type="number"
          :value="settings.marginLeft"
          min="0"
          max="50"
          @input="update('marginLeft', validateMargin(Number(($event.target as HTMLInputElement).value)))"
        />
      </label>
      <label class="field quarter">
        <span class="label">右</span>
        <input
          type="number"
          :value="settings.marginRight"
          min="0"
          max="50"
          @input="update('marginRight', validateMargin(Number(($event.target as HTMLInputElement).value)))"
        />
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
.quarter { flex: 1; }
input, select {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}
.required input, .required select {
  border-color: #b0bec5;
  background: #fafafa;
}
input:focus, select:focus {
  outline: none;
  border-color: #2196f3;
  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.15);
}
</style>
