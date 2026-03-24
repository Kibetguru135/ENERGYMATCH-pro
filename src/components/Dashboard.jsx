import { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const ENERGY_LABELS = { quick: '⚡ Low Energy', medium: '🔥 Normal', deep: '🌊 High Focus' }
const ENERGY_COLORS = { quick: 'var(--green)', medium: 'var(--amber)', deep: 'var(--purple)' }

function timeAgo(ts) {
  const d = Date.now() - ts
  if (d < 3600000) return `${Math.max(1, Math.round(d / 60000))}m ago`
  if (d < 86400000) return `${Math.round(d / 3600000)}h ago`
  return `${Math.round(d / 86400000)}d ago`
}

function TierTag({ tier }) {
  return <span className={`tier-tag tier-${tier}`}>{tier}</span>
}

export default function Dashboard({ tasks, toggleTask, energy, setEnergy, getSuggested, setPage }) {
  const lineRef = useRef(null)
  const pieRef  = useRef(null)
  const barRef  = useRef(null)
  const lineChart = useRef(null)
  const pieChart  = useRef(null)
  const barChart  = useRef(null)

  const pending = tasks.filter(t => !t.done).length
  const done    = tasks.filter(t => t.done).length
  const deep    = tasks.filter(t => !t.done && t.tier === 'deep').length
  const suggested = getSuggested()

  const chartDefaults = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#5a5480', font: { family: 'Exo 2', size: 10 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#5a5480', font: { family: 'Exo 2', size: 10 } } },
    }
  }

  useEffect(() => {
    // Line chart
    if (lineRef.current) {
      if (lineChart.current) lineChart.current.destroy()
      lineChart.current = new Chart(lineRef.current, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          datasets: [
            { label: 'Realtime', data: [30, 45, 38, 55, 70], borderColor: '#00f5ff', backgroundColor: 'rgba(0,245,255,0.06)', fill: true, tension: 0.4, pointBackgroundColor: '#00f5ff' },
            { label: 'Forecast', data: [25, 35, 50, 45, 65], borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.04)', fill: true, tension: 0.4, pointBackgroundColor: '#a855f7' },
          ]
        },
        options: {
          ...chartDefaults,
          plugins: {
            legend: { display: true, labels: { color: '#9d96c8', font: { family: 'Exo 2', size: 11 }, boxWidth: 12 } }
          }
        }
      })
    }
    // Pie
    if (pieRef.current) {
      if (pieChart.current) pieChart.current.destroy()
      const d = tasks.filter(t => t.tier === 'deep').length || 1
      const m = tasks.filter(t => t.tier === 'medium').length || 1
      const q = tasks.filter(t => t.tier === 'quick').length || 1
      pieChart.current = new Chart(pieRef.current, {
        type: 'doughnut',
        data: {
          labels: ['Deep', 'Medium', 'Quick'],
          datasets: [{ data: [d, m, q], backgroundColor: ['rgba(0,245,255,0.75)', 'rgba(168,85,247,0.75)', 'rgba(0,255,136,0.75)'], borderColor: ['#00f5ff', '#a855f7', '#00ff88'], borderWidth: 1.5 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '68%' }
      })
    }
    // Bar
    if (barRef.current) {
      if (barChart.current) barChart.current.destroy()
      barChart.current = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{ label: 'Tasks Done', data: [2, 5, 3, 6, 4, 2, 5], backgroundColor: 'rgba(0,245,255,0.35)', borderColor: '#00f5ff', borderWidth: 1, borderRadius: 4 }]
        },
        options: chartDefaults
      })
    }
    return () => {
      lineChart.current?.destroy()
      pieChart.current?.destroy()
      barChart.current?.destroy()
    }
  }, [tasks])

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">Command Center</div>
        <div className="page-subtitle">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      {/* Stat cards */}
      <div className="grid-4 mb-20">
        {[
          { label: 'Pending Tasks', value: pending, color: 'c-cyan', badge: 'Active', badgeType: 'up' },
          { label: 'Deep Focus', value: deep, color: 'c-purple', badge: deep > 3 ? 'High Load' : 'Good', badgeType: deep > 3 ? 'down' : 'up' },
          { label: 'Completed', value: done, color: 'c-green', badge: 'Done', badgeType: 'up' },
          { label: 'Total Tasks', value: tasks.length, color: 'c-pink', badge: 'All time', badgeType: 'neutral' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <span className={`stat-badge badge-${s.badgeType}`}>↑ {s.badge}</span>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid-3 mb-16">
        {/* Line chart - spans 2 */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="section-header">
            <div className="section-title">Signal Trends</div>
            <span className="live-dot">Live</span>
          </div>
          <div style={{ height: 200 }}><canvas ref={lineRef} /></div>
        </div>
        {/* Pie */}
        <div className="card">
          <div className="card-title">Focus Ratio</div>
          <div style={{ height: 150 }}><canvas ref={pieRef} /></div>
          <div style={{ marginTop: 12, fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[['var(--cyan)', 'Deep Focus', '38%'], ['var(--purple)', 'Medium', '35%'], ['var(--green)', 'Quick', '27%']].map(([c, l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: c }}>● {l}</span><span style={{ color: 'var(--text2)' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Energy + Tasks + Bar */}
      <div className="grid-2 mb-16">
        <div>
          <div className="section-header">
            <div className="section-title">Energy Match</div>
          </div>
          {/* Energy buttons */}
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
          {/* Suggested */}
          {energy ? (
            suggested ? (
              <div className="suggested-banner">
                <div className="suggested-label">Suggested for your {ENERGY_LABELS[energy]} mode</div>
                <div className="suggested-task">{suggested.text}</div>
                <div className="suggested-sub">
                  {suggested.tier.toUpperCase()} · Added {timeAgo(suggested.created)} · Oldest match
                </div>
              </div>
            ) : (
              <div className="suggested-banner" style={{ opacity: 0.5 }}>
                <div className="suggested-label">No matching tasks</div>
                <div className="suggested-task" style={{ fontSize: '0.875rem', fontFamily: 'inherit' }}>
                  All {energy} tasks done — add more below.
                </div>
              </div>
            )
          ) : (
            <div className="card" style={{ fontSize: '0.82rem', color: 'var(--text2)', textAlign: 'center', padding: '20px' }}>
              Select your energy level to get a task suggestion
            </div>
          )}
          {/* Recent pending tasks */}
          <div className="card mt-12">
            <div className="section-header">
              <div className="section-title">Active Tasks</div>
              <button className="btn btn-sm btn-cyan" onClick={() => setPage('tasks')}>View All →</button>
            </div>
            {tasks.filter(t => !t.done).slice(0, 5).map(t => (
              <div key={t.id} className="task-item">
                <button className={`task-check ${t.done ? 'done' : ''}`} onClick={() => toggleTask(t.id)}>
                  {t.done ? '✓' : ''}
                </button>
                <span className="task-text">{t.text}</span>
                <TierTag tier={t.tier} />
              </div>
            ))}
            {tasks.filter(t => !t.done).length === 0 && (
              <div className="empty-state"><div className="empty-icon">✓</div>All caught up!</div>
            )}
          </div>
        </div>

        {/* Bar chart */}
        <div className="card">
          <div className="card-title">Weekly Output</div>
          <div style={{ height: 200 }}><canvas ref={barRef} /></div>
        </div>
      </div>

      {/* Data table */}
      <div className="card">
        <div className="section-header">
          <div className="section-title">Channel Performance</div>
          <button className="btn btn-sm btn-cyan" onClick={() => setPage('analytics')}>Full Analytics →</button>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Channel</th><th>Score</th><th>Tasks Done</th><th>Growth</th><th>Status</th></tr>
          </thead>
          <tbody>
            {[
              ['Deep Focus', 91, 24, '+8.8%', 'active'],
              ['Quick Wins', 84, 38, '+6.4%', 'active'],
              ['Medium Flow', 73, 19, '+4.2%', 'pending'],
              ['Backlog Clear', 69, 12, '+2.1%', 'deep'],
            ].map(([ch, sc, td, gr, st]) => (
              <tr key={ch}>
                <td>{ch}</td><td>{sc}</td><td>{td}</td>
                <td style={{ color: 'var(--green)' }}>{gr}</td>
                <td><span className={`status-pill s-${st}`}>{st}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
