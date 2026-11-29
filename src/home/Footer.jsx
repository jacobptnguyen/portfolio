import { useRef } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'framer-motion'
import { GithubLogo, LinkedinLogo } from '@phosphor-icons/react'
import { profile } from '../content'

// Links with an Icon draw as round icon buttons. The rest show their label as a pill.
const icon = 'grid size-11 place-items-center rounded-full border'
const pill = 'inline-flex h-11 items-center rounded-full border px-5 font-medium'
const socials = [
  { label: 'Resume', href: profile.resume },
  { label: 'GitHub', href: profile.github, Icon: GithubLogo },
  { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedinLogo },
]

// The card's content, drawn twice: ink on light underneath, and light on ink in the
// layer the color fills, so the text flips exactly along the edge of the circle.
// Only the bottom layer's icon links are real links; the top layer draws copies.
function Face({ filled }) {
  return (
    <div className="flex h-full flex-col p-7 md:p-12">
      <p className={`text-sm font-medium ${filled ? 'text-bg/70' : 'text-muted'}`}>
        Open to junior and entry-level software engineering roles
      </p>
      <p className="mt-14 text-5xl font-semibold leading-[0.95] tracking-tight md:mt-20 md:text-7xl">
        What should we
        <br />
        build next?
      </p>
      <div
        className={`mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-sm md:mt-16 ${
          filled ? 'border-bg/20 text-bg/70' : 'border-hair text-muted'
        }`}
      >
        <span className="min-w-0 truncate">{profile.email}</span>
        <div className="flex shrink-0 gap-3">
          {socials.map(({ label, href, Icon }) =>
            filled ? (
              <span key={label} className={`${Icon ? icon : pill} border-bg/25 text-bg`}>
                {Icon ? <Icon weight="fill" className="size-5" /> : label}
              </span>
            ) : (
              <a
                key={label}
                href={href}
                aria-label={Icon ? label : undefined}
                className={`${Icon ? icon : pill} pointer-events-auto border-hair text-ink transition-[transform,border-color] duration-150 hover:border-ink/40 active:scale-[0.95]`}
              >
                {Icon ? <Icon aria-hidden="true" weight="fill" className="size-5" /> : label}
              </a>
            ),
          )}
        </div>
      </div>
    </div>
  )
}

export default function Footer() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const r = useMotionValue(0)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const clipPath = useMotionTemplate`circle(${r}px at ${x}px ${y}px)`

  // Radius that covers the whole card from (px, py): the distance to its farthest corner.
  const reach = (px, py) => {
    const { width: w, height: h } = ref.current.getBoundingClientRect()
    return Math.hypot(Math.max(px, w - px), Math.max(py, h - py))
  }
  const at = (e) => {
    const box = ref.current.getBoundingClientRect()
    x.set(e.clientX - box.left)
    y.set(e.clientY - box.top)
  }
  const fill = (e) => {
    if (e.pointerType === 'touch') return
    at(e)
    const full = reach(x.get(), y.get())
    if (reduce) r.set(full)
    else animate(r, full, { duration: 0.55, ease: [0.22, 1, 0.36, 1] })
  }
  const drain = (e) => {
    if (e.pointerType === 'touch') return
    at(e)
    // Re-anchoring the circle at the exit point keeps the card covered, then it shrinks there.
    r.set(reach(x.get(), y.get()))
    if (reduce) r.set(0)
    else animate(r, 0, { duration: 0.5, ease: [0.4, 0, 0.2, 1] })
  }
  // Keyboard focus fills the card at once, with no animation.
  const focusFill = () => {
    const { width: w, height: h } = ref.current.getBoundingClientRect()
    x.set(w / 2)
    y.set(h / 2)
    r.set(reach(w / 2, h / 2))
  }

  return (
    <footer id="contact" className="mx-auto max-w-6xl px-4 pb-10 pt-8 font-sans sm:px-6">
      {/* The whole card emails you. The email link stretches underneath; the resume,
          GitHub, and LinkedIn icons sit above it so they stay separate links. */}
      <div
        ref={ref}
        onPointerEnter={fill}
        onPointerLeave={drain}
        className="relative overflow-hidden rounded-3xl border border-hair bg-surface text-ink has-[>a:focus-visible]:outline has-[>a:focus-visible]:outline-2 has-[>a:focus-visible]:outline-offset-4 has-[>a:focus-visible]:outline-accent"
      >
        <a
          href={`mailto:${profile.email}`}
          aria-label={`Email ${profile.name} at ${profile.email}`}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && focusFill()}
          onBlur={() => r.set(0)}
          className="absolute inset-0 z-0 rounded-3xl focus-visible:outline-none"
        />
        <div className="pointer-events-none relative z-10">
          <Face />
        </div>
        <motion.div aria-hidden="true" style={{ clipPath }} className="pointer-events-none absolute -inset-px z-20 rounded-3xl bg-ink text-bg">
          <Face filled />
        </motion.div>
      </div>
    </footer>
  )
}
