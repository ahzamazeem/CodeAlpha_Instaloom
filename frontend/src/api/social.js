import api from './axios'

export function idOf(record) {
  return typeof record === 'string' ? record : record?._id || record?.id || ''
}

export async function getPosts() {
  const { data } = await api.get('/posts')
  return data.posts || []
}

export async function getPost(id) {
  const { data } = await api.get('/posts/' + id)
  return data.post
}
export async function getSavedPosts() {
  const { data } = await api.get('/users/me/saved')
  return data.posts || []
}
export async function toggleSave(id) {
  const { data } = await api.put('/users/me/saved/' + id)
  return data.saved
}
export async function updateProfile(values) {
  const body = new FormData()
  for (const [key, value] of Object.entries(values)) if (value !== null && value !== undefined) body.append(key, value)
  const { data } = await api.patch('/users/me', body, { timeout: 60000 })
  return data.user
}
export async function getActivity() {
  const { data } = await api.get('/users/me/activity')
  return data.activity || []
}

export async function createPost({ content, image }) {
  const body = new FormData()
  body.append('content', content)
  if (image) body.append('image', image)
  const { data } = await api.post('/posts', body, { timeout: 60000 })
  return data.post
}

export async function toggleLike(postId) {
  const { data } = await api.put('/posts/' + postId + '/like')
  return data.post
}

export async function addComment(postId, text) {
  const { data } = await api.post('/posts/' + postId + '/comment', { text })
  return data.post
}

export async function removePost(postId) {
  await api.delete('/posts/' + postId)
}

export async function getUsers() {
  const { data } = await api.get('/users')
  return data.users || []
}

export async function getProfile(userId) {
  const { data } = await api.get('/users/' + userId)
  return data
}

export async function toggleFollow(targetId) {
  const { data } = await api.put('/users/' + targetId + '/follow')
  return data.following
}

export async function getAdminData() {
  const [stats, users, posts] = await Promise.all([
    api.get('/admin/stats'),
    api.get('/admin/users'),
    api.get('/admin/posts'),
  ])
  return { stats: stats.data, users: users.data.users || [], posts: posts.data.posts || [] }
}

