import { useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { FiCheck, FiCompass, FiPlus, FiSearch } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useSocial } from '../context/SocialContext'
import { idOf } from '../api/social'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'
import { EmptyState, FeedStatus, MomentViewer, PersonRow } from '../components/SocialUI'

export default function Home() {
  const { user } = useAuth()
  const { posts, users, loading, error, reload } = useSocial()
  const { onCreate } = useOutletContext()
  const [params, setParams] = useSearchParams()
  const following = params.get('tab') === 'following'
  const [moment, setMoment] = useState(null)
  const seen = new Set()
  const moments = posts.filter((post) => { const id = idOf(post.author); if (!post.image || seen.has(id)) return false; seen.add(id); return true }).slice(0, 10)
  const feed = following ? posts.filter((post) => user?.following?.some((entry) => idOf(entry) === idOf(post.author))) : posts
  const suggestions = users.filter((person) => person.role !== 'admin' && idOf(person) !== idOf(user)).slice(0, 5)
  return <main className="pc-home">
    <section className="pc-feed">
      <header className="pc-feed-heading"><div><span className="pc-kicker">A LITTLE CLOSER, EVERY DAY</span><h1>Your daily dose<span>.</span></h1></div><Link to="/search" className="pc-icon" aria-label="Search"><FiSearch /></Link></header>
      <div className="pc-feed-tabs"><div role="tablist" aria-label="Feed"><button role="tab" aria-selected={!following} className={!following ? 'active' : ''} onClick={() => setParams({})}>For you</button><button role="tab" aria-selected={following} className={following ? 'active' : ''} onClick={() => setParams({ tab: 'following' })}>Following</button></div><span>Little moments. Real connections.</span></div>
      <section className="pc-moments" aria-label="Recent photo moments"><button className="pc-moment your-moment" onClick={onCreate}><span className="moment-ring"><Avatar user={user || { name: 'You' }} size="lg" /><i><FiPlus /></i></span><span>Your moment</span></button>{moments.map((post, index) => <button className="pc-moment" key={idOf(post)} onClick={() => setMoment(index)}><span className="moment-ring"><Avatar user={post.author} size="lg" /></span><span>{post.author?.username}</span></button>)}</section>
      <FeedStatus loading={loading} error={error} retry={reload} />
      {!loading && !error && <div className="pc-post-list">{feed.map((post) => <PostCard key={idOf(post)} post={post} />)}{!feed.length ? <EmptyState title={following ? 'Your people, right here.' : 'Every story starts somewhere.'} text={following ? 'Follow people you love and their latest posts will appear here.' : 'Share the first photo, thought, or little moment with your community.'}>{following ? <Link className="button button-primary" to="/explore">Find your people</Link> : <button className="button button-primary" onClick={onCreate}>Share a moment</button>}</EmptyState> : <div className="pc-caught-up"><span><FiCheck /></span><b>You’re all caught up</b><p>Go make a moment worth sharing.</p><Link to="/explore">Find something new <FiCompass /></Link></div>}</div>}
    </section>
    <aside className="pc-right-rail"><section className="rail-profile-card"><div className="rail-current"><Link to={user ? '/profile/' + idOf(user) : '/login'}><Avatar user={user || { name: 'Your space' }} size="md" /><span><b>{user?.username || 'Your space awaits'}</b><small>{user?.name || 'Join the community to begin.'}</small></span></Link><Link className="rail-action" to={user ? '/profile/' + idOf(user) : '/login'}>{user ? 'Profile' : 'Log in'}</Link></div></section><section className="pc-suggestions rail-suggestions"><header><h2>{user ? 'Suggested for you' : 'People on InstaLoom'}</h2><Link to="/explore?view=people">See all</Link></header>{suggestions.length ? suggestions.map((person) => <PersonRow key={idOf(person)} person={person} />) : <div className="rail-empty"><span /><p>No members to show yet.</p></div>}</section><div className="pc-rail-footer"><span>© 2026 INSTALOOM</span></div></aside>
    {moment !== null && moments.length > 0 && <MomentViewer moments={moments} initial={moment} onClose={() => setMoment(null)} />}
  </main>
}
