import { defineStore } from 'pinia'
import { boardAPI } from '../api/board'

export const useBoardStore = defineStore('board', {
  state: () => ({
    boards: [],
    currentBoard: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchBoards() {
      this.loading = true
      this.error = null
      try {
        const { data } = await boardAPI.list()
        this.boards = data || []
      } catch (e) {
        this.error = e.response?.data?.error || 'Failed to load boards'
      } finally {
        this.loading = false
      }
    },

    async fetchBoard(id) {
      this.loading = true
      this.error = null
      try {
        const { data } = await boardAPI.get(id)
        this.currentBoard = data
      } catch (e) {
        this.error = e.response?.data?.error || 'Failed to load board'
      } finally {
        this.loading = false
      }
    },

    async refreshBoard(id) {
      try {
        const { data } = await boardAPI.get(id)
        this.currentBoard = data
      } catch (e) {
        // silent
      }
    },

    async addBoard(name) {
      const { data } = await boardAPI.create(name)
      this.boards.unshift(data)
      return data
    },

    async renameBoard(id, name) {
      await boardAPI.update(id, name)
      const board = this.boards.find((b) => b.ID === id)
      if (board) board.Name = name
      if (this.currentBoard?.ID === id) this.currentBoard.Name = name
    },

    async removeBoard(id) {
      await boardAPI.delete(id)
      this.boards = this.boards.filter((b) => b.ID !== id)
      if (this.currentBoard?.ID === id) this.currentBoard = null
    },
  },
})
