import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import RippleButton from './RippleButton'

const ROLE_CONFIG = {
  civilian: {
    label: 'CIVILIAN',
    emoji: '🛡️',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.15)',
    border: 'rgba(16,185,129,0.4)',
    message: 'The crowd got it wrong...',
  },
  undercover: {
    label: 'UNDERCOVER',
    emoji: '🕵️',
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.15)',
    border: 'rgba(239,68,68,0.4)',
    message: 'An agent has been caught!',
  },
  mrWhite: {
    label: 'MR. WHITE',
    emoji: '👻',
    color: '#f1f5f9',
    bg: 'rgba(241,245,249,0.1)',
    border: 'rgba(241,245,249,0.3)',
    message: 'The ghost is among us...',
  },
}

export default function EliminationResultScreen() {
  const { state, proceedAfterElimination } = useGame()
  const sounds = useSounds()
  const { players, pendingEliminationId, civilianWord, undercoverWord } = state
  const eliminated = players.find(p => p.id === pendingEliminationId)
  const [showButton, setShowButton] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => sounds.eliminate(), 400)
    return () => clearTimeout(t)
  }, [])

  if (!eliminated) return null

  const cfg = ROLE_CONFIG[eliminated.role]

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        className="w-full max-w-sm text-center"
        initial="hidden"
        animate="show"
      >
        {/* Player name */}
        <motion.p
          className="text-muted text-sm uppercase tracking-widest mb-2"
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0 } } }}
        >
          Eliminated
        </motion.p>
        <motion.p
          className="font-display text-3xl font-black mb-8"
          style={{ color: '#f1f5f9' }}
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { delay: 0.2, type: 'spring' } } }}
        >
          {eliminated.name}
        </motion.p>

        {/* Dramatic "was a..." */}
        <motion.p
          className="text-lg mb-6"
          style={{ color: '#64748b' }}
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.8 } } }}
        >
          was a...
        </motion.p>

        {/* Role card */}
        <motion.div
          className="rounded-3xl p-8 mb-6 flex flex-col items-center"
          style={{ background: cfg.bg, border: `2px solid ${cfg.border}` }}
          variants={{
            hidden: { opacity: 0, scale: 0.7 },
            show: {
              opacity: 1, scale: 1,
              transition: { delay: 1.2, type: 'spring', stiffness: 200, damping: 12 }
            }
          }}
          onAnimationComplete={() => setTimeout(() => setShowButton(true), 600)}
        >
          <span className="text-5xl mb-3">{cfg.emoji}</span>
          <span className="font-display text-2xl font-black tracking-widest" style={{ color: cfg.color }}>
            {cfg.label}
          </span>
          <p className="text-sm mt-2" style={{ color: cfg.color, opacity: 0.7 }}>
            {cfg.message}
          </p>
        </motion.div>

        {/* Word reveal for undercover */}
        {eliminated.role === 'undercover' && (
          <motion.div
            className="rounded-2xl p-4 mb-6 flex items-center justify-center gap-4"
            style={{ background: '#12121e', border: '1px solid rgba(255,255,255,0.06)' }}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1.8 } } }}
          >
            <div className="text-center">
              <p className="text-xs text-muted mb-1">Civilians had</p>
              <p className="font-bold" style={{ color: '#10b981' }}>{civilianWord}</p>
            </div>
            <div style={{ color: '#334155' }}>⟷</div>
            <div className="text-center">
              <p className="text-xs text-muted mb-1">{eliminated.name} had</p>
              <p className="font-bold" style={{ color: '#ef4444' }}>{undercoverWord}</p>
            </div>
          </motion.div>
        )}

        {/* Continue button */}
        <AnimatePresence>
          {showButton && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <RippleButton
              className="w-full py-4 rounded-2xl font-bold text-white text-lg"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 25px rgba(124,58,237,0.4)' }}
              onClick={() => { sounds.navigate(); proceedAfterElimination() }}
            >
              {eliminated.role === 'mrWhite' ? '👻 Mr. White gets a guess...' : 'Continue →'}
            </RippleButton>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
