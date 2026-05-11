<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <h1>My Boards</h1>
      <div class="header-actions">
        <span class="user-name">{{ authStore.user?.username }}</span>
        <button class="btn btn-outline" @click="handleLogout">Logout</button>
      </div>
    </header>

    <main class="dashboard-main">
      <div v-if="boardStore.loading" class="state-msg">Loading boards…</div>
      <div v-else>
        <div class="boards-grid">
          <div
            v-for="board in boardStore.boards"
            :key="board.ID"
            class="board-card"
            @click="openBoard(board.ID)"
          >
            <div class="board-card-body">
              <template v-if="renamingId === board.ID">
                <input
                  v-model="renameValue"
                  class="rename-input"
                  @click.stop
                  @keyup.enter="submitRename(board.ID)"
                  @keyup.escape="renamingId = null"
                  @blur="submitRename(board.ID)"
                  autofocus
                />
              </template>
              <template v-else>
                <h2 class="board-name">{{ board.Name }}</h2>
              </template>
            </div>
            <div class="board-card-actions" @click.stop>
              <button class="icon-btn" title="Rename" @click="startRename(board)">✏️</button>
              <button class="icon-btn danger" title="Delete" @click="confirmDelete(board.ID)">🗑️</button>
            </div>
          </div>

          <div class="board-card new-board-card" @click="showNewForm = true" v-if="!showNewForm">
            <span class="plus-icon">+</span>
            <span>New Board</span>
          </div>

          <div class="board-card new-board-form" v-if="showNewForm" @click.stop>
            <input
              v-model="newBoardName"
              placeholder="Board name"
              class="new-board-input"
              @keyup.enter="createBoard"
              @keyup.escape="cancelNew"
              autofocus
            />
            <div class="form-actions">
              <button class="btn btn-primary btn-sm" @click="createBoard">Create</button>
              <button class="btn btn-ghost btn-sm" @click="cancelNew">Cancel</button>
            </div>
          </div>
        </div>

        <p v-if="!boardStore.boards.length && !showNewForm" class="empty-state">
          No boards yet. Click <strong>+ New Board</strong> to get started.
        </p>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBoardStore } from '../stores/board'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const boardStore = useBoardStore()
const authStore = useAuthStore()

const showNewForm = ref(false)
const newBoardName = ref('')
const renamingId = ref(null)
const renameValue = ref('')

onMounted(() => boardStore.fetchBoards())

function openBoard(id) {
  router.push(`/boards/${id}`)
}

async function createBoard() {
  if (!newBoardName.value.trim()) return
  const board = await boardStore.addBoard(newBoardName.value.trim())
  newBoardName.value = ''
  showNewForm.value = false
  router.push(`/boards/${board.ID}`)
}

function cancelNew() {
  newBoardName.value = ''
  showNewForm.value = false
}

function startRename(board) {
  renamingId.value = board.ID
  renameValue.value = board.Name
}

async function submitRename(id) {
  if (renameValue.value.trim()) {
    await boardStore.renameBoard(id, renameValue.value.trim())
  }
  renamingId.value = null
}

async function confirmDelete(id) {
  if (confirm('Delete this board and all its cards?')) {
    await boardStore.removeBoard(id)
  }
}

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f8fafc;
}

.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 32px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}

.dashboard-header h1 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name { color: #64748b; font-size: 0.9rem; }

.dashboard-main {
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
}

.boards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.board-card {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 20px;
  cursor: pointer;
  transition: box-shadow 0.15s, transform 0.15s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 110px;
}

.board-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}

.board-card-body { flex: 1; }

.board-name {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 8px;
  word-break: break-word;
}

.board-card-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  margin-top: 8px;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 4px;
  border-radius: 4px;
  opacity: 0.6;
  transition: opacity 0.15s;
}
.icon-btn:hover { opacity: 1; }
.icon-btn.danger:hover { color: #ef4444; }

.new-board-card {
  border: 2px dashed #cbd5e1;
  background: transparent;
  box-shadow: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #94a3b8;
  font-size: 0.9rem;
  font-weight: 500;
}
.new-board-card:hover { border-color: #94a3b8; color: #64748b; box-shadow: none; transform: none; }
.plus-icon { font-size: 1.5rem; line-height: 1; }

.new-board-form { cursor: default; display: flex; flex-direction: column; gap: 10px; }

.new-board-input,
.rename-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.95rem;
  outline: none;
  box-sizing: border-box;
}
.new-board-input:focus,
.rename-input:focus { border-color: #6366f1; }

.form-actions { display: flex; gap: 6px; }

.empty-state { color: #94a3b8; text-align: center; margin-top: 48px; }
.state-msg { color: #94a3b8; text-align: center; margin-top: 64px; }

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: background 0.15s;
}
.btn-sm { padding: 6px 12px; font-size: 0.85rem; }
.btn-primary { background: #6366f1; color: #fff; }
.btn-primary:hover { background: #4f46e5; }
.btn-outline { background: transparent; border: 1px solid #e2e8f0; color: #374151; }
.btn-outline:hover { background: #f1f5f9; }
.btn-ghost { background: transparent; color: #64748b; }
.btn-ghost:hover { background: #f1f5f9; }
</style>
