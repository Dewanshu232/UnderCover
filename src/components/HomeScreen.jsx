import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../hooks/useGame'
import { useSounds } from '../hooks/useSounds'
import FloatingStickers from './FloatingStickers'
import RippleButton from './RippleButton'

const TITLE = 'UNDERCOVER'

const HOW_TO_PLAY = [
  { icon: '🃏', title: 'Receive Your Word', text: 'Each player secretly receives a word. Most get the same "civilian" word — but 1 or 2 players get a similar, different word. They are the Undercover agents!' },
  { icon: '💬', title: 'Give Clues', text: 'Take turns giving a one-word or one-sentence clue about your word. Be subtle — don\'t be too obvious or the undercover agent will blend in!' },
  { icon: '🗳️', title: 'Vote & Eliminate', text: 'After everyone has given a clue, vote to eliminate the most suspicious player. The eliminated player reveals their role.' },
  { icon: '🏆', title: 'Win Conditions', text: 'Civilians win by eliminating all undercover agents. Undercover wins by surviving to the end (or tying with civilians). Mr. White wins by guessing the civilian word when eliminated.' },
]

export default function HomeScreen() {
  const { navigate } = useGame()
  const sounds = useSounds()
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-center px-4 overflow-hidden">
      <FloatingStickers count={12} />

      {/* Animated background glow */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', animation: 'homePulse 4s ease-in-out infinite', opacity: 0.12 }}
        />
        <style>{`@keyframes homePulse { 0%,100%{opacity:0.08;transform:translate(-50%,-50%) scale(1)} 50%{opacity:0.18;transform:translate(-50%,-50%) scale(1.1)} }`}</style>
      </div>

      <div style={{ position: 'relative', zIndex: 2, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Title */}
        <motion.div
          className="flex gap-[2px] mb-3"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
        >
          {TITLE.split('').map((letter, i) => (
            <motion.span
              key={i}
              className="font-display text-4xl sm:text-6xl font-black tracking-widest"
              style={{ color: '#a78bfa', textShadow: '0 0 30px rgba(167,139,250,0.6), 0 0 60px rgba(167,139,250,0.2)' }}
              variants={{
                hidden: { opacity: 0, y: 40, rotateX: -90 },
                show: { opacity: 1, y: 0, rotateX: 0, transition: { type: 'spring', stiffness: 180, damping: 14 } },
              }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.div>

        <motion.p
          className="text-sm sm:text-base tracking-[0.3em] uppercase mb-2"
          style={{ color: '#64748b' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.9, duration: 0.6 } }}
        >
          The Social Deduction Game
        </motion.p>

        {/* Spy emoji sticker under subtitle */}
        <motion.div
          className="text-3xl mb-10"
          initial={{ opacity: 0, scale: 0, rotate: -30 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, transition: { delay: 1.1, type: 'spring', stiffness: 200, damping: 12 } }}
          whileHover={{ rotate: [0, -15, 15, -10, 0], transition: { duration: 0.4 } }}
        >
          🕵️
        </motion.div>

        <motion.div
          className="flex flex-col gap-4 w-full max-w-xs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 1.2, duration: 0.5 } }}
        >
          <RippleButton
            className="w-full py-4 rounded-2xl font-semibold text-lg text-white"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', boxShadow: '0 0 30px rgba(124,58,237,0.5)' }}
            whileHover={{ scale: 1.04, boxShadow: '0 0 45px rgba(124,58,237,0.75)' }}
            whileTap={{ scale: 0.96 }}
            onClick={() => { sounds.navigate(); navigate('setup') }}
          >
            🎮 Start Game
          </RippleButton>

          <RippleButton
            className="w-full py-4 rounded-2xl font-semibold text-base border"
            style={{ borderColor: 'rgba(167,139,250,0.3)', color: '#a78bfa', background: 'rgba(124,58,237,0.08)' }}
            whileHover={{ scale: 1.02, background: 'rgba(124,58,237,0.18)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { sounds.click(); setShowModal(true) }}
          >
            📖 How to Play
          </RippleButton>
        </motion.div>
      </div>

      {/* How to Play Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: 'rgba(8,8,16,0.85)', backdropFilter: 'blur(8px)' }}
              onClick={() => { sounds.click(); setShowModal(false) }}
            />
            <motion.div
              className="relative w-full max-w-md rounded-3xl p-6 overflow-y-auto max-h-[85vh]"
              style={{ background: '#12121e', border: '1px solid rgba(167,139,250,0.2)' }}
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 18 } }}
              exit={{ scale: 0.85, opacity: 0, y: 30 }}
            >
              <button
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-muted hover:text-white transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)' }}
                onClick={() => { sounds.click(); setShowModal(false) }}
              >
                ✕
              </button>
              <h2 className="font-display text-xl font-bold mb-6" style={{ color: '#a78bfa' }}>How to Play</h2>
              <div className="flex flex-col gap-5">
                {HOW_TO_PLAY.map((step, i) => (
                  <motion.div
                    key={i}
                    className="flex gap-4"
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: i * 0.1, type: 'spring' } }}
                  >
                    <motion.span
                      className="text-2xl flex-shrink-0 mt-0.5"
                      whileHover={{ scale: 1.3, rotate: 10 }}
                    >
                      {step.icon}
                    </motion.span>
                    <div>
                      <p className="font-semibold mb-1" style={{ color: '#f1f5f9' }}>{step.title}</p>
                      <p className="text-sm leading-relaxed" style={{ color: '#94a3b8' }}>{step.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
              <RippleButton
                className="mt-6 w-full py-3 rounded-xl font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
                onClick={() => { sounds.navigate(); setShowModal(false) }}
              >
                Got it! 👍
              </RippleButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
