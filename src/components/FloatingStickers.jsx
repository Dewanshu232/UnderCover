import { motion } from 'framer-motion'
import { useMemo } from 'react'

const STICKERS = ['🕵️', '🔍', '🎭', '🗝️', '👁️', '🃏', '🎯', '🔐', '💀', '🕶️', '🎪', '⚡']

export default function FloatingStickers({ count = 10 }) {
  const items = useMemo(() => (
    Array.from({ length: count }, (_, i) => ({
      id: i,
      emoji: STICKERS[i % STICKERS.length],
      x: Math.random() * 90 + 5,   // % from left
      delay: Math.random() * 6,
      duration: 8 + Math.random() * 8,
      size: 16 + Math.random() * 20,
      startY: 100 + Math.random() * 20,
    }))
  ), [count])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {items.map(({ id, emoji, x, delay, duration, size, startY }) => (
        <motion.div
          key={id}
          style={{
            position: 'absolute',
            left: `${x}%`,
            fontSize: `${size}px`,
            opacity: 0,
            filter: 'blur(0.5px)',
          }}
          animate={{
            y: [startY + 'vh', '-15vh'],
            opacity: [0, 0.25, 0.25, 0],
            rotate: [-10, 10, -5, 8],
          }}
          transition={{
            duration,
            delay,
            repeat: Infinity,
            repeatDelay: Math.random() * 4,
            ease: 'easeInOut',
          }}
        >
          {emoji}
        </motion.div>
      ))}
    </div>
  )
}
