import { defineStore } from 'pinia'
import { cardAPI } from '../api/card'
import { subCardAPI } from '../api/subcard'
import { useBoardStore } from './board'

export const useCardStore = defineStore('card', {
  actions: {
    _boardId() {
      return useBoardStore().currentBoard?.ID
    },

    async addCard(boardId, data) {
      await cardAPI.create(boardId, data)
      await useBoardStore().refreshBoard(boardId)
    },

    async editCard(id, data) {
      const { data: updated } = await cardAPI.update(id, data)
      await useBoardStore().refreshBoard(this._boardId())
      return updated
    },

    async moveCard(id, column, position) {
      await cardAPI.move(id, column, position)
      await useBoardStore().refreshBoard(this._boardId())
    },

    async removeCard(id) {
      await cardAPI.delete(id)
      await useBoardStore().refreshBoard(this._boardId())
    },

    async addSubCard(cardId, title) {
      const { data: sub } = await subCardAPI.create(cardId, { title })
      await useBoardStore().refreshBoard(this._boardId())
      return sub
    },

    async toggleSubCard(cardId, subId, completed) {
      const { data: sub } = await subCardAPI.update(subId, { completed })
      await useBoardStore().refreshBoard(this._boardId())
      return sub
    },

    async removeSubCard(cardId, subId) {
      await subCardAPI.delete(subId)
      await useBoardStore().refreshBoard(this._boardId())
    },
  },
})
