import { defineStore } from 'pinia'
import { cardAPI } from '../api/card'
import { useBoardStore } from './board'

export const useCardStore = defineStore('card', {
  state: () => ({
    loading: false,
    error: null,
  }),

  actions: {
    async addCard(boardId, data) {
      const { data: card } = await cardAPI.create(boardId, data)
      const boardStore = useBoardStore()
      if (boardStore.currentBoard) {
        if (!boardStore.currentBoard.Cards) boardStore.currentBoard.Cards = []
        boardStore.currentBoard.Cards.push(card)
      }
      return card
    },

    async editCard(id, data) {
      const { data: updated } = await cardAPI.update(id, data)
      const boardStore = useBoardStore()
      if (boardStore.currentBoard?.Cards) {
        const idx = boardStore.currentBoard.Cards.findIndex((c) => c.ID === id)
        if (idx !== -1) boardStore.currentBoard.Cards[idx] = updated
      }
      return updated
    },

    async moveCard(id, column, position) {
      await cardAPI.move(id, column, position)
    },

    async removeCard(id) {
      await cardAPI.delete(id)
      const boardStore = useBoardStore()
      if (boardStore.currentBoard?.Cards) {
        boardStore.currentBoard.Cards = boardStore.currentBoard.Cards.filter((c) => c.ID !== id)
      }
    },
  },
})
