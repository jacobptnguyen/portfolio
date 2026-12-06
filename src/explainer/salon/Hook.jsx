import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cubicBezier, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { hook } from './content'
import PaperCalendar, { SIZES } from './PaperCalendar'

// Scene 1. The title sits over a pile of paper calendars whose pages flip as you
// scroll. The problem and the answer appear on a card, then a gust blows the pile
// off screen and the title lifts away as scene 2's monitor rises in from below.

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap'
const easeOut = cubicBezier(0.16, 1, 0.3, 1)
const easeIn = cubicBezier(0.35, 0, 0.65, 0.4)

// Scatter around the title, far ones first so nearer ones paint on top.
// x and y are offsets from the center in vw and vh, depth doubles as scale.
const DESKTOP = [
  { x: -13, y: -35, rot: 7, depth: 0.55, kind: 'wall', tilt: [10, 14] },
  { x: 15, y: -37, rot: -13, depth: 0.6, kind: 'desk', tilt: [38, -8] },
  { x: -19, y: 37, rot: 11, depth: 0.62, kind: 'desk', tilt: [34, 12] },
  { x: 20, y: 36, rot: -7, depth: 0.7, kind: 'wall', tilt: [8, -14] },
  { x: -36, y: -19, rot: -11, depth: 0.9, kind: 'wall', tilt: [12, 18] },
  { x: 37, y: -21, rot: 9, depth: 0.86, kind: 'desk', tilt: [40, -12] },
  { x: -37, y: 23, rot: 7, depth: 1.04, kind: 'desk', tilt: [36, 10] },
  { x: 36, y: 25, rot: -10, depth: 1, kind: 'wall', tilt: [9, -16] },
]
const PHONE = [
  { x: 6, y: -38, rot: -5, depth: 0.7, kind: 'wall', tilt: [10, 8] },
  { x: 31, y: -25, rot: 12, depth: 0.95, kind: 'desk', tilt: [38, -12] },
  { x: -31, y: -27, rot: -10, depth: 1, kind: 'wall', tilt: [10, 16] },
  { x: -32, y: 31, rot: 9, depth: 0.95, kind: 'desk', tilt: [36, 12] },
  { x: 30, y: 33, rot: -8, depth: 1, kind: 'wall', tilt: [9, -14] },
]

const FLUTTER_CSS = `
@keyframes hook-flutter {
  0%, 100% { transform: rotateX(0deg) }
  28% { transform: rotateX(var(--fa)) }
  52% { transform: rotateX(calc(var(--fa) * 0.3)) }
  74% { transform: rotateX(calc(var(--fa) * 0.75)) }
}
@media (prefers-reduced-motion: no-preference) {
  .hook-flutter { animation: hook-flutter var(--fd) ease-in-out var(--fdl) infinite }
}
`

function useIsPhone() {
  const query = '(max-width: 639px)'
  const [phone, setPhone] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}

function FlyingCalendar({ cal, i, p, still, scale }) {
  const { w, h } = SIZES[cal.kind]
  const len = Math.hypot(cal.x, cal.y) || 1
  const outX = cal.x + (cal.x / len) * 115
  const outY = cal.y + (cal.y / len) * 115
  const spin = (i % 2 ? 1 : -1) * (120 + i * 22)
  const t0 = 0.47 + i * 0.007
  const t1 = t0 + 0.16
  const size = cal.depth * scale

  // Slow drift by depth while the pages flip, then the gust carries it off.
  const x = useTransform(p, [0, t0, t1], [`${cal.x}vw`, `${cal.x}vw`, `${outX}vw`], { ease: [easeIn, easeIn] })
  const y = useTransform(p, [0, t0, t1], [`${cal.y}vh`, `${cal.y - cal.depth * 5}vh`, `${outY}vh`], { ease: [(v) => v, easeIn] })
  const rotate = useTransform(p, [t0, t1], [cal.rot, cal.rot + spin], { ease: easeIn })
  const s = useTransform(p, [t0, t1], [size, size * 1.4], { ease: easeIn })
  const rotateX = useTransform(p, [t0, t1], [cal.tilt[0], cal.tilt[0] + (i % 3 ? 18 : -14)], { ease: easeIn })
  const rotateY = useTransform(p, [t0, t1], [cal.tilt[1], cal.tilt[1] + (i % 2 ? -22 : 20)], { ease: easeIn })

  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, x, y, rotate, scale: s, zIndex: Math.round(cal.depth * 10) }}
    >
      <motion.div
        initial={still ? false : { opacity: 0, y: 48, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
        style={{ perspective: 1100 }}
      >
        <PaperCalendar kind={cal.kind} seed={i * 7919 + 17} p={p} still={still} style={{ rotateX, rotateY }} />
      </motion.div>
    </motion.div>
  )
}

function Pile({ p, still }) {
  const phone = useIsPhone()
  const layout = phone ? PHONE : DESKTOP
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <style>{FLUTTER_CSS}</style>
      {layout.map((cal, i) => (
        <FlyingCalendar key={`${phone ? 'p' : 'd'}${i}`} cal={cal} i={i} p={p} still={still} scale={phone ? 0.58 : 1} />
      ))}
    </div>
  )
}

const titleClass =
  'text-center text-[clamp(3.5rem,min(12vw,17vh),10rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-ink'
const cardClass =
  'w-full max-w-[34rem] rounded-[14px] border border-hair bg-surface px-6 py-5 shadow-[0_28px_56px_-28px_rgba(14,20,25,0.4)] sm:px-8 sm:py-7'
const problemClass = 'text-[1.0625rem] leading-relaxed text-body sm:text-lg'
const solutionClass = 'mt-4 border-t border-hair pt-4 text-xl font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-2xl'
// A soft wash of page color behind the title so it reads over the paper.
function Halo({ style }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[110vw] -translate-x-1/2 -translate-y-1/2 sm:w-[80vw]"
      style={{ background: 'radial-gradient(closest-side, rgba(246,248,250,0.92), rgba(246,248,250,0.6) 55%, rgba(246,248,250,0))', ...style }}
    />
  )
}

function StillHook() {
  const still = useMotionValue(0)
  return (
    <section id="hook" aria-labelledby="hook-title" className="relative overflow-x-clip bg-bg">
      <div className="relative flex min-h-[100svh] flex-col items-center justify-center gap-8 px-4 pb-16 pt-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Pile p={still} still />
        </div>
        <Halo />
        <h1 id="hook-title" className={`relative z-10 ${titleClass}`}>
          {hook.title}
        </h1>
        <div className={`relative z-10 ${cardClass}`}>
          <p className={problemClass}>{hook.problem}</p>
          <p className={solutionClass}>{hook.solution}</p>        </div>
      </div>
    </section>
  )
}

function ScrollHook() {
  const ref = useRef(null)
  const cardRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // The timeline below was laid out on 0 to 1, and the gust finishes at 0.68.
  // Scroll only covers that much, so the scene ends the moment the pile is gone.
  const timeline = useTransform(scrollYProgress, (v) => v * 0.68)
  // The scene packs a lot into small slices of p, so the spring has to land on its own.
  // At the default restDelta (0.01) it snaps the last stretch in one frame, which flickers.
  const p = useSpring(timeline, { stiffness: 140, damping: 30, mass: 0.35, restDelta: 0.0001 })

  // Half the card's height, so the title starts dead center and rises as the card arrives.
  const shift = useMotionValue(0)
  useLayoutEffect(() => {
    const el = cardRef.current
    const ro = new ResizeObserver(() => shift.set((el.offsetHeight + 32) / 2))
    ro.observe(el)
    return () => ro.disconnect()
  }, [shift])

  // The title rises to make room for the card, then settles back to center once the
  // card is gone, so it is the last thing on screen as the next scene scrolls in.
  const titleY = useTransform([p, shift], ([v, s]) => {
    const rise = easeOut(Math.min(1, Math.max(0, (v - 0.1) / 0.14)))
    const back = easeOut(Math.min(1, Math.max(0, (v - 0.47) / 0.12)))
    return s * (1 - rise) + s * back
  })
  const titleScale = useTransform(p, [0.47, 0.68], [1, 1.06])

  const cardOpacity = useTransform(p, [0.13, 0.2, 0.43, 0.49], [0, 1, 1, 0])
  const cardY = useTransform(p, [0.13, 0.2, 0.43, 0.49], [28, 0, 0, -28], { ease: [easeOut, (v) => v, easeIn] })
  const solutionOpacity = useTransform(p, [0.27, 0.33], [0, 1])
  const solutionY = useTransform(p, [0.27, 0.33], [14, 0], { ease: easeOut })

  return (
    <section id="hook" ref={ref} aria-labelledby="hook-title" className="relative h-[330svh] overflow-x-clip bg-bg">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Pile p={p} still={false} />
        <Halo />

        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-8 px-4">
          <motion.h1 id="hook-title" className={titleClass} style={{ y: titleY, scale: titleScale }}>
            <motion.span
              className="inline-block"
              initial={{ y: '0.3em', scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {hook.title}
            </motion.span>
          </motion.h1>
          <motion.div ref={cardRef} className={cardClass} style={{ opacity: cardOpacity, y: cardY }}>
            <p className={problemClass}>{hook.problem}</p>
            <motion.p className={solutionClass} style={{ opacity: solutionOpacity, y: solutionY }}>
              {hook.solution}
            </motion.p>          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default function Hook() {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (document.querySelector(`link[href="${FONT_HREF}"]`)) return
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: FONT_HREF })
    document.head.appendChild(link)
  }, [])

  return reduce ? <StillHook /> : <ScrollHook />
}
