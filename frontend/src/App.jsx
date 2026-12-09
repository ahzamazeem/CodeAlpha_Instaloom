import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SocialProvider, useSocial } from './context/SocialContext'
import Navbar from './components/Navbar'
import Modal from './components/Modal'
import CreatePost from './components/CreatePost'
import AdminDashboard from './pages/AdminDashboard'
import AuthPage from './pages/AuthPage'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Discover from './pages/Discover'
import Activity from './pages/Activity'
import PostPage from './pages/PostPage'
import './App.css'
import './theme.css'
function SiteLayout() {
  const { user } = useAuth()
  const { publish } = useSocial()
  const navigate = useNavigate()
  const location = useLocation()
  const [create, setCreate] = useState(false)
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  const onCreate = () => user ? setCreate(true) : navigate('/login')
  return <div className="pc-app"><a className="pc-skip" href="#main-content">Skip to content</a><Navbar onCreate={onCreate} /><div id="main-content" className="pc-main"><Outlet context={{ onCreate }} /></div>{create && user && <Modal title="Create a new post" onClose={() => setCreate(false)}><div className="pc-compose-intro"><span>✳</span><h3>A moment worth sharing.</h3><p>A photo, a thought, a little piece of your day.</p></div><CreatePost user={user} onPost={async (values) => { await publish(values); setCreate(false); navigate('/') }} /></Modal>}</div>
}
function AdminRoute() { const { user } = useAuth(); return !user ? <Navigate to="/login" replace /> : user.role !== 'admin' ? <Navigate to="/" replace /> : <AdminDashboard /> }
function AuthRoute({ mode }) { const { user } = useAuth(); return user ? <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace /> : <AuthPage key={mode} mode={mode} /> }
export default function App() {
  return <BrowserRouter><AuthProvider><SocialProvider><Routes><Route element={<SiteLayout />}><Route path="/" element={<Home />} /><Route path="/explore" element={<Discover />} /><Route path="/search" element={<Discover mode="search" />} /><Route path="/saved" element={<Discover mode="saved" />} /><Route path="/notifications" element={<Activity />} /><Route path="/profile/:id" element={<Profile />} /><Route path="/post/:id" element={<PostPage />} /></Route><Route path="/login" element={<AuthRoute mode="login" />} /><Route path="/register" element={<AuthRoute mode="register" />} /><Route path="/admin/*" element={<AdminRoute />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></SocialProvider></AuthProvider></BrowserRouter>
}
