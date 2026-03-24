import { useState, useCallback, useEffect, useRef } from 'react'
import TicTacToe from './games/TicTacToe.jsx'
import WordGame  from './games/WordGame.jsx'

// ── Memory Match ──────────────────────────────────────────────
const EMOJIS = ['⚡','🔥','🌊','🧠','💡','🎯','🚀','⭐']

function MemoryMatch() {
  const init = () => {
    const pairs = [...EMOJIS, ...EMOJIS].sort(() => Math.random() - 0.5)
    return pairs.map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
  }
  const [cards, setCards]   = useState(init)
  const [flipped, setFlipped] = useState([])
  const [locked, setLocked]   = useState(false)
  const [moves, setMoves]     = useState(0)

  const matched = cards.filter(c => c.matched).length

  const click = (id) => {
    if (locked) return
    const card = cards.find(c => c.id === id)
    if (!card || card.flipped || card.matched) return
    const next = cards.map(c => c.id === id ? { ...c, flipped: true } : c)
    const nowFlipped = [...flipped, id]
    setCards(next)
    setFlipped(nowFlipped)
    if (nowFlipped.length === 2) {
      setLocked(true)
      setMoves(m => m + 1)
      const [a, b] = nowFlipped.map(i => next.find(c => c.id === i))
      if (a.emoji === b.emoji) {
        setCards(prev => prev.map(c => nowFlipped.includes(c.id) ? { ...c, matched: true } : c))
        setFlipped([])
        setLocked(false)
      } else {
        setTimeout(() => {
          setCards(prev => prev.map(c => nowFlipped.includes(c.id) ? { ...c, flipped: false } : c))
          setFlipped([])
          setLocked(false)
        }, 900)
      }
    }
  }

  const reset = () => { setCards(init()); setFlipped([]); setLocked(false); setMoves(0) }

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.5rem', color: 'var(--cyan)' }}>{moves}</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Moves</div>
        </div>
        <div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.5rem', color: 'var(--green)' }}>{matched / 2}</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Pairs</div>
        </div>
      </div>
      <div className="memory-grid">
        {cards.map(c => (
          <div
            key={c.id}
            className={`mem-card ${c.flipped || c.matched ? 'flipped' : ''} ${c.matched ? 'matched' : ''}`}
            onClick={() => click(c.id)}
          >
            {(c.flipped || c.matched) ? c.emoji : ''}
          </div>
        ))}
      </div>
      {matched === cards.length && (
        <div style={{ color: 'var(--green)', margin: '14px 0', fontFamily: 'Orbitron, monospace', fontSize: '0.9rem' }}>
          🎉 All matched in {moves} moves!
        </div>
      )}
      <button className="btn btn-sm btn-purple" style={{ marginTop: 14 }} onClick={reset}>Restart</button>
    </div>
  )
}

// ── Math Sprint ───────────────────────────────────────────────
function MathSprint() {
  const genQ = () => {
    const ops = ['+', '-', '×']
    const op = ops[Math.floor(Math.random() * ops.length)]
    let a = Math.floor(Math.random() * 12) + 1
    let b = Math.floor(Math.random() * 12) + 1
    if (op === '-' && b > a) [a, b] = [b, a]
    const ans = op === '+' ? a + b : op === '-' ? a - b : a * b
    return { a, b, op, ans }
  }

  const [q, setQ]         = useState(genQ)
  const [input, setInput] = useState('')
  const [score, setScore] = useState(0)
  const [time, setTime]   = useState(30)
  const [active, setActive] = useState(true)
  const [flash, setFlash]   = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTime(t => {
        if (t <= 1) { clearInterval(timerRef.current); setActive(false); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  const submit = () => {
    if (!active) return
    if (parseInt(input) === q.ans) {
      setScore(s => s + 10)
      setFlash('correct')
    } else {
      setFlash('wrong')
    }
    setTimeout(() => setFlash(null), 400)
    setInput('')
    setQ(genQ())
  }

  const reset = () => {
    clearInterval(timerRef.current)
    setQ(genQ()); setInput(''); setScore(0); setTime(30); setActive(true); setFlash(null)
    timerRef.current = setInterval(() => {
      setTime(t => { if (t <= 1) { clearInterval(timerRef.current); setActive(false); return 0 } return t - 1 })
    }, 1000)
  }

  return (
    <div className="math-display">
      <div className="math-scoreboard">
        <div className="math-score-item">
          <div className="math-score-num" style={{ color: 'var(--cyan)' }}>{score}</div>
          <div className="math-score-label">Score</div>
        </div>
        <div className="math-score-item">
          <div className="math-score-num" style={{ color: time <= 10 ? 'var(--pink)' : 'var(--amber)' }}>{time}s</div>
          <div className="math-score-label">Time</div>
        </div>
      </div>

      {active ? (
        <>
          <div className="math-question" style={{ color: flash === 'correct' ? 'var(--green)' : flash === 'wrong' ? 'var(--pink)' : 'var(--text)', transition: 'color 0.15s' }}>
            {q.a} {q.op} {q.b} = ?
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <input
              className="form-input"
              type="number"
              style={{ width: 120, textAlign: 'center', fontSize: '1.25rem' }}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              autoFocus
            />
            <button className="btn btn-cyan" onClick={submit}>✓</button>
          </div>
        </>
      ) : (
        <div style={{ padding: '20px 0' }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '2rem', color: 'var(--cyan)' }}>{score}</div>
          <div style={{ color: 'var(--text2)', marginTop: 8, marginBottom: 16 }}>Final Score — {score / 10} correct</div>
          <button className="btn btn-cyan" onClick={reset}>Play Again</button>
        </div>
      )}
    </div>
  )
}

// ── Games Hub ─────────────────────────────────────────────────
const GAME_LIST = [
  { id: 'ttt',    emoji: '⚔️',  name: 'Tic-Tac-Toe', desc: 'Classic 3×3 strategy vs CPU' },
  { id: 'word',   emoji: '🔤',  name: 'Word Cipher',  desc: 'Guess the 5-letter word in 6 tries' },
  { id: 'memory', emoji: '🧠',  name: 'Memory Match', desc: 'Flip and match emoji pairs' },
  { id: 'math',   emoji: '🔢',  name: 'Math Sprint',  desc: '30-second mental arithmetic race' },
]

export default function Games() {
  const [active, setActive] = useState(null)

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-title">Break Room — Games</div>
        <div className="page-subtitle">Take a mental break and recharge</div>
      </div>

      {!active ? (
        <div className="games-grid">
          {GAME_LIST.map(g => (
            <div key={g.id} className="game-tile" onClick={() => setActive(g.id)}>
              <div className="game-emoji">{g.emoji}</div>
              <div className="game-name">{g.name}</div>
              <div className="game-desc">{g.desc}</div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <div className="game-back-btn">
            <button className="btn btn-sm" onClick={() => setActive(null)}>← Back to Games</button>
            <span className="game-area-title">
              {GAME_LIST.find(g => g.id === active)?.emoji} {GAME_LIST.find(g => g.id === active)?.name}
            </span>
          </div>
          <div className="card" style={{ maxWidth: 540, margin: '0 auto' }}>
            {active === 'ttt'    && <TicTacToe />}
            {active === 'word'   && <WordGame />}
            {active === 'memory' && <MemoryMatch />}
            {active === 'math'   && <MathSprint />}
          </div>
        </div>
      )}
    </div>
  )
}
