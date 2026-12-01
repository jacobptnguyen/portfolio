import { motion } from 'framer-motion'
import { month } from './content'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const INK = '#141414'

// The salon app's month view, rebuilt small. Every size is in cqw so it keeps the
// app's proportions on any screen width. ringStyle drives the accent ring on today,
// and todayRef points at today's cell so the page can zoom into it.
export default function MiniMonth({ ringStyle, todayRef }) {
  const weeks = Math.ceil((month.firstWeekday + month.days) / 7)
  const cells = Array.from({ length: weeks * 7 }, (_, i) => i - month.firstWeekday + 1)

  return (
    <div
      role="img"
      aria-label="Rebuilt November calendar with sample bookings"
      className="h-full w-full bg-white"
      style={{ containerType: 'inline-size', color: INK }}
    >
      {/* The base size is in cqw too, so a day's first line never takes more room than its
          own text, which would push the bookings out of a small cell. */}
      <div aria-hidden="true" className="flex h-full flex-col px-[2.2cqw] pb-[1cqw] pt-[1.7cqw] text-[1.15cqw]">
        <div className="flex items-center gap-[1.2cqw]">
          <span className="text-[3.3cqw] font-bold leading-none tracking-[-0.03em]">{month.name}</span>
          <span className="rounded-[0.45cqw] border-[0.16cqw] border-current px-[0.8cqw] py-[0.45cqw] text-[1.7cqw] font-bold leading-none">
            All <span className="align-[0.1em] text-[1.3cqw]">&#9662;</span>
          </span>
        </div>

        <div className="mt-[1.3cqw] grid grid-cols-7 border-b-[0.12cqw] pb-[0.55cqw]" style={{ borderColor: INK }}>
          {WEEKDAYS.map((d) => (
            <span key={d} className="pl-[0.6cqw] text-[1.15cqw] font-semibold uppercase leading-none tracking-[0.14em]">
              {d}
            </span>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-7" style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}>
          {cells.map((day, i) => {
            const real = day >= 1 && day <= month.days
            const past = real && day < month.today
            const today = day === month.today
            return (
              <div
                key={i}
                ref={today ? todayRef : undefined}
                className={`relative min-w-0 overflow-hidden border-b border-[#d0d0d0] px-[0.6cqw] pt-[0.5cqw] ${i % 7 === 6 ? '' : 'border-r'}`}
              >
                {past && (
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M0 0L100 100M100 0L0 100" stroke="#3b3b3b" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                {today && (
                  <motion.div
                    className="pointer-events-none absolute inset-[0.12cqw] rounded-[0.5cqw]"
                    style={{ boxShadow: 'inset 0 0 0 0.28cqw #0b6b3e', backgroundColor: 'rgba(11,107,62,0.07)', ...ringStyle }}
                  />
                )}
                {real && (
                  <div className="relative">
                    {today ? (
                      <span className="mt-[0.15cqw] inline-flex h-[2.1cqw] w-[2.1cqw] items-center justify-center rounded-full bg-[#141414] text-[1.15cqw] font-semibold leading-none text-white">
                        {day}
                      </span>
                    ) : (
                      <span className="text-[1.15cqw] font-semibold leading-[1.5]">{day}</span>
                    )}
                    {(month.entries[day] ?? []).map(([time, note]) => (
                      <div key={time} className="truncate text-[1.25cqw] leading-[1.3]">
                        <span className="font-bold">{time}</span> {note}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
