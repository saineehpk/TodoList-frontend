import client from './client'

export const labelAPI = {
  list: (boardId) => client.get(`/boards/${boardId}/labels`),
  create: (boardId, data) => client.post(`/boards/${boardId}/labels`, data),
  update: (id, data) => client.patch(`/labels/${id}`, data),
  delete: (id) => client.delete(`/labels/${id}`),
  attach: (cardId, labelId) => client.post(`/cards/${cardId}/labels/${labelId}`),
  detach: (cardId, labelId) => client.delete(`/cards/${cardId}/labels/${labelId}`),
}
