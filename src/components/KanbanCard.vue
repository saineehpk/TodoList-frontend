<template>
  <div class="kanban-card" @click="$emit('open-detail', card)">
    <div class="card-top">
      <span v-if="card.Priority" class="priority-dot" :style="{ background: priorityColor }"></span>
      <p class="card-title">{{ card.Title }}</p>
    </div>
    <p v-if="card.DueDate" class="card-due" :class="{ overdue: isOverdue }">
      {{ formattedDate }}
    </p>
    <div v-if="card.Labels?.length" class="card-labels">
      <span
        v-for="label in card.Labels"
        :key="label.ID"
        class="label-chip"
        :style="{ background: label.Color + '33', color: label.Color, borderColor: label.Color + '66' }"
      >{{ label.Name }}</span>
    </div>
    <div v-if="card.SubCards && card.SubCards.length" class="card-subtasks">
      <div class="card-subtasks-bar-wrap">
        <div
          class="card-subtasks-bar"
          :style="{ width: (card.SubCards.filter(s => s.Completed).length / card.SubCards.length * 100) + '%' }"
        ></div>
      </div>
      <span class="card-subtasks-text">
        {{ card.SubCards.filter(s => s.Completed).length }}/{{ card.SubCards.length }} subtasks
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ card: Object })
defineEmits(['open-detail'])

const priorityColors = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' }
const priorityColor = computed(() => priorityColors[props.card.Priority] || 'transparent')

const formattedDate = computed(() => {
  if (!props.card.DueDate) return ''
  return new Date(props.card.DueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
})

const isOverdue = computed(() => {
  if (!props.card.DueDate) return false
  return new Date(props.card.DueDate) < new Date()
})
</script>

<style scoped>
.kanban-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  padding: 12px;
  cursor: pointer;
  transition: box-shadow 0.15s;
  margin-bottom: 8px;
}
.kanban-card:hover { box-shadow: 0 3px 8px rgba(0, 0, 0, 0.12); }

.card-top {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 5px;
}

.card-title {
  font-size: 0.9rem;
  color: #1e293b;
  margin: 0;
  line-height: 1.4;
  word-break: break-word;
}

.card-due {
  font-size: 0.75rem;
  color: #64748b;
  margin: 6px 0 0;
}
.card-due.overdue { color: #ef4444; font-weight: 500; }

.card-labels {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.label-chip {
  font-size: 0.7rem;
  padding: 2px 7px;
  border-radius: 12px;
  border: 1px solid;
  font-weight: 500;
}

.card-subtasks { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
.card-subtasks-bar-wrap { flex: 1; height: 3px; background: #e2e8f0; border-radius: 2px; overflow: hidden; }
.card-subtasks-bar { height: 100%; background: #6366f1; border-radius: 2px; }
.card-subtasks-text { font-size: 0.7rem; color: #94a3b8; white-space: nowrap; }
</style>
