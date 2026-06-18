<script setup lang="ts">
import type { BusinessFieldDef } from '../../typings/scenario';
import { computed, ref } from 'vue';
import { useDragAndDrop } from '../../composables/useDragAndDrop';
import { getScenarioFieldGroups } from '../../scenarios';
import { useTemplateStore } from '../../store/templateStore';

const store = useTemplateStore();
const { startLibraryDrag } = useDragAndDrop();
const businessGroups = getScenarioFieldGroups();

const searchQuery = ref('');
const collapsedGroups = ref<Set<string>>(new Set());

const filteredGroups = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) {
    return businessGroups;
  }
  return businessGroups
    .map(g => ({
      ...g,
      fields: g.fields.filter(
        f => f.label.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
      )
    }))
    .filter(g => g.fields.length > 0);
});

function toggleGroup(label: string) {
  if (collapsedGroups.value.has(label)) {
    collapsedGroups.value.delete(label);
  } else {
    collapsedGroups.value.add(label);
  }
}

function isGroupCollapsed(label: string) {
  return collapsedGroups.value.has(label);
}

function onDragStart(event: DragEvent, field: BusinessFieldDef) {
  if (!event.dataTransfer) {
    return;
  }
  event.dataTransfer.setData('application/field-type', field.type);
  event.dataTransfer.setData('application/business-props', JSON.stringify(field.defaultProps));
  startLibraryDrag(field.type, event);
  store.clearSelection();
}

function onDoubleClick(field: BusinessFieldDef) {
  store.addBusinessField(field.type, field.defaultProps);
}
</script>

<template>
  <div class="field-library">
    <h2 class="title">
      字段库
    </h2>
    <div class="search-box">
      <input
        v-model="searchQuery"
        type="text"
        class="search-input"
        placeholder="搜索字段..."
      >
    </div>
    <div v-for="group in filteredGroups" :key="group.label" class="field-group">
      <h3 class="group-label" @click="toggleGroup(group.label)">
        <span class="arrow" :class="{ collapsed: isGroupCollapsed(group.label) }">▾</span>
        {{ group.label }}
        <span class="count">{{ group.fields.length }}</span>
      </h3>
      <ul v-show="!isGroupCollapsed(group.label)" class="field-list">
        <li
          v-for="field in group.fields"
          :key="field.key"
          class="field-item"
          draggable="true"
          @dragstart="onDragStart($event, field)"
          @dblclick="onDoubleClick(field)"
        >
          <span class="field-label">{{ field.label }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.field-library {
  padding: 16px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #333;
}

.search-box {
  margin-bottom: 14px;
}

.search-input {
  width: 100%;
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
}
.search-input:focus {
  border-color: #2196f3;
}

.field-group {
  margin-bottom: 12px;
}

.group-label {
  font-size: 12px;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  user-select: none;
}
.group-label:hover {
  color: #555;
}

.arrow {
  font-size: 11px;
  transition: transform 0.2s;
  display: inline-block;
}
.arrow.collapsed {
  transform: rotate(-90deg);
}

.count {
  font-size: 10px;
  color: #bbb;
  font-weight: 400;
  margin-left: 2px;
}

.field-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.field-item {
  padding: 7px 12px;
  border: 1px solid #e8e8e8;
  border-radius: 5px;
  margin-bottom: 3px;
  cursor: grab;
  transition: all 0.15s;
  font-size: 13px;
  color: #444;
}
.field-item:hover {
  background: #e3f2fd;
  border-color: #90caf9;
  color: #1565c0;
}
.field-item:active {
  cursor: grabbing;
  opacity: 0.7;
}
</style>
