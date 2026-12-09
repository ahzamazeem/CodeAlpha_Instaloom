import { useState } from 'react'

export default function Avatar({ user, size = 'md', className = '' }) {
  const [failedUrl, setFailedUrl] = useState('')
  const name = user?.name || 'InstaLoom member'
  const initial = name.trim().charAt(0).toUpperCase() || 'P'
  return (
    <span className={'avatar avatar-' + size + ' ' + className} aria-label={name}>
      {user?.avatar && failedUrl !== user.avatar
        ? <img src={user.avatar} alt="" onError={() => setFailedUrl(user.avatar)} />
        : <span>{initial}</span>}
    </span>
  )
}
