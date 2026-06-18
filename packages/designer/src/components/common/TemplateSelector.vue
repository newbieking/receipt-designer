<script setup lang="ts">
import { ref } from 'vue';
import { useTemplateStore } from '../../store/templateStore';

const store = useTemplateStore();
const editingId = ref<string | null>(null);
const editingName = ref('');

function createNew() {
  store.createTemplate();
}

function startRename(id: string, currentName: string) {
  editingId.value = id;
  editingName.value = currentName;
}

function confirmRename() {
  if (editingId.value && editingName.value.trim()) {
    store.renameTemplate(editingId.value, editingName.value.trim());
  }
  editingId.value = null;
  editingName.value = '';
}

function cancelRename() {
  editingId.value = null;
  editingName.value = '';
}

function remove(id: string) {
  store.deleteTemplate(id);
}
</script>

<template>
  <div class="template-selector">
    <div class="header">
      <h3 class="title">
        模板
      </h3>
      <button class="btn-add" title="新建模板" @click="createNew">
        +
      </button>
    </div>
    <div class="template-list">
      <div
        v-for="template in store.templates"
        :key="template.id"
        class="template-item"
        :class="{ active: template.id === store.activeTemplateId }"
        @click="store.switchTemplate(template.id)"
      >
        <template v-if="editingId === template.id">
          <input
            v-model="editingName"
            class="rename-input"
            @keyup.enter="confirmRename"
            @keyup.escape="cancelRename"
            @blur="confirmRename"
          >
        </template>
        <template v-else>
          <span class="template-name">{{ template.name }}</span>
          <div class="template-actions">
            <button class="btn-icon" title="重命名" @click.stop="startRename(template.id, template.name)">
              ✏️
            </button>
            <button class="btn-icon" title="删除" @click.stop="remove(template.id)">
              🗑️
            </button>
          </div>
        </template>
      </div>
      <p v-if="store.templates.length === 0" class="empty">
        暂无模板，点击 + 创建
      </p>
    </div>
  </div>
</template>

<style scoped>
.template-selector {
  padding: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.btn-add {
  width: 24px;
  height: 24px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-add:hover {
  background: #f0f0f0;
}

.template-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.template-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.template-item:hover {
  background: #f5f5f5;
}

.template-item.active {
  background: #e8f4fd;
  border: 1px solid #b3d9f2;
}

.template-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.template-item:hover .template-actions {
  opacity: 1;
}

.btn-icon {
  padding: 2px 4px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 12px;
}

.rename-input {
  flex: 1;
  padding: 2px 6px;
  border: 1px solid #2196f3;
  border-radius: 3px;
  font-size: 13px;
  outline: none;
}

.empty {
  color: #999;
  font-size: 12px;
  text-align: center;
  padding: 8px;
}
</style>
