import { useSearchParams } from 'react-router-dom'
import { FiBookmark, FiSearch, FiX } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useSocial } from '../context/SocialContext'
import { idOf } from '../api/social'
import { EmptyState, FeedStatus, PersonRow, PostGrid, SignInPrompt } from '../components/SocialUI'

export default function Discover({ mode = 'explore' }) {
  const { user } = useAuth()
  const { posts, users, savedPosts, loading, error, reload } = useSocial()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const people = params.get('view') === 'people'
  const isSaved = mode === 'saved'
  const search = mode === 'search'
  const filtered = (isSaved ? savedPosts : posts).filter((post) => [post.content, post.author?.name, post.author?.username].join(' ').toLowerCase().includes(query.toLowerCase()))
  const matchedUsers = users.filter((person) => person.role !== 'admin' && [person.name, person.username].join(' ').toLowerCase().includes(query.toLowerCase()))
  const updateQuery = (value) => { const next = new URLSearchParams(params); if (value) next.set('q', value); else next.delete('q'); setParams(next, { replace: true }) }
  if (isSaved && !user) return <main className="pc-page"><SignInPrompt title="Keep the good stuff." text="Log in to save your favorite posts in a collection only you can see." icon={<FiBookmark />} /></main>
  return <main className="pc-page"><header className="pc-page-heading"><span className="pc-kicker">{isSaved ? 'YOUR PRIVATE COLLECTION' : search ? 'FIND YOUR NEXT CONNECTION' : 'A LITTLE INSPIRATION GOES A LONG WAY'}</span><h1>{isSaved ? 'Saved for later.' : search ? 'Find your people.' : 'Follow your curiosity.'}</h1><p>{isSaved ? 'All the moments you want to come back to.' : 'Discover new perspectives, people, and things you love.'}</p></header><form className="pc-search-field" onSubmit={(event) => event.preventDefault()}><FiSearch /><input autoFocus={search} aria-label="Search people and posts" placeholder={isSaved ? 'Search your saved posts' : 'Search people, captions, or #hashtags'} value={query} onChange={(event) => updateQuery(event.target.value)} />{query && <button className="pc-icon" aria-label="Clear search" onClick={() => updateQuery('')} type="button"><FiX /></button>}</form>
    {!isSaved && <div className="pc-chips"><button className={!people ? 'active' : ''} onClick={() => { const next = new URLSearchParams(params); next.delete('view'); setParams(next) }}>Discover</button><button className={people ? 'active' : ''} onClick={() => { const next = new URLSearchParams(params); next.set('view', 'people'); setParams(next) }}>People</button></div>}
    <FeedStatus loading={loading} error={error} retry={reload} />{!loading && !error && <>{!isSaved && (people || (search && query)) && <section className="pc-people-results">{matchedUsers.map((person) => <PersonRow key={idOf(person)} person={person} />)}{!matchedUsers.length && <p className="pc-muted">No people found for “{query}”.</p>}</section>}{!people && (filtered.length ? <PostGrid posts={filtered} /> : <EmptyState icon={isSaved ? <FiBookmark /> : <FiSearch />} title={query ? 'Nothing here just yet.' : isSaved ? 'A collection of your favorites.' : 'The next great moment is yours.'} text={query ? 'Try another name, caption, or hashtag.' : isSaved ? 'Tap the bookmark on any post to keep it here. Only you can see your saved posts.' : 'New posts will appear here as your community shares.'} />)}</>}
  </main>
}
