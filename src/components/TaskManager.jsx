import { useState, useRef, useEffect } from 'react'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const ENERGY_LABELS = { quick: '⚡ Low Energy', medium: '🔥 Normal', deep: '🌊 High Focus' }

function timeAgo(ts) {
  const d = Date.now() - ts
  if (d < 3600000) return `${Math.max(1, Math.round(d / 60000))}m ago`
  if (d < 86400000) return `${Math.round(d / 3600000)}h ago`
  return `${Math.round(d / 86400000)}d ago`
}

export default function TaskManager({ tasks, addTask, toggleTask, deleteTask, energy, setEnergy, getSuggested }) {
  const [text, setText] = useState('')
  const [tier, setTier] = useState('quick')
  const [date, setDate] = useState('')
  const [filter, setFilter] = useState('all')
  const pieRef = useRef(null)
  const pieC = useRef(null)

  const suggested = getSuggested()

  const today = new Date().toISOString().split('T')[0]

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    addTask({ text: text.trim(), tier, done: false, date: date || null })
    setText('')
  }

  const filtered = tasks
    .filter(t => filter === 'all' || t.tier === filter)
    .sort((a, b) => a.done - b.done || a.created - b.created)

  useEffect(() => {
    if (!pieRef.current) return
    pieC.current?.destroy()
    const d = tasks.filter(t => t.done).length
    const p = tasks.filter(t => !t.done).length
    pieC.current = new Chart(pieRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Pending'],
        datasets: [{ data: [d || 1, p || 1], backgroundColor: ['rgba(0,255,136,0.65)', 'rgba(168,85,247,0.3)'], borderColor: ['#00ff88', '#a855f7'], borderWidth: 1.5 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '65%',
        plugins: { legend: { display: true, position: 'bottom', labels: { color: '#9d96c8', font: { size: 11 }, boxWidth: 12, padding: 10 } } }
      }
    })
    return () => pieC.current?.destroy()
  }, [tasks])

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Task Manager</div>
        <div className="page-subtitle">Add, manage, and match tasks to your energy</div>
      </div>

      <div className="grid-2">
        {/* Left column */}
        <div>
          {/* Add task */}
          <div className="card mb-16">
            <div className="card-title">Add New Task</div>
            <form onSubmit={submit}>
              <div className="form-group">
                <input className="form-input" placeholder="What needs doing?" value={text} onChange={e => setText(e.target.value)} />
              </div>
              <div className="form-row">
                <select className="form-input" value={tier} onChange={e => setTier(e.target.value)}>
                  <option value="quick">⚡ Quick</option>
                  <option value="medium">🔥 Medium</option>
                  <option value="deep">🌊 Deep Focus</option>
                </select>
                <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} defaultValue={today} />
                <button className="btn btn-cyan" type="submit">Add</button>
              </div>
            </form>
          </div>

          {/* Task list */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Tasks</div>
              <select className="form-input" style={{ width: 'auto', fontSize: '0.75rem', padding: '5px 10px' }} value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All Tiers</option>
                <option value="quick">Quick</option>
                <option value="medium">Medium</option>
                <option value="deep">Deep</option>
              </select>
            </div>
            {filtered.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📋</div>No tasks here.</div>
            ) : filtered.map(t => (
              <div key={t.id} className="task-item">
                <button className={`task-check ${t.done ? 'done' : ''}`} onClick={() => toggleTask(t.id)}>
                  {t.done ? '✓' : ''}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className={`task-text ${t.done ? 'done' : ''}`}>{t.text}</span>
                  {t.date && <span className="task-date-tag">📅 {t.date}</span>}
                </div>
                <span className={`tier-tag tier-${t.tier}`}>{t.tier}</span>
                <button className="task-delete-btn" onClick={() => deleteTask(t.id)}>✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div>
          {/* Energy match */}
          <div className="card mb-16">
            <div className="card-title">Energy Match — Right Now</div>
            <div className="energy-selector mb-12">
              {['quick', 'medium', 'deep'].map(e => (
                <button
                  key={e}
                  className={`e-btn ${energy === e ? `e-${e}` : ''}`}
                  onClick={() => setEnergy(energy === e ? null : e)}
                >
                  {ENERGY_LABELS[e]}
                </button>
              ))}
            </div>
            {energy ? (
              suggested ? (
                <div className="suggested-banner">
                  <div className="suggested-label">Suggested for {ENERGY_LABELS[energy]}</div>
                  <div className="suggested-task">{suggested.text}</div>
                  <div className="suggested-sub">{suggested.tier.toUpperCase()} · {timeAgo(suggested.created)} · Oldest match</div>
                </div>
              ) : (
                <div style={{ color: 'var(--text2)', fontSize: '0.82rem', padding: '12px 0' }}>
                  No matching tasks for this energy level.
                </div>
              )
            ) : (
              <div style={{ color: 'var(--text3)', fontSize: '0.82rem' }}>Select an energy level above.</div>
            )}
          </div>

          {/* Pie chart */}
          <div className="card">
            <div className="card-title">Completion Overview</div>
            <div style={{ height: 220 }}><canvas ref={pieRef} /></div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 24, fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--green)' }}>✓ Done: {tasks.filter(t => t.done).length}</span>
              <span style={{ color: 'var(--purple)' }}>○ Pending: {tasks.filter(t => !t.done).length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
