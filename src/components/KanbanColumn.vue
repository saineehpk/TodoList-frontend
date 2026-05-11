<template>
  <div class="kanban-column" :data-column="columnKey">
    <div class="column-header">
      <span class="column-name">{{ columnName }}</span>
      <span class="column-count">{{ cards.length }}</span>
    </div>

    <draggable
      :list="localCards"
      group="cards"
      item-key="ID"
      ghost-class="card-ghost"
      @end="onDragEnd"
      class="cards-list"
    >
      <template #item="{ element }">
        <KanbanCard :card="element" @open-detail="$emit('open-detail', element)" />
      </template>
    </draggable>

    <div class="add-card-area">
      <template v-if="addingCard">
        <input
          v-model="newTitle"
          class="add-card-input"
          placeholder="Card title…"
          @keyup.enter="submitCard"
          @keyup.escape="cancelAdd"
          autofocus
        />
        <div class="add-card-actions">
          <button class="btn-add" @click="submitCard">Add</button>
          <button class="btn-cancel" @click="cancelAdd">✕</button>
        </div>
      </template>
      <button v-else class="add-card-btn" @click="addingCard = true">+ Add card</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { VueDraggableNext as draggable } from 'vue-draggable-next'
import KanbanCard from './KanbanCard.vue'
import { useCardStore } from '../stores/card'

const props = defineProps({
  columnKey: String,
  columnName: String,
  cards: Array,
  boardId: [String, Number],
})
const emit = defineEmits(['open-detail'])
const cardStore = useCardStore()

const localCards = ref([...props.cards])
watch(() => props.cards, (val) => { localCards.value = [...val] })

const addingCard = ref(false)
const newTitle = ref('')

async function submitCard() {
  if (!newTitle.value.trim()) return
  await cardStore.addCard(props.boardId, { title: newTitle.value.trim(), column: props.columnKey })
  await nextTick()
  localCards.value = [...props.cards]
  newTitle.value = ''
  addingCard.value = false
}

function cancelAdd() {
  newTitle.value = ''
  addingCard.value = false
}

async function onDragEnd(evt) {
  const card = localCards.value[evt.newIndex]
  if (!card) return
  const toEl = evt.to
  const newColumn = toEl.closest('[data-column]')?.dataset.column || props.columnKey
  await cardStore.moveCard(card.ID, newColumn, evt.newIndex)
}
</script>

<style scoped>
.kanban-column {
  background: #f1f5f9;
  border-radius: 10px;
  padding: 12px;
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 130px);
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.column-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.column-count {
  background: #e2e8f0;
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 10px;
}

.cards-list {
  flex: 1;
  overflow-y: auto;
  min-height: 40px;
}

.add-card-area { margin-top: 8px; }

.add-card-btn {
  width: 100%;
  background: none;
  border: none;
  color: #64748b;
  font-size: 0.85rem;
  text-align: left;
  padding: 6px 4px;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s;
}
.add-card-btn:hover { background: #e2e8f0; color: #334155; }

.add-card-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  box-sizing: border-box;
  background: #fff;
}
.add-card-input:focus { border-color: #6366f1; }

.add-card-actions {
  display: flex;
  gap: 6px;
  margin-top: 6px;
}

.btn-add {
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 5px 14px;
  font-size: 0.85rem;
  cursor: pointer;
}
.btn-add:hover { background: #4f46e5; }

.btn-cancel {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1rem;
  padding: 5px;
}
.btn-cancel:hover { color: #475569; }
</style>
