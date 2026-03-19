import { useEffect, useRef } from 'react'

const COLORS = ['#7c3aed', '#a78bfa', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#f472b6']
const SHAPES = ['circle', 'square', 'triangle']

function randomBetween(a, b) {
  return a + Math.random() * (b - a)
}

export default function Confetti({ active = true, count = 80 }) {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const rafRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    particlesRef.current = Array.from({ length: count }, () => ({
      x: randomBetween(0, canvas.width),
      y: randomBetween(-canvas.height * 0.3, -10),
      vx: randomBetween(-2, 2),
      vy: randomBetween(2, 7),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      size: randomBetween(6, 14),
      rotation: randomBetween(0, Math.PI * 2),
      rotationSpeed: randomBetween(-0.1, 0.1),
      opacity: 1,
      wobble: randomBetween(0, Math.PI * 2),
      wobbleSpeed: randomBetween(0.02, 0.06),
    }))

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      let alive = false
      for (const p of particlesRef.current) {
        if (p.y < canvas.height + 20) alive = true
        p.y += p.vy
        p.x += p.vx + Math.sin(p.wobble) * 0.8
        p.wobble += p.wobbleSpeed
        p.rotation += p.rotationSpeed
        p.vy += 0.07 // gravity
        p.opacity = Math.max(0, 1 - (p.y / canvas.height) * 0.8)

        ctx.save()
        ctx.globalAlpha = p.opacity
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color

        if (p.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
        } else {
          ctx.beginPath()
          ctx.moveTo(0, -p.size / 2)
          ctx.lineTo(p.size / 2, p.size / 2)
          ctx.lineTo(-p.size / 2, p.size / 2)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }

      if (alive) {
        rafRef.current = requestAnimationFrame(draw)
      }
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, count])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 100,
        width: '100%',
        height: '100%',
      }}
    />
  )
}
