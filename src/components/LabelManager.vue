<template>
  <div class="label-manager-backdrop" @click.self="$emit('close')">
    <div class="label-manager">
      <div class="lm-header">
        <h3>Labels</h3>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="label-list">
        <div v-for="label in labelStore.labels" :key="label.ID" class="label-row">
          <span class="lm-swatch" :style="{ background: label.Color }"></span>
          <template v-if="editingId === label.ID">
            <input v-model="editName" class="lm-input" @keyup.enter="submitEdit(label.ID)" @keyup.escape="editingId = null" />
            <div class="color-palette">
              <span
                v-for="color in palette"
                :key="color"
                class="palette-dot"
                :style="{ background: color }"
                :class="{ active: editColor === color }"
                @click="editColor = color"
              ></span>
            </div>
            <button class="lm-btn save" @click="submitEdit(label.ID)">Save</button>
          </template>
          <template v-else>
            <span class="label-name">{{ label.Name }}</span>
            <button class="lm-icon-btn" @click="startEdit(label)">✏️</button>
            <button class="lm-icon-btn danger" @click="removeLabel(label.ID)">🗑️</button>
          </template>
        </div>
        <p v-if="!labelStore.labels.length" class="lm-empty">No labels yet.</p>
      </div>

      <div class="lm-new">
        <input v-model="newName" class="lm-input" placeholder="Label name" @keyup.enter="createLabel" />
        <div class="color-palette">
          <span
            v-for="color in palette"
            :key="color"
            class="palette-dot"
            :style="{ background: color }"
            :class="{ active: newColor === color }"
            @click="newColor = color"
          ></span>
        </div>
        <button class="lm-btn primary" @click="createLabel">Add label</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLabelStore } from '../stores/label'

const props = defineProps({ boardId: [String, Number] })
defineEmits(['close'])

const labelStore = useLabelStore()

const palette = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#8b5cf6','#ec4899','#6b7280']

const newName = ref('')
const newColor = ref(palette[0])

const editingId = ref(null)
const editName = ref('')
const editColor = ref('')

function startEdit(label) {
  editingId.value = label.ID
  editName.value = label.Name
  editColor.value = label.Color
}

async function submitEdit(id) {
  if (!editName.value.trim()) return
  await labelStore.editLabel(id, { name: editName.value.trim(), color: editColor.value })
  editingId.value = null
}

async function createLabel() {
  if (!newName.value.trim()) return
  await labelStore.addLabel(props.boardId, { name: newName.value.trim(), color: newColor.value })
  newName.value = ''
  newColor.value = palette[0]
}

async function removeLabel(id) {
  if (confirm('Delete this label and remove it from all cards?')) {
    await labelStore.removeLabel(id)
  }
}
</script>

<style scoped>
.label-manager-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: flex-end;
  z-index: 500;
}

.label-manager {
  background: #fff;
  width: 320px;
  height: 100%;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  padding: 24px;
  overflow-y: auto;
}

.lm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.lm-header h3 { margin: 0; font-size: 1rem; color: #1e293b; }

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #94a3b8;
  font-size: 1rem;
}
.close-btn:hover { color: #334155; }

.label-list { flex: 1; display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }

.label-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.lm-swatch {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
}

.label-name { flex: 1; font-size: 0.9rem; color: #334155; }

.lm-icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.85rem;
  opacity: 0.6;
}
.lm-icon-btn:hover { opacity: 1; }
.lm-icon-btn.danger:hover { color: #ef4444; }

.lm-input {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  min-width: 0;
}
.lm-input:focus { border-color: #6366f1; }

.color-palette {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  width: 100%;
}

.palette-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.1s;
}
.palette-dot.active { border-color: #1e293b; }

.lm-btn {
  padding: 6px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
}
.lm-btn.primary { background: #6366f1; color: #fff; }
.lm-btn.primary:hover { background: #4f46e5; }
.lm-btn.save { background: #22c55e; color: #fff; }
.lm-btn.save:hover { background: #16a34a; }

.lm-new {
  border-top: 1px solid #f1f5f9;
  padding-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lm-empty { color: #94a3b8; font-size: 0.85rem; }
</style>
