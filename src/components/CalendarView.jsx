import { useState } from 'react'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAY_NAMES = ['Su','Mo','Tu','We','Th','Fr','Sa']

export default function CalendarView({ tasks, addTask, toggleTask, deleteTask }) {
  const today = new Date()
  const [year, setYear]     = useState(today.getFullYear())
  const [month, setMonth]   = useState(today.getMonth())
  const [selected, setSelected] = useState(null)
  const [taskText, setTaskText] = useState('')
  const [tier, setTier]     = useState('quick')

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1) } else setMonth(m => m - 1) }
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1) } else setMonth(m => m + 1) }

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const toDateStr = (d) => `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
  const todayStr  = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`

  const addCalTask = () => {
    if (!taskText.trim() || !selected) return
    addTask({ text: taskText.trim(), tier, done: false, date: selected })
    setTaskText('')
  }

  const calTasks = selected
    ? tasks.filter(t => t.date === selected)
    : tasks.filter(t => t.date)

  const calTitle = selected ? `Tasks for ${selected}` : 'Tasks with Dates'

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Calendar</div>
        <div className="page-subtitle">Schedule tasks to specific dates</div>
      </div>

      <div className="grid-2">
        {/* Calendar */}
        <div className="card">
          <div className="cal-header">
            <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
            <div className="cal-month">{MONTHS[month]} {year}</div>
            <button className="cal-nav-btn" onClick={nextMonth}>›</button>
          </div>

          <div className="cal-grid">
            {DAY_NAMES.map(d => <div key={d} className="cal-day-name">{d}</div>)}
            {Array(firstDay).fill(null).map((_, i) => <div key={`e${i}`} className="cal-day empty" />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
              const ds = toDateStr(d)
              const isToday = ds === todayStr
              const hasTasks = tasks.some(t => t.date === ds)
              const isSel = selected === ds
              return (
                <div
                  key={d}
                  className={`cal-day${isToday ? ' today' : ''}${isSel ? ' selected' : ''}${hasTasks ? ' has-task' : ''}`}
                  onClick={() => setSelected(isSel ? null : ds)}
                >
                  {d}
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div style={{ marginTop: 16, display: 'flex', gap: 16, fontSize: '0.72rem', color: 'var(--text2)' }}>
            <span><span style={{ color: 'var(--cyan)' }}>■</span> Today</span>
            <span><span style={{ color: 'var(--purple)' }}>■</span> Selected</span>
            <span>• Has tasks</span>
          </div>
        </div>

        {/* Right panel */}
        <div>
          <div className="card mb-16">
            <div className="card-title">
              {selected ? `Add Task to ${selected}` : 'Select a Date'}
            </div>
            {selected ? (
              <>
                <div className="form-group">
                  <input
                    className="form-input"
                    placeholder="Task description..."
                    value={taskText}
                    onChange={e => setTaskText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addCalTask()}
                  />
                </div>
                <div className="form-row">
                  <select className="form-input" value={tier} onChange={e => setTier(e.target.value)}>
                    <option value="quick">⚡ Quick</option>
                    <option value="medium">🔥 Medium</option>
                    <option value="deep">🌊 Deep</option>
                  </select>
                  <button className="btn btn-cyan" onClick={addCalTask}>Add Task</button>
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--text3)', fontSize: '0.82rem' }}>
                Click a day on the calendar to add a task to it.
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-header">
              <div className="section-title" style={{ fontSize: '0.75rem' }}>{calTitle}</div>
              {selected && <button className="btn btn-sm" onClick={() => setSelected(null)}>Clear</button>}
            </div>
            {calTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📅</div>
                {selected ? 'No tasks for this date.' : 'No scheduled tasks.'}
              </div>
            ) : calTasks.map(t => (
              <div key={t.id} className="task-item">
                <button className={`task-check ${t.done ? 'done' : ''}`} onClick={() => toggleTask(t.id)}>
                  {t.done ? '✓' : ''}
                </button>
                <div style={{ flex: 1 }}>
                  <span className={`task-text ${t.done ? 'done' : ''}`}>{t.text}</span>
                  {!selected && <span className="task-date-tag">📅 {t.date}</span>}
                </div>
                <span className={`tier-tag tier-${t.tier}`}>{t.tier}</span>
                <button className="task-delete-btn" onClick={() => deleteTask(t.id)}>✕</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
