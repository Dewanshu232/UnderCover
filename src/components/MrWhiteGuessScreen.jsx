import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../hooks/useGame'

export default function MrWhiteGuessScreen() {
  const { state, submitMrWhiteGuess } = useGame()
  const { players, pendingEliminationId } = state
  const [guess, setGuess] = useState('')

  const mrWhite = players.find(p => p.id === pendingEliminationId)

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        className="w-full max-w-sm text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-5xl mb-5">👻</div>
        <h2 className="font-display text-2xl font-black mb-2" style={{ color: '#f1f5f9' }}>
          Last Chance
        </h2>
        <p className="text-sm mb-2" style={{ color: '#64748b' }}>
          <span style={{ color: '#a78bfa' }}>{mrWhite?.name}</span>, you've been caught!
        </p>
        <p className="text-sm mb-10" style={{ color: '#94a3b8' }}>
          But if you can guess the <strong style={{ color: '#f1f5f9' }}>civilian word</strong>, you still win!
        </p>

        <div
          className="rounded-3xl p-6 mb-6"
          style={{ background: '#12121e', border: '1px solid rgba(241,245,249,0.1)' }}
        >
          <p className="text-xs uppercase tracking-widest text-muted mb-4">What was the civilian word?</p>
          <input
            type="text"
            value={guess}
            onChange={e => setGuess(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && guess.trim() && submitMrWhiteGuess(guess)}
            placeholder="Type your guess..."
            autoFocus
            className="text-center text-lg"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          />
        </div>

        <motion.button
          className="w-full py-4 rounded-2xl font-bold text-white text-lg"
          style={{
            background: guess.trim() ? 'linear-gradient(135deg, #f1f5f9, #94a3b8)' : 'rgba(255,255,255,0.05)',
            color: guess.trim() ? '#080810' : '#334155',
            cursor: guess.trim() ? 'pointer' : 'not-allowed',
          }}
          whileHover={guess.trim() ? { scale: 1.02 } : {}}
          whileTap={guess.trim() ? { scale: 0.97 } : {}}
          onClick={() => guess.trim() && submitMrWhiteGuess(guess)}
          disabled={!guess.trim()}
        >
          Submit Guess
        </motion.button>

        <p className="text-xs mt-4" style={{ color: '#334155' }}>
          One chance only — choose wisely.
        </p>
      </motion.div>
    </div>
  )
}
