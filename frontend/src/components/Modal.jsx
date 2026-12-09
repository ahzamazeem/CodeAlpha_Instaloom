import { useEffect, useId, useRef } from 'react'
import { FiX } from 'react-icons/fi'
export default function Modal({ title, onClose, children, className = '' }) {
  const ref = useRef(null)
  const heading = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = previous }
  }, [])
  return <dialog ref={ref} className={'pc-dialog ' + className} aria-labelledby={heading} onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="dialog-content"><header className="dialog-header"><h2 id={heading}>{title}</h2><button className="pc-icon" aria-label="Close dialog" onClick={onClose}><FiX /></button></header>{children}</div></dialog>
}
