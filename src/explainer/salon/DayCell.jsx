import { motion } from 'framer-motion'

// The time the month view shows for a reading, like the app: "2:30", no AM or PM.
export const shortTime = (time) => time.replace(/ [AP]M$/, '')

// A finished day drawn like the calendar draws it: white box, hairline edge, bold day
// label, then each line the way the app shows it back (bold time, note as typed), with
// what was typed and which slip was let pass. highlight optionally marks one line.
// It is purely visual, so every caller also renders a text version for screen readers.
export default function DayCell({ day, lines, highlight, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`border border-hair bg-surface p-5 shadow-[0_1px_2px_rgba(14,20,25,0.05),0_18px_40px_-20px_rgba(14,20,25,0.18)] sm:p-7 ${className}`}
    >
      <p className="text-[1.125rem] font-bold leading-none text-ink">{day}</p>
      <ul className="mt-5 grid gap-5">
        {lines.map((line, i) => (
          <li key={line.typed} className="relative">
            {highlight && highlight.index === i && (
              <motion.span
                className="absolute -inset-x-3 -inset-y-2 rounded-md bg-accent/[0.07] ring-1 ring-accent/50"
                style={{ opacity: highlight.opacity }}
              />
            )}
            <p className="relative text-[1.375rem] leading-tight text-ink">
              <b className="font-bold tabular-nums">{shortTime(line.time)}</b> {line.note}
            </p>
            <p className="relative mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.9375rem] leading-snug">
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
      </ul>
    </div>
  )
}
