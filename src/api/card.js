import client from './client'

export const cardAPI = {
  create: (boardId, data) => client.post(`/boards/${boardId}/cards`, data),
  update: (id, data) => client.patch(`/cards/${id}`, data),
  move: (id, column, position) => client.patch(`/cards/${id}/move`, { column, position }),
  delete: (id) => client.delete(`/cards/${id}`),
}
