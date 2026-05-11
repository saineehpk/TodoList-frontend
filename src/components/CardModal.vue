<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="$emit('close')">
      <div class="modal-panel" @keydown.escape="$emit('close')">
        <button class="modal-close" @click="$emit('close')">✕</button>

        <div class="modal-body">
          <input
            v-model="form.Title"
            class="title-input"
            placeholder="Card title"
            @blur="save('title')"
          />

          <label class="field-label">Description</label>
          <textarea
            v-model="form.Description"
            class="desc-input"
            placeholder="Add a description…"
            rows="4"
            @blur="save('description')"
          ></textarea>

          <div class="fields-row">
            <div class="field-group">
              <label class="field-label">Priority</label>
              <select v-model="form.Priority" class="field-select" @change="save('priority')">
                <option value="">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label">Due date</label>
              <input
                type="date"
                v-model="form.DueDate"
                class="field-select"
                @change="save('dueDate')"
              />
            </div>
          </div>

          <div class="field-group">
            <label class="field-label">Labels</label>
            <div class="attached-labels">
              <span
                v-for="label in attachedLabels"
                :key="label.ID"
                class="label-chip"
                :style="{ background: label.Color + '22', color: label.Color, borderColor: label.Color + '55' }"
              >
                {{ label.Name }}
                <button class="label-remove" @click="detach(label.ID)">✕</button>
              </span>
              <div class="label-picker-wrap">
                <button class="add-label-btn" @click="showPicker = !showPicker">+ Label</button>
                <div v-if="showPicker" class="label-picker">
                  <div
                    v-for="label in availableLabels"
                    :key="label.ID"
                    class="picker-item"
                    @click="attach(label.ID)"
                  >
                    <span class="picker-swatch" :style="{ background: label.Color }"></span>
                    {{ label.Name }}
                    <span v-if="isAttached(label.ID)" class="picker-check">✓</span>
                  </div>
                  <p v-if="!availableLabels.length" class="picker-empty">No labels yet.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <template v-if="confirmingDelete">
            <span class="delete-confirm-text">Delete this card?</span>
            <button class="btn btn-danger" @click="deleteCard">Yes, delete</button>
            <button class="btn btn-ghost" @click="confirmingDelete = false">Cancel</button>
          </template>
          <button v-else class="btn btn-danger-outline" @click="confirmingDelete = true">Delete card</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCardStore } from '../stores/card'
import { useLabelStore } from '../stores/label'

const props = defineProps({ card: Object, boardId: [String, Number] })
const emit = defineEmits(['close', 'deleted'])

const cardStore = useCardStore()
const labelStore = useLabelStore()

const form = ref({
  Title: props.card.Title,
  Description: props.card.Description || '',
  Priority: props.card.Priority || '',
  DueDate: props.card.DueDate ? props.card.DueDate.split('T')[0] : '',
})

const showPicker = ref(false)
const confirmingDelete = ref(false)

const attachedLabels = computed(() => props.card.Labels || [])
const availableLabels = computed(() => labelStore.labels)

function isAttached(labelId) {
  return attachedLabels.value.some((l) => l.ID === labelId)
}

async function save(field) {
  const data = {}
  if (field === 'title') data.title = form.value.Title
  if (field === 'description') data.description = form.value.Description
  if (field === 'priority') data.priority = form.value.Priority
  if (field === 'dueDate') data.dueDate = form.value.DueDate || null
  await cardStore.editCard(props.card.ID, data)
}

async function attach(labelId) {
  if (isAttached(labelId)) return
  await labelStore.attachToCard(props.card.ID, labelId)
}

async function detach(labelId) {
  await labelStore.detachFromCard(props.card.ID, labelId)
}

async function deleteCard() {
  await cardStore.removeCard(props.card.ID)
  emit('deleted')
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-panel {
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 580px;
  max-height: 85vh;
  overflow-y: auto;
  padding: 28px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  color: #94a3b8;
}
.modal-close:hover { color: #334155; }

.modal-body { display: flex; flex-direction: column; gap: 16px; }

.title-input {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  border: none;
  border-bottom: 2px solid #e2e8f0;
  padding: 4px 0;
  width: 100%;
  outline: none;
}
.title-input:focus { border-bottom-color: #6366f1; }

.field-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.desc-input {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 0.9rem;
  resize: vertical;
  outline: none;
  box-sizing: border-box;
  font-family: inherit;
  color: #334155;
}
.desc-input:focus { border-color: #6366f1; }

.fields-row { display: flex; gap: 16px; }
.field-group { flex: 1; display: flex; flex-direction: column; }

.field-select {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 7px 10px;
  font-size: 0.9rem;
  outline: none;
  color: #334155;
}
.field-select:focus { border-color: #6366f1; }

.attached-labels {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.label-chip {
  font-size: 0.75rem;
  padding: 3px 8px;
  border-radius: 12px;
  border: 1px solid;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.label-remove {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.65rem;
  color: inherit;
  padding: 0;
  opacity: 0.7;
}
.label-remove:hover { opacity: 1; }

.label-picker-wrap { position: relative; }

.add-label-btn {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 0.8rem;
  cursor: pointer;
  color: #475569;
}
.add-label-btn:hover { background: #e2e8f0; }

.label-picker {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  min-width: 180px;
  z-index: 10;
  padding: 6px 0;
}

.picker-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #334155;
}
.picker-item:hover { background: #f8fafc; }

.picker-swatch {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.picker-check { margin-left: auto; color: #6366f1; font-weight: 700; }
.picker-empty { padding: 8px 14px; font-size: 0.8rem; color: #94a3b8; margin: 0; }

.modal-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f1f5f9;
}

.delete-confirm-text { font-size: 0.9rem; color: #374151; margin-right: 4px; }

.btn {
  padding: 7px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
}
.btn-danger { background: #ef4444; color: #fff; }
.btn-danger:hover { background: #dc2626; }
.btn-danger-outline { background: transparent; border: 1px solid #fca5a5; color: #ef4444; }
.btn-danger-outline:hover { background: #fef2f2; }
.btn-ghost { background: transparent; color: #64748b; }
.btn-ghost:hover { background: #f1f5f9; }
</style>
