<script setup lang="ts">
import { useTemplateStore } from '@designer/stores/templateStore'
import { getScenarioEditorMap } from '@designer/scenarios'
import TextPropertyEditor from '@designer/components/editors/TextPropertyEditor.vue'
import KvPropertyEditor from '@designer/components/editors/KvPropertyEditor.vue'
import MaskedKvPropertyEditor from '@designer/components/editors/MaskedKvPropertyEditor.vue'
import DividerPropertyEditor from '@designer/components/editors/DividerPropertyEditor.vue'
import ImagePropertyEditor from '@designer/components/editors/ImagePropertyEditor.vue'
import QRCodePropertyEditor from '@designer/components/editors/QRCodePropertyEditor.vue'
import TablePropertyEditor from '@designer/components/editors/TablePropertyEditor.vue'
import KvListPropertyEditor from '@designer/components/editors/KvListPropertyEditor.vue'

const store = useTemplateStore()

const editorMap: Record<string, any> = {
  text: TextPropertyEditor,
  kv: KvPropertyEditor,
  maskedKv: MaskedKvPropertyEditor,
  divider: DividerPropertyEditor,
  image: ImagePropertyEditor,
  qrcode: QRCodePropertyEditor,
  table: TablePropertyEditor,
  kvList: KvListPropertyEditor,
  ...getScenarioEditorMap(),
}

function onFieldUpdate(props: Record<string, any>) {
  if (!store.selectedField) return
  store.updateFieldProps(store.selectedField.id, props)
}

function onFieldDelete() {
  if (!store.selectedField) return
  store.removeField(store.selectedField.id)
  store.clearSelection()
}
</script>

<template>
  <div class="property-panel">
    <h2 class="title">属性面板</h2>
    <div v-if="store.selectedField" class="properties">
      <component
        :is="editorMap[store.selectedField.type]"
        :item="store.selectedField"
        @update="onFieldUpdate"
        @delete="onFieldDelete"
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


.placeholder {
  color: #999;
  font-size: 14px;
}
</style>
