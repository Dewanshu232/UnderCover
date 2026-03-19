import { motion } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import RippleButton from './RippleButton'

export default function GameBoardScreen() {
  const { state, nextTurn, openVoting } = useGame()
  const sounds = useSounds()
  const { players, round, turnOrder, turnIndexInRound } = state

  const currentSpeakerId = turnOrder[turnIndexInRound]
  const currentSpeaker = players.find(p => p.id === currentSpeakerId)
  const allSpoke = turnIndexInRound >= turnOrder.length
  const alive = players.filter(p => !p.isEliminated)
  const turnsDone = Math.min(turnIndexInRound, turnOrder.length)

  return (
    <div className="min-h-dvh flex flex-col px-4 py-8 max-w-lg mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div
          className="px-4 py-1.5 rounded-full text-sm font-bold font-display"
          style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', color: '#a78bfa' }}
        >
          Round {round}
        </div>
        <div className="text-sm" style={{ color: '#64748b' }}>
          {turnsDone}/{turnOrder.length} clues given
        </div>
      </div>

      {/* Current speaker card */}
      {!allSpoke && currentSpeaker && (
        <motion.div
          key={currentSpeakerId}
          className="rounded-3xl p-6 mb-6 text-center"
          style={{
            background: 'linear-gradient(135deg, #1a0e3a, #12121e)',
            border: '1px solid rgba(124,58,237,0.4)',
            boxShadow: '0 0 30px rgba(124,58,237,0.2)',
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#64748b' }}>Now speaking</p>
          <p className="font-display text-2xl font-bold mb-1" style={{ color: '#a78bfa' }}>
            {currentSpeaker.name}
          </p>
          <p className="text-sm" style={{ color: '#64748b' }}>Give a clue about your word</p>
        </motion.div>
      )}

      {allSpoke && (
        <motion.div
          className="rounded-3xl p-6 mb-6 text-center"
          style={{ background: '#12121e', border: '1px solid rgba(16,185,129,0.3)' }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-3xl mb-2">✅</div>
          <p className="font-semibold" style={{ color: '#10b981' }}>All players have spoken!</p>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>Time to vote someone out</p>
        </motion.div>
      )}

      {/* Players grid */}
      <p className="text-xs uppercase tracking-widest font-semibold mb-3" style={{ color: '#64748b' }}>
        Players
      </p>
      <div className="flex flex-col gap-2 mb-8 flex-1">
        {players.map((player, i) => {
          const isCurrent = player.id === currentSpeakerId && !allSpoke
          const spoke = turnOrder.slice(0, turnIndexInRound).includes(player.id)
          return (
            <motion.div
              key={player.id}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl"
              style={{
                background: player.isEliminated
                  ? 'rgba(239,68,68,0.05)'
                  : isCurrent
                  ? 'rgba(124,58,237,0.15)'
                  : 'rgba(255,255,255,0.03)',
                border: player.isEliminated
                  ? '1px solid rgba(239,68,68,0.2)'
                  : isCurrent
                  ? '1px solid rgba(124,58,237,0.4)'
                  : '1px solid rgba(255,255,255,0.05)',
                opacity: player.isEliminated ? 0.5 : 1,
              }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: player.isEliminated ? 0.5 : 1, x: 0, transition: { delay: i * 0.04 } }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                style={{
                  background: player.isEliminated
                    ? 'rgba(239,68,68,0.15)'
                    : isCurrent
                    ? 'rgba(124,58,237,0.3)'
                    : 'rgba(255,255,255,0.07)',
                  color: player.isEliminated ? '#ef4444' : isCurrent ? '#a78bfa' : '#64748b',
                }}
              >
                {player.isEliminated ? '✕' : player.name.charAt(0).toUpperCase()}
              </div>
              <span
                className="font-medium flex-1"
                style={{
                  color: player.isEliminated ? '#475569' : isCurrent ? '#f1f5f9' : '#94a3b8',
                  textDecoration: player.isEliminated ? 'line-through' : 'none',
                }}
              >
                {player.name}
              </span>
              <span className="text-xs" style={{
                color: player.isEliminated ? '#ef4444' : spoke && !isCurrent ? '#10b981' : isCurrent ? '#a78bfa' : '#334155'
              }}>
                {player.isEliminated ? 'eliminated' : isCurrent ? '🎙 speaking' : spoke ? '✓ spoke' : ''}
              </span>
            </motion.div>
          )
        })}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3">
        {!allSpoke ? (
          <RippleButton
            className="w-full py-4 rounded-2xl font-bold text-white text-lg"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 25px rgba(124,58,237,0.4)' }}
            onClick={() => { sounds.nextTurn(); nextTurn() }}
          >
            🎙 Next Player →
          </RippleButton>
        ) : (
          <RippleButton
            className="w-full py-4 rounded-2xl font-bold text-white text-lg"
            style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)', boxShadow: '0 0 25px rgba(239,68,68,0.4)' }}
            onClick={() => { sounds.vote(); openVoting() }}
          >
            🗳 Start Voting
          </RippleButton>
        )}

        {!allSpoke && (
          <button
            className="w-full py-3 rounded-2xl font-semibold text-sm"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
            onClick={openVoting}
          >
            Skip to Voting
          </button>
        )}
      </div>
    </div>
  )
}
