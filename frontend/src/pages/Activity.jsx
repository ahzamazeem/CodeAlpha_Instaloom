import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiHeart } from 'react-icons/fi'
import { getActivity, idOf } from '../api/social'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import { formatTime } from '../components/PostCard'
import { EmptyState, FeedStatus, SignInPrompt } from '../components/SocialUI'
export default function Activity() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    if (!user) return
    let active = true
    setLoading(true); setError('')
    getActivity().then((next) => { if (active) setItems(next) }).catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load your activity.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [idOf(user), revision])
  if (!user) return <main className="pc-page"><SignInPrompt title="A little love, right here." text="Log in to see likes, comments, and the people connecting with you." icon={<FiHeart />} /></main>
  return <main className="pc-page activity-page"><header className="pc-page-heading"><span className="pc-kicker">THE CONNECTIONS THAT COUNT</span><h1>Your activity.</h1><p>Likes, conversations, and new faces in your circle.</p></header><FeedStatus loading={loading} error={error} retry={() => setRevision((n) => n + 1)} />{!loading && !error && (items.length ? <div className="pc-activity-list">{items.map((item) => <Link key={item.id} className="pc-activity" to={item.postId ? '/post/' + item.postId : '/profile/' + idOf(item.actor)}><Avatar user={item.actor} /><p><b>{item.actor.username}</b> {item.type === 'follow' ? 'is following you.' : item.type === 'like' ? 'liked your post.' : 'commented: ' + item.text}{item.createdAt && <small>{formatTime(item.createdAt)}</small>}</p>{item.image && <img src={item.image} alt="Post thumbnail" />}</Link>)}</div> : <EmptyState icon={<FiHeart />} title="Good things are on their way." text="When people follow you or interact with your posts, you’ll see it here." />)}</main>
}
