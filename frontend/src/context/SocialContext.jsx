import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import * as social from '../api/social'
const SocialContext = createContext(null)
export function SocialProvider({ children }) {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [savedPosts, setSavedPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)
  const userId = social.idOf(user)
  useEffect(() => {
    let active = true
    setPosts([]); setUsers([]); setSavedPosts([]); setError('')
    if (!userId) {
      setLoading(true)
      Promise.all([social.getPosts(), social.getUsers()]).then(([feed, people]) => {
        if (active) { setPosts(feed); setUsers(people) }
      }).catch((err) => {
        if (active) setError(err.response?.data?.message || 'The community could not load right now.')
      }).finally(() => { if (active) setLoading(false) })
      return () => { active = false }
    }
    if (user?.role === 'admin') { setLoading(false); return () => { active = false } }
    setLoading(true)
    Promise.all([social.getPosts(), social.getUsers(), social.getSavedPosts()]).then(([feed, people, saved]) => {
      if (active) { setPosts(feed); setUsers(people); setSavedPosts(saved) }
    }).catch((err) => { if (active) setError(err.response?.data?.message || 'Your feed couldn’t load. Check your connection and try again.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [userId, user?.role, revision])
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer) }, [notice])
  const requireUser = () => { if (!user) { navigate('/login'); return false } return user.role !== 'admin' }
  const patch = (post) => {
    const replace = (items) => items.map((item) => social.idOf(item) === social.idOf(post) ? post : item)
    setPosts(replace); setSavedPosts(replace); return post
  }
  const like = async (id) => { if (requireUser()) return patch(await social.toggleLike(id)) }
  const comment = async (id, text) => { if (requireUser()) return patch(await social.addComment(id, text)) }
  const remove = async (id) => {
    if (!requireUser()) return
    await social.removePost(id)
    setPosts((items) => items.filter((item) => social.idOf(item) !== id))
    setSavedPosts((items) => items.filter((item) => social.idOf(item) !== id)); setNotice('Post deleted.')
  }
  const save = async (post) => {
    if (!requireUser()) return
    const saved = await social.toggleSave(social.idOf(post))
    setSavedPosts((items) => saved ? [post, ...items.filter((item) => social.idOf(item) !== social.idOf(post))] : items.filter((item) => social.idOf(item) !== social.idOf(post)))
    setNotice(saved ? 'Saved to your collection.' : 'Removed from saved posts.')
  }
  const publish = async (values) => {
    if (!requireUser()) return
    const post = await social.createPost(values)
    setPosts((items) => [post, ...items]); setNotice('Your moment is now live.'); return post
  }
  const follow = async (person) => {
    if (!requireUser()) return
    const id = social.idOf(person)
    const next = await social.toggleFollow(id)
    const following = (user.following || []).filter((entry) => social.idOf(entry) !== id)
    updateUser({ ...user, following: next ? [...following, id] : following })
    setNotice(next ? `You’re following @${person.username}.` : `Unfollowed @${person.username}.`); return next
  }
  const reload = useCallback(() => setRevision((value) => value + 1), [])
  const includePosts = useCallback((extra) => setPosts((current) => {
    const ids = new Set(current.map(social.idOf))
    return [...current, ...extra.filter((post) => !ids.has(social.idOf(post)))].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }), [])
  return <SocialContext.Provider value={{ posts, users, savedPosts, loading, error, like, comment, remove, save, publish, follow, reload, includePosts, notify: setNotice }}>{children}{notice && <div className="pc-toast" role="status">{notice}</div>}</SocialContext.Provider>
}
export const useSocial = () => useContext(SocialContext)
