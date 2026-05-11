import client from './client'

export const subCardAPI = {
  create: (cardId, data) => client.post(`/cards/${cardId}/subcards`, data),
  update: (id, data) => client.patch(`/subcards/${id}`, data),
  delete: (id) => client.delete(`/subcards/${id}`),
}
