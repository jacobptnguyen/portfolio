import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import PhoneFrame from './PhoneFrame'
import MenuScreen from './MenuScreen'
import { flow } from './content'
import { Mark } from '../salon/logos'
import { STAGE_TOP, useMedia } from '../salon/handoff'

// Tag on steps that never leave the phone.
const ON_PHONE = 'On the phone'
// Network trips. Blue 700, 6.3:1 on the page background.
const NET = '#1d4ed8'
const MUTED = '#55626d'

// One list for the whole scene. The return visit keeps the photos on screen.
const steps = [...flow.steps, ...flow.returnSteps.map((s) => ({ ...s, screen: 'photos' }))]
const RETURN_AT = flow.steps.length
const N = steps.length
// Scroll length given to each step while the stage is pinned.
const STEP_SVH = 42

const dirLabel = (kind) =>
  kind === 'out' ? `${flow.lanes.phone} to ${flow.lanes.host}` : kind === 'in' ? `${flow.lanes.host} to ${flow.lanes.phone}` : ON_PHONE

export default function LoadFlow() {
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 1024px)')
  const tallRef = useRef(null)
  const [cur, setCur] = useState(-1)

  const { scrollYProgress } = useScroll({ target: tallRef, offset: [`start ${STAGE_TOP}px`, 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setCur(v <= 0.005 ? -1 : Math.min(N - 1, Math.floor(v * N))))

  return (
    <section id="flow" aria-labelledby="flow-title" className="overflow-x-clip">
      <div className="mx-auto max-w-6xl px-4 pt-24 sm:px-8 sm:pt-32">
        <h2 id="flow-title" className="max-w-2xl text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink">
          {flow.heading}
        </h2>
        <p className="mt-5 max-w-[60ch] text-lede text-body">{flow.intro}</p>
      </div>
      {reduce ? (
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8">
          <Stage cur={N - 1} still wide={wide} />
        </div>
      ) : (
        <div ref={tallRef} className="relative" style={{ height: `calc(${N * STEP_SVH}svh + 100svh - ${STAGE_TOP}px)` }}>
          <div className="sticky mx-auto max-w-6xl px-4 pb-4 pt-4 sm:px-8" style={{ top: STAGE_TOP, height: `calc(100svh - ${STAGE_TOP}px)` }}>
            <Stage cur={cur} wide={wide} />
          </div>
        </div>
      )}
    </section>
  )
}

function useViewportHeight() {
  const [h, setH] = useState(() => window.innerHeight)
  useEffect(() => {
    const on = () => setH(window.innerHeight)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return h
}

function Stage({ cur, still = false, wide }) {
  const vh = useViewportHeight()
  const step = steps[Math.max(cur, 0)]
  const now = still || cur < 0 ? null : step
  // Tall enough to read the screen, short enough to leave room for its label.
  const phoneW = wide ? Math.max(170, Math.min(250, Math.round(((vh - STAGE_TOP - 120) * 9) / 19.5))) : 200
  const phoneH = (phoneW * 19.5) / 9
  // Narrow screens draw the phone at a normal size and scale it down, so its corners
  // and screen keep their proportions.
  const scale = wide ? 1 : 0.6

  const phone = (
    <Lane label={wide && flow.lanes.phone} className={wide && still ? 'sticky top-[86px] self-start' : ''}>
      <div className="relative" style={{ width: phoneW * scale, height: phoneH * scale }}>
        <div style={{ width: phoneW, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        {now?.kind === 'local' && (
          <motion.span
            key={cur}
            aria-hidden="true"
            className={`absolute -inset-2 border-2 border-ink ${wide ? 'rounded-[2.9rem]' : 'rounded-[1.9rem]'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.35] }}
            transition={{ duration: 1.1 }}
          />
        )}
        <PhoneFrame width={phoneW}>
          <MenuScreen stage={still ? 'photos' : step.screen} label={`${flow.lanes.phone}, showing the menu`} />
        </PhoneFrame>
        </div>
      </div>
    </Lane>
  )

  const host = (
    <Lane label={wide && flow.lanes.host} className={wide && still ? 'sticky top-[86px] self-start' : ''}>
      <div
        style={wide ? { height: phoneH } : undefined}
        className={`relative flex flex-col items-center rounded-card border bg-surface transition-colors duration-500 ${
          wide ? 'w-full px-4 pt-6 pb-4' : 'h-20 w-20 justify-center'
        } ${now && now.kind !== 'local' ? 'border-[#1d4ed8]' : 'border-hair'}`}
      >
        {now && now.kind !== 'local' && (
          <motion.span
            key={cur}
            aria-hidden="true"
            className="absolute -inset-1.5 rounded-[14px] border-2 border-[#1d4ed8]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0] }}
            transition={{ duration: 1.1, delay: now.kind === 'out' ? 0.45 : 0 }}
          />
        )}
        <Mark name="vercel" className={wide ? 'h-12 w-12' : 'h-9 w-9'} />
        {/* The host's lifeline, where every trip starts or ends. */}
        {wide && <span aria-hidden="true" className="mt-5 w-0 flex-1 border-l border-dashed border-muted/50" />}
      </div>
    </Lane>
  )

  if (wide) {
    return (
      <div className="grid h-full gap-x-6" style={{ gridTemplateColumns: `${phoneW}px minmax(0,1fr) 11rem` }}>
        {phone}
        <Log cur={cur} still={still} wide />
        {host}
      </div>
    )
  }
  return (
    <div className={`flex flex-col ${still ? '' : 'h-full'}`}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3">
        <p className="mb-3 text-label text-ink">{flow.lanes.phone}</p>
        <span />
        <p className="mb-3 text-right text-label text-ink">{flow.lanes.host}</p>
        {phone}
        <Wire step={now} cur={cur} />
        {host}
      </div>
      <Log cur={cur} still={still} />
    </div>
  )
}

function Lane({ label, children, className = '' }) {
  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      {label && <p className="mb-3 text-label text-ink">{label}</p>}
      {children}
    </div>
  )
}

// Narrow screens: the lanes sit side by side above the log, and this strip between them
// carries the current trip.
function Wire({ step, cur }) {
  const net = step && step.kind !== 'local'
  return (
    <div aria-hidden="true" className="relative h-3">
      <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-muted/60" />
      {net && (
        <motion.span
          key={cur}
          className="absolute top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full"
          style={{ background: NET }}
          initial={{ left: step.kind === 'out' ? '0%' : '100%', opacity: 0 }}
          animate={{ left: step.kind === 'out' ? '100%' : '0%', opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.5 }}
        />
      )}
    </div>
  )
}

function Log({ cur, still, wide = false }) {
  const clipRef = useRef(null)
  const rowRefs = useRef([])
  const [shift, setShift] = useState(0)

  // Keep the newest step in view: slide the log up once it runs past the bottom.
  useLayoutEffect(() => {
    if (still) return
    const row = rowRefs.current[Math.max(cur, 0)]
    const clip = clipRef.current
    if (!row || !clip) return
    setShift(Math.max(0, row.offsetTop + row.offsetHeight + 16 - clip.clientHeight))
  }, [cur, still, wide])

  const mask = 'linear-gradient(to bottom, transparent, #000 20px, #000 calc(100% - 12px), transparent)'
  return (
    <div
      ref={clipRef}
      className={still ? 'mt-6 lg:mt-8' : 'relative mt-4 min-h-0 flex-1 overflow-hidden lg:mt-8'}
      style={!still && shift > 0 ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
    >
      <motion.ol className="relative" animate={{ y: -shift }} transition={{ type: 'spring', stiffness: 160, damping: 26 }}>
        {steps.map((s, k) => (
          <Row key={k} s={s} k={k} cur={cur} still={still} rowRef={(el) => (rowRefs.current[k] = el)} />
        ))}
      </motion.ol>
    </div>
  )
}

function Row({ s, k, cur, still, rowRef }) {
  const reached = still || k <= cur
  const now = !still && k === cur
  const net = s.kind !== 'local'
  const toHost = s.kind === 'out'
  const strong = still || now

  return (
    <>
      {k === RETURN_AT && (
        <li
          aria-hidden={reached ? undefined : 'true'}
          className="flex items-center gap-3 pb-1 pt-4 transition-opacity duration-500"
          style={{ opacity: reached ? 1 : 0 }}
        >
          <span className="h-px flex-1 bg-hair" />
          <h3 className="text-label text-ink">{flow.returnHeading}</h3>
          <span className="h-px flex-1 bg-hair" />
        </li>
      )}
      <li ref={rowRef} className="py-2 transition-opacity duration-500" style={{ opacity: reached ? 1 : 0 }}>
        <p
          className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[0.9375rem] font-semibold leading-snug transition-colors duration-500 [text-wrap:balance] ${
            net ? 'justify-center text-center' : ''
          } ${strong ? 'text-ink' : 'text-muted'}`}
        >
          {net ? (
            <span className="sr-only">{dirLabel(s.kind)}. </span>
          ) : (
            <span className={`rounded-md px-1.5 py-0.5 text-[0.8125rem] font-semibold ${strong ? 'bg-ink text-surface' : 'bg-chip text-muted'}`}>
              {ON_PHONE}
            </span>
          )}
          <span>{s.text}</span>
        </p>
        {net && <Arrow toHost={toHost} reached={reached} strong={strong} still={still} />}
        {s.why && (
          <motion.p
            key={now ? 'on' : 'off'}
            initial={now ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className={
              strong
                ? `mt-1.5 max-w-[56ch] text-[0.875rem] leading-[1.55] text-body ${net ? 'mx-auto text-center' : ''}`
                : 'sr-only'
            }
          >
            {s.why}
          </motion.p>
        )}
      </li>
    </>
  )
}

function Arrow({ toHost, reached, strong, still }) {
  const color = strong ? NET : MUTED
  return (
    <div aria-hidden="true" className="relative mt-1.5 h-3">
      <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-hair" />
      <motion.span
        className="absolute inset-x-0 top-1/2 -mt-px h-[2px] rounded-full transition-colors duration-500"
        style={{ background: color, originX: toHost ? 0 : 1 }}
        initial={{ scaleX: still ? 1 : 0 }}
        animate={{ scaleX: reached ? 1 : 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      />
      <motion.span
        className={`absolute top-1/2 -mt-[5px] h-0 w-0 border-y-[5px] border-y-transparent ${toHost ? 'right-0 border-l-[9px]' : 'left-0 border-r-[9px]'}`}
        style={toHost ? { borderLeftColor: color } : { borderRightColor: color }}
        initial={{ opacity: still ? 1 : 0 }}
        animate={{ opacity: reached ? 1 : 0 }}
        transition={{ duration: 0.2, delay: reached && !still ? 0.5 : 0 }}
      />
    </div>
  )
}
