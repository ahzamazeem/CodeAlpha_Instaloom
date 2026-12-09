import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiCamera, FiChevronLeft, FiChevronRight, FiHeart, FiMessageCircle, FiRefreshCw } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useSocial } from '../context/SocialContext'
import { idOf } from '../api/social'
import Avatar from './Avatar'
import Modal from './Modal'
import PostCard from './PostCard'

export function FollowButton({ person }) {
  const { user } = useAuth()
  const { follow, notify } = useSocial()
  const [busy, setBusy] = useState(false)
  const following = user?.following?.some((entry) => idOf(entry) === idOf(person))
  return <button className={'pc-text-button ' + (following ? 'is-following' : '')} disabled={busy} onClick={async () => { setBusy(true); try { await follow(person) } catch (error) { notify(error.response?.data?.message || 'Could not update your follow. Try again.') } finally { setBusy(false) } }}>{busy ? 'Wait…' : following ? 'Following' : 'Follow'}</button>
}
export function PersonRow({ person }) { return <div className="pc-person"><Link to={'/profile/' + idOf(person)}><Avatar user={person} /><span><b>{person.username}</b><small>{person.name}</small></span></Link><FollowButton person={person} /></div> }
export function FeedStatus({ loading, error, retry }) {
  if (loading) return <div className="pc-skeleton" role="status" aria-label="Loading posts"><div /><div /><div /></div>
  if (error) return <div className="pc-empty"><FiRefreshCw /><h2>Let’s try that again</h2><p>{error}</p><button className="button button-primary" onClick={retry}>Reload feed</button></div>
  return null
}
export function EmptyState({ icon, title, text, children }) { return <div className="pc-empty">{icon || <FiCamera />}<h2>{title}</h2><p>{text}</p>{children}</div> }
export function SignInPrompt({ title, text, icon }) { return <EmptyState icon={icon} title={title} text={text}><Link className="button button-primary" to="/login">Log in <FiArrowRight /></Link></EmptyState> }
export function PostGrid({ posts }) {
  const [selectedId, setSelectedId] = useState(null)
  const selected = posts.find((post) => idOf(post) === selectedId)
  return <><div className="pc-photo-grid">{posts.map((post) => <button className={'pc-grid-tile ' + (!post.image ? 'text-tile' : '')} key={idOf(post)} onClick={() => setSelectedId(idOf(post))} aria-label={'Open post by ' + post.author?.name}>{post.image ? <img src={post.image} alt={post.alt || post.content || 'Community photo'} loading="lazy" /> : <span>{post.content}</span>}<span className="grid-hover"><span><FiHeart />{post.likes?.length || 0}</span><span><FiMessageCircle />{post.comments?.length || 0}</span></span></button>)}</div>{selected && <Modal title="Post" onClose={() => setSelectedId(null)} className="post-dialog"><PostCard post={selected} /></Modal>}</>
}
export function MomentViewer({ moments, initial, onClose }) {
  const [index, setIndex] = useState(initial)
  const post = moments[index]
  useEffect(() => {
    const move = (event) => { if (event.key === 'ArrowRight') setIndex((i) => (i + 1) % moments.length); if (event.key === 'ArrowLeft') setIndex((i) => (i - 1 + moments.length) % moments.length) }
    window.addEventListener('keydown', move); return () => window.removeEventListener('keydown', move)
  }, [moments.length])
  return <Modal title="Recent moments" onClose={onClose} className="moment-dialog"><div className="moment-view"><div className="moment-progress">{moments.map((item, i) => <span key={idOf(item)} className={i === index ? 'active' : ''} />)}</div><img src={post.image} alt={post.alt || post.content || 'A shared moment'} /><Link className="moment-person" to={'/profile/' + idOf(post.author)} onClick={onClose}><Avatar user={post.author} /><b>{post.author.username}</b></Link><button className="moment-arrow previous" aria-label="Previous moment" onClick={() => setIndex((index - 1 + moments.length) % moments.length)}><FiChevronLeft /></button><button className="moment-arrow next" aria-label="Next moment" onClick={() => setIndex((index + 1) % moments.length)}><FiChevronRight /></button><p>{post.content}</p><Link className="moment-link" to={'/post/' + idOf(post)} onClick={onClose}>View post <FiArrowRight /></Link></div></Modal>
}
