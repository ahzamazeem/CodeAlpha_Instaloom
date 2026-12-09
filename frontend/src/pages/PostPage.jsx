import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import { getPost, idOf } from '../api/social'
import { useAuth } from '../context/AuthContext'
import { useSocial } from '../context/SocialContext'
import PostCard from '../components/PostCard'
import { EmptyState, FeedStatus, SignInPrompt } from '../components/SocialUI'
export default function PostPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { posts, includePosts } = useSocial()
  const post = posts.find((item) => idOf(item) === id)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    if (post) return
    let active = true
    setLoading(true); setError('')
    getPost(id).then((item) => { if (active) includePosts([item]) }).catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load this post.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, !!post, !!user, includePosts, revision])
  return <main className="pc-page single-post-page"><Link to="/" className="pc-back"><FiArrowLeft />Back to feed</Link>{post ? <PostCard post={post} /> : loading || error ? <FeedStatus loading={loading} error={error} retry={() => setRevision((n) => n + 1)} /> : !user ? <SignInPrompt title="There’s a moment waiting for you." text="Log in to view this post and join the conversation." /> : <EmptyState title="Post not found." text="This moment is no longer available." />}</main>
}
