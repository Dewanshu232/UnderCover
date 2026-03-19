import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import RippleButton from './RippleButton'

const CATEGORIES = [
  { id: 'random', label: 'Random', emoji: '🎲' },
  { id: 'food', label: 'Food', emoji: '🍕' },
  { id: 'places', label: 'Places', emoji: '🌍' },
  { id: 'professions', label: 'Jobs', emoji: '💼' },
  { id: 'tech', label: 'Tech', emoji: '💻' },
]

export default function SetupScreen() {
  const { navigate, startGame } = useGame()
  const sounds = useSounds()
  const [players, setPlayers] = useState([])
  const [input, setInput] = useState('')
  const [numUndercover, setNumUndercover] = useState(1)
  const [hasMrWhite, setHasMrWhite] = useState(false)
  const [category, setCategory] = useState('random')
  const [error, setError] = useState('')

  const maxSpecial = Math.floor(players.length / 2)
  const totalSpecial = numUndercover + (hasMrWhite ? 1 : 0)
  const canStart = players.length >= 3 && numUndercover >= 1 && totalSpecial < players.length - 1

  const addPlayer = () => {
    const name = input.trim()
    if (!name) return
    if (players.includes(name)) { setError('Name already added'); return }
    if (players.length >= 10) { setError('Max 10 players'); return }
    setPlayers([...players, name])
    setInput('')
    setError('')
    sounds.add()
    // Auto-adjust undercover if needed (never below 1)
    const newMax = Math.floor((players.length + 1) / 2)
    if (numUndercover > newMax) setNumUndercover(Math.max(1, newMax))
  }

  const removePlayer = (name) => {
    sounds.remove()
    const updated = players.filter(p => p !== name)
    setPlayers(updated)
    const newMax = Math.floor(updated.length / 2)
    if (numUndercover > newMax) setNumUndercover(Math.max(1, newMax))
    if (hasMrWhite && numUndercover + 1 > newMax) setHasMrWhite(false)
  }

  const handleStart = () => {
    if (!canStart) return
    sounds.navigate()
    startGame(players, { numUndercover, hasMrWhite, category })
  }

  return (
    <div className="min-h-dvh flex flex-col px-4 py-8 max-w-lg mx-auto w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={() => { sounds.click(); navigate('home') }}
          className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
          style={{ background: 'rgba(255,255,255,0.05)', color: '#a78bfa' }}
        >
          ←
        </button>
        <h1 className="font-display text-xl font-bold" style={{ color: '#a78bfa' }}>Game Setup</h1>
      </div>

      {/* Players Section */}
      <section className="mb-7">
        <p className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">
          Players ({players.length}/10)
        </p>

        {/* Input row */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={input}
            onChange={e => { setInput(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && addPlayer()}
            placeholder="Enter player name..."
            maxLength={20}
            className="flex-1"
          />
          <motion.button
            onClick={addPlayer}
            className="px-4 rounded-xl font-semibold text-white flex-shrink-0"
            style={{ background: '#7c3aed' }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            disabled={!input.trim()}
          >
            Add
          </motion.button>
        </div>

        {error && <p className="text-xs mb-2" style={{ color: '#ef4444' }}>{error}</p>}

        {/* Player chips */}
        <div className="flex flex-wrap gap-2 min-h-[40px]">
          <AnimatePresence>
            {players.map(name => (
              <motion.div
                key={name}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
                style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa' }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                {name}
                <button
                  onClick={() => removePlayer(name)}
                  className="w-4 h-4 flex items-center justify-center rounded-full text-xs hover:opacity-60"
                  style={{ color: '#a78bfa' }}
                >
                  ✕
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {players.length === 0 && (
            <p className="text-sm" style={{ color: '#475569' }}>Add at least 3 players to start</p>
          )}
        </div>
      </section>

      {/* Category */}
      <section className="mb-7">
        <p className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">Word Category</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
              style={category === cat.id
                ? { background: 'rgba(124,58,237,0.3)', border: '1px solid rgba(124,58,237,0.6)', color: '#a78bfa' }
                : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748b' }
              }
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Settings */}
      <section className="mb-8 rounded-2xl p-5 flex flex-col gap-5" style={{ background: '#12121e', border: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Undercover count */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm" style={{ color: '#f1f5f9' }}>Undercover Agents</p>
            <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>Players with a different word</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setNumUndercover(Math.max(1, numUndercover - 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg font-bold transition-all"
              style={{ background: 'rgba(255,255,255,0.06)', color: numUndercover <= 1 ? '#334155' : '#a78bfa' }}
              disabled={numUndercover <= 1}
            >
              −
            </button>
            <span className="w-6 text-center font-bold text-lg" style={{ color: '#f1f5f9' }}>{numUndercover}</span>
            <button
              onClick={() => {
                const limit = hasMrWhite ? maxSpecial - 1 : maxSpecial
                if (numUndercover < Math.max(1, limit)) setNumUndercover(numUndercover + 1)
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg font-bold transition-all"
              style={{
                background: 'rgba(255,255,255,0.06)',
                color: numUndercover >= (hasMrWhite ? maxSpecial - 1 : maxSpecial) ? '#334155' : '#a78bfa'
              }}
              disabled={numUndercover >= (hasMrWhite ? maxSpecial - 1 : maxSpecial)}
            >
              +
            </button>
          </div>
        </div>

        {/* Mr. White toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm" style={{ color: '#f1f5f9' }}>Mr. White</p>
            <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>One player gets no word at all</p>
          </div>
          <button
            onClick={() => {
              if (!hasMrWhite && totalSpecial >= players.length - 1) return
              setHasMrWhite(!hasMrWhite)
            }}
            className="relative w-12 h-6 rounded-full transition-all flex-shrink-0"
            style={{ background: hasMrWhite ? '#7c3aed' : 'rgba(255,255,255,0.1)' }}
            disabled={players.length < 4 && !hasMrWhite}
          >
            <div
              className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all"
              style={{ left: hasMrWhite ? '26px' : '2px' }}
            />
          </button>
        </div>
      </section>

      {/* Start button */}
      <motion.button
        onClick={handleStart}
        className="w-full py-4 rounded-2xl font-bold text-lg text-white"
        style={{
          background: canStart ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'rgba(255,255,255,0.05)',
          color: canStart ? 'white' : '#334155',
          boxShadow: canStart ? '0 0 30px rgba(124,58,237,0.4)' : 'none',
          cursor: canStart ? 'pointer' : 'not-allowed',
        }}
        whileHover={canStart ? { scale: 1.02 } : {}}
        whileTap={canStart ? { scale: 0.97 } : {}}
      >
        {players.length < 3 ? `Add ${3 - players.length} more player${3 - players.length !== 1 ? 's' : ''}` : 'Start Game →'}
      </motion.button>
    </div>
  )
}
