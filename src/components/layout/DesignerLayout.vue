<script setup lang="ts">
import FieldLibrary from './FieldLibrary.vue'
import PreviewPanel from './PreviewPanel.vue'
import PropertyPanel from './PropertyPanel.vue'
import TemplateSelector from '@/components/common/TemplateSelector.vue'
import PrintSettingsPanel from '@/components/print/PrintSettingsPanel.vue'
</script>

<template>
  <div class="designer-layout">
    <aside class="panel-left">
      <TemplateSelector />
      <FieldLibrary />
    </aside>
    <main class="panel-center">
      <div class="center-content">
        <PreviewPanel />
        <PrintSettingsPanel />
      </div>
    </main>
    <aside class="panel-right">
      <PropertyPanel />
    </aside>
  </div>
</template>

<style scoped>
.designer-layout {
  display: grid;
  grid-template-columns: 240px 1fr 280px;
  height: 100vh;
  width: 100%;
  background: #f5f5f5;
}

.panel-left {
  background: #fff;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
}

.panel-center {
  background: #f0f0f0;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  justify-content: center;
}

.center-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  align-items: center;
  width: 100%;
  max-width: 700px;
}

.panel-right {
  background: #fff;
  border-left: 1px solid #e0e0e0;
  overflow-y: auto;
}
</style>
