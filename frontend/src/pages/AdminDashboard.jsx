import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FiActivity, FiArrowRight, FiFileText, FiHeart, FiLogOut, FiMessageCircle, FiShield, FiUser, FiUsers } from 'react-icons/fi'
import { getAdminData, idOf } from '../api/social'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'

const pageTitles = {
  overview: 'Overview',
  'top-users': 'Top users',
  'top-posts': 'Top posts',
  users: 'All users',
  profile: 'Admin profile',
}

function StatCard({ icon, label, value, tint }) {
  return <article className="admin-stat card-surface"><div className={'stat-icon ' + tint}>{icon}</div><span className="stat-label">{label}</span><div className="stat-number">{Number(value || 0).toLocaleString()}</div><div className="stat-foot"><span className="stat-change"><FiActivity /> All time</span></div></article>
}

function PageHeading({ eyebrow, title, description }) {
  return <div className="admin-title-row"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></div>
}

function SearchBox({ query, setQuery, placeholder }) {
  return <label className="admin-search admin-page-search"><FiUsers /><input aria-label={placeholder} placeholder={placeholder} value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label>
}

function UserIdentity({ person, showHandle = true }) {
  return <div className="table-person"><Avatar user={person} size="xs" /><span>{person?.name || 'Community member'}<small>{person?.role === 'admin' ? 'Admin account' : showHandle ? '@' + (person?.username || 'member') : 'Member'}</small></span></div>
}

function EmptyRow({ colSpan, children }) {
  return <tr><td className="table-empty" colSpan={colSpan}>{children}</td></tr>
}

function OverviewPage({ stats, totalUsers, totalPosts, adminName }) {
  const cards = [
    { label: 'Total users', value: stats.users, icon: <FiUsers />, tint: 'tint-blue' },
    { label: 'Total posts', value: stats.posts, icon: <FiFileText />, tint: 'tint-peach' },
    { label: 'Comments', value: stats.comments, icon: <FiMessageCircle />, tint: 'tint-green' },
    { label: 'Likes', value: stats.likes, icon: <FiHeart />, tint: 'tint-pink' },
  ]
  return <>
    <PageHeading eyebrow="INSTALOOM CONTROL ROOM" title={'Hello, ' + (adminName?.split(' ')[0] || 'Admin')} description="A quick look at your community and its activity." />
    <div className="admin-stats-grid">{cards.map((item) => <StatCard key={item.label} {...item} />)}</div>
    <section className="admin-panel card-surface admin-quick-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow">ADMIN PAGES</span><h2>Community insights</h2><p>Open a separate page to review each part of the community.</p></div></div>
      <div className="admin-quick-links">
        <Link to="/admin/top-users"><span className="quick-link-icon tint-blue"><FiUsers /></span><span><b>Top users</b><small>Rank members by follower count</small></span><FiArrowRight /></Link>
        <Link to="/admin/top-posts"><span className="quick-link-icon tint-peach"><FiFileText /></span><span><b>Top posts</b><small>{totalPosts.toLocaleString()} posts ranked by engagement</small></span><FiArrowRight /></Link>
        <Link to="/admin/users"><span className="quick-link-icon tint-green"><FiShield /></span><span><b>All users</b><small>Browse {totalUsers.toLocaleString()} community accounts</small></span><FiArrowRight /></Link>
      </div>
    </section>
  </>
}

function TopUsersPage({ users, loading, query, setQuery }) {
  return <>
    <PageHeading eyebrow="MOST FOLLOWED" title="Top users" description="Community members ranked by follower count." />
    <SearchBox query={query} setQuery={setQuery} placeholder="Search top users" />
    <section className="admin-panel card-surface">
      <div className="admin-panel-heading"><div><span className="eyebrow">FOLLOWER RANKING</span><h2>Most followed members</h2><p>Admins are excluded because admin accounts cannot be followed.</p></div></div>
      {loading ? <div className="loading-card"><span className="loading-spinner" /> Loading users…</div> : <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>RANK</th><th>USER</th><th>FOLLOWERS</th><th>JOINED</th></tr></thead><tbody>
        {users.map((person, index) => <tr key={idOf(person)}><td>#{index + 1}</td><td><UserIdentity person={person} /></td><td>{person.followers?.length || 0}</td><td className="date-cell">{person.createdAt ? new Date(person.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}</td></tr>)}
        {!users.length && <EmptyRow colSpan={4}>No users match this search.</EmptyRow>}
      </tbody></table></div>}
      <div className="admin-table-footer"><span>Showing {users.length} users</span></div>
    </section>
  </>
}

function TopPostsPage({ posts, loading, query, setQuery }) {
  return <>
    <PageHeading eyebrow="HIGHEST ENGAGEMENT" title="Top posts" description="Posts ranked by combined likes and comments." />
    <SearchBox query={query} setQuery={setQuery} placeholder="Search posts" />
    <section className="admin-panel card-surface">
      <div className="admin-panel-heading"><div><span className="eyebrow">POST RANKING</span><h2>Most engaging posts</h2><p>Highest combined likes and comments appear first.</p></div></div>
      {loading ? <div className="loading-card"><span className="loading-spinner" /> Loading posts…</div> : <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>RANK</th><th>POST</th><th>AUTHOR</th><th>ENGAGEMENT</th><th>SHARED</th></tr></thead><tbody>
        {posts.map((post, index) => <tr key={idOf(post)}><td>#{index + 1}</td><td><div className="admin-post-preview">{post.image && <img className="admin-post-image" src={post.image} alt="Post attachment" loading="lazy" />}<div><p>{post.content || 'Photo post'}</p>{post.image && <span className="post-has-image">Photo</span>}</div></div></td><td><UserIdentity person={post.author} /></td><td><span className="engagement-cell"><FiHeart /> {post.likes?.length || 0}</span><span className="engagement-cell"><FiMessageCircle /> {post.comments?.length || 0}</span></td><td className="date-cell">{post.createdAt ? new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}</td></tr>)}
        {!posts.length && <EmptyRow colSpan={5}>No posts match this search.</EmptyRow>}
      </tbody></table></div>}
      <div className="admin-table-footer"><span>Showing {posts.length} posts</span></div>
    </section>
  </>
}

function AllUsersPage({ users, loading, query, setQuery }) {
  return <>
    <PageHeading eyebrow="COMMUNITY DIRECTORY" title="All users" description="Browse every account in the community." />
    <SearchBox query={query} setQuery={setQuery} placeholder="Search users" />
    <section className="admin-panel card-surface">
      <div className="admin-panel-heading"><div><span className="eyebrow">USER DIRECTORY</span><h2>All accounts</h2><p>Includes the administrator account.</p></div></div>
      {loading ? <div className="loading-card"><span className="loading-spinner" /> Loading users…</div> : <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>USER</th><th>ROLE</th><th>FOLLOWERS</th><th>JOINED</th></tr></thead><tbody>
        {users.map((person) => <tr key={idOf(person)}><td><UserIdentity person={person} /></td><td><span className={'role-badge ' + (person.role === 'admin' ? 'role-admin' : 'role-member')}>{person.role === 'admin' && <FiShield />}{person.role || 'user'}</span></td><td>{person.followers?.length || 0}</td><td className="date-cell">{person.createdAt ? new Date(person.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}</td></tr>)}
        {!users.length && <EmptyRow colSpan={4}>No users match this search.</EmptyRow>}
      </tbody></table></div>}
      <div className="admin-table-footer"><span>Showing {users.length} users</span></div>
    </section>
  </>
}

function AdminProfilePage({ user }) {
  return <>
    <PageHeading eyebrow="ADMIN ACCOUNT" title="Profile" description="Your administrator account details." />
    <section className="admin-profile-card card-surface">
      <div className="admin-profile-cover" />
      <div className="admin-profile-body"><Avatar user={user} size="xl" /><span className="role-badge role-admin"><FiShield /> Administrator</span><h2>{user?.name || 'Administrator'}</h2><p>{user?.email || 'No email available'}</p></div>
      <div className="admin-profile-details"><div><span>Account name</span><b>{user?.name || 'Administrator'}</b></div><div><span>Email address</span><b>{user?.email || 'Not available'}</b></div><div><span>Access level</span><b>Read-only administrator</b></div><div><span>Joined</span><b>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not available'}</b></div></div>
    </section>
  </>
}

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [data, setData] = useState({ stats: {}, users: [], posts: [] })
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminData().then((result) => {
      if (active) { setData(result); setLoading(false) }
    }).catch((requestError) => {
      if (active) {
        setError(requestError?.response?.data?.message || 'Could not load admin data. Check the API and database connection.')
        setLoading(false)
      }
    })
    return () => { active = false }
  }, [])

  const pageKey = location.pathname.split('/').filter(Boolean)[1] || 'overview'
  const filteredUsers = useMemo(() => data.users.filter((person) =>
    (person.name + ' ' + (person.username || '') + ' ' + (person.email || '')).toLowerCase().includes(query.toLowerCase()),
  ), [data.users, query])
  const rankedUsers = useMemo(() => filteredUsers
    .filter((person) => person.role !== 'admin')
    .sort((left, right) => (right.followers?.length || 0) - (left.followers?.length || 0)), [filteredUsers])
  const filteredPosts = useMemo(() => data.posts.filter((post) =>
    (post.content + ' ' + (post.author?.name || '') + ' ' + (post.author?.username || '')).toLowerCase().includes(query.toLowerCase()),
  ), [data.posts, query])
  if (!Object.hasOwn(pageTitles, pageKey)) return <Navigate to="/admin" replace />

  const signOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  let page
  if (pageKey === 'overview') page = <OverviewPage stats={data.stats} totalUsers={data.users.length} totalPosts={data.posts.length} adminName={user?.name} />
  else if (pageKey === 'top-users') page = <TopUsersPage users={rankedUsers} loading={loading} query={query} setQuery={setQuery} />
  else if (pageKey === 'top-posts') page = <TopPostsPage posts={filteredPosts} loading={loading} query={query} setQuery={setQuery} />
  else if (pageKey === 'users') page = <AllUsersPage users={filteredUsers} loading={loading} query={query} setQuery={setQuery} />
  else page = <AdminProfilePage user={user} />

  return (
    <main className="admin-layout admin-multipage">
      <aside className="admin-sidebar">
        <div className="brand admin-brand"><span className="brand-mark"><i /><i /><i /></span><span>insta<span>loom</span></span></div>
        <div className="admin-side-label">ADMIN PANEL</div>
        <nav className="admin-nav" aria-label="Admin panel pages">
          <NavLink to="/admin" end><FiActivity /><span>Overview</span></NavLink>
          <NavLink to="/admin/top-users"><FiUsers /><span>Top users</span></NavLink>
          <NavLink to="/admin/top-posts"><FiFileText /><span>Top posts</span></NavLink>
          <NavLink to="/admin/users"><FiShield /><span>All users</span></NavLink>
          <NavLink to="/admin/profile"><FiUser /><span>Profile</span></NavLink>
        </nav>
        <div className="admin-sidebar-spacer" />
        <div className="admin-profile"><Avatar user={user} size="sm" /><span><b>{user?.name}</b><small>Administrator</small></span><button className="admin-signout-icon" onClick={signOut} aria-label="Sign out"><FiLogOut /></button></div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>InstaLoom</span><span>/</span><b>{pageTitles[pageKey]}</b></div>
          <div className="admin-top-actions"><span className="admin-live"><span /> Database connected</span><button className="admin-signout" onClick={signOut}><FiLogOut /> Sign out</button></div>
        </header>
        <div className="admin-content">
          {error && <div className="form-error" role="alert">{error}</div>}
          {page}
          <div className="admin-bottom-note"><span><FiShield /> Read-only admin access</span><span>InstaLoom <FiActivity /></span></div>
        </div>
      </section>
    </main>
  )
}
