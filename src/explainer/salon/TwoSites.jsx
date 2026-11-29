import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import AnimatedBeam from './AnimatedBeam'
import { Lock } from './logos'
import { twoSites } from './content'

const ease = [0.16, 1, 0.3, 1]

// A non-interactive switch drawing. The label next to it carries the meaning.
function Switch({ on, animate }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors duration-300 ${on ? 'bg-accent' : 'bg-hair'}`}
    >
      <motion.span
        className="h-4 w-4 rounded-full bg-surface shadow-sm"
        initial={false}
        animate={{ x: on ? 16 : 0 }}
        transition={animate ? { type: 'spring', stiffness: 500, damping: 30 } : { duration: 0 }}
      />
    </span>
  )
}

export default function TwoSites() {
  const reduce = useReducedMotion()
  const diagram = useRef(null)
  const source = useRef(null)
  const demoCard = useRef(null)
  const shopCard = useRef(null)
  const [live, setLive] = useState(false)

  // The fork draws itself as the diagram scrolls up into view, then the
  // pulses start and the demo switch flips on.
  const { scrollYProgress } = useScroll({ target: diagram, offset: ['start 90%', 'center 55%'] })
  const drawn = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v > 0.8) setLive(true)
  })
  const on = reduce || live
  const [demo, shop] = twoSites.sites

  return (
    <section id="two-sites" aria-labelledby="two-sites-heading" className="overflow-x-clip px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <h2
          id="two-sites-heading"
          className="max-w-2xl text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink"
        >
          {twoSites.heading}
        </h2>

        <div ref={diagram} className="relative mx-auto mt-14 max-w-[46rem] sm:mt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -inset-y-10 [background-image:radial-gradient(var(--grid)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_75%)]"
          />
          <AnimatedBeam
            containerRef={diagram}
            fromRef={source}
            toRef={demoCard}
            fromY={1}
            toY={0}
            progress={reduce ? undefined : drawn}
            pulse={!reduce && live}
          />
          <AnimatedBeam
            containerRef={diagram}
            fromRef={source}
            toRef={shopCard}
            fromY={1}
            toY={0}
            progress={reduce ? undefined : drawn}
            pulse={!reduce && live}
            delay={0.9}
            gradientStartColor="#9aa8b3"
            gradientStopColor="#55626d"
          />

          <div className="relative flex justify-center">
            <div
              ref={source}
              className="relative rounded-card border border-hair bg-surface px-6 py-3.5 text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink shadow-[0_1px_2px_rgba(14,20,25,0.06),0_8px_24px_-12px_rgba(14,20,25,0.18)] ring-4 ring-accent/[0.06]"
            >
              {twoSites.source}
              <span aria-hidden="true" className="absolute -bottom-[5px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-surface bg-accent" />
            </div>
          </div>

          <div className="relative mt-20 grid grid-cols-2 gap-3 sm:mt-28 sm:gap-10 lg:mt-36">
            <div
              ref={demoCard}
              className={`relative rounded-card border bg-surface p-4 transition-[border-color,box-shadow] duration-500 sm:p-6 ${
                on
                  ? 'border-accent/45 shadow-[0_1px_2px_rgba(11,107,62,0.08),0_18px_40px_-20px_rgba(11,107,62,0.45)]'
                  : 'border-hair shadow-[0_1px_2px_rgba(14,20,25,0.05)]'
              }`}
            >
              <span className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                <Switch on={on} animate={!reduce} />
                <span className="text-micro text-body">{demo.switch}</span>
              </span>
              <h3 className="mt-4 text-entry text-ink">
                <a
                  href={demo.link}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-sm text-accent underline decoration-accent/40 underline-offset-4 transition-colors after:absolute after:inset-0 after:rounded-card after:content-[''] hover:text-ink hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {demo.name} <span aria-hidden="true">&#8599;</span>
                </a>
              </h3>
              <ul className="mt-3 space-y-1.5 text-micro text-body sm:text-copy">
                {demo.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            <div
              ref={shopCard}
              className="relative rounded-card border border-hair bg-surface p-4 shadow-[0_1px_2px_rgba(14,20,25,0.05)] sm:p-6"
            >
              <span className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                <Switch on={false} />
                <span className="text-micro text-body">{shop.switch}</span>
              </span>
              <h3 className="mt-4 text-entry text-ink">
                {shop.name.split(' ').slice(0, -1).join(' ')}{' '}
                <span className="whitespace-nowrap">
                  {shop.name.split(' ').at(-1)}
                  <Lock className="ml-1.5 inline h-4 w-4 align-[-1px] text-muted" />
                </span>
              </h3>
              <ul className="mt-3 space-y-1.5 text-micro text-body sm:text-copy">
                {shop.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-x-14 gap-y-10 sm:mt-28 md:grid-cols-2">
          {twoSites.points.map((p, i) => (
            <motion.div
              key={p.title}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: (i % 2) * 0.08, ease }}
              className="border-t border-hair pt-5"
            >
              <h3 className="text-copy font-semibold text-ink">{p.title}</h3>
              <p className="mt-2 max-w-[60ch] text-copy text-body">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
