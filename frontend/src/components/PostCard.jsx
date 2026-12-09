import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiHeart, FiMessageCircle, FiMoreHorizontal, FiSend, FiBookmark, FiTrash2, FiSmile, FiLink } from 'react-icons/fi'
import { idOf } from '../api/social'
import { useAuth } from '../context/AuthContext'
import { useSocial } from '../context/SocialContext'
import Avatar from './Avatar'
export function formatTime(date) {
  if (!date || Number.isNaN(new Date(date).getTime())) return 'Recently'
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 60000))
  if (minutes < 60) return minutes + 'm'
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h'
  if (minutes < 10080) return Math.floor(minutes / 1440) + 'd'
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
function Caption({ text }) { return text.split(/(#[\p{L}\p{N}_]+)/gu).map((part, index) => part.startsWith('#') ? <Link key={index} to={'/search?q=' + encodeURIComponent(part)}>{part}</Link> : part) }
export default function PostCard({ post }) {
  const { user } = useAuth()
  const social = useSocial()
  const navigate = useNavigate()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [heart, setHeart] = useState(false)
  const input = useRef(null)
  const authorId = idOf(post.author)
  const liked = (post.likes || []).some((entry) => idOf(entry) === idOf(user))
  const saved = social.savedPosts.some((item) => idOf(item) === idOf(post))
  const run = async (action, callback) => { if (busy) return; setBusy(action); setError(''); try { await callback() } catch (err) { setError(err.response?.data?.message || 'That didn’t go through. Please try again.') } finally { setBusy('') } }
  const share = async () => {
    const url = window.location.origin + '/post/' + idOf(post)
    try { if (navigator.share) await navigator.share({ title: `${post.author?.name} on InstaLoom`, url }); else { await navigator.clipboard.writeText(url); social.notify('Post link copied.') } } catch (err) { if (err.name !== 'AbortError') setError('Couldn’t copy the link. Please try your browser’s share option.') }
  }
  const send = (event) => { event.preventDefault(); if (!user) return navigate('/login'); if (!comment.trim()) return; run('comment', async () => { await social.comment(idOf(post), comment.trim()); setComment(''); setCommentsOpen(true) }) }
  const doubleLike = () => { if (!user) return navigate('/login'); setHeart(true); if (!liked) run('like', () => social.like(idOf(post))) }
  return <article className="pc-post">
    <header className="pc-post-head"><Link to={'/profile/' + authorId} className="pc-post-author"><span className="mini-story-ring"><Avatar user={post.author} /></span><span><b>{post.author?.username || post.author?.name || 'Member'}</b><small>{post.location || post.author?.name}</small></span></Link><span className="pc-post-time">· {formatTime(post.createdAt)}</span><details className="pc-post-menu"><summary aria-label="Post options"><FiMoreHorizontal /></summary><div><button onClick={share}><FiLink />Copy or share link</button>{user && idOf(user) === authorId && <button disabled={!!busy} onClick={() => { if (window.confirm('Delete this post? This cannot be undone.')) run('delete', () => social.remove(idOf(post))) }}><FiTrash2 />Delete post</button>}</div></details></header>
    {post.image ? <div className="pc-post-media" onDoubleClick={doubleLike}><img src={post.image} alt={post.alt || `Photo shared by ${post.author?.name || 'a community member'}`} loading="lazy" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.nextElementSibling.hidden = false }} /><span className="media-unavailable" hidden>Photo unavailable</span>{heart && <FiHeart className="double-heart" onAnimationEnd={() => setHeart(false)} />}</div> : <div className="pc-text-post" onDoubleClick={doubleLike}><Caption text={post.content || ''} /></div>}
    <div className="pc-post-actions"><button className={'pc-icon ' + (liked ? 'is-liked' : '')} disabled={!!busy} onClick={() => run('like', () => social.like(idOf(post)))} aria-label={liked ? 'Unlike post' : 'Like post'} aria-pressed={liked}><FiHeart /></button><button className="pc-icon" onClick={() => { setCommentsOpen(!commentsOpen); input.current?.focus() }} aria-label="View comments" aria-expanded={commentsOpen}><FiMessageCircle /></button><button className="pc-icon" onClick={share} aria-label="Share post"><FiSend /></button><button className={'pc-icon save-post ' + (saved ? 'is-saved' : '')} disabled={!!busy} onClick={() => run('save', () => social.save(post))} aria-label={saved ? 'Unsave post' : 'Save post'} aria-pressed={saved}><FiBookmark /></button></div>
    <div className="pc-post-details"><b className="pc-like-count">{post.likes?.length ? `${post.likes.length.toLocaleString()} ${post.likes.length === 1 ? 'like' : 'likes'}` : 'Be the first to like this'}</b>{post.image && post.content && <p className="pc-caption"><Link to={'/profile/' + authorId}><b>{post.author?.username || 'member'}</b></Link> <Caption text={post.content} /></p>}<button className="view-comments" onClick={() => setCommentsOpen(!commentsOpen)}>{post.comments?.length ? `View all ${post.comments.length} comments` : 'Start a conversation'}</button>
    {commentsOpen && <div className="pc-comments">{(post.comments || []).map((item, index) => <div className="pc-comment" key={idOf(item) || index}><Avatar user={item.user} size="xs" /><p><Link to={'/profile/' + idOf(item.user)}><b>{item.user?.username || item.user?.name || 'Member'}</b></Link> {item.text}<small>{formatTime(item.createdAt)}</small></p></div>)}{!post.comments?.length && <p className="pc-muted">No comments yet. Say something nice.</p>}</div>}{error && <p className="pc-error" role="alert">{error}</p>}
    <form className="pc-comment-form" onSubmit={send}><input ref={input} aria-label="Add a comment" placeholder="Add a comment…" value={comment} maxLength={500} onChange={(event) => setComment(event.target.value)} /><button type="button" className="pc-icon emoji-button" aria-label="Add a smile emoji" onClick={() => { setComment((text) => (text + ' 😊').slice(0, 500)); input.current?.focus() }}><FiSmile /></button>{comment.trim() && <button className="pc-text-button" disabled={!!busy}>{busy === 'comment' ? 'Posting…' : 'Post'}</button>}</form></div>
  </article>
}
