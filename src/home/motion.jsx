import { useEffect, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

export function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

// Mouse and trackpad only. Touch screens never get cursor effects.
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')

/**
 * Rises into place as it scrolls up the screen (CSS, tied to the scrollbar).
 * Under reduced motion it fades in once instead, with no movement.
 * `i` offsets list items so they cascade.
 */
export function Reveal({ as = 'div', i = 0, className = '', style, children, ...rest }) {
  const reduce = useReducedMotion()
  if (reduce) {
    const M = motion[as]
    return (
      <M
        className={className}
        style={style}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.03 }}
        {...rest}
      >
        {children}
      </M>
    )
  }
  const Tag = as
  return (
    <Tag className={`reveal ${className}`} style={{ '--i': i, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

const LEAN = { stiffness: 160, damping: 18, mass: 0.6 }

/** Leans a few degrees toward the pointer. Flat on touch screens and under reduced motion. */
export function Tilt({ children, className = '', max = 6, style }) {
  const reduce = useReducedMotion()
  const fine = useFinePointer()
  const rotateX = useSpring(0, LEAN)
  const rotateY = useSpring(0, LEAN)
  if (reduce || !fine) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    )
  }
  // Pointer offset from the center, from -1 to 1 on each axis, turned into degrees.
  const lean = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 2 * max)
    rotateX.set(-((e.clientY - box.top) / box.height - 0.5) * 2 * max)
  }
  const settle = () => {
    rotateX.set(0)
    rotateY.set(0)
  }
  return (
    <motion.div
      className={className}
      style={{ ...style, rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={lean}
      onPointerLeave={settle}
    >
      {children}
    </motion.div>
  )
}

const SWING = { stiffness: 140, damping: 30, restDelta: 0.0005 }

/**
 * Scroll-linked swing for a row of panels. The row comes up from the bottom tilted back,
 * is flat while it sits in the middle of the screen, and tilts the other way as it leaves
 * past the top. `tilt` runs from 1 (fully turned) to 0 (flat) for the cards' sideways turn.
 * The swing finishes near the edges so any card being read is flat: scaled or turned text
 * renders thinner and softer than flat text.
 */
export function useSwing(ref) {
  const enter = useSpring(useScroll({ target: ref, offset: ['start end', 'start 70%'] }).scrollYProgress, SWING)
  const leave = useSpring(useScroll({ target: ref, offset: ['end 20%', 'end start'] }).scrollYProgress, SWING)
  const tilt = useTransform([enter, leave], ([a, b]) => Math.min(1, 1 - a + b))
  const rotateX = useTransform([enter, leave], ([a, b]) => 20 * (1 - a) - 20 * b)
  const scale = useTransform(tilt, (t) => 1 - 0.08 * t)
  return { tilt, rotateX, scale }
}

/** Turned `from` degrees on its vertical axis, scaled by its row's `tilt`. Flat when `enabled` is false. */
export function Angled({ enabled, tilt, from, children }) {
  const rotateY = useTransform(tilt, (t) => from * t)
  return <motion.div style={enabled && from ? { rotateY, transformPerspective: 1200 } : undefined}>{children}</motion.div>
}
