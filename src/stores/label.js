import { defineStore } from 'pinia'
import { labelAPI } from '../api/label'
import { useBoardStore } from './board'

export const useLabelStore = defineStore('label', {
  state: () => ({
    labels: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchLabels(boardId) {
      const { data } = await labelAPI.list(boardId)
      this.labels = data || []
    },

    async addLabel(boardId, data) {
      const { data: label } = await labelAPI.create(boardId, data)
      this.labels.push(label)
      return label
    },

    async editLabel(id, data) {
      await labelAPI.update(id, data)
      const label = this.labels.find((l) => l.ID === id)
      if (label) Object.assign(label, data)
    },

    async removeLabel(id) {
      await labelAPI.delete(id)
      this.labels = this.labels.filter((l) => l.ID !== id)
      const boardStore = useBoardStore()
      if (boardStore.currentBoard?.Cards) {
        boardStore.currentBoard.Cards.forEach((card) => {
          if (card.Labels) card.Labels = card.Labels.filter((l) => l.ID !== id)
        })
      }
    },

    async attachToCard(cardId, labelId) {
      await labelAPI.attach(cardId, labelId)
      const boardStore = useBoardStore()
      const card = boardStore.currentBoard?.Cards?.find((c) => c.ID === cardId)
      const label = this.labels.find((l) => l.ID === labelId)
      if (card && label) {
        if (!card.Labels) card.Labels = []
        if (!card.Labels.find((l) => l.ID === labelId)) card.Labels.push(label)
      }
    },

    async detachFromCard(cardId, labelId) {
      await labelAPI.detach(cardId, labelId)
      const boardStore = useBoardStore()
      const card = boardStore.currentBoard?.Cards?.find((c) => c.ID === cardId)
      if (card?.Labels) card.Labels = card.Labels.filter((l) => l.ID !== labelId)
    },
  },
})
