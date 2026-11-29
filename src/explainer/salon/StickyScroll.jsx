import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'

const ease = [0.16, 1, 0.3, 1]

// A list of items on the left and, from 1024px up, a panel on the right that
// sticks in view and shows whichever item is crossing the middle of the
// screen. Driven by page scroll, so there is no inner scroll box.
//
// items: [{ key, title, description, visual, icon, tint }]
//   visual: big node for the sticky panel, icon: small node shown above the
//   text on narrow screens, tint: soft color washed behind the panel visual.
export default function StickyScroll({ items }) {
  const reduce = useReducedMotion()
  const list = useRef(null)
  const [active, setActive] = useState(0)
  const n = items.length

  const { scrollYProgress } = useScroll({ target: list, offset: ['start 50%', 'end 50%'] })
  const rail = useSpring(scrollYProgress, { stiffness: 160, damping: 30, restDelta: 0.001 })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(n - 1, Math.max(0, Math.floor(v * n))))
  })

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
      <ol ref={list} className="relative">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-px bg-hair lg:block" />
        {!reduce && (
          <motion.span
            aria-hidden="true"
            style={{ scaleY: rail }}
            className="absolute inset-y-0 left-0 hidden w-px origin-top bg-accent/50 lg:block"
          />
        )}
        {items.map((item, i) => {
          const on = i === active
          return (
            <motion.li
              key={item.key}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.55, ease }}
              className="relative py-8 lg:flex lg:min-h-[46vh] lg:flex-col lg:justify-center lg:py-12 lg:pl-10"
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 top-1/2 hidden h-14 w-[3px] -translate-x-px -translate-y-1/2 rounded-full bg-accent transition-opacity duration-300 lg:block ${on ? 'opacity-100' : 'opacity-0'}`}
              />
              <div
                aria-hidden="true"
                className="mb-5 inline-flex h-16 min-w-16 items-center justify-center rounded-card border border-hair px-4 lg:hidden"
                style={{ background: `radial-gradient(circle at 50% 40%, ${item.tint}, #fff 80%)` }}
              >
                {item.icon}
              </div>
              <h3
                className={`text-[1.375rem] font-bold leading-tight tracking-[-0.02em] transition-colors duration-300 ${on ? 'text-ink' : 'text-ink lg:text-muted'}`}
              >
                {item.title}
              </h3>
              <p
                className={`mt-3 max-w-[46ch] text-copy transition-colors duration-300 ${on ? 'text-body' : 'text-body lg:text-muted'}`}
              >
                {item.description}
              </p>
            </motion.li>
          )
        })}
      </ol>

      <div className="hidden lg:block">
        <div
          aria-hidden="true"
          className="sticky top-[25vh] h-[min(26rem,52vh)] overflow-hidden rounded-card border border-hair bg-surface shadow-[0_1px_2px_rgba(14,20,25,0.05),0_24px_48px_-28px_rgba(14,20,25,0.25)]"
        >
          <div className="absolute inset-0 [background-image:radial-gradient(var(--grid)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" />
          {items.map((item, i) => {
            const on = i === active
            return (
              <motion.div
                key={item.key}
                initial={false}
                animate={{ opacity: on ? 1 : 0, scale: reduce || on ? 1 : 0.95 }}
                transition={{ duration: 0.45, ease }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-7"
                style={{ background: `radial-gradient(circle at 50% 42%, ${item.tint}, transparent 62%)` }}
              >
                <motion.div
                  initial={false}
                  animate={{ y: reduce || on ? 0 : 14 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                >
                  {item.visual}
                </motion.div>
                <p className="text-entry text-ink">{item.title}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
