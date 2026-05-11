import client from './client'

export const boardAPI = {
  list: () => client.get('/boards'),
  create: (name) => client.post('/boards', { name }),
  get: (id) => client.get(`/boards/${id}`),
  update: (id, name) => client.patch(`/boards/${id}`, { name }),
  delete: (id) => client.delete(`/boards/${id}`),
}
