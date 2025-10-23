// simple selection store for NavTree (no Pinia required)
import { ref } from 'vue'

const selectedTreeKey = ref(null)
const selectedTreeNode = ref(null)

function setSelectedTreeNode(node) {
  selectedTreeNode.value = node ?? null
  // try to derive a key for the tree selection if available
  if (!node) {
    selectedTreeKey.value = null
    return
  }
  // PrimeVue tree nodes often expose a 'key' prop; fall back to collectionId or id
  selectedTreeKey.value = node.key ?? node.collectionId ?? node.collectionId?.toString?.() ?? null
}

export function useSelectionStore() {
  return {
    selectedTreeKey,
    selectedTreeNode,
    setSelectedTreeNode,
  }
}
