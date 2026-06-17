<script setup lang="ts">
import { ref, provide } from 'vue'
import FieldLibrary from './FieldLibrary.vue'
import PreviewPanel from './PreviewPanel.vue'
import PropertyPanel from './PropertyPanel.vue'
import TemplateSelector from '@/components/common/TemplateSelector.vue'
import BottomDock from '@/components/common/BottomDock.vue'
import { getActiveScenario, SCENARIO_KEY } from '@/scenarios'

const dockExpanded = ref(false)

// 自动 provide 场景（如宿主未手动调用 provideScenario）
const scenario = getActiveScenario()
if (scenario) {
  provide(SCENARIO_KEY, scenario)
}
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
      </div>
    </main>
    <aside class="panel-right">
      <PropertyPanel />
    </aside>
    <BottomDock :expanded="dockExpanded" @toggle="dockExpanded = !dockExpanded" />
  </div>
</template>

<style scoped>
.designer-layout {
  display: grid;
  grid-template-columns: 240px 1fr 280px;
  grid-template-rows: 1fr auto;
  height: 100vh;
  width: 100%;
  background: #f5f5f5;
}

.panel-left {
  background: #fff;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
  grid-column: 1;
  grid-row: 1;
}

.panel-center {
  background: #f0f0f0;
  overflow: hidden;
  display: flex;
  justify-content: center;
  grid-column: 2;
  grid-row: 1;
  position: relative;
}

.center-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  align-items: center;
  width: 100%;
}

.panel-right {
  background: #fff;
  border-left: 1px solid #e0e0e0;
  overflow-y: auto;
  grid-column: 3;
  grid-row: 1;
}
</style>
