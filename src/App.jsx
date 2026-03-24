import { useState, useEffect } from 'react'
import './styles/main.css'
import Login from './components/Login.jsx'
import Navbar from './components/Navbar.jsx'
import Dashboard from './components/Dashboard.jsx'
import Analytics from './components/Analytics.jsx'
import TaskManager from './components/TaskManager.jsx'
import CalendarView from './components/CalendarView.jsx'
import Games from './components/Games.jsx'

// ── LocalStorage helpers ──────────────────────────────────────
const LS = {
  get: (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  del: (k)    => { try { localStorage.removeItem(k) } catch {} },
}

const SEED_TASKS = [
  { id: 1, text: 'Reply to pending emails',       tier: 'quick',  done: false, created: Date.now() - 86400000 * 4, date: null },
  { id: 2, text: 'Review project proposal draft', tier: 'deep',   done: false, created: Date.now() - 86400000 * 3, date: null },
  { id: 3, text: 'Update backlog & triage inbox', tier: 'quick',  done: false, created: Date.now() - 86400000 * 2, date: null },
  { id: 4, text: 'Schedule weekly team sync',     tier: 'medium', done: false, created: Date.now() - 86400000,     date: null },
  { id: 5, text: 'Write literature review section',tier: 'deep',  done: false, created: Date.now() - 3600000 * 6, date: null },
  { id: 6, text: 'Organise downloads folder',     tier: 'quick',  done: false, created: Date.now() - 3600000,     date: null },
  { id: 7, text: 'Read research papers',          tier: 'deep',   done: true,  created: Date.now() - 86400000 * 5, date: null },
  { id: 8, text: 'Draft presentation outline',    tier: 'medium', done: false, created: Date.now() - 3600000 * 2, date: null },
]

export default function App() {
  // Auth
  const [user, setUser] = useState(() => LS.get('em_user', null))

  // Theme — persisted, applied to <html> as data-theme attribute
  const [theme, setTheme] = useState(() => LS.get('em_theme', 'dark'))

  // Navigation
  const [page, setPage] = useState('dashboard')

  // Global state
  const [tasks, setTasks]   = useState(() => {
    const saved = LS.get('em_tasks', null)
    return saved?.length ? saved : SEED_TASKS
  })
  const [energy, setEnergy]           = useState(() => LS.get('em_energy', null))
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Apply theme to <html> so CSS variables cascade everywhere
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    LS.set('em_theme', theme)
  }, [theme])

  // Persist
  useEffect(() => { LS.set('em_tasks',  tasks)  }, [tasks])
  useEffect(() => { LS.set('em_energy', energy) }, [energy])
  useEffect(() => { LS.set('em_user',   user)   }, [user])

  // ── Logout — clears session and returns to login screen ──────
  const handleLogout = () => {
    LS.del('em_user')
    setUser(null)
    setPage('dashboard')
    setEnergy(null)
  }

  // ── Theme toggle ─────────────────────────────────────────────
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  // Task helpers
  const addTask    = (task) => setTasks(prev => [...prev, { ...task, id: Date.now(), created: Date.now() }])
  const toggleTask = (id)   => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  const deleteTask = (id)   => setTasks(prev => prev.filter(t => t.id !== id))

  // Energy match algorithm
  const TIER_MAP = { quick: ['quick'], medium: ['medium', 'quick'], deep: ['deep', 'medium', 'quick'] }
  const getSuggested = () => {
    if (!energy) return null
    const pool = tasks.filter(t => !t.done && TIER_MAP[energy].includes(t.tier))
    if (!pool.length) return null
    return pool.reduce((a, b) => a.created < b.created ? a : b)
  }

  if (!user) {
    return <Login onLogin={setUser} theme={theme} toggleTheme={toggleTheme} />
  }

  const sharedProps = { tasks, addTask, toggleTask, deleteTask, energy, setEnergy, getSuggested, user }

  const energyColor = energy === 'quick' ? 'var(--green)' : energy === 'medium' ? 'var(--amber)' : 'var(--purple)'
  const energyBg    = energy === 'quick' ? 'rgba(0,255,136,0.08)' : energy === 'medium' ? 'rgba(255,183,0,0.08)' : 'rgba(168,85,247,0.08)'
  const energyLabel = energy === 'quick' ? '⚡ Low Energy' : energy === 'medium' ? '🔥 Normal' : '🌊 High Focus'

  return (
    <div className="app-layout">
      <Navbar
        page={page}
        setPage={setPage}
        collapsed={sidebarCollapsed}
        pendingCount={tasks.filter(t => !t.done).length}
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <div className="main-area">
        {/* ── Topbar ── */}
        <div className="topbar">
          <button className="topbar-toggle" onClick={() => setSidebarCollapsed(c => !c)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="6"  x2="21" y2="6"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          <div className="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input placeholder="Search tasks, analytics…" />
          </div>

          {/* Current energy indicator */}
          {energy && (
            <div className="energy-topbar-chip" style={{ borderColor: energyColor, color: energyColor, background: energyBg }}>
              {energyLabel}
            </div>
          )}

          <div className="topbar-right">
            {/* Theme toggle button */}
            <button
              className="topbar-toggle"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              style={{ fontSize: '1rem' }}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Notifications */}
            <button className="notif-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
              <div className="notif-dot" />
            </button>

            {/* User chip */}
            <div className="user-chip">
              <div className="avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
              <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{user.name}</span>
            </div>

            {/* Logout button */}
            <button
              className="btn btn-sm btn-danger"
              onClick={handleLogout}
              title="Logout"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* ── Pages ── */}
        <div className="content-area">
          {page === 'dashboard' && <Dashboard {...sharedProps} setPage={setPage} />}
          {page === 'analytics' && <Analytics {...sharedProps} />}
          {page === 'tasks'     && <TaskManager {...sharedProps} />}
          {page === 'calendar'  && <CalendarView {...sharedProps} />}
          {page === 'games'     && <Games />}
        </div>
      </div>
    </div>
  )
}
