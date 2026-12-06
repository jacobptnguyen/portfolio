import { useMemo } from 'react'
import { motion, useTransform } from 'framer-motion'

// One spiral-bound paper calendar: a backing board, a stack of sheets hinged at the
// top, and a coil binding over the hinge. Sheets flip on scroll progress `p` and
// keep fluttering on a CSS loop. Purely decorative, the parent hides it from readers.

export const SIZES = {
  wall: { w: 240, h: 300 },
  desk: { w: 290, h: 206 },
}

const HAND = "'Caveat', 'Bradley Hand', cursive"
const INK = { blue: '#27407a', black: '#2b2a28', pencil: '#5e5b55', red: '#a3352b' }
const PAPER = '#fbf7ee'
const SERVICES = ['Color', 'Full set', 'Cut', 'Trim', 'Perm', 'Blowout', 'Style', 'Updo', 'Gel', 'Fill', 'Highlights', 'Toner', 'Brows']
const TIMES = ['9', '9:30', '10', '10:15', '11', '11:45', '12', '12:30', '1', '1:15', '2', '2:30', '3', '3:45', '4', '5']
const NOTES = ['double booked!', 'who has this?', 'moved', 'call back', 'no show?']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Small seeded generator so every calendar looks the same on every load.
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = (r, list) => list[Math.floor(r() * list.length)]
const range = (r, lo, hi) => lo + r() * (hi - lo)

function entry(r) {
  const roll = r()
  return {
    text: `${pick(r, TIMES)} ${pick(r, SERVICES)}`,
    ink: roll < 0.45 ? 'blue' : roll < 0.75 ? 'black' : 'pencil',
    crossed: r() < 0.2,
    tilt: range(r, -5, 4),
  }
}

// Month grid sheet for a wall calendar. `month` is 0 to 11 in 2026.
function wallSheet(r, month) {
  const first = new Date(2026, month, 1).getDay()
  const days = new Date(2026, month + 1, 0).getDate()
  const cells = {}
  const valid = Array.from({ length: 35 }, (_, i) => i).filter((i) => i - first + 1 >= 1 && i - first + 1 <= days)
  const count = 7 + Math.floor(r() * 4)
  for (let k = 0; k < count; k++) {
    const i = pick(r, valid)
    cells[i] = [...(cells[i] || []), entry(r)]
  }
  const noteCell = pick(r, valid)
  cells[noteCell] = [...(cells[noteCell] || []), { text: pick(r, NOTES), ink: 'red', crossed: false, tilt: range(r, -8, 3) }]
  return {
    kind: 'wall',
    title: MONTHS[month],
    first,
    days,
    cells,
    circled: pick(r, valid),
    arrow: r() < 0.65 ? { cell: pick(r, valid), rot: range(r, -40, 40) } : null,
    ring: r() < 0.5 ? { x: range(r, 15, 70), y: range(r, 35, 75), s: range(r, 62, 88) } : null,
  }
}

// Day page for a desk pad: ruled lines with bookings written on them.
function deskSheet(r, day) {
  const date = new Date(2026, 10, day)
  const lines = []
  const used = new Set()
  const count = 4 + Math.floor(r() * 3)
  for (let k = 0; k < count; k++) {
    let line = Math.floor(r() * 7)
    while (used.has(line)) line = (line + 1) % 7
    used.add(line)
    const e = entry(r)
    lines.push({ line, ...e, fix: e.crossed ? `${pick(r, TIMES)}` : null })
  }
  if (r() < 0.7) {
    let line = Math.floor(r() * 7)
    while (used.has(line)) line = (line + 1) % 7
    lines.push({ line, text: pick(r, NOTES), ink: 'red', crossed: false, tilt: range(r, -6, 2), indent: 40 })
  }
  return {
    kind: 'desk',
    title: WEEKDAYS[date.getDay()],
    sub: `November ${day}`,
    lines,
    ring: r() < 0.45 ? { x: range(r, 45, 80), y: range(r, 20, 60), s: range(r, 60, 80) } : null,
  }
}

function Arrow({ color, className = '', style }) {
  return (
    <svg viewBox="0 0 40 20" className={className} style={style} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 14 C 12 4, 24 3, 35 9" />
      <path d="M29 4 L 36 9 L 29 13" />
    </svg>
  )
}

function CoffeeRing({ ring }) {
  return (
    <span
      className="pointer-events-none absolute rounded-full"
      style={{
        left: `${ring.x}%`,
        top: `${ring.y}%`,
        width: ring.s,
        height: ring.s,
        background:
          'radial-gradient(circle, transparent 56%, rgba(124,78,36,0.10) 60%, rgba(124,78,36,0.32) 64%, rgba(124,78,36,0.14) 68%, transparent 71%)',
        transform: 'translate(-50%, -50%) scaleY(0.94)',
      }}
    />
  )
}

function Hand({ e, className = '' }) {
  return (
    <span
      className={`block ${className}`}
      style={{
        fontFamily: HAND,
        color: INK[e.ink],
        transform: `rotate(${e.tilt}deg)`,
        textDecoration: e.crossed ? 'line-through' : 'none',
        textDecorationThickness: e.crossed ? '1.5px' : undefined,
        textDecorationColor: e.crossed ? INK.red : undefined,
        fontWeight: e.ink === 'red' ? 700 : 500,
      }}
    >
      {e.text}
    </span>
  )
}

function WallFace({ s }) {
  return (
    <div className="flex h-full flex-col px-3 pb-3 pt-6">
      <div className="flex items-baseline justify-between text-[#3b3328]">
        <span className="text-[13px] font-extrabold uppercase tracking-[0.2em]">{s.title}</span>
        <span className="text-[9px] font-semibold">2026</span>
      </div>
      <div className="mt-1.5 grid grid-cols-7 text-center text-[7px] font-bold text-[#8a7f6c]">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="relative mt-1 grid flex-1 grid-cols-7 grid-rows-5 border-l border-t border-[#ddd2bf]">
        {Array.from({ length: 35 }, (_, i) => {
          const day = i - s.first + 1
          const inMonth = day >= 1 && day <= s.days
          return (
            <div key={i} className="relative border-b border-r border-[#ddd2bf] px-[2px] pt-[1px]">
              {inMonth && (
                <span
                  className="block text-[7px] font-semibold leading-none text-[#8a7f6c]"
                  style={s.circled === i ? { outline: `1.4px solid ${INK.red}`, outlineOffset: 1, borderRadius: 999, width: 'fit-content' } : undefined}
                >
                  {day}
                </span>
              )}
              {(s.cells[i] || []).map((e, k) => (
                <Hand key={k} e={e} className="mt-[1px] text-[10.5px] leading-[0.9]" />
              ))}
              {s.arrow?.cell === i && (
                <Arrow color={INK.blue} className="absolute -right-3 top-3 z-10 w-6" style={{ transform: `rotate(${s.arrow.rot}deg)` }} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DeskFace({ s }) {
  return (
    <div className="flex h-full flex-col pb-2 pt-6">
      <div className="flex items-baseline gap-2 px-3 text-[#3b3328]">
        <span className="text-[13px] font-extrabold uppercase tracking-[0.18em]">{s.title}</span>
        <span className="text-[9px] font-semibold text-[#8a7f6c]">{s.sub}</span>
      </div>
      <div
        className="relative mt-1.5 flex-1"
        style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 19px, #c9d5e0 19px 20px)' }}
      >
        <span className="absolute inset-y-0 left-[38px] w-px bg-[#e3a9a2]" />
        {s.lines.map((e, k) => (
          <div key={k} className="absolute flex items-end gap-1" style={{ top: e.line * 20 + 1, left: e.indent ?? 44, height: 19 }}>
            <Hand e={e} className="text-[15px] leading-none" />
            {e.fix && (
              <>
                <Arrow color={INK.blue} className="w-5" />
                <span className="text-[15px] leading-none" style={{ fontFamily: HAND, color: INK.blue, fontWeight: 500 }}>
                  {e.fix}
                </span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Sheet({ p, flip, z, sheet, flutter }) {
  const rotateX = useTransform(p, flip.input, flip.output)
  const frontShade = useTransform(rotateX, [0, 90], [0, 0.22])
  const backShade = useTransform(rotateX, [90, 180], [0.2, 0])
  return (
    // Kept on its own GPU layer for good. Otherwise Chrome hands the sheet back to normal
    // painting once the scroll stops, sorts the 3D sheets differently, and a page pops through.
    <motion.div className="absolute inset-0" style={{ z, rotateX, transformOrigin: '50% 0', transformStyle: 'preserve-3d', willChange: 'transform' }}>
      <div
        className={flutter ? 'hook-flutter absolute inset-0' : 'absolute inset-0'}
        style={{ '--fa': `${flutter?.amp ?? 0}deg`, '--fd': `${flutter?.dur ?? 3}s`, '--fdl': `${flutter?.delay ?? 0}s`, transformOrigin: '50% 0', transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute inset-0 overflow-hidden rounded-[3px] border border-[rgba(80,60,30,0.14)]"
          style={{ background: `linear-gradient(180deg, ${PAPER} 0%, #f7f1e4 100%)`, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          {sheet.kind === 'wall' ? <WallFace s={sheet} /> : <DeskFace s={sheet} />}
          {sheet.ring && <CoffeeRing ring={sheet.ring} />}
          <motion.span className="absolute inset-0 bg-[#2a2216]" style={{ opacity: frontShade }} />
        </div>
        <div
          className="absolute inset-0 overflow-hidden rounded-[3px] border border-[rgba(80,60,30,0.14)]"
          style={{
            background: 'linear-gradient(0deg, #f6f1e6, #eee7d8)',
            transform: 'rotateX(180deg)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <span
            className="absolute inset-x-3 bottom-3 top-12 opacity-[0.07]"
            style={{ backgroundImage: 'linear-gradient(to right, #3b3328 1px, transparent 1px), linear-gradient(to bottom, #3b3328 1px, transparent 1px)', backgroundSize: '14.28% 20%' }}
          />
          <motion.span className="absolute inset-0 bg-[#2a2216]" style={{ opacity: backShade }} />
        </div>
      </div>
    </motion.div>
  )
}

// Flip timings: each sheet swings up over its own slice of scroll progress, and the
// last sheet only lifts when the gust at the end of the scene hits.
function useSheets(kind, seed) {
  return useMemo(() => {
    const r = rng(seed)
    const n = 4
    const offset = range(r, -0.16, 0.1)
    let gap = range(r, 0.07, 0.17)
    const dur = range(r, 0.07, 0.17)
    const lastEnd = offset + (n - 2) * gap + dur
    if (lastEnd > 0.42) gap = Math.max(0.02, (0.42 - offset - dur) / (n - 2))
    const startMonth = 7 + Math.floor(r() * 2)
    const startDay = 21 + Math.floor(r() * 3)
    const sheets = Array.from({ length: n }, (_, i) => {
      const last = i === n - 1
      const sheet = kind === 'wall' ? wallSheet(r, last ? 10 : Math.min(9, startMonth + i)) : deskSheet(r, last ? 27 : startDay + i)
      const start = offset + i * gap
      // The calendar itself is tilted up to 40 degrees, so a resting page stays well clear
      // of 90 overall, where it would show as a thin sliver.
      const angle = i === n - 2 && r() < 0.5 ? range(r, 22, 38) : range(r, 128, 168)
      const flip = last
        ? { input: [0.46, 0.6], output: [0, range(r, 28, 70)] }
        : { input: [start, start + dur], output: [0, angle] }
      const flutter = { amp: last ? 2 : range(r, 3, 6), dur: range(r, 2.6, 4.2), delay: -range(r, 0, 4) }
      return { sheet, flip, flutter }
    })

    // All sheets hang from one hinge, so two whose angles cross cut through each other and
    // the page underneath flashes through. Keep them in order: flipped pages rest in the
    // order they went over, every sheet flutters in step and lifts no more than the sheet
    // above it, and the gust never lifts the last sheet past a half-flipped one above it.
    // Only the values are reordered, so each calendar keeps its look.
    const angleOf = (s) => s.flip.output[1]
    const over = sheets.slice(0, -1).map(angleOf).filter((a) => a > 90).sort((a, b) => b - a)
    const amps = sheets.slice(0, -1).map((s) => s.flutter.amp).sort((a, b) => b - a)
    const { dur: fd, delay } = sheets[0].flutter
    const above = angleOf(sheets[n - 2])
    return sheets.map((s, i) => {
      const last = i === n - 1
      const angle = last ? (above < 90 ? Math.min(angleOf(s), above) : angleOf(s)) : (over[i] ?? angleOf(s))
      return { ...s, flip: { ...s.flip, output: [0, angle] }, flutter: { amp: last ? s.flutter.amp : amps[i], dur: fd, delay } }
    })
  }, [kind, seed])
}

export default function PaperCalendar({ kind, seed, p, still, style }) {
  const { w, h } = SIZES[kind]
  const sheets = useSheets(kind, seed)
  const n = sheets.length
  return (
    <motion.div className="relative" style={{ width: w, height: h, transformStyle: 'preserve-3d', ...style }}>
      <div
        className="absolute -inset-x-2 -bottom-2 -top-4 rounded-[6px] bg-[#c9bba1]"
        style={{
          transform: 'translateZ(-2px)',
          boxShadow: '0 28px 46px -18px rgba(14,20,25,0.42), 0 6px 14px -6px rgba(14,20,25,0.22)',
          backgroundImage: 'linear-gradient(160deg, #d3c6ad, #bfb094)',
        }}
      >
        {kind === 'wall' && <span className="absolute left-1/2 top-1 h-2 w-5 -translate-x-1/2 rounded-full bg-[#7d705a]" />}
      </div>
      {sheets.map((s, i) => (
        <Sheet key={i} p={p} flip={s.flip} z={(n - i) * 0.8} sheet={s.sheet} flutter={still ? null : s.flutter} />
      ))}
      <div
        className="absolute inset-x-3 -top-[7px] flex justify-between"
        style={{ transform: `translateZ(${n * 0.8 + 2}px)` }}
      >
        {Array.from({ length: kind === 'wall' ? 15 : 18 }, (_, i) => (
          <span
            key={i}
            className="h-[15px] w-[5px] rounded-full"
            style={{ background: 'linear-gradient(90deg, #4a5056, #b9c0c6 45%, #5d646b)', boxShadow: '0 2px 2px rgba(14,20,25,0.3)' }}
          />
        ))}
      </div>
    </motion.div>
  )
}
