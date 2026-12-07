import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import PhoneFrame from './PhoneFrame'
import MenuScreen from './MenuScreen'
import { STAGE_TOP } from '../salon/handoff'
import { parts } from './content'

const TRY = 'Tap rotate on the first card'
// One accent for outlines, leaders and chips. 6:1 on white.
const ACCENT = '#be185d'
const items = parts.items
const N = items.length
// How deep each part sits in the tree, for the indented list beside the phone.
const DEPTH = { app: 0, gallery: 1, card: 2, caption: 3, zoom: 3, image: 4 }
const RADIUS = { app: 35, gallery: 8, card: 15, caption: 8, zoom: 12, image: 12 }
// Outlines sit this far outside their part, so they never cover its text.
const PAD = 4
const STEP_SVH = 70
const MONO = 'font-mono'

function round(r) {
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }
}

// Measures the phone and every data-part inside it, relative to the stage, clipped to
// the phone's screen. Re-measures when the stage, the phone or the screen's layout changes.
// The photo fills its box with object-contain, so the box is the zoom box's size. This is
// the rect of the picture actually drawn inside it, turned with the card's rotation.
function photoRect(el) {
  const box = el.getBoundingClientRect()
  const img = el.querySelector('img')
  if (!img?.naturalWidth) return box
  const [a, b] = (getComputedStyle(img).transform.match(/matrix\(([^)]+)\)/)?.[1] ?? '1,0').split(',').map(Number)
  const ratio = Math.abs(b) > Math.abs(a) ? img.naturalHeight / img.naturalWidth : img.naturalWidth / img.naturalHeight
  const w = Math.min(box.width, box.height * ratio)
  const h = w / ratio
  // Zoomed in, the photo spills past its box, which hides the rest. Keep the part you see.
  const clip = el.closest('[data-part="zoom"]')?.getBoundingClientRect() ?? box
  const left = Math.max(box.left + (box.width - w) / 2, clip.left)
  const top = Math.max(box.top + (box.height - h) / 2, clip.top)
  const right = Math.min(box.left + (box.width + w) / 2, clip.right)
  const bottom = Math.min(box.top + (box.height + h) / 2, clip.bottom)
  return { left, top, right, bottom, width: right - left, height: bottom - top }
}

function useGeometry(stageRef, phoneRef) {
  const [geo, setGeo] = useState(null)
  const measure = useCallback(() => {
    const stage = stageRef.current
    const phone = phoneRef.current
    const app = phone?.querySelector('[data-part="app"]')
    if (!stage || !app) return
    const s = stage.getBoundingClientRect()
    const a = app.getBoundingClientRect()
    const rel = (r, clip) => {
      const p = clip ? PAD : 0
      const l = clip ? Math.max(r.left - p, a.left) : r.left
      const t = clip ? Math.max(r.top - p, a.top) : r.top
      const rr = clip ? Math.min(r.right + p, a.right) : r.right
      const b = clip ? Math.min(r.bottom + p, a.bottom) : r.bottom
      return round({ x: l - s.left, y: t - s.top, w: Math.max(0, rr - l), h: Math.max(0, b - t) })
    }
    setGeo({
      w: s.width,
      h: s.height,
      phone: rel(phone.getBoundingClientRect(), false),
      parts: items.map((it) => {
        const el = phone.querySelector(`[data-part="${it.part}"]`)
        if (!el) return null
        return rel(it.part === 'image' ? photoRect(el) : el.getBoundingClientRect(), true)
      }),
    })
  }, [stageRef, phoneRef])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stageRef.current)
    ro.observe(phoneRef.current)
    const gallery = phoneRef.current.querySelector('[data-part="gallery"]')
    if (gallery) ro.observe(gallery)
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    // The first photo's outline depends on its size, known once it loads, and on its rotation.
    const photo = phoneRef.current.querySelector('[data-part="image"] img')
    photo?.addEventListener('load', measure)
    photo?.addEventListener('transitionend', measure)
    return () => {
      photo?.removeEventListener('load', measure)
      photo?.removeEventListener('transitionend', measure)
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure, stageRef, phoneRef])

  return [geo, measure]
}

function useFirstCard(onChange) {
  const [card, setCard] = useState({ rotation: 0, zoomed: false })
  const onCardState = useCallback(
    (index, state) => {
      if (index !== 0) return
      setCard(state)
      onChange?.()
      // Zooming animates, so measure again once it settles.
      setTimeout(() => onChange?.(), 400)
    },
    [onChange],
  )
  return [card, onCardState]
}

function Outlines({ geo, active, past, reduce }) {
  if (!geo) return null
  const r = geo.parts[active]
  const a = geo.parts[0]
  // Clip to the phone's rounded screen, so tall parts end at its corners.
  const clip = a ? `inset(${a.y}px ${geo.w - a.x - a.w}px ${geo.h - a.y - a.h}px ${a.x}px round ${RADIUS.app}px)` : undefined
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" style={{ clipPath: clip }}>
      {past &&
        geo.parts.slice(0, active).map((p, i) =>
          p ? (
            <div
              key={items[i].part}
              className="absolute border border-dashed transition-opacity duration-300"
              style={{ left: p.x, top: p.y, width: p.w, height: p.h, borderColor: ACCENT, opacity: 0.35, borderRadius: RADIUS[items[i].part] }}
            />
          ) : null,
        )}
      {r && (
        <motion.div
          className="absolute left-0 top-0 border-2"
          style={{ borderColor: ACCENT, backgroundColor: 'rgba(190, 24, 93, 0.07)', boxShadow: '0 0 0 4px rgba(190, 24, 93, 0.12)' }}
          initial={false}
          animate={{ x: r.x, y: r.y, width: r.w, height: r.h, borderRadius: RADIUS[items[active].part] }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 32 }}
        />
      )}
    </div>
  )
}

function Chips({ card, className = '' }) {
  const chip = 'rounded-full border bg-surface px-2.5 py-1 text-[12px] leading-none'
  return (
    <div aria-live="polite" className={`flex gap-1.5 ${className}`}>
      {[
        [parts.state.rotation, `${card.rotation}°`],
        [parts.state.zoomed, card.zoomed ? parts.state.yes : parts.state.no],
      ].map(([k, v]) => (
        <motion.span
          key={`${k}-${v}`}
          initial={{ backgroundColor: '#fce7f3' }}
          animate={{ backgroundColor: '#ffffff' }}
          transition={{ duration: 0.9 }}
          className={`${chip} ${MONO} whitespace-nowrap text-ink`}
          style={{ borderColor: ACCENT }}
        >
          {k}: <span style={{ color: ACCENT }} className="font-semibold">{v}</span>
        </motion.span>
      ))}
    </div>
  )
}

function Tree({ active, className = '', style }) {
  return (
    <ol aria-hidden="true" className={`space-y-1.5 ${className}`} style={style}>
      {items.map((it, i) => (
        <li
          key={it.part}
          className={`flex items-center gap-2 ${MONO} text-[13px] transition-colors duration-300 ${i === active ? 'font-semibold text-ink' : 'text-muted'}`}
          style={{ paddingLeft: DEPTH[it.part] * 14 }}
        >
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300"
            style={{ backgroundColor: i <= active ? ACCENT : 'var(--border)' }}
          />
          {it.name}
        </li>
      ))}
    </ol>
  )
}

function LabelCard({ index, reduce, children }) {
  const it = items[index]
  return (
    <div className="rounded-2xl border border-hair bg-surface p-5 shadow-[0_8px_24px_-12px_rgba(14,20,25,0.18)]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={it.part}
          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -6 }}
          transition={{ duration: 0.2 }}
        >
          <p className="flex items-baseline gap-2">
            <span className="text-[12px] font-semibold tabular-nums" style={{ color: ACCENT }}>
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className={`${MONO} text-[15px] font-semibold text-ink`}>{it.name}</span>
          </p>
          <p className="mt-2 text-copy text-body">{it.text}</p>
        </motion.div>
      </AnimatePresence>
      {children}
    </div>
  )
}

// The pinned version. Scroll picks the step, everything else is placed from measurements.
function PinnedStage({ active }) {
  const stageRef = useRef(null)
  const phoneRef = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [geo, measure] = useGeometry(stageRef, phoneRef)
  const [card, onCardState] = useFirstCard(measure)

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [])

  const wide = size.w >= 1024
  const phoneW = Math.round(wide ? Math.min(300, (size.h - 64) / 2.2) : Math.max(150, Math.min(250, (size.h - 280) / 2.2)))
  const r = geo?.parts[active]
  const ph = geo?.phone
  const showChips = active >= 2

  let label = null
  let path = null
  let chipsPos = null
  let treePos = null
  if (geo && ph && r) {
    const cy = r.y + Math.min(r.h / 2, ph.y + ph.h - r.y - 40)
    const x1 = r.x + r.w
    if (wide) {
      const left = ph.x + ph.w + 64
      const top = Math.max(8, Math.min(cy - 30, geo.h - 260))
      label = { left, top, width: Math.min(340, geo.w - left - 24) }
      path = `M ${x1} ${cy} H ${ph.x + ph.w + 28} V ${top + 30} H ${left}`
      const card0 = geo.parts[2]
      chipsPos = { right: geo.w - ph.x + 16, top: card0 ? card0.y + 4 : ph.y }
      if (ph.x >= 380) treePos = { left: ph.x - 330, top: ph.y + ph.h / 2 - 90 }
    } else {
      const top = ph.y + ph.h + 56
      label = { left: 16, top, width: geo.w - 32 }
      const ex = Math.min(ph.x + ph.w + 14, geo.w - 30)
      path = `M ${x1} ${cy} H ${ex} V ${top}`
      chipsPos = { left: 0, right: 0, top: ph.y + ph.h + 14 }
    }
  }

  return (
    <div ref={stageRef} className="relative h-full w-full overflow-hidden">
      <div className={`flex h-full justify-center ${wide ? 'items-center' : 'items-start pt-3'}`}>
        <div ref={phoneRef}>
          <PhoneFrame width={phoneW || 250}>
            <MenuScreen interactive scrollable={false} onCardState={onCardState} />
          </PhoneFrame>
        </div>
      </div>

      <Outlines geo={geo} active={active} past />

      {path && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible">
          <motion.path
            initial={false}
            animate={{ d: path }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.5"
          />
          <motion.circle initial={false} animate={{ cx: r.x + r.w, cy: r.y + Math.min(r.h / 2, ph.y + ph.h - r.y - 40) }} transition={{ type: 'spring', stiffness: 260, damping: 32 }} r="3.5" fill={ACCENT} />
        </svg>
      )}

      {chipsPos && (
        <motion.div
          className={`absolute z-20 ${wide ? '' : 'flex justify-center'}`}
          style={chipsPos}
          initial={false}
          animate={{ opacity: showChips ? 1 : 0 }}
          aria-hidden={!showChips}
        >
          <Chips card={card} className={wide ? 'flex-col items-end' : ''} />
        </motion.div>
      )}

      {treePos && <Tree active={active} className="absolute z-20 w-[260px]" style={treePos} />}

      {label && (
        <motion.div
          aria-hidden="true"
          className="absolute z-20"
          initial={false}
          animate={{ top: label.top }}
          transition={{ type: 'spring', stiffness: 260, damping: 32 }}
          style={{ left: label.left, width: label.width }}
        >
          <LabelCard index={active}>
            {showChips && <p className="mt-3 border-t border-hair pt-3 text-micro text-muted">{TRY}</p>}
          </LabelCard>
        </motion.div>
      )}
    </div>
  )
}

function Pinned() {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = trackRef.current
      if (!el) return
      const t = el.getBoundingClientRect()
      const stageH = window.innerHeight - STAGE_TOP
      const p = (STAGE_TOP - t.top) / Math.max(1, t.height - stageH)
      setActive(Math.max(0, Math.min(N - 1, Math.floor(p * N))))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={trackRef} className="relative" style={{ height: `calc(100svh - ${STAGE_TOP}px + ${N * STEP_SVH}svh)` }}>
      <div className="sticky" style={{ top: STAGE_TOP, height: `calc(100svh - ${STAGE_TOP}px)` }}>
        <PinnedStage active={active} />
      </div>
    </div>
  )
}

// Reduced motion. No pin, every part listed at once, picking one outlines it in place.
function Static() {
  const stageRef = useRef(null)
  const phoneRef = useRef(null)
  const [active, setActive] = useState(0)
  const [geo, measure] = useGeometry(stageRef, phoneRef)
  const [card, onCardState] = useFirstCard(measure)

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 px-4 lg:flex-row lg:items-start lg:justify-center lg:gap-16">
      <div className="flex flex-col items-center gap-4">
        <div ref={stageRef} className="relative">
          <div ref={phoneRef}>
            <PhoneFrame width={260}>
              <MenuScreen interactive scrollable={false} onCardState={onCardState} />
            </PhoneFrame>
          </div>
          <Outlines geo={geo} active={active} reduce />
        </div>
        <Chips card={card} />
        <p className="text-micro text-muted">{TRY}</p>
      </div>
      <ol className="w-full max-w-md space-y-2">
        {items.map((it, i) => (
          <li key={it.part}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="w-full rounded-xl border bg-surface p-4 text-left transition-colors"
              style={{ borderColor: i === active ? ACCENT : 'var(--border)' }}
            >
              <span className="flex items-baseline gap-2">
                <span className="text-[12px] font-semibold tabular-nums" style={{ color: ACCENT }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={`${MONO} text-[15px] font-semibold text-ink`}>{it.name}</span>
              </span>
              <span className="mt-1 block text-copy text-body">{it.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Parts() {
  const reduce = useReducedMotion()
  return (
    <section id="parts" aria-labelledby="parts-heading" className="overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <h2 id="parts-heading" className="max-w-2xl text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink">
          {parts.heading}
        </h2>
        <p className="mt-5 max-w-xl text-lede text-body">{parts.intro}</p>
      </div>

      {!reduce && (
        <ol className="sr-only">
          {items.map((it) => (
            <li key={it.part}>
              {it.name}. {it.text}
            </li>
          ))}
        </ol>
      )}

      <div className="mt-12">{reduce ? <Static /> : <Pinned />}</div>

      <div className="mx-auto mt-16 max-w-5xl px-4 sm:px-8">
        <p className="max-w-2xl text-[clamp(1.375rem,3vw,1.875rem)] font-semibold leading-snug tracking-[-0.02em] text-ink">
          {parts.rule}
        </p>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 sm:gap-10">
          {parts.points.map((p) => (
            <div key={p.title} className="border-t border-hair pt-5">
              <h3 className="text-entry text-ink">{p.title}</h3>
              <p className="mt-2 text-copy text-body">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
