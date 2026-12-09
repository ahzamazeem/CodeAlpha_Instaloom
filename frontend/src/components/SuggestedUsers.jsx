import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowUpRight, FiUserPlus } from 'react-icons/fi'
import { idOf, toggleFollow } from '../api/social'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

export default function SuggestedUsers({ users = [], onFollow }) {
  const { user } = useAuth()
  const readOnly = user?.role === 'admin'
  const [busyId, setBusyId] = useState('')
  const suggestions = users.filter((person) => idOf(person) !== idOf(user) && person.role !== 'admin').slice(0, 3)
  const following = user?.following || []

  const follow = async (person) => {
    setBusyId(idOf(person))
    try {
      const result = await toggleFollow(idOf(person), user)
      onFollow?.(person, result)
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="side-card card-surface">
      <div className="side-card-heading"><div><span className="eyebrow">{readOnly ? 'COMMUNITY' : 'YOUR PEOPLE'}</span><h3>{readOnly ? 'Community members' : 'Who to follow'}</h3></div><Link to={readOnly ? '/admin' : '/?tab=following'} className="subtle-link" aria-label={readOnly ? 'Open admin overview' : 'See more suggestions'}><FiArrowUpRight /></Link></div>
      <div className="suggestion-list">
        {suggestions.map((person) => {
          const isFollowing = following.some((entry) => idOf(entry) === idOf(person) || entry === idOf(person))
          return <div className="suggestion" key={idOf(person)}>
            <Link to={'/profile/' + idOf(person)} className="suggestion-person"><Avatar user={person} size="sm" /><span><b>{person.name}</b><small>@{person.username}</small></span></Link>
            {!readOnly && <button className={'follow-mini ' + (isFollowing ? 'following' : '')} disabled={busyId === idOf(person)} aria-label={(isFollowing ? 'Unfollow ' : 'Follow ') + person.name} onClick={() => follow(person)}>{isFollowing ? 'Following' : <FiUserPlus />}</button>}
          </div>
        })}
        {!suggestions.length && <p className="muted-small">Your next good conversation is just around the corner.</p>}
      </div>
      <div className="suggested-foot"><span>Find your kind of people.</span></div>
    </section>
  )
}
