import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import PhoneFrame from './PhoneFrame'
import MenuScreen from './MenuScreen'
import NextProject from '../NextProject'
import { detour, next } from './content'
import { STAGE_TOP } from '../salon/handoff'

// The four screens of the first version slide together and fold into today's one screen.
// The section pins while that happens, then the story and the tradeoff scroll in below.

const RATIO = 19.5 / 9 // phone height over width
const LABEL = 34 // room under each phone for its step label
const GAP = 44 // room between phones, where the arrows sit
const NOW_LABEL = 'Today the menu is one list'

// Where each old phone starts, its center relative to the stage center, and where the
// arrows between them go. Wide stages get one row, narrow ones a 2x2 loop (1 2 / 4 3) so
// every arrow is a straight step right, down or left.
function layout(w, h) {
  if (!w || !h) return null
  const row = w >= 720
  if (row) {
    const W = Math.floor(Math.min(220, (w - 3 * GAP) / 4, (h - LABEL) / RATIO))
    const H = W * RATIO
    const y = -LABEL / 2
    const pos = [0, 1, 2, 3].map((i) => ({ x: (i - 1.5) * (W + GAP), y }))
    const arrows = [0, 1, 2].map((i) => ({ x: (i - 1) * (W + GAP), y, rot: 0 }))
    return { W, H, pos, arrows, final: Math.floor(Math.min(300, h / RATIO)) }
  }
  const W = Math.floor(Math.min((w - GAP) / 2, (h - 2 * LABEL - GAP - 24) / (2 * RATIO)))
  const H = W * RATIO
  const dx = (W + GAP) / 2
  const dy = (H + LABEL + GAP) / 2
  const top = -dy - LABEL / 2
  const bottom = dy - LABEL / 2
  const pos = [
    { x: -dx, y: top },
    { x: dx, y: top },
    { x: dx, y: bottom },
    { x: -dx, y: bottom },
  ]
  const arrows = [
    { x: 0, y: top, rot: 0 },
    { x: dx, y: 0, rot: 90 },
    { x: 0, y: bottom, rot: 180 },
  ]
  return { W, H, pos, arrows, final: Math.floor(Math.min(240, (h - 8) / RATIO)) }
}

function Arrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="10.5" className="fill-surface stroke-hair" />
      <path d="M7 11h8M12 7.5 15.5 11 12 14.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Shot({ step, width }) {
  return (
    <PhoneFrame width={width}>
      <img src={step.src} alt={step.alt} className="h-full w-full object-cover object-top" loading="lazy" />
    </PhoneFrame>
  )
}

function StepLabel({ i, label }) {
  return (
    <p className="flex items-center justify-center gap-1.5 text-micro font-semibold text-ink">
      <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-chip text-[0.6875rem] text-body">
        {i + 1}
      </span>
      {label}
    </p>
  )
}

// Two stops joined by a line that fills as the scene plays. Both stops stay full contrast,
// only the dot beside the active one fills in.
function Track({ fill, beforeOn, afterOn }) {
  const stop = (data, on) => (
    <div className="flex min-w-0 items-start gap-2">
      <span aria-hidden="true" className="relative mt-[3px] h-2.5 w-2.5 shrink-0 rounded-full border border-ink">
        <motion.span style={{ opacity: on }} className="absolute inset-0 rounded-full bg-ink" />
      </span>
      <div>
        <p className="text-label uppercase text-ink">{data.label}</p>
        <p className="text-micro text-muted">{data.note}</p>
      </div>
    </div>
  )
  return (
    <div className="mx-auto flex w-full max-w-xl items-center gap-4 px-4">
      {stop(detour.before, beforeOn)}
      <div aria-hidden="true" className="relative h-px flex-1 bg-hair">
        <motion.div style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-ink" />
      </div>
      {stop(detour.after, afterOn)}
    </div>
  )
}

function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, size]
}

function OldPhone({ i, L, p }) {
  const start = L.pos[i]
  const s = L.final / L.W
  // Fanned a little as they stack, so the deck reads as four screens becoming one.
  const fan = (i - 1.5) * 4
  const x = useTransform(p, [0.12, 0.5], [start.x, fan * 3])
  const y = useTransform(p, [0.12, 0.5], [start.y, 0])
  const scale = useTransform(p, [0.12, 0.5], [1, s])
  const rotate = useTransform(p, [0.12, 0.5, 0.62], [0, fan, 0])
  const opacity = useTransform(p, [0.56, 0.66], [1, 0])
  const labelOpacity = useTransform(p, [0.12, 0.26], [1, 0])
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{ x, y, scale, rotate, opacity, width: L.W, marginLeft: -L.W / 2, marginTop: -L.H / 2, zIndex: 4 - i }}
    >
      <Shot step={detour.steps[i]} width={L.W} />
      <motion.div style={{ opacity: labelOpacity }} className="absolute inset-x-0 top-full mt-2">
        <StepLabel i={i} label={detour.steps[i].label} />
      </motion.div>
    </motion.div>
  )
}

function Stage() {
  const ref = useRef(null)
  const [boxRef, { w, h }] = useSize()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const L = layout(w, h)

  const fill = useTransform(p, [0.12, 0.62], [0, 1])
  const beforeOn = useTransform(p, [0.5, 0.62], [1, 0])
  const afterOn = useTransform(p, [0.5, 0.62], [0, 1])
  const arrows = useTransform(p, [0.08, 0.2], [1, 0])
  const nowOpacity = useTransform(p, [0.5, 0.64], [0, 1])
  const nowScale = useTransform(p, [0.5, 0.64], [0.94, 1])

  return (
    <div ref={ref} className="relative h-[280svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col pb-6" style={{ paddingTop: STAGE_TOP + 12 }}>
        <Track fill={fill} beforeOn={beforeOn} afterOn={afterOn} />
        <div ref={boxRef} className="relative mx-4 mt-6 flex-1 sm:mx-8">
          {L && (
            <>
              {L.arrows.map((a, i) => (
                <motion.div
                  key={i}
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -ml-[11px] -mt-[11px] text-body"
                  style={{ x: a.x, y: a.y, rotate: a.rot, opacity: arrows }}
                >
                  <Arrow />
                </motion.div>
              ))}
              {[3, 2, 1, 0].map((i) => (
                <OldPhone key={i} i={i} L={L} p={p} />
              ))}
              <motion.div
                className="absolute left-1/2 top-1/2 z-10"
                style={{ opacity: nowOpacity, scale: nowScale, width: L.final, marginLeft: -L.final / 2, marginTop: (-L.final * RATIO) / 2 }}
              >
                <PhoneFrame width={L.final}>
                  <MenuScreen label={NOW_LABEL} />
                </PhoneFrame>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Reduced motion: both versions side by side, nothing moves.
function StaticCompare() {
  return (
    <div className="mx-auto mt-14 grid max-w-5xl gap-12 px-4 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-start">
      <figure>
        <figcaption className="mb-5">
          <p className="text-label uppercase text-ink">{detour.before.label}</p>
          <p className="text-micro text-muted">{detour.before.note}</p>
        </figcaption>
        <ol className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {detour.steps.map((step, i) => (
            <li key={step.src}>
              <Shot step={step} width={140} />
              <div className="mt-2">
                <StepLabel i={i} label={step.label} />
              </div>
            </li>
          ))}
        </ol>
      </figure>
      <figure>
        <figcaption className="mb-5">
          <p className="text-label uppercase text-ink">{detour.after.label}</p>
          <p className="text-micro text-muted">{detour.after.note}</p>
        </figcaption>
        <PhoneFrame width={220}>
          <MenuScreen label={NOW_LABEL} />
        </PhoneFrame>
      </figure>
    </div>
  )
}

export default function Detour() {
  const reduce = useReducedMotion()
  return (
    <section id="detour" aria-labelledby="detour-heading" className="overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <h2
          id="detour-heading"
          className="max-w-2xl text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink"
        >
          {detour.heading}
        </h2>
        <p className="mt-5 max-w-2xl text-lede text-body">{detour.intro}</p>
      </div>

      {reduce ? <StaticCompare /> : <Stage />}

      <div className="mx-auto mt-16 max-w-5xl px-4 sm:px-8">
        <div className="max-w-2xl space-y-5">
          {detour.story.map((t) => (
            <p key={t} className="text-lede text-body">
              {t}
            </p>
          ))}
        </div>

        {/* One card, two sides of the same trade. What it bought sits on white, what it
            cost on the quieter tint, so the gain reads first. */}
        <div className="mt-12 grid overflow-hidden rounded-[20px] border border-hair md:grid-cols-2">
          {[detour.trade.bought, detour.trade.cost].map((side, s) => (
            <div key={side.title} className={`p-6 sm:p-8 ${s ? 'border-t border-hair bg-chip md:border-l md:border-t-0' : 'bg-surface'}`}>
              <h3 className="text-sm font-semibold text-muted">{side.title}</h3>
              <ul className="mt-5 space-y-6">
                {side.items.map((item) => (
                  <li key={item.lead}>
                    <p className={`font-bold tracking-[-0.03em] text-ink ${s ? 'text-2xl' : 'text-[2.5rem] leading-none'}`}>{item.lead}</p>
                    <p className="mt-2 text-copy text-body">{item.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <NextProject {...next} className="mt-12" />
      </div>
    </section>
  )
}
