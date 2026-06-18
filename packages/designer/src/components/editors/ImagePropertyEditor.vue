<script setup lang="ts">
import type { LayoutItem } from '../../typings';
import { computed, ref } from 'vue';

const props = defineProps<{
  item: LayoutItem;
}>();

const emit = defineEmits<{
  update: [props: Record<string, any>];
  delete: [];
}>();

const isDragging = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

const hasImage = computed(() => !!props.item.props.src);

function update(key: string, value: any) {
  emit('update', { [key]: value });
}

function readFile(file: File) {
  if (!file.type.startsWith('image/')) {
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    update('src', e.target?.result as string);
  };
  reader.readAsDataURL(file);
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    readFile(file);
  }
  input.value = '';
}

function onDragOver(e: DragEvent) {
  e.preventDefault();
  isDragging.value = true;
}

function onDragLeave() {
  isDragging.value = false;
}

function onDrop(e: DragEvent) {
  e.preventDefault();
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file) {
    readFile(file);
  }
}

function openPicker() {
  fileInput.value?.click();
}

function clearImage() {
  update('src', '');
}
</script>

<template>
  <div class="editor">
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      class="file-input"
      @change="onFileChange"
    >
    <div
      class="upload-zone"
      :class="{ 'dragging': isDragging, 'has-image': hasImage }"
      @click="openPicker"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <img v-if="hasImage" :src="item.props.src" class="preview-img">
      <template v-else>
        <span class="upload-icon">🖼</span>
        <span class="upload-text">点击或拖拽图片到此处</span>
      </template>
    </div>
    <button v-if="hasImage" class="btn-clear" @click="clearImage">
      清除图片
    </button>
    <label class="field">
      <span class="label">宽度 (px)</span>
      <input type="number" :value="item.props.width" min="10" max="300" @input="update('width', Number(($event.target as HTMLInputElement).value))">
    </label>
    <label class="field">
      <span class="label">高度 (px)</span>
      <input type="number" :value="item.props.height" min="10" max="300" @input="update('height', Number(($event.target as HTMLInputElement).value))">
    </label>
    <button class="btn-delete" @click="$emit('delete')">
      删除该行
    </button>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

input[type='number'] {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}

.file-input {
  display: none;
}

.upload-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px 16px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  background: #fafafa;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s;
  min-height: 100px;
}

.upload-zone:hover {
  border-color: #2196f3;
  background: #e3f2fd;
}

.upload-zone.dragging {
  border-color: #2196f3;
  background: #bbdefb;
}

.upload-zone.has-image {
  padding: 8px;
  border-style: solid;
  border-color: #e0e0e0;
}

.upload-icon {
  font-size: 28px;
}

.upload-text {
  font-size: 12px;
  color: #999;
}

.preview-img {
  max-width: 100%;
  max-height: 160px;
  border-radius: 4px;
  object-fit: contain;
}

.btn-clear {
  padding: 4px 8px;
  border: 1px solid #ffcdd2;
  border-radius: 4px;
  background: #ffebee;
  color: #e53935;
  font-size: 12px;
  cursor: pointer;
}

.btn-clear:hover {
  background: #ffcdd2;
}

.btn-delete {
  padding: 8px;
  background: #ffebee;
  color: #e53935;
  border: 1px solid #ffcdd2;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  margin-top: 4px;
}

.btn-delete:hover {
  background: #ffcdd2;
}
</style>
