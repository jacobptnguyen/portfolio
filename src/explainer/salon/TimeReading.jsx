import { useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion'
import DayCell, { shortTime } from './DayCell'
import { timeReading } from './content'

const { lines } = timeReading

// Width of one day in the rebuilt month, in the month's cqw units (seven days across
// the month's width less its 2.2cqw side padding). Used to size the card so its number,
// ring and padding match the calendar cell it is drawn on top of.
const CELL_CQW = (100 - 4.4) / 7

// Where the typing is at a given point of scroll, t from 0 to 1. Each line gets an
// equal slice: letters appear over most of it, then the line is left (read) and the
// next blank line takes the cursor. Scrolling back up runs it backward.
export function typingAt(t) {
  const slice = 1 / lines.length
  for (let i = 0; i < lines.length; i++) {
    const start = i * slice
    if (t >= start + slice * 0.85) continue
    const f = Math.min(1, Math.max(0, (t - start) / (slice * 0.7)))
    return { read: i, chars: Math.floor(f * lines[i].typed.length) }
  }
  return { read: lines.length, chars: 0 }
}

// Re-renders only when the typed state actually changes, not on every scroll frame.
export function useTypingFrom(t) {
  const [state, setState] = useState(() => typingAt(t.get()))
  useMotionValueEvent(t, 'change', (v) => {
    const next = typingAt(v)
    setState((s) => (s.read === next.read && s.chars === next.chars ? s : next))
  })
  return state
}

export const allTyped = (typing) => typing.read >= lines.length

/* ---------- The words beside the card ---------- */

export function ReadingHeading() {
  return (
    <>
      <h2 id="time-reading-title" className="max-w-2xl text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink">
        {timeReading.heading}
      </h2>
    </>
  )
}

function Intro() {
  return <p className="mt-5 max-w-[60ch] text-lede text-body">{timeReading.intro}</p>
}

function Notes({ done, className = '' }) {
  return (
    <div className={`grid gap-8 ${className}`}>
      {timeReading.why.map((w, i) => (
        <div
          key={w.title}
          className={`border-l-2 pl-5 transition-colors duration-500 ${i === 0 && done ? 'border-accent' : 'border-hair'}`}
        >
          <h3 className="text-[1.125rem] font-bold leading-snug tracking-[-0.01em] text-ink">{w.title}</h3>
          <p className="mt-2 max-w-[48ch] text-copy text-body">{w.text}</p>
        </div>
      ))}
    </div>
  )
}

function ReadingList() {
  return (
    <ol className="sr-only">
      {lines.map((line) => (
        <li key={line.typed}>{`"${line.typed}" reads as ${line.time}, ${line.note}. Forgave: ${line.forgave}.`}</li>
      ))}
    </ol>
  )
}

// Scene 3's words, shown beside the card on wide screens. done marks the first note
// once every line is in.
export function ReadingText({ done }) {
  return (
    <section id="time-reading" aria-labelledby="time-reading-title">
      <ReadingHeading />
      <Intro />
      <Notes done={done} className="mt-8" />
      <ReadingList />
    </section>
  )
}

/* ---------- The card: today's cell, opened ---------- */

// Today's cell drawn as the app draws a day, sized from the calendar cell it sits on
// (box, in stage pixels). While open it has the app's green edit outline. The line at
// `read` is the one being typed (`chars` letters so far, with a cursor). Lines before
// it have been left, so they show back the app's way with what was read. With every
// line in, the day is closed. Scene 4 reuses it, closed, as its opening frame.
export function DayCard({ box, read, chars, wide, style, innerRef }) {
  const cq = box.width / CELL_CQW
  const done = read >= lines.length
  const lineClass = wide ? 'text-[1.5rem] leading-tight' : 'text-[1.125rem] leading-tight'

  return (
    <motion.div
      ref={innerRef}
      aria-hidden="true"
      className="absolute border-b border-r border-[#d0d0d0] bg-white text-[#141414]"
      style={{ left: box.left, top: box.top, width: box.width, minHeight: box.height, ...style }}
    >
      <motion.div
        className="pointer-events-none absolute"
        style={{
          inset: 0.12 * cq,
          borderRadius: 0.5 * cq,
          boxShadow: `inset 0 0 0 ${0.28 * cq}px #0b6b3e`,
          backgroundColor: 'rgba(11,107,62,0.07)',
        }}
        initial={false}
        animate={{ opacity: done ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      />
      <div className="relative" style={{ padding: `${0.5 * cq}px ${0.6 * cq}px ${0.9 * cq}px` }}>
        <span
          className="inline-flex items-center justify-center rounded-full bg-[#141414] font-semibold leading-none text-white"
          style={{ marginTop: 0.15 * cq, width: 2.1 * cq, height: 2.1 * cq, fontSize: 1.15 * cq }}
        >
          27
        </span>
        <ul className={`grid ${wide ? 'mt-4 gap-4' : 'mt-3 gap-3'}`}>
          {lines.slice(0, read).map((line) => (
            <li key={line.typed}>
              <p className={lineClass}>
                <b className="font-bold tabular-nums">{shortTime(line.time)}</b> {line.note}
              </p>
              <p className={`mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 leading-snug ${wide ? 'text-[0.9375rem]' : 'text-[0.8125rem]'}`}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-0.5 text-ink">
                  <span className="text-accent">&rarr;</span>
                  <b>{line.time}</b> &middot; {line.note}
                </span>
                <span className="text-muted">
                  Typed &ldquo;{line.typed}&rdquo;. Forgave: {line.forgave}
                </span>
              </p>
            </li>
          ))}
          {!done && (
            <li className={lineClass}>
              {lines[read].typed.slice(0, chars)}
              <span className="caret" style={{ width: 2, marginLeft: 1 }} />
            </li>
          )}
        </ul>
      </div>
    </motion.div>
  )
}

// Scene 3 over the zoomed calendar: the month fades back (and, before scene 4, away),
// and today's card opens on top of its cell and fills as you scroll. On narrow screens
// the heading sits above the card.
export function ReadingLayer({ appear, clear, typing, wide, target }) {
  const dim = useTransform([appear, clear], ([a, c]) => a * 0.72 + c * 0.28)
  const cardOpacity = useTransform(appear, [0, 0.35], [0, 1])
  if (!target) return null

  return (
    <>
      <motion.div aria-hidden="true" className="absolute inset-0 bg-bg" style={{ opacity: dim }} />
      <DayCard box={target} read={typing.read} chars={typing.chars} wide={wide} style={{ opacity: cardOpacity }} />
      {!wide && (
        <motion.section
          id="time-reading"
          aria-labelledby="time-reading-title"
          className="absolute inset-x-0 top-0 bg-bg px-4 pb-3 pt-5 sm:px-8"
          style={{ opacity: appear }}
        >
          <ReadingHeading />
          <ReadingList />
        </motion.section>
      )}
    </>
  )
}

// On narrow screens the rest of scene 3 follows the pinned card.
export function ReadingRest({ done }) {
  return (
    <div className="mx-auto max-w-xl px-4 pb-24 pt-10 sm:px-8">
      <Intro />
      <Notes done={done} className="mt-12" />
    </div>
  )
}

// With motion, scene 3 plays on scene 2's pinned screen (see IntoDemo), so this section
// only renders the still version.
export default function TimeReading() {
  const reduce = useReducedMotion()
  return reduce ? <StillReading /> : null
}

// Reduced motion: the finished day in a plain layout.
function StillReading() {
  return (
    <section id="time-reading" aria-labelledby="time-reading-title" className="overflow-x-clip px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <ReadingHeading />
        <Intro />
        <div className="mt-12 grid items-start gap-12 lg:mt-16 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-20">
          <div>
            <DayCell day={timeReading.day} lines={lines} />
            <ReadingList />
          </div>
          <Notes done className="lg:pt-6" />
        </div>
      </div>
    </section>
  )
}
