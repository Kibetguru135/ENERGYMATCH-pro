import { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

export default function Analytics({ tasks }) {
  const barRef    = useRef(null)
  const donutRef  = useRef(null)
  const lineRef   = useRef(null)
  const barC = useRef(null), donutC = useRef(null), lineC = useRef(null)

  const done    = tasks.filter(t => t.done).length
  const pending = tasks.filter(t => !t.done).length
  const rate    = tasks.length ? Math.round(done / tasks.length * 100) : 0
  const deep    = tasks.filter(t => t.tier === 'deep').length
  const medium  = tasks.filter(t => t.tier === 'medium').length
  const quick   = tasks.filter(t => t.tier === 'quick').length

  const tOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
    scales: { x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#5a5480', font: { size: 10 } } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#5a5480', font: { size: 10 } } } }
  }

  useEffect(() => {
    if (barRef.current) {
      barC.current?.destroy()
      barC.current = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            { label: 'Completed', data: [3, 5, 4, 7, 6, 2, 4], backgroundColor: 'rgba(168,85,247,0.5)', borderColor: '#a855f7', borderWidth: 1, borderRadius: 4 },
            { label: 'Added',     data: [4, 3, 5, 4, 5, 3, 2], backgroundColor: 'rgba(0,245,255,0.25)', borderColor: '#00f5ff', borderWidth: 1, borderRadius: 4 },
          ]
        },
        options: { ...tOpts, plugins: { legend: { display: true, labels: { color: '#9d96c8', font: { size: 11 }, boxWidth: 12 } } } }
      })
    }
    if (donutRef.current) {
      donutC.current?.destroy()
      donutC.current = new Chart(donutRef.current, {
        type: 'doughnut',
        data: {
          labels: ['Deep Focus', 'Medium', 'Quick'],
          datasets: [{ data: [deep || 1, medium || 1, quick || 1], backgroundColor: ['rgba(0,245,255,0.7)', 'rgba(168,85,247,0.7)', 'rgba(0,255,136,0.7)'], borderColor: ['#00f5ff', '#a855f7', '#00ff88'], borderWidth: 1.5 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '65%',
          plugins: { legend: { display: true, position: 'bottom', labels: { color: '#9d96c8', font: { size: 11 }, boxWidth: 12, padding: 12 } } }
        }
      })
    }
    if (lineRef.current) {
      lineC.current?.destroy()
      lineC.current = new Chart(lineRef.current, {
        type: 'line',
        data: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [{ label: 'Productivity Score', data: [62, 71, 68, 79], borderColor: '#00f5ff', backgroundColor: 'rgba(0,245,255,0.07)', fill: true, tension: 0.4, pointBackgroundColor: '#00f5ff', pointRadius: 4 }]
        },
        options: tOpts
      })
    }
    return () => { barC.current?.destroy(); donutC.current?.destroy(); lineC.current?.destroy() }
  }, [tasks])

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Analytics Hub</div>
        <div className="page-subtitle">Your productivity intelligence at a glance</div>
      </div>

      <div className="grid-4 mb-20">
        {[
          { label: 'Completion Rate', value: `${rate}%`, color: 'c-cyan' },
          { label: 'Total Done', value: done, color: 'c-purple' },
          { label: 'Day Streak', value: 7, color: 'c-green' },
          { label: 'Backlog', value: pending, color: 'c-pink' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Task Completion Rate</div>
          <div style={{ height: 220 }}><canvas ref={barRef} /></div>
        </div>
        <div className="card">
          <div className="card-title">Energy Level Distribution</div>
          <div style={{ height: 220 }}><canvas ref={donutRef} /></div>
        </div>
      </div>

      <div className="card mb-16">
        <div className="card-title">Productivity Trend</div>
        <div style={{ height: 160 }}><canvas ref={lineRef} /></div>
      </div>

      <div className="card">
        <div className="card-title">Performance Breakdown</div>
        <div style={{ marginTop: 8 }}>
          {[
            { label: 'Deep Focus Tasks', pct: 78, grad: 'linear-gradient(90deg,var(--purple),var(--cyan))', c: 'var(--purple)' },
            { label: 'Medium Energy Tasks', pct: 64, grad: 'linear-gradient(90deg,var(--amber),var(--pink))', c: 'var(--amber)' },
            { label: 'Quick Wins', pct: 91, grad: 'linear-gradient(90deg,var(--green),var(--cyan))', c: 'var(--green)' },
            { label: 'On-time Completion', pct: 72, grad: 'linear-gradient(90deg,var(--cyan),var(--purple))', c: 'var(--cyan)' },
          ].map(p => (
            <div key={p.label} className="progress-wrap">
              <div className="progress-labels">
                <span style={{ fontSize: '0.82rem' }}>{p.label}</span>
                <span style={{ color: p.c, fontWeight: 600 }}>{p.pct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${p.pct}%`, background: p.grad }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
