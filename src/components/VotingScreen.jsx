import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import RippleButton from './RippleButton'

export default function VotingScreen() {
  const { state, castVote, advanceVotingPlayer, confirmElimination } = useGame()
  const sounds = useSounds()
  const { players, votes, votingPlayerIndex, isTieBreaker, tiePlayerIds, round } = state
  const [isPassing, setIsPassing] = useState(false)
  const [voted, setVoted] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  const alivePlayers = players.filter(p => !p.isEliminated)
  const eligibleVoters = isTieBreaker ? alivePlayers : alivePlayers
  const currentVoter = eligibleVoters[votingPlayerIndex]
  const allVoted = votingPlayerIndex >= eligibleVoters.length
  const votablePlayers = isTieBreaker
    ? alivePlayers.filter(p => tiePlayerIds.includes(p.id))
    : alivePlayers

  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0)

  const handleVote = (id) => {
    if (voted) return
    sounds.vote()
    setSelectedId(id)
    setVoted(true)
    castVote(id)
  }

  const handleNextVoter = () => {
    sounds.navigate()
    setVoted(false)
    setSelectedId(null)
    advanceVotingPlayer()
    setIsPassing(false)
  }

  const handleDoneVoting = () => {
    setVoted(false)
    setSelectedId(null)
    setIsPassing(true)
  }

  const [isPassing2, setIsPassing2] = useState(false)

  return (
    <div className="min-h-dvh flex flex-col px-4 py-8 max-w-lg mx-auto w-full">
      {/* Passing overlay */}
      <AnimatePresence>
        {isPassing && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
            style={{ background: '#080810' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="text-5xl mb-6">📱</div>
            <p className="text-muted text-sm uppercase tracking-widest mb-2">Pass the device to</p>
            <p className="font-display text-3xl font-bold mb-8" style={{ color: '#a78bfa' }}>
              {eligibleVoters[votingPlayerIndex + 1]?.name}
            </p>
            <p className="text-sm text-muted mb-10">Their vote is private</p>
            <motion.button
              className="px-8 py-4 rounded-2xl font-bold text-white text-lg"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 25px rgba(124,58,237,0.4)' }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleNextVoter}
            >
              I'm ready
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-xl font-bold" style={{ color: isTieBreaker ? '#ef4444' : '#a78bfa' }}>
            {isTieBreaker ? '⚔️ Tie-Breaker' : '🗳 Vote'}
          </h2>
          <p className="text-sm" style={{ color: '#64748b' }}>
            {isTieBreaker ? 'Re-vote among tied players' : `Round ${round} elimination`}
          </p>
        </div>
        <div
          className="px-3 py-1 rounded-full text-xs font-semibold"
          style={{ background: 'rgba(255,255,255,0.05)', color: '#64748b' }}
        >
          {totalVotes}/{alivePlayers.length} votes
        </div>
      </div>

      {allVoted ? (
        /* Results view */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col flex-1">
          <p className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748b' }}>
            Results
          </p>
          <div className="flex flex-col gap-2 flex-1">
            {[...alivePlayers]
              .sort((a, b) => (votes[b.id] ?? 0) - (votes[a.id] ?? 0))
              .map((player) => {
                const count = votes[player.id] ?? 0
                const maxVotes = Math.max(...alivePlayers.map(p => votes[p.id] ?? 0))
                const isTop = count === maxVotes && count > 0
                return (
                  <div
                    key={player.id}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                    style={{
                      background: isTop ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
                      border: isTop ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.05)',
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
                      style={{ background: isTop ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.07)', color: isTop ? '#ef4444' : '#64748b' }}
                    >
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium flex-1" style={{ color: isTop ? '#f1f5f9' : '#94a3b8' }}>
                      {player.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        {Array.from({ length: count }).map((_, i) => (
                          <div key={i} className="w-2 h-2 rounded-full" style={{ background: '#ef4444' }} />
                        ))}
                      </div>
                      <span className="text-sm font-bold" style={{ color: isTop ? '#ef4444' : '#475569' }}>
                        {count}
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>

          <motion.button
            className="mt-6 w-full py-4 rounded-2xl font-bold text-white text-lg"
            style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)', boxShadow: '0 0 25px rgba(239,68,68,0.4)' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={confirmElimination}
          >
            Confirm Elimination
          </motion.button>
        </motion.div>
      ) : (
        /* Voting view */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col flex-1">
          <div
            className="rounded-2xl px-4 py-3 mb-6 text-center"
            style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
          >
            <p className="text-xs uppercase tracking-widest text-muted mb-1">Casting vote</p>
            <p className="font-display font-bold text-xl" style={{ color: '#a78bfa' }}>
              {currentVoter?.name}
            </p>
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
            Who is the {isTieBreaker ? 'most suspicious' : 'undercover'}?
          </p>

          <div className="flex flex-col gap-2 flex-1">
            {votablePlayers
              .filter(p => p.id !== currentVoter?.id)
              .map((player) => (
                <motion.button
                  key={player.id}
                  className="flex items-center gap-3 px-4 py-4 rounded-2xl text-left"
                  style={{
                    background: selectedId === player.id
                      ? 'rgba(239,68,68,0.15)'
                      : voted
                      ? 'rgba(255,255,255,0.02)'
                      : 'rgba(255,255,255,0.04)',
                    border: selectedId === player.id
                      ? '1px solid rgba(239,68,68,0.5)'
                      : '1px solid rgba(255,255,255,0.06)',
                    opacity: voted && selectedId !== player.id ? 0.4 : 1,
                    cursor: voted ? 'default' : 'pointer',
                  }}
                  whileHover={!voted ? { scale: 1.02 } : {}}
                  whileTap={!voted ? { scale: 0.97 } : {}}
                  onClick={() => handleVote(player.id)}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold"
                    style={{
                      background: selectedId === player.id ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.07)',
                      color: selectedId === player.id ? '#ef4444' : '#64748b'
                    }}
                  >
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-base flex-1" style={{ color: selectedId === player.id ? '#f1f5f9' : '#94a3b8' }}>
                    {player.name}
                  </span>
                  {selectedId === player.id && <span style={{ color: '#ef4444' }}>✓</span>}
                </motion.button>
              ))}
          </div>

          <AnimatePresence>
            {voted && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 w-full py-4 rounded-2xl font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
                onClick={() => {
                  const isLastVoter = votingPlayerIndex >= eligibleVoters.length - 1
                  if (isLastVoter) {
                    advanceVotingPlayer()
                  } else {
                    handleDoneVoting()
                  }
                }}
              >
                {votingPlayerIndex >= eligibleVoters.length - 1 ? 'See Results →' : 'Pass to next voter →'}
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}
