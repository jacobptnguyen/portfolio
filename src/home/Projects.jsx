import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, GithubLogo } from '@phosphor-icons/react'
import { projects } from '../content'
import { Reveal, useMedia } from './motion'
import { Bullets, Section, buttonPrimary, buttonSecondary } from './ui'

const n = projects.length

// Each project rests for the first and last fifth of its scroll, so a card holds still
// at the front long enough to read before it tips over.
function hold(x) {
  const v = Math.min(Math.max(x, 0), n - 1)
  const i = Math.floor(v)
  const t = Math.min(Math.max((v - i - 0.2) / 0.6, 0), 1)
  return i + t * t * (3 - 2 * t)
}

function Shot({ p, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-hair bg-chip shadow-[0_30px_60px_-30px_rgb(var(--shadow)/0.45)] ${className}`}>
      <img
        src={p.image.src}
        alt={p.image.alt}
        className={`aspect-[16/10] w-full ${p.image.fit === 'contain' ? 'object-contain' : 'object-cover object-top'}`}
      />
    </div>
  )
}

function Links({ p }) {
  return (
    <div className="mt-7 flex flex-wrap gap-2">
      {p.explainer && (
        <a href={p.explainer} className={buttonPrimary}>
          How it works
          <ArrowRight aria-hidden="true" weight="bold" className="size-4" />
        </a>
      )}
      {p.demo && (
        <a href={p.demo} className={buttonSecondary}>
          Live demo
          <ArrowUpRight aria-hidden="true" weight="bold" className="size-4" />
        </a>
      )}
      <a href={p.github} className={buttonSecondary}>
        <GithubLogo aria-hidden="true" weight="fill" className="size-4" />
        GitHub
      </a>
    </div>
  )
}

function Text({ p }) {
  return (
    <>
      <h3 className="text-3xl font-semibold tracking-tight text-ink">{p.name}</h3>
      <Bullets items={p.bullets} className="mt-5" />
      <Links p={p} />
    </>
  )
}

/**
 * One screenshot in the deck. Cards still in the deck stand upright, each one behind
 * the last a little higher and smaller. When the scroll reaches a card it tips forward
 * on its bottom edge and lies flat on the floor, showing the next card behind it.
 */
function Card({ p, i, pos }) {
  const d = useTransform(pos, (v) => v - i)
  const depth = useTransform(d, (x) => Math.max(0, -x))
  const y = useTransform(depth, (k) => -k * 40)
  const scale = useTransform(depth, (k) => 1 - k * 0.05)
  const rotateX = useTransform(d, (x) => (x <= 0 ? 0 : -Math.min(x, 1) * 88))
  const opacity = useTransform(d, (x) => (x < -4 || x > 1.6 ? 0 : 1))
  const zIndex = useTransform(d, (x) => (x > 0.5 ? 0 : 50 - Math.round(Math.max(0, -x) * 2)))

  return (
    <motion.div
      aria-hidden="true"
      style={{ y, scale, rotateX, opacity, zIndex, transformOrigin: '50% 100%' }}
      className="absolute inset-x-0 bottom-0"
    >
      <Shot p={p} />
    </motion.div>
  )
}

function Deck() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const raw = useTransform(scrollYProgress, (v) => hold(v * (n - 1)))
  const pos = useSpring(raw, { stiffness: 200, damping: 30, restDelta: 0.001 })
  const [active, setActive] = useState(0)
  useMotionValueEvent(raw, 'change', (v) => setActive(Math.round(v)))

  // Scroll so project i is at the front, resting in the middle of its stretch.
  const go = (i) => {
    const el = ref.current
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (i / (n - 1)) * (el.offsetHeight - window.innerHeight) })
  }

  return (
    <div ref={ref} style={{ height: `${100 + (n - 1) * 70}vh` }}>
      <div className="sticky top-0 flex h-[100dvh] items-center">
        <div className="grid w-full grid-cols-[1.15fr_1fr] items-center gap-12 xl:gap-16">
          {/* The bottom margin leaves room for the card lying on the floor. */}
          <div className="relative mb-[30%] mt-16 aspect-[16/10]" style={{ perspective: 1400, perspectiveOrigin: '50% -30%' }}>
            {projects.map((p, i) => (
              <Card key={p.id} p={p} i={i} pos={pos} />
            ))}
          </div>
          <div className="relative min-h-[26rem]">
            {projects.map((p, i) => (
              <div
                key={p.id}
                aria-hidden={active !== i}
                className={`absolute inset-x-0 top-0 transition-opacity duration-300 ${
                  active === i ? 'opacity-100' : 'invisible opacity-0'
                }`}
              >
                <Text p={p} />
              </div>
            ))}
          </div>
        </div>
        <nav aria-label="Projects" className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2.5">
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.name}
              aria-current={active === i ? 'true' : undefined}
              onClick={() => go(i)}
              className={`size-2.5 rounded-full transition-[background-color,transform] duration-200 ${
                active === i ? 'scale-125 bg-ink' : 'bg-hair hover:bg-muted'
              }`}
            />
          ))}
        </nav>
      </div>
    </div>
  )
}

export default function Projects() {
  const reduce = useReducedMotion()
  // The pinned deck needs the screenshot and the text side by side on one screen.
  const roomy = useMedia('(min-width: 1024px) and (min-height: 640px)')

  return (
    <Section id="projects" title="Projects">
      {roomy && !reduce ? (
        <Deck />
      ) : (
        <ol className="space-y-16">
          {projects.map((p) => (
            <Reveal as="li" key={p.id}>
              <Shot p={p} />
              <div className="mt-6">
                <Text p={p} />
              </div>
            </Reveal>
          ))}
        </ol>
      )}
    </Section>
  )
}
