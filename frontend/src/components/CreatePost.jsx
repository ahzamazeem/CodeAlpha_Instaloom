import { useEffect, useRef, useState } from 'react'
import { FiImage, FiSend, FiX } from 'react-icons/fi'
import Avatar from './Avatar'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export default function CreatePost({ user, onPost }) {
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef(null)

  useEffect(() => {
    if (!image) {
      setPreview('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(image)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [image])

  const chooseImage = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Choose a JPG, PNG, WEBP, or GIF image.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Images must be 5 MB or smaller.')
      return
    }
    setError('')
    setImage(file)
  }

  const submit = async (event) => {
    event.preventDefault()
    if ((!content.trim() && !image) || busy) return
    setBusy(true)
    setError('')
    try {
      await onPost({ content: content.trim(), image })
      setContent('')
      setImage(null)
    } catch (submitError) {
      setError(submitError?.response?.data?.message || 'Could not share this post. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form id="create-post" className="create-card card-surface" onSubmit={submit}>
      <div className="create-topline">
        <Avatar user={user} />
        <textarea aria-label="Write a post" placeholder="What’s on your mind?" value={content} maxLength={500} onChange={(event) => setContent(event.target.value)} rows={2} />
      </div>
      {image && <div className="image-preview-row">
        <img src={preview} alt="Selected post preview" />
        <span title={image.name}>{image.name}</span>
        <button type="button" className="quiet-icon" aria-label="Remove selected image" onClick={() => setImage(null)}><FiX /></button>
      </div>}
      <input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={chooseImage} />
      {error && <p className="composer-error" role="alert">{error}</p>}
      <div className="create-footer">
        <div className="create-tools">
          <button type="button" className={'tool-button ' + (image ? 'is-active' : '')} onClick={() => fileInput.current?.click()}><FiImage /> <span>{image ? 'Change photo' : 'Add photo'}</span></button>
          <span className="composer-helper">{500 - content.length} characters left · JPG, PNG, WEBP, GIF up to 5 MB</span>
        </div>
        <button className="button button-primary button-small" disabled={(!content.trim() && !image) || busy}><FiSend /> {busy ? 'Sharing…' : 'Share post'}</button>
      </div>
    </form>
  )
}
