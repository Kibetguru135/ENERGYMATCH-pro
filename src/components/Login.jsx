import { useState } from 'react'

const DEMO = { name: 'Demo User', email: 'demo@energymatch.app' }

export default function Login({ onLogin }) {
  const [tab, setTab] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setErr('')
    if (!email || !pass) { setErr('Please fill in all fields.'); return }
    if (tab === 'register' && !name) { setErr('Please enter your name.'); return }
    onLogin({ name: tab === 'register' ? name : (email.split('@')[0]), email })
  }

  const demoLogin = () => onLogin(DEMO)

  return (
    <div className="login-page">
      <div className="login-bg-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">EM</div>
          <div className="login-title">EnergyMatch</div>
          <div className="login-subtitle">Work smarter by matching tasks to your energy</div>
        </div>

        <div className="login-tab-row">
          <div className={`login-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setErr('') }}>Sign In</div>
          <div className={`login-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); setErr('') }}>Register</div>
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
          {err && <div style={{ color: 'var(--pink)', fontSize: '0.8rem', marginBottom: '8px' }}>{err}</div>}
          <button className="login-btn" type="submit">
            {tab === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="divider">or</div>
        <button className="btn btn-full" style={{ textAlign: 'center' }} onClick={demoLogin}>
          Continue as Demo User →
        </button>
      </div>
    </div>
  )
}
