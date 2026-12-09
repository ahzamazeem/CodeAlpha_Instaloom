import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiBookmark, FiGrid, FiList, FiShare2, FiCamera } from 'react-icons/fi'
import { getProfile, idOf, updateProfile } from '../api/social'
import { useAuth } from '../context/AuthContext'
import { useSocial } from '../context/SocialContext'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import PostCard from '../components/PostCard'
import { EmptyState, FeedStatus, FollowButton, PostGrid } from '../components/SocialUI'

function EditProfile({ profile, onClose, onSaved }) {
  const [values, setValues] = useState({ name: profile.name, username: profile.username, bio: profile.bio || '' })
  const [avatar, setAvatar] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const file = useRef(null)
  useEffect(() => { if (!avatar) return; const url = URL.createObjectURL(avatar); setPreview(url); return () => URL.revokeObjectURL(url) }, [avatar])
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('')
    try { onSaved(await updateProfile({ ...values, avatar })); onClose() } catch (err) { setError(err.response?.data?.message || 'Could not save your profile. Try again.') } finally { setBusy(false) }
  }
  return <Modal title="Edit profile" onClose={busy ? () => {} : onClose}><form className="pc-edit-form" onSubmit={submit}><div className="edit-avatar-row"><Avatar user={{ ...profile, avatar: preview || profile.avatar }} size="lg" /><button type="button" className="pc-text-button" onClick={() => file.current?.click()}>Change profile photo</button><input ref={file} type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { const selected = event.target.files?.[0]; event.target.value = ''; if (!selected) return; if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(selected.type) || selected.size > 5 * 1024 * 1024) { setError('Choose a JPG, PNG, WEBP or GIF up to 5 MB.'); return } setError(''); setAvatar(selected) }} /></div>{['name', 'username'].map((field) => <label key={field}>{field === 'name' ? 'Name' : 'Username'}<input value={values[field]} required maxLength={field === 'name' ? 60 : 24} minLength={field === 'username' ? 3 : 1} pattern={field === 'username' ? '[A-Za-z0-9_.]+' : undefined} onChange={(event) => setValues({ ...values, [field]: event.target.value })} /></label>)}<label>Bio<textarea maxLength={180} rows={3} value={values.bio} placeholder="A little about you…" onChange={(event) => setValues({ ...values, bio: event.target.value })} /><small>{values.bio.length}/180</small></label>{error && <p className="pc-error" role="alert">{error}</p>}<button className="button button-primary button-block" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></form></Modal>
}
export default function Profile() {
  const { id } = useParams()
  const { user, updateUser } = useAuth()
  const { posts, includePosts, notify, reload } = useSocial()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [edit, setEdit] = useState(false)
  const [list, setList] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const isOwn = idOf(user) === id
  useEffect(() => {
    let active = true
    setProfile(null); setLoading(true); setError('')
    getProfile(id).then((result) => { if (active) { setProfile(result.user); includePosts(result.posts || []) } }).catch((err) => { if (active) setError(err.response?.data?.message || 'This profile couldn’t load.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, !!user, includePosts, attempt])
  const profilePosts = posts.filter((post) => idOf(post.author) === id)
  return <main className="pc-page pc-profile"><Link className="pc-back" to="/"><FiArrowLeft />Back to feed</Link><FeedStatus loading={loading} error={error} retry={() => setAttempt((n) => n + 1)} />{!loading && !error && (profile ? <><section className="pc-profile-header"><span className="profile-avatar-ring"><Avatar user={profile} size="xl" /></span><div className="pc-profile-info"><div className="profile-title-row"><h1>{profile.username}</h1>{isOwn ? <button className="button button-soft" onClick={() => setEdit(true)}>Edit profile</button> : <FollowButton person={profile} />}<button className="pc-icon" aria-label="Share profile" onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); notify('Profile link copied.') } catch { notify('Copying is unavailable in this browser.') } }}><FiShare2 /></button></div><div className="pc-profile-stats"><span><b>{profilePosts.length}</b> posts</span><span><b>{profile.followers?.length || 0}</b> followers</span><span><b>{isOwn ? user.following?.length || 0 : profile.following?.length || 0}</b> following</span></div><b>{profile.name}</b><p>{profile.bio || 'A little corner of my world.'}</p></div></section><div className="pc-profile-tabs"><button className={!list ? 'active' : ''} onClick={() => setList(false)}><FiGrid />Posts</button><button className={list ? 'active' : ''} onClick={() => setList(true)}><FiList />Feed view</button>{isOwn && <Link to="/saved"><FiBookmark />Saved</Link>}</div>{profilePosts.length ? list ? <div className="profile-post-list">{profilePosts.map((post) => <PostCard key={idOf(post)} post={post} />)}</div> : <PostGrid posts={profilePosts} /> : <EmptyState icon={<FiCamera />} title="A story waiting to be shared." text={isOwn ? 'Share your first moment using Create in the navigation.' : 'Their posts will appear here when they share a moment.'} />}</> : <EmptyState title="Profile not found." text="This profile may no longer be available." />)}{edit && <EditProfile profile={profile} onClose={() => setEdit(false)} onSaved={(next) => { setProfile(next); updateUser(next); reload(); notify('Profile updated.') }} />}</main>
}
