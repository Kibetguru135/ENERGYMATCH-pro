import { useState } from 'react'
import { loginUser, registerUser } from '../api.js'

export default function Login({ onLogin, theme, toggleTheme }) {
  const [tab,   setTab]   = useState('login')
  const [name,  setName]  = useState('')
  const [email, setEmail] = useState('')
  const [pass,  setPass]  = useState('')
  const [err,   setErr]   = useState('')
  const [busy,  setBusy]  = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (!email || !pass) { setErr('Please fill in all fields.'); return }
    if (tab === 'register' && !name) { setErr('Please enter your name.'); return }

    setBusy(true)
    try {
      let res
      if (tab === 'login') {
        res = await loginUser({ email, password: pass })
      } else {
        res = await registerUser({ name, email, password: pass })
      }
      // Backend returns { user: { name, email, ... } }
      onLogin(res.data.user)
    } catch (error) {
      // Show the error message from the backend if available
      const msg = error.response?.data?.message || 'Something went wrong. Please try again.'
      setErr(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-bg-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Theme toggle on login screen */}
      <button
        onClick={toggleTheme}
        style={{ position:'absolute', top:20, right:20, background:'none', border:'1px solid var(--border)', borderRadius:8, padding:'6px 10px', color:'var(--text2)', cursor:'pointer', fontSize:'1rem' }}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">EM</div>
          <div className="login-title">EnergyMatch</div>
          <div className="login-subtitle">Work smarter by matching tasks to your energy</div>
        </div>

        <div className="login-tab-row">
          <div className={`login-tab ${tab==='login'?'active':''}`}    onClick={() => { setTab('login');    setErr('') }}>Sign In</div>
          <div className={`login-tab ${tab==='register'?'active':''}`} onClick={() => { setTab('register'); setErr('') }}>Register</div>
        </div>

        <form onSubmit={submit}>
          {tab === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} />
          </div>

          {err && (
            <div style={{ color:'var(--pink)', fontSize:'0.8rem', marginBottom:10, padding:'8px 12px', background:'rgba(255,0,110,0.08)', borderRadius:8, border:'1px solid rgba(255,0,110,0.2)' }}>
              {err}
            </div>
          )}

          <button className="login-btn" type="submit" disabled={busy}>
            {busy ? 'PLEASE WAIT…' : tab === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </button>
        </form>
      </div>
    </div>
  )
}