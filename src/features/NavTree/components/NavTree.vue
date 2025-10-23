<script setup>
import { ref, onMounted, defineEmits, watch } from 'vue'
import Tree from 'primevue/tree'
import { useNavTreeCollections } from '../composeables/useNavTreeCollections'
const selectedData = defineModel('selectedData', { default: {} })

const { nodes, loading } = useNavTreeCollections()
const expandedKeys = ref({ collections: true })
const selectionKeys = ref({})
const visible = defineModel('open', { default: true }) 
const peekMode = defineModel('peekMode', { default: false })

function findNodeByKey(key, list) {
    for (const node of (list ?? [])) {
        if (node.key === key) return node
        if (node.children?.length) {
            const hit = findNodeByKey(key, node.children)
            if (hit) return hit
        }
    }
    return null
}


function logout() {
    console.log('Logout clicked')
}

watch(selectionKeys, (map) => {
    const key = Object.keys(map ?? {}).find(k => map[k])
    const node = key ? findNodeByKey(key, nodes.value) : null
    selectedData.value = node ?? null
})


function toggle() {
    visible.value = true
    peekMode.value = true
    attachOutsideHandlers()
}

function toggle2() {
    peekMode.value = false
    visible.value = !visible.value
    detachOutsideHandlers()
}

function closePeek() {
    if (!peekMode.value) return
    visible.value = false
    peekMode.value = false
    detachOutsideHandlers()
}

function onDocClick(e) {
    const drawerEl = document.getElementById('nav-drawer')
    const tabEl = document.getElementById('nav-tab')
    if (!drawerEl) return
    const clickInside = drawerEl.contains(e.target)
    const clickOnTab = tabEl?.contains(e.target)
    if (!clickInside && !clickOnTab) closePeek()
}

let removeOutsideHandlers = () => { }
function attachOutsideHandlers() {
    detachOutsideHandlers()
    document.addEventListener('mousedown', onDocClick)
    removeOutsideHandlers = () => {
        document.removeEventListener('mousedown', onDocClick)
        removeOutsideHandlers = () => { }
    }
}
function detachOutsideHandlers() { removeOutsideHandlers() }

function onNodeSelect(node) {
    if (node.key === "new-collection-action") {
        console.log("Create new collection action triggered")
    }
}

</script>

<template>
    <div class="root">
        <div id="nav-tab" class="tab" role="button" tabindex="0" :aria-controls="'nav-drawer'"
            :aria-expanded="String(visible)" @click="toggle" @keydown.enter.prevent="toggle"
            @keydown.space.prevent="toggle">
            <button type="button" class="btn-unstyled tab-btn" :aria-label="visible ? 'Collapse (alt)' : 'Expand (alt)'"
                @click.stop="toggle2" @keydown.enter.stop.prevent="toggle2" @keydown.space.stop.prevent="toggle2">
                <span aria-hidden="true" class="icon icon-collapse-right" />
            </button>
        </div>

        <aside id="nav-drawer" class="drawer" :class="{ 'is-open': visible, 'is-peek': peekMode }"
            aria-label="Navigation drawer">
            <header class="header">
                <span class="title">Admin Burke</span>
                <div class="controls">
                    <button type="button" class="btn-unstyled ctrl-btn" @click="logout" aria-label="Log out">
                        <span aria-hidden="true" class="icon icon-logout" />
                    </button>
                    <button type="button" class="btn-unstyled ctrl-btn" aria-label="Close drawer"
                        @click="() => { visible = false; peekMode = false; detachOutsideHandlers() }">
                        <span aria-hidden="true" class="icon icon-collapse-left" />
                    </button>
                </div>
            </header>

            <div class="scroll" :class="{ 'peek-padding': peekMode }">
                <Tree :value="nodes" :loading="loading" v-model:expandedKeys="expandedKeys" @node-select="onNodeSelect"
                    v-model:selectionKeys="selectionKeys" selectionMode="single" :pt="{
                        root: { class: 'tree-root' },
                        nodeContent: { class: 'tree-node' },
                        nodeToggleButton: { class: 'tree-toggle-btn' },
                        nodeToggleIcon: { class: 'tree-toggle-ico' },
                        nodeChildren: { class: 'tree-children' },
                        loadingIcon: { class: 'tree-loading' }
                    }">
                    <template #default="{ node }">
                        <span class="node-inner">
                            <span :class="['icon', 'sm-icon', node.icon]" aria-hidden="true" />
                            <span class="node-text" :class="{ 'is-italic': node.data?.italic }">
                                {{ node.label }}
                            </span>
                        </span>
                    </template>

                </Tree>
            </div>
        </aside>
    </div>
</template>

<style scoped>
.btn-unstyled {
    background: none;
    border: 0;
    padding: 0;
    margin: 0;
    font: inherit;
    color: inherit;
}

.btn-unstyled:focus {
    outline: none;
}

.tab {
    position: fixed;
    top: 23px;
    bottom: 10px;
    left: 0;
    z-index: var(--z-navtab);
    display: grid;
    place-items: center;
    width: 22px;
    background: #3d4245;
    cursor: pointer;
    transition: opacity 150ms linear;
}


.tab:focus {
    outline: none;
}

.tab-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    color: #a1a1aa;
}

.tab-btn:hover {
    color: #fff;
}

.tab-btn:active {
    color: #d4d4d8;
}

.drawer {
    position: fixed;
    top: 23px;
    bottom: 10px;
    left: 0;
    width: 300px;
    background: #3d4245;
    color: #4d69a0;
    border-radius: 8px;
    transform: translateX(-110%);
    transition: transform 150ms ease-out, opacity 150ms ease-out;
    display: flex;
    flex-direction: column;
    min-height: 0;
    max-height: calc(100vh - 33px);
    z-index: var(--z-drawer);
}

.drawer.is-open {
    transform: translateX(0);
}

.drawer.is-peek {
    left: 22px;
}

.header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(0, 0, 0, 0.08);
}

.title {
    font-weight: 600;
    font-size: 12px;
    color: #f4f4f5;
}

.controls {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 6px;
}

.ctrl-btn {
    width: 20px;
    height: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.ctrl-btn .icon {
    opacity: 0.8;
    transition: opacity 120ms linear, filter 120ms linear, transform 120ms linear;
}

.ctrl-btn:hover .icon {
    opacity: 1;
    filter: brightness(1.1);
}

.ctrl-btn:active .icon {
    filter: brightness(1.1);
    transform: translateY(0.5px);
}

.scroll {
    flex: 1;
    min-height: 0;
    overflow-x: auto;
    overflow-y: auto;
    background: #1f1f1f;
    color: #e4e4e7;
}

.peek-padding {
    padding-left: 8px;
}

.icon {
    display: inline-block;
    background-position: center;
    background-repeat: no-repeat;
    background-size: contain;
}

.icon-collapse-right {
    width: 14px;
    height: 14px;
    background-image: url('/src/assets/collapse-right.svg');
}

.icon-collapse-left {
    width: 14px;
    height: 14px;
    background-image: url('/src/assets/collapse-left.svg');
}

.icon-logout {
    width: 16px;
    height: 16px;
    background-image: url('/src/assets/logout.svg');
}

.icon-app-management {
    background-image: url('/src/assets/gear.svg');
}

.icon-collection-color {
    background-image: url('/src/assets/collection-color.svg');
}

.icon-collection {
    background-image: url('/src/assets/collection.svg');
}

.icon-stig-library {
    background-image: url('/src/assets/library.svg');
}

.icon-add {
    background-color: var(--icon-color, #ffffff);
    -webkit-mask: url('/src/assets/icons8-add-16.png') no-repeat center / contain;
    mask: url('/src/assets/icons8-add-16.png') no-repeat center / contain;
}

:deep(.tree-root) {
    padding: 0;
    --z-navtab: 900;
    --z-drawer: 1100;
    min-width: max-content;
    height: 100%;
    width: 100%;
}

:deep(.tree-node) {
    display: flex;
    width: 100%;
    align-items: center;
    min-width: 0;
    line-height: 1.3;
    border-radius: 3px;
    padding: 4px 0px 2px 0px;
}

:deep(.tree-toggle-btn) {
    display: inline-grid;
    place-items: center;
    width: 16px;
    height: 16px;
    padding: 0;
    background: transparent;
    border: 0;
    border-radius: 5px;
}

:deep(.tree-toggle-btn:focus) {
    outline: none;
}

:deep(.tree-toggle-ico) {
    width: 12px;
    height: 12px;
    color: #b6b3b3d2;
}


:deep(.tree-icon) {
    width: 14px;
    height: 14px;
    margin-right: 6px;
    opacity: 0.8;
}

:deep(.tree-label) {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

:deep(.tree-children) {
    font-size: 13px;
    padding-left: 20px;
    overflow: hidden;
    transform-origin: top left;
    animation: treeFadeSlideIn 1000ms cubic-bezier(.4, .8, .2, 1) both;
}

@keyframes treeFadeSlideIn {
    from {
        opacity: 0.1;
        transform: translateY(-6px) scaleY(.9);
    }

    to {
        opacity: 1;
        transform: translateY(0) scaleY(1);
    }
}

:deep(.tree-loading) {
    animation: spin 1s linear infinite;
}

.node-inner {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    gap: 6px;
}

.node-text {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.is-italic {
    font-style: italic;
}

.sm-icon {
    width: 14px;
    height: 14px;
    display: inline-block;
    margin-right: 6px;
    border-radius: 2px;
}

@keyframes spin {
    from {
        transform: rotate(0);
    }

    to {
        transform: rotate(360deg);
    }
}
</style>
