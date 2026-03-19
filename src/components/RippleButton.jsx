import { useState, useRef } from 'react'
import { motion } from 'framer-motion'

export default function RippleButton({ onClick, children, className, style, disabled, whileHover, whileTap, ...props }) {
  const [ripples, setRipples] = useState([])
  const btnRef = useRef(null)

  const handleClick = (e) => {
    if (disabled) return
    const rect = btnRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Date.now()
    setRipples(r => [...r, { x, y, id }])
    setTimeout(() => setRipples(r => r.filter(rip => rip.id !== id)), 600)
    onClick?.(e)
  }

  return (
    <motion.button
      ref={btnRef}
      className={className}
      style={{ ...style, position: 'relative', overflow: 'hidden' }}
      disabled={disabled}
      onClick={handleClick}
      whileHover={disabled ? {} : (whileHover ?? { scale: 1.02 })}
      whileTap={disabled ? {} : (whileTap ?? { scale: 0.97 })}
      {...props}
    >
      {children}
      {ripples.map(({ x, y, id }) => (
        <span
          key={id}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            transform: 'translate(-50%, -50%) scale(0)',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            animation: 'ripple 0.6s ease-out forwards',
            pointerEvents: 'none',
          }}
        />
      ))}
      <style>{`
        @keyframes ripple {
          to { transform: translate(-50%, -50%) scale(3); opacity: 0; }
        }
      `}</style>
    </motion.button>
  )
}
