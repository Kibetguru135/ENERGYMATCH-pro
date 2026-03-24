import { useState, useEffect } from 'react'

const WORDS = ['BRAIN','FOCUS','TASKS','LIGHT','POWER','THINK','SMART','QUICK','DRIVE','CRAFT','BLEND','FLAME','STORM','GLIDE','TRACE']

function scoreGuess(guess, target) {
  const result = Array(5).fill('absent')
  const tArr   = target.split('')
  const used   = Array(5).fill(false)
  // Correct pass
  for (let i = 0; i < 5; i++) {
    if (guess[i] === tArr[i]) { result[i] = 'correct'; used[i] = true }
  }
  // Present pass
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue
    const j = tArr.findIndex((c, k) => c === guess[i] && !used[k])
    if (j >= 0) { result[i] = 'present'; used[j] = true }
  }
  return result
}

export default function WordGame() {
  const [target, setTarget]   = useState(() => WORDS[Math.floor(Math.random() * WORDS.length)])
  const [guesses, setGuesses] = useState([]) // [{word, scores}]
  const [input, setInput]     = useState('')
  const [msg, setMsg]         = useState('')
  const [won, setWon]         = useState(false)
  const [lost, setLost]       = useState(false)

  const submit = () => {
    const w = input.toUpperCase().trim()
    if (w.length !== 5) { setMsg('Enter a 5-letter word'); return }
    const scores = scoreGuess(w, target)
    const next = [...guesses, { word: w, scores }]
    setGuesses(next)
    setInput('')
    if (w === target) { setMsg('🎉 Correct!'); setWon(true); return }
    if (next.length >= 6) { setMsg(`Game over! Word was: ${target}`); setLost(true); return }
    setMsg(`${6 - next.length} attempts left`)
  }

  const reset = () => {
    setTarget(WORDS[Math.floor(Math.random() * WORDS.length)])
    setGuesses([]); setInput(''); setMsg(''); setWon(false); setLost(false)
  }

  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginBottom: 12 }}>
        Guess the 5-letter word · 6 attempts
      </div>

      {/* Grid */}
      <div className="word-grid">
        {Array.from({ length: 6 }, (_, r) => {
          const g = guesses[r]
          return (
            <div key={r} className="word-row">
              {Array.from({ length: 5 }, (_, c) => (
                <div key={c} className={`letter-tile ${g ? g.scores[c] : ''}`}>
                  {g ? g.word[c] : ''}
                </div>
              ))}
            </div>
          )
        })}
      </div>

      {!won && !lost && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '14px 0' }}>
          <input
            className="form-input"
            style={{ width: 160, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.1em' }}
            maxLength={5}
            value={input}
            onChange={e => setInput(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="GUESS"
            autoFocus
          />
          <button className="btn btn-cyan" onClick={submit}>Go</button>
        </div>
      )}

      <div style={{ minHeight: 24, fontSize: '0.875rem', color: won ? 'var(--green)' : lost ? 'var(--pink)' : 'var(--text2)', margin: '8px 0' }}>
        {msg}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 14 }}>
        <span style={{ color: 'var(--green)' }}>■ Correct</span>
        <span style={{ color: 'var(--amber)' }}>■ Wrong spot</span>
        <span style={{ color: 'var(--text3)' }}>■ Not in word</span>
      </div>

      <button className="btn btn-sm btn-purple" onClick={reset}>New Word</button>
    </div>
  )
}
