<template>
  <div class="board-page">
    <header class="board-header">
      <button class="back-btn" @click="router.push('/dashboard')">← Boards</button>
      <h1 class="board-title">{{ currentBoard?.Name }}</h1>
      <div class="header-actions">
        <button class="header-btn" @click="showFilter = !showFilter">
          {{ showFilter ? 'Hide filter' : 'Filter' }}
        </button>
        <button class="header-btn" @click="showLabels = !showLabels">Labels</button>
      </div>
    </header>

    <FilterBar
      v-if="showFilter"
      :labels="labelStore.labels"
      @update:filters="filters = $event"
    />

    <div v-if="loading" class="state-msg">Loading board…</div>

    <div v-else-if="currentBoard" class="board-columns">
      <KanbanColumn
        v-for="col in columns"
        :key="col.key"
        :column-key="col.key"
        :column-name="col.name"
        :cards="cardsByColumn[col.key] ?? []"
        :board-id="boardId"
        @open-detail="openCard"
      />
    </div>

    <CardModal
      v-if="selectedCard"
      :card="selectedCard"
      :board-id="boardId"
      @close="selectedCard = null"
      @deleted="selectedCard = null"
    />

    <LabelManager
      v-if="showLabels"
      :board-id="boardId"
      @close="showLabels = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useBoardStore } from '../stores/board'
import { useLabelStore } from '../stores/label'
import KanbanColumn from '../components/KanbanColumn.vue'
import CardModal from '../components/CardModal.vue'
import LabelManager from '../components/LabelManager.vue'
import FilterBar from '../components/FilterBar.vue'

const route = useRoute()
const router = useRouter()
const boardStore = useBoardStore()
const labelStore = useLabelStore()
const { currentBoard, loading } = storeToRefs(boardStore)

const boardId = route.params.id
const selectedCard = ref(null)
const showLabels = ref(false)
const showFilter = ref(false)
const filters = ref({ keyword: '', priorities: [], labels: [] })

const columns = [
  { key: 'backlog', name: 'Backlog' },
  { key: 'todo', name: 'To Do' },
  { key: 'inprogress', name: 'In Progress' },
  { key: 'done', name: 'Done' },
]

onMounted(async () => {
  await boardStore.fetchBoard(boardId)
  await labelStore.fetchLabels(boardId)
})

const cardsByColumn = computed(() => {
  const all = currentBoard.value?.Cards || []
  const map = {}
  for (const col of columns) {
    map[col.key] = all
      .filter((c) => c.Column === col.key)
      .filter((c) => {
        const kw = filters.value.keyword
        if (kw && !c.Title?.toLowerCase().includes(kw) && !c.Description?.toLowerCase().includes(kw)) return false
        if (filters.value.priorities.length && !filters.value.priorities.includes(c.Priority)) return false
        if (filters.value.labels.length) {
          const cardLabelIds = (c.Labels || []).map((l) => l.ID)
          if (!filters.value.labels.every((id) => cardLabelIds.includes(id))) return false
        }
        return true
      })
      .sort((a, b) => a.Position - b.Position)
  }
  return map
})

function openCard(card) {
  selectedCard.value = card
}

// Keep selectedCard in sync with the refreshed board data
watch(currentBoard, (board) => {
  if (selectedCard.value && board?.Cards) {
    selectedCard.value = board.Cards.find((c) => c.ID === selectedCard.value.ID) ?? null
  }
})
</script>

<style scoped>
.board-page {
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

.board-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 24px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}

.back-btn {
  background: none;
  border: none;
  color: #6366f1;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0;
}
.back-btn:hover { text-decoration: underline; }

.board-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  flex: 1;
}

.header-actions { display: flex; gap: 8px; }

.header-btn {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 6px 14px;
  font-size: 0.85rem;
  cursor: pointer;
  color: #475569;
  font-weight: 500;
}
.header-btn:hover { background: #e2e8f0; }

.board-columns {
  display: flex;
  gap: 16px;
  padding: 24px;
  overflow-x: auto;
  flex: 1;
  align-items: flex-start;
}

.state-msg { color: #94a3b8; text-align: center; margin-top: 64px; }
</style>
