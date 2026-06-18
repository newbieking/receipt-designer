<script setup lang="ts">
import DesignerLayout from '@designer/components/layout/DesignerLayout.vue'
</script>

<template>
  <DesignerLayout />
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body,
#app {
  height: 100%;
  width: 100%;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
