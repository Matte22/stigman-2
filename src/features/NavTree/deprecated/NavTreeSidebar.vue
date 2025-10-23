<template>
  <div class="navtree-sidebar-wrapper">
    <!-- Toggle button visible in the app chrome -->
    <Button
      class="nav-toggle-button p-button-text"
      icon="pi pi-bars"
      aria-label="Open navigation"
      @click="visible = true"
    />

  <!-- PrimeVue Drawer (replacement for deprecated Sidebar) anchored to the left -->
  <Drawer v-model:visible="visible" position="left" :dismissable="false" :baseZIndex="1000" :style="{ width: sidebarWidth, top: '28px', bottom: '16px' }">
      <div class="sidebar-header">
        <div class="sidebar-title">API Collections</div>
        <Button class="p-button-text close-btn" icon="pi pi-times" aria-label="Close navigation" @click="visible = false" />
      </div>

      <div class="sidebar-body">
        <div v-if="loading">Loading collections...</div>
        <div v-else-if="error">Error loading collections: {{ error.message || error }}</div>
        <div v-else-if="!nodes || nodes.length === 0 || (nodes[0] && !nodes[0].children?.length)">No collections found</div>
        <div v-else>
          <Tree
            v-model:expandedKeys="expandedKeys"
            v-model:selectionKeys="selectionKeys"
            :value="nodes"
            :loading="loading"
            selectionMode="single"
            class="p-tree-sm custom-tree"
          >
            <template #default="{ node }">
              <span class="sm-node">
                <span v-if="node.icon" :class="['sm-icon', node.icon]" />
                <span class="sm-label">{{ node.label }}</span>
              </span>
            </template>
          </Tree>
        </div>
      </div>
  </Drawer>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import Drawer from 'primevue/drawer'
import Button from 'primevue/button'
import Tree from 'primevue/tree'
import { useNavTreeCollections } from '../composeables/useNavTreeCollections'

// Reuse the same logic as NavTree but presented inside a PrimeVue Sidebar
// start visible to make debugging easier; set to false if you prefer it closed by default
const visible = ref(true)
const sidebarWidth = '280px'

// v-model for parent (the actual collection object)
const selectedData = defineModel('selectedData', { default: {} })

const { nodes, loading, error } = useNavTreeCollections()
const expandedKeys = ref({ collections: true })
const selectionKeys = ref({})

function findNodeByKey(key, list) {
  for (const node of list) {
    if (node.key === key) return node
    if (node.children?.length) {
      const hit = findNodeByKey(key, node.children)
      if (hit) return hit
    }
  }
  return null
}


watch(selectionKeys, (map) => {
  const key = Object.keys(map).find(k => map[k])
  const node = findNodeByKey(key, nodes.value)
  selectedData.value = node?.data ?? null
})

onMounted(() => {
  if (nodes.value.length) {
    const firstNode = nodes.value[0]
    selectionKeys.value = { [firstNode.key]: true }
    selectedData.value = firstNode.data
  }
})
</script>

<style scoped>
.navtree-sidebar-wrapper {
  display: flex;
  align-items: center;
}

.nav-toggle-button {
  color: #d4d7da;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: #35393b;
  color: #dddad6;
}

.sidebar-title {
  font-weight: 700;
  font-size: 13px;
}

.sidebar-body {
  padding: 12px; /* add a little more breathing room */
  height: calc(100% - 56px); /* leave room for header + small gap */
  min-height: 0;
  overflow: auto;
}

/* PrimeVue Tree base cleanup */
.custom-tree :deep(.p-tree) {
  background: transparent;
  border: none;
}

.custom-tree :deep(.p-tree-container .p-treenode-content) {
  padding: 6px 8px;
  gap: 8px;
  border-radius: 4px;
  line-height: 1; 
  min-height: 28px; 
}

.custom-tree :deep(.p-tree-container .p-treenode-content:hover) {
  background: #2a3036;
}

.custom-tree :deep(.p-highlight) {
  background: #33404a !important;
  color: #e6eaee !important;
}

/* Node content */
.sm-node {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.sm-label {
  line-height: 1.2;
  letter-spacing: 0.2px;
}

/* Custom icons */
.sm-icon {
  width: 1.5em;
  height: 1.5em;
  display: inline-block;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.sm-collection-icon {
  background-image: url('/src/assets/collection.svg');
}


</style>
