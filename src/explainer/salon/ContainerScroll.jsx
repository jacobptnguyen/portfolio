import { useLayoutEffect, useRef, useState } from 'react'
import { easeInOut, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import FrontDesk, { Caption } from './FrontDesk'
import { STAGE_TOP, useMedia } from './handoff'

// Pin the scene only where the photo and the text fit side by side on one screen.
const WIDE = '(min-width: 1024px) and (min-height: 620px)'

// Parts of the zoom, as fractions of it: the caption leaves as soon as the zoom starts,
// and the room fades away while the calendar squares up, before the photo blurs.
const FADE = [0.02, 0.4]
const CAPTION_OUT = [0, 0.06]
// The photo is 3:2. Capping its width this way keeps it and its caption on a short screen.
const FIT_HEIGHT = `min(100%, calc((100svh - ${STAGE_TOP}px - 120px) * 1.5))`

// Smooths raw scroll progress so the motion glides instead of stepping with each wheel tick.
const SPRING = { stiffness: 140, damping: 30, restDelta: 0.0005 }

// The pinned screen's scroll timeline, as fractions of its scroll. Scenes 2 and 3 play
// here, and on screens wide enough for the diagram it also sets up scene 4's first frame.
export const WIDE_T = {
  tilt: [0, 0.12],
  settle: [0.08, 0.19],
  asideIn: [0.12, 0.21],
  reveal: [0.19, 0.29],
  zoom: [0.32, 0.46],
  panel: [0.32, 0.36],
  appear: [0.47, 0.51],
  toReading: [0.46, 0.5],
  typing: [0.52, 0.74],
  clear: [0.76, 0.8],
  toSaving: [0.79, 0.83],
}
// Where the wide timeline ends. The pinned section is 900vh * WIDE_END tall, so every
// stretch above scrolls at the same speed it always did.
const WIDE_END = 0.84
const NARROW_T = {
  tilt: [0, 0.12],
  reveal: [0.2, 0.3],
  zoom: [0.33, 0.52],
  appear: [0.54, 0.6],
  typing: [0.6, 0.9],
}

// Layout offset of el inside ancestor, ignoring transforms, so it can be measured mid-animation.
function offsetIn(el, ancestor) {
  let x = 0
  let y = 0
  for (let n = el; n && n !== ancestor; n = n.offsetParent) {
    x += n.offsetLeft
    y += n.offsetTop
  }
  return { x, y }
}

// Where today's cell ends up when the zoom stops, in stage pixels. Wide screens center
// it in the photo's own column, so the words beside it never move. Narrow screens give
// it the full width under the heading.
function placeWide(sw, sh, slot) {
  const w = Math.min(560, slot.w * 0.86)
  return { w, cx: slot.x + slot.w / 2, cy: () => sh * 0.46 }
}
function placeNarrow(sw) {
  const w = sw - 32
  return { w, cx: sw / 2, cy: (h) => 156 + h / 2 }
}

// Zooms into today's cell by laying the photo and the calendar over its screen out wider
// each frame instead of scaling a picture of them, so the calendar's text and lines stay
// sharp all the way in. Everything inside is sized in % or cqw, so it all grows with the
// width. The photo itself does blur as it grows, so it fades out early in the zoom. The
// zoom stops on a close-up with today's cell at the spot place() picks, and `target`
// reports that spot so the card can be drawn exactly on top of it. The slot keeps the photo's resting
// size in the layout while the photo itself is absolutely positioned and free to
// grow past it.
function useCellZoom(z, place) {
  const stageRef = useRef(null)
  const slotRef = useRef(null)
  const zoomRef = useRef(null)
  const todayRef = useRef(null)
  const [base, setBase] = useState(null)
  const [target, setTarget] = useState(null)
  const fit = useRef(null)

  useLayoutEffect(() => {
    const measure = () => {
      const stage = stageRef.current
      const slot = slotRef.current
      const zoom = zoomRef.current
      const cell = todayRef.current
      if (!stage || !slot || !zoom || !cell) return
      // At the resting width, how tall the photo is and where the cell sits in it.
      // Both scale linearly with the width, so one measurement covers every frame.
      const ratio = zoom.offsetHeight / zoom.offsetWidth
      const w0 = slot.offsetWidth
      const s = w0 / zoom.offsetWidth
      const inZoom = offsetIn(cell, zoom)
      const slotAt = offsetIn(slot, stage)
      const cw = cell.offsetWidth * s
      const ch = cell.offsetHeight * s
      const sw = stage.clientWidth
      const sh = stage.clientHeight
      const spot = place(sw, sh, { x: slotAt.x, w: w0 })
      const k = spot.w / cw
      const h = ch * k
      const tx = spot.cx
      const ty = spot.cy(h)
      fit.current = { w0, slotX: slotAt.x, slotY: slotAt.y, cx: inZoom.x * s + cw / 2, cy: inZoom.y * s + ch / 2, k, tx, ty }
      setBase({ w0, h0: w0 * ratio })
      setTarget({ left: tx - spot.w / 2, top: ty - h / 2, width: spot.w, height: h })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [place])

  // Grows by the same ratio each step, so the push in feels steady rather than sudden.
  const e = useTransform(z, (v) => easeInOut(Math.min(1, Math.max(0, v))))
  const width = useTransform(e, (v) => (fit.current ? fit.current.w0 * fit.current.k ** v : '100%'))
  // The cell's center travels in a straight line from where it rests to its spot.
  const x = useTransform(e, (v) => {
    const f = fit.current
    if (!f) return 0
    const at = f.slotX + f.cx + (f.tx - (f.slotX + f.cx)) * v
    return at - f.slotX - f.cx * f.k ** v
  })
  const y = useTransform(e, (v) => {
    const f = fit.current
    if (!f) return 0
    const at = f.slotY + f.cy + (f.ty - (f.slotY + f.cy)) * v
    return at - f.slotY - f.cy * f.k ** v
  })

  // The prediction above can be a few pixels off on small screens (the resting cell is
  // tiny and its size is rounded). Once the zoom has landed, read where the cell really
  // is, so the card sits exactly on it.
  const snap = () => {
    const stage = stageRef.current?.getBoundingClientRect()
    const cell = todayRef.current?.getBoundingClientRect()
    if (!stage || !cell) return
    setTarget({ left: cell.left - stage.left, top: cell.top - stage.top, width: cell.width, height: cell.height })
  }
  useMotionValueEvent(e, 'change', (v) => {
    if (v >= 0.999) snap()
  })

  return {
    refs: { stageRef, slotRef, zoomRef, todayRef },
    target,
    slotStyle: base ? { height: base.h0 } : undefined,
    zoomClass: base ? 'absolute left-0 top-0' : 'relative',
    zoomStyle: { width, x, y },
  }
}

// The front desk scene, with scene 3 played on the same pinned screen.
// screen(reveal, todayRef) is laid over the photo's screen, where reveal is a 0 to 1
// motion value. With reduced motion the photo shows as taken, with nothing over it.
// still is the reduced motion version of the words beside the photo.
// words({ p, t }) is the column beside the photo on wide screens, where t is WIDE_T.
// layer({ p, t, wide, target }) is drawn over the close-up, where target is today's
// cell in stage pixels. rest({ p, t }) follows the pinned stage on narrow screens.
// onLanded(target) reports where the card sits on wide screens.
export default function ContainerScroll({ screen, still, words, intro, layer, rest, onLanded }) {
  const reduce = useReducedMotion()
  const wide = useMedia(WIDE)
  if (reduce) return <Still aside={still} />
  return wide ? (
    <Pinned screen={screen} words={words} layer={layer} onLanded={onLanded} />
  ) : (
    <Inline screen={screen} intro={intro} layer={layer} rest={rest} />
  )
}

function Still({ aside }) {
  const rest = useMotionValue(0)
  return (
    <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 py-24 sm:px-8 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <FrontDesk fade={rest} />
        <Caption />
      </div>
      {aside}
    </div>
  )
}

// Wide screens: the stage pins under the top bar. The photo arrives large and tilted,
// lays flat and settles into the left column while the words slide in on the right.
// The rebuilt calendar fades in over the photo's screen, then the camera zooms into
// today's cell while the room fades away. The card opens and fills as you scroll, and
// the words beside it change in place for each scene.
function Pinned({ screen, words, layer, onLanded }) {
  const t = WIDE_T
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  // The timeline below ends at WIDE_END, so the screen lets go right after the last
  // change instead of holding a finished frame.
  const p = useSpring(useTransform(scrollYProgress, (v) => v * WIDE_END), SPRING)

  const rotateX = useTransform(p, t.tilt, [22, 0])
  // 1.5 and 35% put the left column's photo back at about 85vw, centered in the stage.
  const scale = useTransform(p, t.settle, [1.5, 1], { ease: easeInOut })
  const x = useTransform(p, t.settle, ['35%', '0%'], { ease: easeInOut })
  const wordsX = useTransform(p, t.asideIn, ['60vw', '0vw'], { ease: easeInOut })
  const reveal = useTransform(p, t.reveal, [0, 1])
  const z = useTransform(p, t.zoom, [0, 1])
  const panel = useTransform(p, t.panel, [0, 1])
  const appear = useTransform(p, t.appear, [0, 1])
  const fade = useTransform(z, FADE, [0, 1])
  const captionOpacity = useTransform(z, CAPTION_OUT, [1, 0])
  const zoom = useCellZoom(z, placeWide)

  // Report where the card sits, for scene 4's first frame.
  useLayoutEffect(() => {
    if (onLanded && zoom.target) onLanded(zoom.target)
  }, [zoom.target, onLanded])

  // Tabbing into the words while they are off to the side jumps straight to the point
  // where they are shown, with no animation, so the focused link is visible.
  const finish = () => {
    if (p.get() >= t.asideIn[1]) return
    const box = ref.current.getBoundingClientRect()
    const top = box.top + window.scrollY - window.innerHeight
    window.scrollTo({ top: top + (box.height * t.reveal[1]) / WIDE_END, behavior: 'instant' })
    p.jump(t.reveal[1])
  }

  return (
    <div ref={ref} className="relative h-[756vh]">
      <div
        ref={zoom.refs.stageRef}
        className="sticky flex items-center overflow-hidden"
        style={{ top: STAGE_TOP, height: `calc(100svh - ${STAGE_TOP}px)` }}
      >
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-[1.6fr_1fr] items-center gap-12 px-8">
          <motion.div
            style={{ x, scale, rotateX, transformPerspective: 1400, maxWidth: FIT_HEIGHT }}
            className="relative z-10 w-full justify-self-center"
          >
            <div ref={zoom.refs.slotRef} className="relative" style={zoom.slotStyle}>
              <motion.div ref={zoom.refs.zoomRef} className={zoom.zoomClass} style={zoom.zoomStyle}>
                <FrontDesk fade={fade}>{screen(reveal, zoom.refs.todayRef)}</FrontDesk>
              </motion.div>
            </div>
            <Caption style={{ opacity: captionOpacity }} />
          </motion.div>
          <motion.div className="relative z-30" style={{ x: wordsX }} onFocus={finish}>
            {/* Solid ground behind the words, so the zooming calendar never runs under them. */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[100vh] -left-10 -right-[100vw] -top-[100vh] bg-bg"
              style={{ opacity: panel }}
            >
              <div className="absolute inset-y-0 -left-10 w-10 bg-gradient-to-r from-transparent to-bg" />
            </motion.div>
            <div className="relative">{words({ p, t })}</div>
          </motion.div>
        </div>
        <Layer appear={appear}>{layer({ p, t, wide: true, target: zoom.target })}</Layer>
      </div>
    </div>
  )
}

// Drawn over the close-up. Hidden (not just transparent) until it starts to appear.
function Layer({ appear, children }) {
  const visibility = useTransform(appear, (v) => (v < 0.02 ? 'hidden' : 'visible'))
  return (
    <motion.div className="absolute inset-0 z-20" style={{ visibility }}>
      {children}
    </motion.div>
  )
}

// Narrow or short screens: the words come first, then the photo pins in the middle
// of the screen, lays flat, takes on the rebuilt calendar and zooms into today's cell,
// where the card opens and fills as you scroll. The rest of scene 3 follows the pin.
function Inline({ screen, intro, layer, rest }) {
  const t = NARROW_T
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const p = useSpring(scrollYProgress, SPRING)

  const rotateX = useTransform(p, t.tilt, [26, 0])
  const scale = useTransform(p, t.tilt, [0.9, 1])
  const reveal = useTransform(p, t.reveal, [0, 1])
  const z = useTransform(p, t.zoom, [0, 1])
  const appear = useTransform(p, t.appear, [0, 1])
  const fade = useTransform(z, FADE, [0, 1])
  const captionOpacity = useTransform(z, CAPTION_OUT, [1, 0])
  const zoom = useCellZoom(z, placeNarrow)

  return (
    <>
      <motion.div
        className="mx-auto max-w-3xl px-4 pt-20 sm:px-8"
        initial={{ y: 28 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {intro}
      </motion.div>
      <div ref={ref} className="relative h-[640svh]">
        <div
          ref={zoom.refs.stageRef}
          className="sticky flex items-center overflow-hidden px-4 sm:px-8"
          style={{ top: STAGE_TOP, height: `calc(100svh - ${STAGE_TOP}px)` }}
        >
          <motion.div
            style={{ rotateX, scale, transformPerspective: 1000, maxWidth: FIT_HEIGHT }}
            className="mx-auto w-full max-w-3xl"
          >
            <div ref={zoom.refs.slotRef} className="relative" style={zoom.slotStyle}>
              <motion.div ref={zoom.refs.zoomRef} className={zoom.zoomClass} style={zoom.zoomStyle}>
                <FrontDesk fade={fade}>{screen(reveal, zoom.refs.todayRef)}</FrontDesk>
              </motion.div>
            </div>
            <Caption style={{ opacity: captionOpacity }} />
          </motion.div>
          <Layer appear={appear}>{layer({ p, t, wide: false, target: zoom.target })}</Layer>
        </div>
      </div>
      {rest({ p, t })}
    </>
  )
}
