<script setup lang="ts">
import { useTemplateStore } from '@/stores/templateStore'
import TextPropertyEditor from '@/components/editors/TextPropertyEditor.vue'
import DividerPropertyEditor from '@/components/editors/DividerPropertyEditor.vue'
import TogglePropertyEditor from '@/components/editors/TogglePropertyEditor.vue'
import ImagePropertyEditor from '@/components/editors/ImagePropertyEditor.vue'
import ItemListPropertyEditor from '@/components/editors/ItemListPropertyEditor.vue'

const store = useTemplateStore()

const editorMap: Record<string, any> = {
  text: TextPropertyEditor,
  divider: DividerPropertyEditor,
  toggle: TogglePropertyEditor,
  image: ImagePropertyEditor,
  itemList: ItemListPropertyEditor,
}

function onFieldUpdate(props: Record<string, any>) {
  if (!store.selectedField) return
  store.updateFieldProps(store.selectedField.id, props)
}
</script>

<template>
  <div class="property-panel">
    <h2 class="title">属性面板</h2>
    <div v-if="store.selectedField" class="properties">
      <p class="field-type">{{ store.selectedField.type }} 字段</p>
      <component
        :is="editorMap[store.selectedField.type]"
        :item="store.selectedField"
        @update="onFieldUpdate"
      />
    </div>
    <p v-else class="placeholder">点击预览区中的字段以编辑属性</p>
  </div>
</template>

<style scoped>
.property-panel {
  padding: 16px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.field-type {
  font-size: 12px;
  color: #2196f3;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.placeholder {
  color: #999;
  font-size: 14px;
}
</style>
