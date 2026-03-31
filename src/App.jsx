import { useState, useEffect } from 'react'
import './styles/main.css'
import Login from './components/Login.jsx'
import Navbar from './components/Navbar.jsx'
import Dashboard from './components/Dashboard.jsx'
import Analytics from './components/Analytics.jsx'
import TaskManager from './components/TaskManager.jsx'
import CalendarView from './components/CalendarView.jsx'
import Games from './components/Games.jsx'
import { getTasks, createTask, updateTask, deleteTask, logoutUser, updateMe } from './api.js'

const LS = {
  get: (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  del: (k)    => { try { localStorage.removeItem(k) } catch {} },
}

export default function App() {
  const [user,    setUser]    = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [tasks,   setTasks]   = useState([])
  const [loading, setLoading] = useState(false)
  const [page,    setPage]    = useState('dashboard')
  const [energy,  setEnergy]  = useState(() => LS.get('em_energy', null))
  const [theme,   setTheme]   = useState(() => LS.get('em_theme', 'dark'))
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    LS.set('em_theme', theme)
  }, [theme])

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { default: api } = await import('./api.js')
        const res = await api.get('/users/me')
        setUser(res.data.user)
      } catch {
        setUser(null)
      } finally {
        setAuthChecked(true)
      }
    }
    checkAuth()
  }, [])

  useEffect(() => {
    if (!user) return
    const fetchTasks = async () => {
      setLoading(true)
      try {
        const res = await getTasks()
        setTasks(res.data.tasks)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchTasks()
  }, [user])

  const addTask = async (taskData) => {
    try {
      const res = await createTask(taskData)
      setTasks(prev => [...prev, res.data.task])
    } catch (err) { console.error(err) }
  }

  const toggleTask = async (id) => {
    const task = tasks.find(t => t._id === id)
    if (!task) return
    setTasks(prev => prev.map(t => t._id === id ? { ...t, done: !t.done } : t))
    try {
      await updateTask(id, { done: !task.done })
    } catch {
      setTasks(prev => prev.map(t => t._id === id ? { ...t, done: task.done } : t))
    }
  }

  const removeTask = async (id) => {
    const removed = tasks.find(t => t._id === id)
    setTasks(prev => prev.filter(t => t._id !== id))
    try {
      await deleteTask(id)
    } catch {
      setTasks(prev => [...prev, removed])
    }
  }

  const handleLogout = async () => {
    try { await logoutUser() } catch {}
    setUser(null); setTasks([]); setEnergy(null)
    LS.del('em_energy'); setPage('dashboard')
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (user) updateMe({ theme: next }).catch(() => {})
  }

  const handleSetEnergy = (e) => {
    setEnergy(e); LS.set('em_energy', e)
    if (user) updateMe({ energy: e }).catch(() => {})
  }

  const TIER_MAP = { quick: ['quick'], medium: ['medium','quick'], deep: ['deep','medium','quick'] }
  const getSuggested = () => {
    if (!energy) return null
    const pool = tasks.filter(t => !t.done && TIER_MAP[energy].includes(t.tier))
    if (!pool.length) return null
    return pool.reduce((a, b) => new Date(a.createdAt) < new Date(b.createdAt) ? a : b)
  }

  if (!authChecked) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg)' }}>
        <div style={{ fontFamily:'Orbitron,monospace', color:'var(--cyan)', fontSize:'0.9rem', letterSpacing:'0.1em' }}>LOADING…</div>
      </div>
    )
  }

  if (!user) return <Login onLogin={setUser} theme={theme} toggleTheme={toggleTheme} />

  const sharedProps = { tasks, loading, addTask, toggleTask, deleteTask: removeTask, energy, setEnergy: handleSetEnergy, getSuggested, user }
  const energyColor = energy === 'quick' ? 'var(--green)' : energy === 'medium' ? 'var(--amber)' : 'var(--purple)'
  const energyBg    = energy === 'quick' ? 'rgba(0,255,136,0.08)' : energy === 'medium' ? 'rgba(255,183,0,0.08)' : 'rgba(168,85,247,0.08)'
  const energyLabel = energy === 'quick' ? '⚡ Low Energy' : energy === 'medium' ? '🔥 Normal' : '🌊 High Focus'

  return (
    <div className="app-layout">
      <Navbar page={page} setPage={setPage} collapsed={sidebarCollapsed} pendingCount={tasks.filter(t=>!t.done).length} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} />
      <div className="main-area">
        <div className="topbar">
          <button className="topbar-toggle" onClick={() => setSidebarCollapsed(c => !c)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div className="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Search tasks, analytics…" />
          </div>
          {energy && <div className="energy-topbar-chip" style={{ borderColor:energyColor, color:energyColor, background:energyBg }}>{energyLabel}</div>}
          <div className="topbar-right">
            <button className="topbar-toggle" onClick={toggleTheme} style={{ fontSize:'1rem' }}>{theme==='dark'?'☀️':'🌙'}</button>
            <button className="notif-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>
              <div className="notif-dot" />
            </button>
            <div className="user-chip">
              <div className="avatar">{user.name?.[0]?.toUpperCase()||'U'}</div>
              <span style={{ fontSize:'0.8rem', fontWeight:500 }}>{user.name}</span>
            </div>
            <button className="btn btn-sm btn-danger" onClick={handleLogout} style={{ display:'flex', alignItems:'center', gap:6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Logout
            </button>
          </div>
        </div>
        <div className="content-area">
          {page==='dashboard' && <Dashboard {...sharedProps} setPage={setPage} />}
          {page==='analytics' && <Analytics {...sharedProps} />}
          {page==='tasks'     && <TaskManager {...sharedProps} />}
          {page==='calendar'  && <CalendarView {...sharedProps} />}
          {page==='games'     && <Games />}
        </div>
      </div>
    </div>
  )
}