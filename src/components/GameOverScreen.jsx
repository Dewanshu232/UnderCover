import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import Confetti from './Confetti'
import RippleButton from './RippleButton'

const WINNER_CONFIG = {
  civilians: {
    emoji: '🛡️',
    label: 'CIVILIANS WIN',
    color: '#10b981',
    shadow: 'rgba(16,185,129,0.5)',
    bg: 'rgba(16,185,129,0.1)',
  },
  undercover: {
    emoji: '🕵️',
    label: 'UNDERCOVER WINS',
    color: '#ef4444',
    shadow: 'rgba(239,68,68,0.5)',
    bg: 'rgba(239,68,68,0.1)',
  },
  mrWhite: {
    emoji: '👻',
    label: 'MR. WHITE WINS',
    color: '#f1f5f9',
    shadow: 'rgba(241,245,249,0.3)',
    bg: 'rgba(241,245,249,0.07)',
  },
}

const ROLE_LABELS = {
  civilian: { label: 'Civilian', color: '#10b981' },
  undercover: { label: 'Undercover', color: '#ef4444' },
  mrWhite: { label: 'Mr. White', color: '#94a3b8' },
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 1.2 } },
}
const item = {
  hidden: { opacity: 0, x: -15 },
  show: { opacity: 1, x: 0 },
}

export default function GameOverScreen() {
  const { state, navigate, resetGame } = useGame()
  const sounds = useSounds()
  const { winner, gameOverReason, players, civilianWord, undercoverWord } = state

  const cfg = WINNER_CONFIG[winner] ?? WINNER_CONFIG.civilians

  useEffect(() => {
    const t = setTimeout(() => {
      if (winner === 'civilians') sounds.civilianWin()
      else if (winner === 'undercover') sounds.undercoverWin()
      else if (winner === 'mrWhite') sounds.mrWhiteWin()
    }, 300)
    return () => clearTimeout(t)
  }, [winner])

  return (
    <div className="min-h-dvh flex flex-col px-4 py-8 max-w-lg mx-auto w-full relative">
      <Confetti active={winner === 'civilians' || winner === 'mrWhite'} count={winner === 'civilians' ? 100 : 50} />
      {/* Winner announcement */}
      <motion.div
        className="text-center rounded-3xl p-8 mb-6"
        style={{ background: cfg.bg, border: `2px solid ${cfg.color}22` }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 160, damping: 14 } }}
      >
        <motion.div
          className="text-6xl mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1, transition: { delay: 0.2, type: 'spring', stiffness: 200, damping: 10 } }}
        >
          {cfg.emoji}
        </motion.div>
        <motion.p
          className="font-display text-3xl font-black tracking-widest"
          style={{ color: cfg.color, textShadow: `0 0 30px ${cfg.shadow}` }}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.4 } }}
        >
          {cfg.label}
        </motion.p>
        {gameOverReason && (
          <motion.p
            className="text-sm mt-3"
            style={{ color: '#64748b' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.7 } }}
          >
            {gameOverReason}
          </motion.p>
        )}
      </motion.div>

      {/* Word reveal */}
      <motion.div
        className="flex items-center justify-center gap-4 rounded-2xl px-4 py-3 mb-6"
        style={{ background: '#12121e', border: '1px solid rgba(255,255,255,0.06)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.8 } }}
      >
        <div className="text-center">
          <p className="text-xs text-muted mb-1">Civilian Word</p>
          <p className="font-bold text-lg" style={{ color: '#10b981' }}>{civilianWord}</p>
        </div>
        <div style={{ color: '#334155', fontSize: '20px' }}>⟷</div>
        <div className="text-center">
          <p className="text-xs text-muted mb-1">Undercover Word</p>
          <p className="font-bold text-lg" style={{ color: '#ef4444' }}>{undercoverWord}</p>
        </div>
      </motion.div>

      {/* Player roles table */}
      <p className="text-xs uppercase tracking-widest font-semibold mb-3" style={{ color: '#64748b' }}>
        Full Reveal
      </p>
      <motion.div
        className="flex flex-col gap-2 flex-1 mb-6"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {players.map(player => {
          const roleCfg = ROLE_LABELS[player.role]
          return (
            <motion.div
              key={player.id}
              variants={item}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                opacity: player.isEliminated ? 0.6 : 1,
              }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                style={{ background: `${roleCfg.color}20`, color: roleCfg.color }}
              >
                {player.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm" style={{ color: '#f1f5f9' }}>
                  {player.name}
                  {player.isEliminated && <span className="ml-2 text-xs" style={{ color: '#475569' }}>• eliminated</span>}
                </p>
                {player.role !== 'mrWhite' && (
                  <p className="text-xs" style={{ color: '#64748b' }}>{player.word}</p>
                )}
              </div>
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ background: `${roleCfg.color}20`, color: roleCfg.color }}
              >
                {roleCfg.label}
              </span>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Action buttons */}
      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 1.8 } }}
      >
        <RippleButton
          className="flex-1 py-4 rounded-2xl font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 20px rgba(124,58,237,0.35)' }}
          onClick={() => { sounds.navigate(); navigate('setup') }}
        >
          🔄 Play Again
        </RippleButton>
        <RippleButton
          className="px-6 py-4 rounded-2xl font-semibold"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748b' }}
          onClick={() => { sounds.click(); resetGame() }}
        >
          🏠 Home
        </RippleButton>
      </motion.div>
    </div>
  )
}
