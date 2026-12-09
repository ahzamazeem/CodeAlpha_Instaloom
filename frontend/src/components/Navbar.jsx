import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { FiHome, FiSearch, FiCompass, FiHeart, FiPlusSquare, FiBookmark, FiMenu, FiMoon, FiSun, FiLogOut, FiCamera } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { idOf } from '../api/social'
import Avatar from './Avatar'
export function Brand() { return <Link to="/" className="pc-brand" aria-label="InstaLoom home"><span className="pc-brand-icon"><FiCamera /></span><span>insta<span>loom</span><i /></span></Link> }
export default function Navbar({ onCreate }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menu, setMenu] = useState(false)
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('instaloom:theme') === 'dark' } catch { return false } })
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.setItem('instaloom:theme', dark ? 'dark' : 'light') } catch { /* Storage is optional. */ } }, [dark])
  useEffect(() => { setMenu(false) }, [location.pathname])
  useEffect(() => {
    const onKey = (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); navigate('/search') } if (event.key === 'Escape') setMenu(false) }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [navigate])
  const items = [['/', 'Home', FiHome], ['/search', 'Search', FiSearch], ['/explore', 'Explore', FiCompass], ['/notifications', 'Notifications', FiHeart], ['/saved', 'Saved', FiBookmark]]
  return <>
    <header className="pc-mobile-header"><Brand /><div><button className="pc-icon" onClick={() => setDark(!dark)} aria-label={dark ? 'Use light appearance' : 'Use dark appearance'}>{dark ? <FiSun /> : <FiMoon />}</button><button className="pc-icon" onClick={onCreate} aria-label="Create a post"><FiPlusSquare /></button><Link className="pc-icon" to="/notifications" aria-label="Notifications"><FiHeart /></Link></div></header>
    <aside className="pc-sidebar"><Brand /><span className="nav-section-label">YOUR EVERYDAY INSPIRATION</span>
      <nav className="pc-navigation" aria-label="Main navigation">{items.map(([path, label, Icon]) => <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => 'pc-nav-item ' + (isActive ? 'selected' : '')}><Icon /><span>{label}</span>{label === 'Search' && <kbd>⌘ K</kbd>}</NavLink>)}<button className="pc-nav-item" onClick={onCreate}><FiPlusSquare /><span>Create</span><span className="nav-create-plus">+</span></button><NavLink className="pc-nav-item" to={user ? '/profile/' + idOf(user) : '/login'}><Avatar user={user || { name: 'You' }} size="xs" /><span>Profile</span></NavLink></nav>
      <div className="sidebar-bottom"><div className="more-wrap">{menu && <div className="more-popover"><button onClick={() => setDark(!dark)}>{dark ? <FiSun /> : <FiMoon />}{dark ? 'Light appearance' : 'Dark appearance'}</button>{user ? <button onClick={() => { logout(); navigate('/login') }}><FiLogOut />Log out</button> : <Link to="/login"><FiLogOut />Log in</Link>}</div>}<button className="pc-nav-item" onClick={() => setMenu(!menu)} aria-expanded={menu}><FiMenu /><span>More</span></button></div><small>© 2026 INSTALOOM</small></div>
    </aside>
    <nav className="pc-mobile-nav" aria-label="Mobile navigation"><NavLink to="/" end aria-label="Home"><FiHome /></NavLink><NavLink to="/explore" aria-label="Explore"><FiCompass /></NavLink><button onClick={onCreate} aria-label="Create a post"><FiPlusSquare /></button><NavLink to="/saved" aria-label="Saved posts"><FiBookmark /></NavLink><NavLink to={user ? '/profile/' + idOf(user) : '/login'} aria-label="Your profile"><Avatar user={user || { name: 'You' }} size="xs" /></NavLink></nav>
  </>
}
