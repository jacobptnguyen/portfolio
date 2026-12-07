import { useContext, useLayoutEffect, useRef, useState } from 'react'
import {
  easeInOut,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValue,
  useTransform,
} from 'framer-motion'
import DayCell from './DayCell'
import { DayCard } from './TimeReading'
import { HANDOFF, HandoffContext, STAGE_TOP, useMedia } from './handoff'
import { flowColumns, saveFlow, timeReading } from './content'

const { steps } = saveFlow
const col = Object.fromEntries(flowColumns.map((c, i) => [c.id, i]))
const nameOf = (id) => flowColumns[col[id]].name
// The line being followed, taken from step 1 so the pill always matches the copy.
const LINE = steps[0].text.match(/"(.+)"/)?.[1] ?? ''
const followed = timeReading.lines.findIndex((l) => l.typed === LINE)

// Step number, the four columns, then the why column.
const GRID = '2.75rem repeat(4, minmax(0, 1fr)) minmax(0, 19rem)'

// Scroll timeline for the pinned diagram, as fractions of the tall section.
// The first stretch shrinks the day cell into its column, then each step gets
// an equal slice: boxes are reached mid slice, arrows drop to their row and
// then travel across.
const START = 0.15
const SEG = (0.95 - START) / steps.length
const timing = steps.map((s, k) => {
  const t0 = START + k * SEG
  return s.kind === 'arrow'
    ? { arrive: t0 + SEG * 0.3, done: t0 + SEG * 0.85 }
    : { arrive: t0 + SEG * 0.5, done: t0 + SEG * 0.5 }
})
const litAt = (p) => timing.filter((t) => p >= t.arrive - 0.002).length

const spring = { stiffness: 150, damping: 30, mass: 0.35, restDelta: 0.0001 }

export default function SaveFlow() {
  const reduce = useReducedMotion()
  const handoff = useContext(HandoffContext)?.value
  // Where the diagram fits and scene 2 ended on the card, this scene starts on that
  // exact frame: it pins at the same spot the moment scene 2's screen lets go.
  const continues = useMedia(HANDOFF) && !reduce && !!handoff
  if (continues) {
    return (
      <section
        id="save-flow"
        aria-labelledby="save-flow-title"
        className="relative z-10 overflow-x-clip"
        style={{ marginTop: `calc(${STAGE_TOP}px - 100svh)` }}
      >
        <Diagram reduce={false} handoff={handoff} />
      </section>
    )
  }
  return (
    <section id="save-flow" aria-labelledby="save-flow-title" className="overflow-x-clip">
      <div className="mx-auto max-w-5xl px-4 pt-24 sm:px-8 sm:pt-32">
        <h2 id="save-flow-title" className="max-w-2xl text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink">
          {saveFlow.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-lede text-body">{saveFlow.intro}</p>
      </div>
      <StepList reduce={reduce} />
      <Diagram reduce={reduce} />
    </section>
  )
}

/* ---------- Wide screens: pinned sequence diagram scrubbed by scroll ---------- */

function Diagram({ reduce, handoff }) {
  const tallRef = useRef(null)
  const frameRef = useRef(null)
  const clipRef = useRef(null)
  const bodyRef = useRef(null)
  const bigRef = useRef(null)
  const headRefs = useRef([])
  const anchorRefs = useRef([])

  const { scrollYProgress } = useScroll({
    target: tallRef,
    offset: handoff ? [`start ${STAGE_TOP}px`, 'end end'] : ['start start', 'end end'],
  })
  const p = useSpring(scrollYProgress, spring)

  // Continuing from scene 2: this screen stays invisible until it pins, which is the
  // moment scene 2's screen lets go. Both show the same frame then, so the swap can't
  // be seen, and scene 2 slides away underneath.
  const shown = useMotionValue(handoff ? 0 : 1)
  const { scrollY } = useScroll()
  const gate = () => {
    if (!handoff || !tallRef.current) return
    shown.set(tallRef.current.getBoundingClientRect().top <= STAGE_TOP + 0.5 ? 1 : 0)
  }
  useMotionValueEvent(scrollY, 'change', gate)
  useLayoutEffect(gate)

  const [lit, setLit] = useState(0)
  useMotionValueEvent(p, 'change', (v) => setLit(litAt(v)))
  const litCount = reduce ? steps.length : lit

  // Measured geometry, in the clip box's coordinates. Refreshed on resize only.
  const [L, setL] = useState(null)

  // Path of the pill: out of the Day cell header, then every step in order.
  const times = [START]
  const xs = [L ? L.colX[0] : 0]
  const ys = [L ? L.headY : 0]
  if (L) {
    steps.forEach((s, k) => {
      const y = L.rowY[k]
      if (s.kind === 'box') {
        times.push(timing[k].arrive), xs.push(L.colX[col[s.at]]), ys.push(y)
      } else {
        times.push(timing[k].arrive), xs.push(L.colX[col[s.from]]), ys.push(y)
        times.push(timing[k].done), xs.push(L.colX[col[s.to]]), ys.push(y)
      }
    })
  } else {
    times.push(1), xs.push(0), ys.push(0)
  }
  const pillX = useTransform(p, times, xs)
  const pillY = useTransform(p, times, ys)
  // The rows scroll inside the pin so the pill stays a little above the middle.
  const shift = useTransform(pillY, (y) =>
    L ? -Math.min(Math.max(y - L.visH * 0.42, 0), Math.max(0, L.bodyH - L.visH)) : 0,
  )
  const pillOpacity = useTransform(p, [0.125, START], [0, 1])

  // Hand-off: the finished day from the scene above shrinks into its column header.
  // Continuing from scene 2, the heading fades in on top as the day shrinks.
  const hand = useTransform(p, handoff ? [0.01, 0.1] : [0.015, 0.1], [0, 1], { ease: easeInOut })
  const headIn = useTransform(p, [0.06, 0.1], [0, 1])
  const bigX = useTransform(hand, (h) => h * (L?.big ? L.big.dx : 0))
  const bigY = useTransform(hand, (h) => h * (L?.big ? L.big.dy : 0))
  const bigScale = useTransform(hand, (h) => 1 + h * ((L?.big ? L.big.s : 1) - 1))
  const bigOpacity = useTransform(p, [0.08, 0.105], [1, 0])
  const scrim = useTransform(p, [0.075, 0.135], [1, 0])
  const highlight = useTransform(p, [0.002, 0.02], [0, 1])

  useLayoutEffect(() => {
    if (reduce) return
    const measure = () => {
      const clipEl = clipRef.current
      if (!clipEl || !clipEl.offsetParent) return
      const clip = clipEl.getBoundingClientRect()
      const s = shift.get()
      const heads = headRefs.current.map((h) => h.getBoundingClientRect())
      const big = bigRef.current?.getBoundingClientRect()
      setL({
        colX: heads.map((r) => r.left + r.width / 2 - clip.left),
        headY: heads[0].top + heads[0].height / 2 - clip.top,
        // Boxes: the pill docks on the top edge so it never covers the text. Arrows: on the line.
        rowY: anchorRefs.current.map((a, k) => {
          const r = a.getBoundingClientRect()
          return (steps[k].kind === 'box' ? r.top + 1 : r.top + r.height / 2) - clip.top - s
        }),
        visH: clip.height,
        bodyH: bodyRef.current.offsetHeight,
        big: big && { dx: heads[0].left - big.left, dy: heads[0].top - big.top, s: heads[0].width / big.width },
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(frameRef.current)
    ro.observe(bodyRef.current)
    return () => ro.disconnect()
  }, [reduce, shift, handoff])

  return (
    <div
      ref={tallRef}
      className={`relative hidden xl:block ${handoff ? '' : 'mt-14'}`}
      style={reduce ? undefined : { height: '560svh' }}
    >
      <motion.div
        className={
          reduce
            ? 'px-8 pb-8'
            : handoff
              ? 'sticky flex flex-col bg-bg px-8 pb-6 pt-4'
              : 'sticky top-0 flex h-[100svh] flex-col px-8 pb-6 pt-[4.75rem]'
        }
        style={handoff ? { top: STAGE_TOP, height: `calc(100svh - ${STAGE_TOP}px)`, opacity: shown } : undefined}
      >
        {/* Solid ground from the top of the screen down to this frame, so scene 2's screen,
            still sliding away underneath, never shows around the floating nav. */}
        {handoff && <div aria-hidden="true" className="absolute inset-x-0 bottom-full bg-bg" style={{ height: STAGE_TOP }} />}
        {handoff && (
          <motion.div className="mx-auto w-full max-w-6xl pb-2" style={{ opacity: headIn }}>
            <h2 id="save-flow-title" className="text-[1.75rem] font-bold leading-tight tracking-[-0.03em] text-ink">
              {saveFlow.heading}
            </h2>
            <p className="mt-1.5 max-w-[70ch] text-copy text-body">{saveFlow.intro}</p>
          </motion.div>
        )}
        <div
          ref={frameRef}
          className={`relative mx-auto grid w-full max-w-6xl ${reduce ? '' : 'min-h-0 flex-1'}`}
          style={{ gridTemplateColumns: GRID, gridTemplateRows: reduce ? 'auto auto auto' : 'auto auto minmax(0, 1fr)' }}
        >
          {/* Side labels, with the internet line between them. */}
          <p style={{ gridColumn: '2 / 4', gridRow: 1 }} className="pb-3 text-label text-ink">
            {saveFlow.sides.browser}
          </p>
          <p style={{ gridColumn: '4 / 6', gridRow: 1 }} className="pb-3 text-right text-label text-ink">
            {saveFlow.sides.server}
          </p>
          <div aria-hidden="true" style={{ gridColumn: '2 / 4', gridRow: '2 / 4' }} className="mr-2.5 rounded-card border border-hair bg-surface" />
          <div aria-hidden="true" style={{ gridColumn: '4 / 6', gridRow: '2 / 4' }} className="ml-2.5 rounded-card border border-hair bg-surface" />
          <div aria-hidden="true" style={{ gridColumn: 4, gridRow: '1 / 4' }} className="relative">
            <span className="absolute bottom-0 left-0 top-7 -translate-x-1/2 border-l-2 border-dotted border-muted/50" />
            <span className="absolute left-0 top-0 -translate-x-1/2 rounded-full border border-hair bg-bg px-2.5 py-0.5 text-[0.8125rem] text-muted">
              internet
            </span>
          </div>

          {/* Lifelines under the column headers. */}
          {flowColumns.map((c, i) => (
            <div key={c.id} aria-hidden="true" style={{ gridColumn: i + 2, gridRow: '2 / 4' }} className="relative">
              <span className="absolute bottom-5 left-1/2 top-8 border-l border-dashed border-muted/40" />
            </div>
          ))}
          {flowColumns.map((c, i) => (
            <div
              key={c.id}
              ref={(el) => (headRefs.current[i] = el)}
              style={{ gridColumn: i + 2, gridRow: 2 }}
              className="relative z-10 mx-5 mb-2 mt-4 rounded-lg border border-ink bg-surface px-2 py-2.5 text-center text-[0.9375rem] font-bold leading-tight text-ink"
            >
              {c.name}
            </div>
          ))}

          <div
            ref={clipRef}
            style={{
              gridColumn: '1 / -1',
              gridRow: 3,
              ...(reduce
                ? {}
                : {
                    maskImage: 'linear-gradient(to bottom, transparent, #000 14px, #000 calc(100% - 36px), transparent)',
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 14px, #000 calc(100% - 36px), transparent)',
                  }),
            }}
            className={`relative ${reduce ? '' : 'overflow-hidden'}`}
          >
            <motion.div ref={bodyRef} style={{ y: reduce ? 0 : shift }} className="relative pb-10 pt-2">
              <ol>
              {steps.map((s, k) => (
                <Row
                  key={s.n}
                  step={s}
                  lit={k < litCount}
                  fillFrom={timing[k]}
                  p={p}
                  still={reduce}
                  anchorRef={(el) => (anchorRefs.current[k] = el)}
                />
              ))}
              </ol>
              {/* The pill runs under the step boxes, so it slides behind a box and peeks out of its top edge. */}
              {!reduce && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 z-[5]"
                  style={{ x: pillX, y: pillY, opacity: pillOpacity }}
                >
                  <span className="block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-[0.8125rem] font-bold text-surface shadow-[0_6px_16px_-6px_rgba(14,20,25,0.5)]">
                    {LINE}
                  </span>
                </motion.div>
              )}
            </motion.div>
          </div>

          {!reduce && (
            <>
              <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-x-3 -top-2 bottom-0 z-20 bg-bg" style={{ opacity: scrim }} />
              {!handoff && (
                <div ref={bigRef} aria-hidden="true" className="pointer-events-none absolute top-0 z-40 w-[34rem]"
                  style={{ left: 'max(0px, calc((100% - 64rem) / 2))' }}
                >
                  <motion.div style={{ x: bigX, y: bigY, scale: bigScale, opacity: bigOpacity, transformOrigin: '0 0' }}>
                    <DayCell day={timeReading.day} lines={timeReading.lines} highlight={{ index: followed, opacity: highlight }} />
                  </motion.div>
                </div>
              )}
            </>
          )}
        </div>
        {handoff && (
          <>
            {/* Scene 2's last frame: the closed day, which then shrinks into its column. */}
            <DayCard
              innerRef={bigRef}
              box={handoff.target}
              read={timeReading.lines.length}
              chars={0}
              wide
              style={{ x: bigX, y: bigY, scale: bigScale, opacity: bigOpacity, transformOrigin: '0 0', zIndex: 40 }}
            />
          </>
        )}
      </motion.div>
    </div>
  )
}

const litText = (lit) => `transition-colors duration-500 ${lit ? 'text-ink' : 'text-muted'}`

function Row({ step: s, lit, fillFrom, p, still, anchorRef }) {
  const at = s.kind === 'box' ? col[s.at] : null
  // A branch steps sideways into the neighbouring column that has nothing else in this row.
  const branchCol = s.branch ? (at === 0 ? 1 : at - 1) : null

  return (
    <li className="relative grid min-h-[5.25rem] items-center py-3" style={{ gridTemplateColumns: GRID }}>
      <span
        aria-hidden="true"
        style={{ gridColumn: 1, gridRow: 1 }}
        className={`grid h-7 w-7 place-items-center rounded-full border text-[0.8125rem] font-bold transition-colors duration-500 ${
          lit ? 'border-ink bg-ink text-surface' : 'border-dashed border-muted/70 bg-bg text-muted'
        }`}
      >
        {s.n}
      </span>

      {s.kind === 'box' ? (
        <div
          ref={anchorRef}
          style={{ gridColumn: at + 2, gridRow: 1 }}
          className={`relative z-10 mx-5 rounded-lg border bg-surface px-3 pb-2.5 pt-3.5 text-center text-[0.875rem] font-medium leading-snug [text-wrap:balance] transition-[color,border-color,box-shadow] duration-500 ${
            lit
              ? 'border-ink text-ink shadow-[0_8px_20px_-12px_rgba(14,20,25,0.35)]'
              : 'border-dashed border-muted/60 text-muted'
          }`}
        >
          <span className="sr-only">{nameOf(s.at)}: </span>
          {s.text}
        </div>
      ) : (
        <Arrow step={s} lit={lit} fillFrom={fillFrom} p={p} still={still} anchorRef={anchorRef} />
      )}

      {s.branch && (
        <>
          <div aria-hidden="true" style={{ gridColumn: `${Math.min(at, branchCol) + 2} / ${Math.max(at, branchCol) + 3}`, gridRow: 1 }} className="relative self-stretch">
            <span className="absolute left-1/4 right-1/4 top-1/2 border-t-2 border-dotted border-muted/60" />
            {/* Stop marker where the side path meets its box. */}
            <span
              className="absolute top-1/2 h-3.5 w-[3px] -translate-y-1/2 rounded-full bg-muted"
              style={branchCol > at ? { left: 'calc(50% + 22px)' } : { right: 'calc(50% + 22px)' }}
            />
          </div>
          <p
            style={{ gridColumn: branchCol + 2, gridRow: 1 }}
            className="relative z-10 mx-7 rounded-lg border border-dashed border-muted/60 bg-bg px-3 py-2 text-[0.8125rem] leading-snug text-muted"
          >
            {s.branch}
          </p>
        </>
      )}

      <p style={{ gridColumn: 6, gridRow: 1 }} className={`pl-8 text-[0.875rem] leading-[1.55] transition-colors duration-500 ${lit ? 'text-body' : 'text-muted'}`}>
        {s.why}
      </p>
    </li>
  )
}

function Arrow({ step: s, lit, fillFrom, p, still, anchorRef }) {
  const a = col[s.from]
  const b = col[s.to]
  const span = Math.abs(b - a) + 1
  // Column centres sit half a column in from each end of the spanned cells.
  const inset = `${100 / (2 * span)}%`
  // The head stops just short of the lifeline it points at, so its tip never sits on the
  // dashed line.
  // The 1px line sits just right of the column centre, hence 4px one way and 5px the other.
  const gap = b > a ? 4 : 5
  const tip = `calc(${inset} + ${gap}px)`
  // The shaft stops at the head's base (the head is 9px long), so it never pokes out
  // around the point.
  const base = `calc(${inset} + ${gap + 8}px)`
  const ends = b > a ? { left: inset, right: base } : { left: base, right: inset }
  const toRight = b > a
  const fill = useTransform(p, [fillFrom.arrive, fillFrom.done], [0, 1])
  const headIn = useTransform(fill, [0.85, 1], [0, 1])
  const tone = s.internet ? 'accent' : 'ink'

  return (
    <div style={{ gridColumn: `${Math.min(a, b) + 2} / ${Math.max(a, b) + 3}`, gridRow: 1 }} className="relative flex flex-col justify-center">
      <p
        className={`mx-auto w-fit max-w-[15rem] rounded bg-surface px-2 text-center text-[0.875rem] font-medium leading-snug [text-wrap:balance] transition-colors duration-500 ${
          lit ? (s.internet ? 'text-accent' : 'text-ink') : 'text-muted'
        }`}
      >
        <span className="sr-only">
          {nameOf(s.from)} to {nameOf(s.to)}
          {s.internet ? ', over the internet' : ''}:{' '}
        </span>
        {s.text}
      </p>
      <div ref={anchorRef} aria-hidden="true" className="relative mt-2 h-4">
        <span className="absolute top-1/2 border-t border-dashed border-muted/70" style={ends} />
        <motion.span
          className={`absolute top-1/2 -translate-y-1/2 rounded-full ${s.internet ? 'h-[3px] bg-accent' : 'h-[1.5px] bg-ink'}`}
          style={{ ...ends, scaleX: still ? 1 : fill, originX: toRight ? 0 : 1 }}
        />
        <Head toRight={toRight} inset={tip} className={toRight ? 'border-l-muted/70' : 'border-r-muted/70'} />
        <Head
          toRight={toRight}
          inset={tip}
          opacity={still ? 1 : headIn}
          className={
            tone === 'accent'
              ? toRight ? 'border-l-accent' : 'border-r-accent'
              : toRight ? 'border-l-ink' : 'border-r-ink'
          }
        />
      </div>
    </div>
  )
}

function Head({ toRight, inset, className, opacity = 1 }) {
  return (
    <motion.span
      className={`absolute top-1/2 -mt-[5px] h-0 w-0 border-y-[5px] border-y-transparent ${toRight ? 'border-l-[9px]' : 'border-r-[9px]'} ${className}`}
      style={{ ...(toRight ? { right: inset } : { left: inset }), opacity }}
    />
  )
}

/* ---------- Below 1280px: the same steps as a vertical list ---------- */

function StepList({ reduce }) {
  const listRef = useRef(null)
  const itemRefs = useRef([])
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 65%', 'end 65%'] })
  const p = useSpring(scrollYProgress, spring)
  // Rail runs from the first step number to the last.
  const [ends, setEnds] = useState([14, 14])
  const [lit, setLit] = useState(0)

  useLayoutEffect(() => {
    const measure = () => {
      const items = itemRefs.current
      if (!items[0] || !listRef.current.offsetParent) return
      setEnds([items[0].offsetTop + 14, items[items.length - 1].offsetTop + 14])
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(listRef.current)
    return () => ro.disconnect()
  }, [])

  const pillY = useTransform(p, (v) => ends[0] + v * (ends[1] - ends[0]))
  useMotionValueEvent(pillY, 'change', (y) => {
    setLit(itemRefs.current.filter((el) => el && el.offsetTop + 14 <= y + 1).length)
  })
  const litCount = reduce ? steps.length : lit

  return (
    <div className="mx-auto mt-12 max-w-2xl px-4 pb-8 sm:px-8 xl:hidden">
      <div ref={listRef} className="relative">
        <span
          aria-hidden="true"
          className="absolute left-[19.5px] border-l border-dashed border-muted/60"
          style={{ top: ends[0], height: ends[1] - ends[0] }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute left-[19px] w-[2px] origin-top rounded-full bg-ink"
          style={{ top: ends[0], height: ends[1] - ends[0], scaleY: reduce ? 1 : p }}
        />
        <ol>
        {steps.map((s, k) => {
          const on = k < litCount
          return (
            <li key={s.n} ref={(el) => (itemRefs.current[k] = el)} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 pb-10 last:pb-0">
              <span
                aria-hidden="true"
                className={`relative z-10 grid h-7 w-7 place-items-center justify-self-center rounded-full border text-[0.8125rem] font-bold transition-colors duration-300 ${
                  on ? 'border-ink bg-ink text-surface' : 'border-dashed border-muted/70 bg-bg text-muted'
                }`}
              >
                {s.n}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="flex flex-wrap items-center gap-2 text-[0.8125rem] font-semibold">
                  {s.kind === 'box' ? (
                    <span className="rounded-md bg-chip px-2 py-0.5 text-ink">{nameOf(s.at)}</span>
                  ) : (
                    <span className={`rounded-md px-2 py-0.5 ${s.internet ? 'bg-accent/10 text-accent' : 'bg-chip text-ink'}`}>
                      {nameOf(s.from)} <span aria-hidden="true">&rarr;</span>
                      <span className="sr-only">to</span> {nameOf(s.to)}
                      {s.internet && <span className="font-normal">, over the internet</span>}
                    </span>
                  )}
                </p>
                <p className={`mt-2 text-[1.0625rem] font-semibold leading-snug ${litText(on)}`}>{s.text}</p>
                <p className={`mt-1.5 text-[0.9375rem] leading-relaxed transition-colors duration-500 ${on ? 'text-body' : 'text-muted'}`}>
                  {s.why}
                </p>
                {s.branch && (
                  <p className="mt-3 flex gap-2 rounded-lg border border-dashed border-muted/60 px-3 py-2 text-[0.875rem] leading-snug text-muted">
                    <span aria-hidden="true">&#8627;</span>
                    <span>{s.branch}</span>
                  </p>
                )}
              </div>
            </li>
          )
        })}
        </ol>
        {!reduce && (
          <motion.span aria-hidden="true" className="pointer-events-none absolute left-[20px] top-0 z-20" style={{ y: pillY }}>
            <span className="block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[0.8125rem] font-bold text-surface shadow-[0_6px_16px_-6px_rgba(14,20,25,0.5)]">
              {LINE}
            </span>
          </motion.span>
        )}
      </div>
    </div>
  )
}
