import { useState, useCallback } from 'react'

const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]

function checkWinner(board) {
  for (const [a, b, c] of WINS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  return null
}

function findBest(board, player) {
  for (const [a, b, c] of WINS) {
    const row = [board[a], board[b], board[c]]
    if (row.filter(v => v === player).length === 2 && row.includes('')) {
      const idx = [a, b, c][row.indexOf('')]
      return idx
    }
  }
  return null
}

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(''))
  const [status, setStatus] = useState('Your turn (X)')
  const [active, setActive] = useState(true)
  const [score, setScore] = useState({ X: 0, O: 0, draw: 0 })

  const cpuMove = useCallback((b) => {
    const empty = b.map((v, i) => v ? null : i).filter(x => x !== null)
    if (!empty.length) return
    let move = findBest(b, 'O') ?? findBest(b, 'X') ?? (b[4] === '' ? 4 : null) ?? empty[Math.floor(Math.random() * empty.length)]
    const nb = [...b]; nb[move] = 'O'
    setBoard(nb)
    const winner = checkWinner(nb)
    if (winner) {
      setStatus('CPU wins! 🤖')
      setScore(s => ({ ...s, O: s.O + 1 }))
      setActive(false)
    } else if (nb.every(v => v)) {
      setStatus("It's a draw!")
      setScore(s => ({ ...s, draw: s.draw + 1 }))
      setActive(false)
    } else {
      setStatus('Your turn (X)')
    }
  }, [])

  const click = (i) => {
    if (!active || board[i]) return
    const nb = [...board]; nb[i] = 'X'
    setBoard(nb)
    const winner = checkWinner(nb)
    if (winner) {
      setStatus('🎉 You win!')
      setScore(s => ({ ...s, X: s.X + 1 }))
      setActive(false)
      return
    }
    if (nb.every(v => v)) {
      setStatus("It's a draw!")
      setScore(s => ({ ...s, draw: s.draw + 1 }))
      setActive(false)
      return
    }
    setStatus('CPU thinking…')
    setTimeout(() => cpuMove(nb), 420)
  }

  const reset = () => {
    setBoard(Array(9).fill(''))
    setStatus('Your turn (X)')
    setActive(true)
  }

  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      {/* Score */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 16 }}>
        {[['You (X)', score.X, 'var(--cyan)'], ['Draw', score.draw, 'var(--text2)'], ['CPU (O)', score.O, 'var(--purple)']].map(([l, v, c]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.5rem', fontWeight: 700, color: c }}>{v}</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      <div className="ttt-board">
        {board.map((v, i) => (
          <div key={i} className={`ttt-cell ${v ? 'taken ' + (v === 'X' ? 'x' : 'o') : ''}`} onClick={() => click(i)}>
            {v}
          </div>
        ))}
      </div>

      <div style={{ color: 'var(--text2)', fontSize: '0.875rem', margin: '14px 0' }}>{status}</div>
      <button className="btn btn-cyan btn-sm" onClick={reset}>New Game</button>
    </div>
  )
}
