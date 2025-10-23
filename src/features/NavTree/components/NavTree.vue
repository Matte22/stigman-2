<script setup>
import { ref, defineModel, watch } from 'vue'
import { useOutsideClick } from '../composeables/useOutsideClick'
import { useKeyboardNav } from '../composeables/useKeyboardNav'
import { useNavTreeData } from '../composeables/useNavTreeData'
import { useNavTreeNodes } from '../composeables/useNavTreeNodes'
import { navTreeConfig } from '../composeables/navTreeConfig'

import NavTreeTab from './NavTreeTab.vue'
import NavTreeDrawer from './NavTreeDrawer.vue'
import NavTreeHeader from './NavTreeHeader.vue'
import NavTreeContent from './NavTreeContent.vue'
import { useNavTreeStore } from '../stores/navTreeStore'

const selectedData = defineModel('selectedData', { default: {} })
const visible = defineModel('open', { default: true })
const peekMode = defineModel('peekMode', { default: false })

const { collections, loading } = useNavTreeData()
const nodes = useNavTreeNodes(collections, navTreeConfig)

const navTreeStore = useNavTreeStore()

const wrapperRef = ref(null)
function closePeek() {
  if (!peekMode.value) return
  visible.value = false
  peekMode.value = false
}

useOutsideClick(wrapperRef, () => closePeek(), { active: peekMode })

useKeyboardNav({ Escape: () => closePeek() })

function toggle() {
  visible.value = true
  peekMode.value = true
}

function toggleAlt() {
  peekMode.value = false
  visible.value = !visible.value
}

function handleLogout() {
  console.log('Logout clicked')
}

function handleClose() {
  visible.value = false
  peekMode.value = false
}

function onNodeSelect(node) {
  if (node.key === 'new-collection-action') {
    console.log('Create new collection action triggered')
  }
}

watch(selectedData, (val) => {
  navTreeStore.selectedData.value = val
})
</script>

<template>
  <div class="root" ref="wrapperRef">
    <NavTreeTab @toggle="toggle" @toggle-alt="toggleAlt" />

    <NavTreeDrawer :visible="visible" :peekMode="peekMode">
      <template #header>
        <NavTreeHeader @logout="handleLogout" @close="handleClose" />
      </template>

      <NavTreeContent :nodes="nodes" :loading="loading" v-model:selectedData="selectedData" @node-select="onNodeSelect" />
    </NavTreeDrawer>
  </div>
</template>

<style scoped>
.root { position: relative; }
</style>


