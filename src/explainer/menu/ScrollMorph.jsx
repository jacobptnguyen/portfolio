import { useEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { hook, racks } from './content'

// Scene 1, from Scroll Morph Hero (see THIRD_PARTY_NOTICES.md). The photos scatter in,
// line up, and form a circle, then scrolling morphs the circle into an arc along the
// bottom. Changed from the original: it reads page scroll instead of capturing the
// wheel (so the page keeps scrolling past it), the photos are the salon's collections,
// and as the arc turns each photo is taken away, leaving an "In use" outline.

// --- FlipCard Component ---
const IMG_WIDTH = 60
const IMG_HEIGHT = 85

function FlipCard({ src, target }) {
  return (
    <motion.div
      // Smoothly animate to the coordinates defined by the parent
      animate={{
        x: target.x,
        y: target.y,
        rotate: target.rotation,
        scale: target.scale,
        opacity: target.opacity,
      }}
      transition={{
        type: 'spring',
        stiffness: 40,
        damping: 15,
      }}
      // Initial style
      style={{
        position: 'absolute',
        width: IMG_WIDTH,
        height: IMG_HEIGHT,
        transformStyle: 'preserve-3d', // Essential for the 3D hover effect
        perspective: '1000px',
      }}
      className="group cursor-pointer"
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d' }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
        whileHover={{ rotateY: 180 }}
      >
        {/* Front Face */}
        <div className="absolute inset-0 h-full w-full overflow-hidden rounded-xl bg-gray-200 shadow-lg" style={{ backfaceVisibility: 'hidden' }}>
          <img src={src} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-transparent" />
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-700 bg-gray-900 p-4 shadow-lg"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <p className="text-center text-[10px] font-semibold text-white">{hook.taken}</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

// Where a card sat before it was taken.
function Outline({ target, shown }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ x: target.x, y: target.y, rotate: target.rotation, scale: target.scale, opacity: shown ? 1 : 0 }}
      transition={{ type: 'spring', stiffness: 40, damping: 15 }}
      style={{ position: 'absolute', width: IMG_WIDTH, height: IMG_HEIGHT }}
      className="flex items-center justify-center rounded-xl border border-dashed border-[#9aa7b1]"
    >
      <span className="text-[10px] font-semibold text-muted">{hook.taken}</span>
    </motion.div>
  )
}

// --- Main Hero Component ---
const IMAGES = racks
const TOTAL_IMAGES = IMAGES.length
const MAX_SCROLL = 3000 // Virtual scroll range
// The arc turns from 600 to 3000. Cards are taken from TAKE_START on, one every TAKE_STEP.
const TAKE_START = 700
const TAKE_STEP = 95
const TAKE_LENGTH = 260
// Take order, so the arc empties from all along its length.
const ORDER = Array.from({ length: TOTAL_IMAGES }, (_, i) => (i * 7) % TOTAL_IMAGES)

// Helper for linear interpolation
const lerp = (start, end, t) => start * (1 - t) + end * t
const clamp01 = (v) => Math.min(Math.max(v, 0), 1)

function IntroAnimation({ progress, still }) {
  const [introPhase, setIntroPhase] = useState(still ? 'circle' : 'scatter')
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const containerRef = useRef(null)

  // --- Container Size ---
  useEffect(() => {
    if (!containerRef.current) return

    const handleResize = (entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        })
      }
    }

    const observer = new ResizeObserver(handleResize)
    observer.observe(containerRef.current)

    // Initial set
    setContainerSize({
      width: containerRef.current.offsetWidth,
      height: containerRef.current.offsetHeight,
    })

    return () => observer.disconnect()
  }, [])

  // --- Virtual Scroll Logic ---
  // The page's own scroll through this section, mapped onto the original 0 to 3000 range.
  const virtualScroll = useTransform(progress, [0, 1], [0, MAX_SCROLL])

  // 1. Morph Progress: 0 (Circle) -> 1 (Bottom Arc)
  // Happens between scroll 0 and 600
  const morphProgress = useTransform(virtualScroll, [0, 600], [0, 1])
  const smoothMorph = useSpring(morphProgress, { stiffness: 40, damping: 20 })

  // 2. Scroll Rotation (Shuffling): Starts after morph (e.g., > 600)
  // Rotates the bottom arc as user continues scrolling
  const scrollRotate = useTransform(virtualScroll, [600, 3000], [0, 360])
  const smoothScrollRotate = useSpring(scrollRotate, { stiffness: 40, damping: 20 })

  // 3. Taking: the same scroll, smoothed, decides which cards are gone.
  const smoothScroll = useSpring(virtualScroll, { stiffness: 40, damping: 20 })

  // --- Mouse Parallax ---
  const mouseX = useMotionValue(0)
  const smoothMouseX = useSpring(mouseX, { stiffness: 30, damping: 20 })

  useEffect(() => {
    const container = containerRef.current
    if (!container || still) return

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      const relativeX = e.clientX - rect.left

      // Normalize -1 to 1
      const normalizedX = (relativeX / rect.width) * 2 - 1
      // Move +/- 100px
      mouseX.set(normalizedX * 100)
    }
    container.addEventListener('mousemove', handleMouseMove)
    return () => container.removeEventListener('mousemove', handleMouseMove)
  }, [mouseX, still])

  // --- Intro Sequence ---
  useEffect(() => {
    if (still) return
    const timer1 = setTimeout(() => setIntroPhase('line'), 500)
    const timer2 = setTimeout(() => setIntroPhase('circle'), 2500)
    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [still])

  // --- Random Scatter Positions ---
  const scatterPositions = useMemo(() => {
    return IMAGES.map(() => ({
      x: (Math.random() - 0.5) * 1500,
      y: (Math.random() - 0.5) * 1000,
      rotation: (Math.random() - 0.5) * 180,
      scale: 0.6,
      opacity: 0,
    }))
  }, [])

  // --- Render Loop (Manual Calculation for Morph) ---
  const [morphValue, setMorphValue] = useState(still ? 1 : 0)
  const [rotateValue, setRotateValue] = useState(0)
  const [parallaxValue, setParallaxValue] = useState(0)
  const [scrollValue, setScrollValue] = useState(still ? MAX_SCROLL : 0)

  useEffect(() => {
    if (still) return
    const unsubscribeMorph = smoothMorph.on('change', setMorphValue)
    const unsubscribeRotate = smoothScrollRotate.on('change', setRotateValue)
    const unsubscribeParallax = smoothMouseX.on('change', setParallaxValue)
    const unsubscribeScroll = smoothScroll.on('change', setScrollValue)
    return () => {
      unsubscribeMorph()
      unsubscribeRotate()
      unsubscribeParallax()
      unsubscribeScroll()
    }
  }, [smoothMorph, smoothScrollRotate, smoothMouseX, smoothScroll, still])

  // --- Content Opacity ---
  // Fade in content when arc is formed (morphValue > 0.8)
  const contentOpacity = useTransform(smoothMorph, [0.8, 1], [0, 1])
  const contentY = useTransform(smoothMorph, [0.8, 1], [20, 0])
  // The answer arrives once the last card is gone.
  const answerOpacity = useTransform(smoothScroll, [2650, 2900], [0, 1])
  const answerY = useTransform(smoothScroll, [2650, 2900], [14, 0])

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-bg">
      {/* Container */}
      <div className="flex h-full w-full flex-col items-center justify-center [perspective:1000px]">
        {/* Intro Text (Fades out). Reduced motion starts on the last frame, where it is
            already gone, so there the title is kept for screen readers only. */}
        {still ? (
          <h1 id="hook-title" className="sr-only">
            {hook.title}
          </h1>
        ) : (
          <div className="pointer-events-none absolute top-1/2 z-0 flex -translate-y-1/2 flex-col items-center justify-center px-4 text-center">
            <motion.h1
              id="hook-title"
              initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              animate={morphValue < 0.5 ? { opacity: 1 - morphValue * 2, y: 0, filter: 'blur(0px)' } : { opacity: 0, filter: 'blur(10px)' }}
              transition={{ duration: 1 }}
              className="text-[clamp(2.5rem,10vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink"
            >
              {hook.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={morphValue < 0.5 ? { opacity: 1 - morphValue * 2 } : { opacity: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="mt-5 text-sm font-medium text-muted"
            >
              {hook.cue}
            </motion.p>
          </div>
        )}

        {/* Arc Active Content (Fades in) */}
        <motion.div
          style={still ? undefined : { opacity: contentOpacity, y: contentY }}
          className="pointer-events-none absolute top-[12%] z-10 flex max-w-2xl flex-col items-center justify-center px-5 text-center"
        >
          <h2 className="mb-4 text-balance text-3xl font-semibold tracking-tight text-ink md:text-5xl">{hook.problemHeading}</h2>
          <p className="max-w-lg text-base leading-relaxed text-body md:text-lg">{hook.problem}</p>
          <motion.p
            style={still ? undefined : { opacity: answerOpacity, y: answerY }}
            className="mt-6 max-w-lg text-lg font-semibold leading-snug text-ink md:text-2xl"
          >
            {hook.solution} <span className="whitespace-nowrap">{hook.stat}</span>
          </motion.p>
        </motion.div>

        {/* Main Container */}
        <div aria-hidden="true" className="relative flex h-full w-full items-center justify-center">
          {IMAGES.map((src, i) => {
            let target = { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 }

            // 1. Intro Phases (Scatter -> Line)
            if (introPhase === 'scatter') {
              target = scatterPositions[i]
            } else if (introPhase === 'line') {
              const lineSpacing = 70 // 60px width + 10px gap
              const lineTotalWidth = TOTAL_IMAGES * lineSpacing
              const lineX = i * lineSpacing - lineTotalWidth / 2
              target = { x: lineX, y: 0, rotation: 0, scale: 1, opacity: 1 }
            } else {
              // 2. Circle Phase & Morph Logic

              // Responsive Calculations
              const isMobile = containerSize.width < 768
              const minDimension = Math.min(containerSize.width, containerSize.height)

              // A. Calculate Circle Position
              // On a phone the circle stretches into a tall oval, so the title fits inside it.
              const circleRadius = Math.min(minDimension * 0.35, 350)
              const radiusX = isMobile ? containerSize.width * 0.42 : circleRadius
              const radiusY = isMobile ? containerSize.height * 0.3 : circleRadius

              const circleAngle = (i / TOTAL_IMAGES) * 360
              const circleRad = (circleAngle * Math.PI) / 180
              const circlePos = {
                x: Math.cos(circleRad) * radiusX,
                y: Math.sin(circleRad) * radiusY,
                rotation: circleAngle + 90,
              }

              // B. Calculate Bottom Arc Position
              // "Rainbow" Arch: Convex up. Center is highest point.
              const baseRadius = Math.min(containerSize.width, containerSize.height * 1.5)
              const arcRadius = baseRadius * (isMobile ? 1.4 : 1.1)

              // Position:
              const arcApexY = containerSize.height * (isMobile ? 0.35 : 0.25)
              const arcCenterY = arcApexY + arcRadius

              // Spread angle: wider on a phone (the original used 100) so the cards, and the
              // outlines they leave, sit side by side instead of overlapping.
              const spreadAngle = isMobile ? 150 : 130
              const startAngle = -90 - spreadAngle / 2
              const step = spreadAngle / (TOTAL_IMAGES - 1)

              // rotateValue (0 to 360) as a progress 0 to 1, bounded so the last cards' outlines
              // are still on screen when the scene ends.
              const scrollProgress = Math.min(Math.max(rotateValue / 360, 0), 1)
              const maxRotation = spreadAngle * 0.35
              const boundedRotation = -scrollProgress * maxRotation

              const currentArcAngle = startAngle + i * step + boundedRotation
              const arcRad = (currentArcAngle * Math.PI) / 180

              const arcPos = {
                x: Math.cos(arcRad) * arcRadius + parallaxValue,
                y: Math.sin(arcRad) * arcRadius + arcCenterY,
                rotation: currentArcAngle + 90,
                scale: isMobile ? 1.2 : 1.8, // Increased scale for active state
              }

              // C. Interpolate (Morph)
              target = {
                x: lerp(circlePos.x, arcPos.x, morphValue),
                y: lerp(circlePos.y, arcPos.y, morphValue),
                rotation: lerp(circlePos.rotation, arcPos.rotation, morphValue),
                scale: lerp(1, arcPos.scale, morphValue),
                opacity: 1,
              }
            }

            // 3. Taken: the card drops off the bottom of the screen, and its outline stays.
            const taken = clamp01((scrollValue - (TAKE_START + ORDER[i] * TAKE_STEP)) / TAKE_LENGTH)
            const card = taken
              ? { ...target, y: target.y + taken * containerSize.height, rotation: target.rotation + taken * (i % 2 ? 30 : -30) }
              : target

            return (
              <div key={i} className="contents">
                <Outline target={target} shown={taken > 0.15} />
                <FlipCard src={src} target={card} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function ScrollMorph() {
  const still = Boolean(useReducedMotion())
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  // Reduced motion shows where the scene ends. The arc is formed and every rack is taken.
  if (still) {
    return (
      <section id="hook" ref={ref} aria-labelledby="hook-title" className="relative h-[100svh] bg-bg">
        <MotionConfig reducedMotion="always">
          <IntroAnimation progress={scrollYProgress} still />
        </MotionConfig>
      </section>
    )
  }

  return (
    <section id="hook" ref={ref} aria-labelledby="hook-title" className="relative h-[400svh] bg-bg">
      <div className="sticky top-0 h-[100svh]">
        <IntroAnimation progress={scrollYProgress} still={false} />
      </div>
    </section>
  )
}
