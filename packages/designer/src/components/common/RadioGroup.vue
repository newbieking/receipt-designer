<script setup lang="ts">
defineProps<{
  label: string;
  modelValue: string | number;
  options: { value: string | number; label: string }[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string | number];
}>();
</script>

<template>
  <div class="radio-group">
    <span class="label">{{ label }}</span>
    <div class="options">
      <button
        v-for="opt in options"
        :key="opt.value"
        class="radio-btn"
        :class="{ active: modelValue === opt.value }"
        @click="emit('update:modelValue', opt.value)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}
.options {
  display: flex;
  gap: 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}
.radio-btn {
  flex: 1;
  padding: 5px 8px;
  border: none;
  border-right: 1px solid #ddd;
  background: #fff;
  font-size: 12px;
  cursor: pointer;
  color: #555;
  transition: all 0.15s;
}
.radio-btn:last-child {
  border-right: none;
}
.radio-btn:hover {
  background: #f5f5f5;
}
.radio-btn.active {
  background: #2196f3;
  color: #fff;
  font-weight: 500;
}
</style>
