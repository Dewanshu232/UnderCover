import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import RippleButton from './RippleButton'

export default function WordRevealScreen() {
  const { state, advanceReveal } = useGame()
  const sounds = useSounds()
  const { players, revealIndex } = state
  const [revealed, setRevealed] = useState(false)
  const [passing, setPassing] = useState(false)

  const currentPlayer = players[revealIndex]
  const nextPlayer = players[revealIndex + 1]
  const isLast = revealIndex === players.length - 1

  const handleReveal = () => { sounds.flip(); setRevealed(true) }

  const handleDone = () => {
    sounds.click()
    setRevealed(false)
    setPassing(true)
  }

  const handleAdvance = () => {
    sounds.navigate()
    setPassing(false)
    advanceReveal()
  }

  if (!currentPlayer) return null

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-8 relative">
      {/* Progress dots */}
      <div className="absolute top-8 flex gap-2">
        {players.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full transition-all"
            style={{
              background: i < revealIndex ? '#10b981' : i === revealIndex ? '#7c3aed' : 'rgba(255,255,255,0.1)',
              transform: i === revealIndex ? 'scale(1.3)' : 'scale(1)',
            }}
          />
        ))}
      </div>

      {/* Passing overlay */}
      <AnimatePresence>
        {passing && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
            style={{ background: '#080810' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, transition: { delay: 0.1 } }}
              className="text-center"
            >
              <div className="text-5xl mb-6">📱</div>
              <p className="text-muted text-sm uppercase tracking-widest mb-2">Pass the device to</p>
              <p className="font-display text-3xl font-bold mb-8" style={{ color: '#a78bfa' }}>
                {isLast ? 'everyone' : nextPlayer?.name}
              </p>
              {!isLast && (
                <p className="text-sm text-muted mb-10">Make sure only {nextPlayer?.name} can see the screen</p>
              )}
              <RippleButton
                className="px-8 py-4 rounded-2xl font-bold text-white text-lg"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 25px rgba(124,58,237,0.4)' }}
                onClick={handleAdvance}
              >
                {isLast ? '🎮 Start Game →' : "✅ I'm ready"}
              </RippleButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main card */}
      <motion.div
        key={revealIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm text-center"
      >
        <p className="text-muted text-sm uppercase tracking-widest mb-2">Player {revealIndex + 1} of {players.length}</p>
        <p className="font-display text-2xl font-bold mb-8" style={{ color: '#f1f5f9' }}>
          {currentPlayer.name}
        </p>

        {/* Flip Card */}
        <div className="relative mb-8" style={{ perspective: '1000px' }}>
          <motion.div
            className="relative w-full"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: revealed ? 180 : 0 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 80 }}
          >
            {/* Front face */}
            <div
              className="w-full h-52 rounded-3xl flex flex-col items-center justify-center cursor-pointer"
              style={{
                backfaceVisibility: 'hidden',
                background: '#12121e',
                border: '1px solid rgba(124,58,237,0.2)',
                boxShadow: '0 0 40px rgba(124,58,237,0.1)',
              }}
              onClick={!revealed ? handleReveal : undefined}
            >
              <div className="text-5xl mb-4">🔒</div>
              <p className="font-semibold" style={{ color: '#a78bfa' }}>Tap to reveal your word</p>
              <p className="text-xs mt-2" style={{ color: '#475569' }}>Make sure no one else is watching</p>
            </div>

            {/* Back face */}
            <div
              className="absolute inset-0 w-full h-52 rounded-3xl flex flex-col items-center justify-center"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                background: currentPlayer.role === 'mrWhite'
                  ? 'linear-gradient(135deg, #1a1a2e, #2d2d4e)'
                  : 'linear-gradient(135deg, #12121e, #1e1030)',
                border: currentPlayer.role === 'undercover'
                  ? '1px solid rgba(239,68,68,0.3)'
                  : currentPlayer.role === 'mrWhite'
                  ? '1px solid rgba(255,255,255,0.2)'
                  : '1px solid rgba(16,185,129,0.3)',
              }}
            >
              {currentPlayer.role === 'mrWhite' ? (
                <>
                  <div className="text-5xl mb-4">❓</div>
                  <p className="text-lg font-semibold" style={{ color: '#94a3b8' }}>You have no word</p>
                  <p className="text-sm mt-2 px-6 text-center" style={{ color: '#475569' }}>
                    Listen carefully and try to blend in. If eliminated, guess the civilian word to win!
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs uppercase tracking-widest mb-3" style={{ color: '#64748b' }}>Your word is</p>
                  <p className="font-display text-3xl font-black mb-2" style={{ color: '#f1f5f9' }}>
                    {currentPlayer.word}
                  </p>
                  <p className="text-xs mt-3 px-6 text-center" style={{ color: '#475569' }}>
                    Give clues without saying this word directly
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Hide / Done button */}
        <AnimatePresence>
          {revealed && !passing && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <RippleButton
                className="w-full py-4 rounded-2xl font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 25px rgba(124,58,237,0.4)' }}
                onClick={handleDone}
              >
                🔒 Got it, hide my word
              </RippleButton>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
