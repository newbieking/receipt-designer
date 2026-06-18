<script setup lang="ts">
import type { LayoutItem } from '../../typings';
import { resolveFieldValue } from '../../utils/fieldRegistry';
import { maskValue } from '../../utils/maskUtils';

const props = defineProps<{
  item: LayoutItem;
  selected: boolean;
}>();

defineEmits<{
  select: [];
}>();

function getDisplayValue(): string {
  const raw = resolveFieldValue(props.item.props.valueKey);
  if (props.item.props.masked) {
    return maskValue(raw);
  }
  return raw;
}
</script>

<template>
  <div
    class="masked-kv-field"
    :class="{ selected }"
    :style="{
      fontSize: `${item.props.fontSize}px`,
      color: item.props.inverseColor ? '#ffffff' : item.props.color,
      backgroundColor: item.props.inverseColor ? item.props.color : 'transparent',
      textAlign: item.props.align,
      fontWeight: item.props.bold ? 'bold' : 'normal',
      marginTop: `${item.props.marginTop}px`,
      marginBottom: `${item.props.marginBottom}px`,
      padding: item.props.inverseColor ? '2px 4px' : '0'
    }"
    @click="$emit('select')"
  >
    <span class="kv-label">{{ item.props.label || '字段' }}:</span>
    <span class="kv-value">{{ getDisplayValue() }}</span>
  </div>
</template>

<style scoped>
.masked-kv-field {
  padding: 4px 8px;
  cursor: pointer;
  min-height: 20px;
  word-break: break-all;
}

.masked-kv-field.selected {
  outline: 2px solid #2196f3;
  outline-offset: 2px;
}

.kv-label {
  margin-right: 4px;
}
</style>
