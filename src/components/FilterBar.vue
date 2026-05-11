<template>
  <div class="filter-bar">
    <input v-model="keyword" class="filter-input" placeholder="Search cards…" />

    <div class="filter-group">
      <button
        v-for="p in priorities"
        :key="p.value"
        class="filter-chip"
        :class="{ active: selectedPriorities.includes(p.value) }"
        :style="selectedPriorities.includes(p.value) ? { background: p.color, color: '#fff', borderColor: p.color } : {}"
        @click="togglePriority(p.value)"
      >{{ p.label }}</button>
    </div>

    <div class="filter-group">
      <button
        v-for="label in labels"
        :key="label.ID"
        class="filter-chip"
        :class="{ active: selectedLabels.includes(label.ID) }"
        :style="selectedLabels.includes(label.ID) ? { background: label.Color, color: '#fff', borderColor: label.Color } : {}"
        @click="toggleLabel(label.ID)"
      >{{ label.Name }}</button>
    </div>

    <button v-if="hasActiveFilters" class="clear-btn" @click="clearAll">Clear all</button>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({ labels: Array })
const emit = defineEmits(['update:filters'])

const priorities = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#ef4444' },
]

const keyword = ref('')
const selectedPriorities = ref([])
const selectedLabels = ref([])

const hasActiveFilters = computed(
  () => keyword.value || selectedPriorities.value.length || selectedLabels.value.length
)

function togglePriority(val) {
  const idx = selectedPriorities.value.indexOf(val)
  if (idx === -1) selectedPriorities.value.push(val)
  else selectedPriorities.value.splice(idx, 1)
}

function toggleLabel(id) {
  const idx = selectedLabels.value.indexOf(id)
  if (idx === -1) selectedLabels.value.push(id)
  else selectedLabels.value.splice(idx, 1)
}

function clearAll() {
  keyword.value = ''
  selectedPriorities.value = []
  selectedLabels.value = []
}

let debounceTimer = null
watch([keyword, selectedPriorities, selectedLabels], () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('update:filters', {
      keyword: keyword.value.trim().toLowerCase(),
      priorities: [...selectedPriorities.value],
      labels: [...selectedLabels.value],
    })
  }, 200)
}, { deep: true })
</script>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 24px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}

.filter-input {
  padding: 6px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.85rem;
  outline: none;
  width: 180px;
}
.filter-input:focus { border-color: #6366f1; }

.filter-group { display: flex; gap: 6px; }

.filter-chip {
  padding: 4px 12px;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  font-size: 0.8rem;
  cursor: pointer;
  color: #475569;
  font-weight: 500;
  transition: all 0.15s;
}
.filter-chip:hover { border-color: #94a3b8; }

.clear-btn {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 0.8rem;
  cursor: pointer;
  margin-left: auto;
  text-decoration: underline;
}
.clear-btn:hover { color: #475569; }
</style>
