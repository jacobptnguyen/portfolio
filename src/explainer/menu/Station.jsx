import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import PhoneFrame from './PhoneFrame'
import MenuScreen from './MenuScreen'
import { STAGE_TOP, useMedia } from '../salon/handoff'
import { DEMO_URL, demo, station } from './content'

// Scene 2. The real station, then the camera moves into the printed QR code until it
// fills the stage, then the phone it opens rises in, tilted back, and flattens into the
// working menu. The stage pins under the nav, and the phone only becomes usable once
// the pin lets go, so the page's own scroll never gets caught inside it.

const NEW_TAB = '(opens in a new tab)'

// The photo, and where the QR code sits in its own pixels.
const IMG = { w: 1200, h: 1600 }
const QR = { x: 755, y: 750, size: 160 }
const PHONE_RATIO = 19.5 / 9
const MAX_PHONE = 300
// Room under the photo cards for their captions.
const CAP = 36

const captionClass = 'mt-2.5 text-sm text-body'
const headingClass = 'text-balance text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink'
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp01 = (v) => Math.min(Math.max(v, 0), 1)
const span = (p, a, b) => clamp01((p - a) / (b - a))

// Where the two photo cards and the phone rest, in stage pixels. Wide screens put the
// words on the left and the pair of photos on the right, narrow ones put the words above
// them. The station photo is the one the camera moves into, the chairs photo sits beside it.
function layout(w, h, wide, slotH) {
  const gap = wide ? 20 : 12
  let cx, top, avail, region
  if (wide) {
    const box = Math.min(w, 1152)
    const cw = box - 64
    region = cw * 0.6
    cx = (w - box) / 2 + 32 + cw - region / 2
    avail = h * 0.86 - CAP
    top = (h - avail - CAP) / 2
  } else {
    region = w - 40
    cx = w / 2
    top = 20 + slotH + 24
    avail = h - top - 20 - CAP
  }
  const cardW = Math.min((region - gap) / 2, avail * 0.75)
  // Centred beside the words on wide screens, right under them on narrow ones.
  const cardY = wide ? top + (avail - cardW / 0.75) / 2 : top
  const phoneH = Math.min(wide ? h * 0.88 : avail, MAX_PHONE * PHONE_RATIO)
  return {
    w,
    h,
    card: { x: cx - gap / 2 - cardW, y: cardY, w: cardW },
    chairs: { x: cx + gap / 2, y: cardY, w: cardW },
    phone: { x: cx - phoneH / PHONE_RATIO / 2, y: wide ? (h - phoneH) / 2 : top, w: phoneH / PHONE_RATIO },
    qr: (Math.min(w, h) * 0.78) / QR.size,
  }
}

// The chairs photo is landscape. Cropped to the same 3:4 card, this keeps the sign in frame.
const CHAIRS_FOCUS = '68% 50%'

// The photo at zoom t (0 = the card, 1 = the QR code filling the stage). The scale moves
// on a log curve so the zoom feels even, and the visible window is the photo's own edge
// cut to the stage, so the card simply grows into the screen.
function zoomAt(t, g) {
  const k0 = g.card.w / IMG.w
  const k = k0 * (g.qr / k0) ** t
  const fx = g.card.x + QR.x * k0 + (g.w / 2 - g.card.x - QR.x * k0) * t
  const fy = g.card.y + QR.y * k0 + (g.h / 2 - g.card.y - QR.y * k0) * t
  const x = fx - QR.x * k
  const y = fy - QR.y * k
  const top = Math.max(y, 0)
  const left = Math.max(x, 0)
  const right = Math.max(g.w - (x + IMG.w * k), 0)
  const bottom = Math.max(g.h - (y + IMG.h * k), 0)
  return { x, y, k, clip: `inset(${top}px ${right}px ${bottom}px ${left}px round ${20 * (1 - t)}px)` }
}

// Faded copies leave the tab order and the accessibility tree.
function useHiddenWhenFaded(opacity) {
  return useTransform(opacity, (o) => (o < 0.02 ? 'hidden' : 'visible'))
}

function StationText({ id }) {
  return (
    <div className="max-w-md">
      <h2 id={id} className={headingClass}>
        {station.heading}
      </h2>
      <p className="mt-4 max-w-[38ch] text-lede text-body sm:mt-5">{station.body}</p>
    </div>
  )
}

function DemoText() {
  return (
    <div className="max-w-md">
      <h3 className={headingClass}>{demo.heading}</h3>
      <p className="mt-4 max-w-[40ch] text-lede text-body sm:mt-5">{demo.body}</p>
      <a
        href={DEMO_URL}
        target="_blank"
        rel="noreferrer"
        className="group mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-on-accent transition-[transform,background-color] duration-200 hover:bg-ink active:scale-[0.98] sm:mt-8"
      >
        {demo.cta}
        <span className="sr-only"> {NEW_TAB}</span>
        <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          &#8599;
        </span>
      </a>
    </div>
  )
}

// Reduced motion. The photo with its words, then the working phone, no pin.
function StillStation() {
  return (
    <section id="station" aria-labelledby="station-heading" className="px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
        <StationText id="station-heading" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <figure>
            <img src={station.src} alt={station.alt} width={IMG.w} height={IMG.h} className="aspect-[3/4] w-full rounded-[20px] object-cover" />
            <figcaption className={captionClass}>{station.caption}</figcaption>
          </figure>
          <figure>
            <img
              src={station.chairs.src}
              alt={station.chairs.alt}
              width="900"
              height="675"
              className="aspect-[3/4] w-full rounded-[20px] object-cover"
              style={{ objectPosition: CHAIRS_FOCUS }}
            />
            <figcaption className={captionClass}>{station.chairs.caption}</figcaption>
          </figure>
        </div>
      </div>
      <div className="mx-auto mt-24 grid max-w-5xl items-center gap-10 lg:grid-cols-2">
        <DemoText />
        <PhoneFrame width={272}>
          <MenuScreen interactive />
        </PhoneFrame>
      </div>
    </section>
  )
}

function MovingStation() {
  const wide = useMedia('(min-width: 1024px)')
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const slotRef = useRef(null)
  const [geo, setGeo] = useState(null)
  const geoMV = useMotionValue(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const measure = () => {
      const s = stageRef.current
      const g = layout(s.clientWidth, s.clientHeight, wide, slotRef.current.offsetHeight)
      setGeo(g)
      geoMV.set(g)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stageRef.current)
    ro.observe(slotRef.current)
    return () => ro.disconnect()
  }, [wide, geoMV])

  // 0 when the stage pins under the nav, 1 when it lets go.
  const { scrollYProgress: p } = useScroll({ target: trackRef, offset: [`start ${STAGE_TOP}px`, 'end end'] })
  useMotionValueEvent(p, 'change', (v) => setLive(v >= 0.995))
  useEffect(() => setLive(p.get() >= 0.995), [p])

  // Act 1, the words step back and the camera moves into the code.
  const stationOpacity = useTransform(p, [0.05, 0.15], [1, 0])
  // The chairs photo steps aside as the camera starts moving into the station's code.
  const chairsOpacity = useTransform(p, [0.06, 0.14], [1, 0])
  // Captions leave before the station photo starts to move.
  const captionOpacity = useTransform(p, [0.03, 0.08], [1, 0])
  const stationY = useTransform(p, [0.05, 0.15], [0, -16])
  const zoom = useTransform([p, geoMV], ([v, g]) => (g ? zoomAt(ease(span(v, 0.08, 0.5)), g) : null))
  const photoX = useTransform(zoom, (z) => z?.x ?? 0)
  const photoY = useTransform(zoom, (z) => z?.y ?? 0)
  const photoScale = useTransform(zoom, (z) => z?.k ?? 0)
  const photoClip = useTransform(zoom, (z) => z?.clip ?? 'inset(50%)')
  // The code is found, then fades once the phone covers it.
  const scanOpacity = useTransform(p, [0.48, 0.55, 0.72, 0.86], [0, 1, 1, 0])
  const scanScale = useTransform(p, [0.48, 0.55], [1.08, 1])
  const photoOpacity = useTransform(p, [0.72, 0.86], [1, 0])

  // Act 2, the phone climbs in tilted back and flattens as it lands.
  const rise = useTransform(p, (v) => ease(span(v, 0.55, 0.9)))
  const phoneY = useTransform([rise, geoMV], ([t, g]) => (g ? (1 - t) * (g.h - g.phone.y + 40) : 2000))
  const phoneRotate = useTransform(rise, [0, 1], [22, 0])
  const phoneScale = useTransform(rise, [0, 1], [0.94, 1])
  const demoOpacity = useTransform(p, [0.84, 0.96], [0, 1])
  const demoY = useTransform(p, [0.84, 0.96], [16, 0])

  const stationVis = useHiddenWhenFaded(stationOpacity)
  const demoVis = useHiddenWhenFaded(demoOpacity)
  const photoVis = useHiddenWhenFaded(photoOpacity)
  const chairsVis = useHiddenWhenFaded(chairsOpacity)
  const captionVis = useHiddenWhenFaded(captionOpacity)

  const textBox = wide
    ? 'absolute inset-0 mx-auto flex max-w-6xl items-center px-8 [&>*]:w-[36%]'
    : 'absolute inset-x-5 top-5'

  return (
    <section id="station" aria-labelledby="station-heading">
      <div ref={trackRef} className="relative h-[380svh]">
        <div
          ref={stageRef}
          className="sticky overflow-hidden bg-bg [perspective:1200px]"
          style={{ top: STAGE_TOP, height: `calc(100svh - ${STAGE_TOP}px)` }}
        >
          {/* The photo, drawn at its own pixel size and moved as one layer. */}
          <motion.div aria-hidden={!geo} className="absolute inset-0" style={{ clipPath: photoClip, opacity: photoOpacity, visibility: photoVis }}>
            <motion.img
              src={station.src}
              alt={station.alt}
              width={IMG.w}
              height={IMG.h}
              draggable={false}
              className="absolute left-0 top-0 max-w-none select-none"
              style={{ width: IMG.w, height: IMG.h, x: photoX, y: photoY, scale: photoScale, originX: 0, originY: 0 }}
            />
          </motion.div>

          {geo && (
            <motion.img
              src={station.chairs.src}
              alt={station.chairs.alt}
              width="900"
              height="675"
              draggable={false}
              className="absolute select-none rounded-[20px] object-cover"
              style={{
                left: geo.chairs.x,
                top: geo.chairs.y,
                width: geo.chairs.w,
                height: geo.chairs.w / 0.75,
                objectPosition: CHAIRS_FOCUS,
                opacity: chairsOpacity,
                visibility: chairsVis,
              }}
            />
          )}

          {geo &&
            [
              [geo.card, station.caption],
              [geo.chairs, station.chairs.caption],
            ].map(([c, text]) => (
              <motion.p
                key={text}
                className={`absolute ${captionClass}`}
                style={{ left: c.x, top: c.y + c.w / 0.75, width: c.w, opacity: captionOpacity, visibility: captionVis }}
              >
                {text}
              </motion.p>
            ))}

          {/* A camera's found-it frame around the code. */}
          {geo && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2"
              style={{
                width: QR.size * geo.qr + 36,
                height: QR.size * geo.qr + 36,
                marginLeft: -(QR.size * geo.qr + 36) / 2,
                marginTop: -(QR.size * geo.qr + 36) / 2,
                opacity: scanOpacity,
                scale: scanScale,
              }}
            >
              {['left-0 top-0 border-l-4 border-t-4 rounded-tl-2xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-2xl', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-2xl', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-2xl'].map((c) => (
                <span key={c} className={`absolute h-10 w-10 border-[#f2c230] ${c}`} />
              ))}
            </motion.div>
          )}

          {/* The words. On narrow screens both sets share one slot above the picture. */}
          <div ref={slotRef} className={`${textBox} ${wide ? '' : 'grid [&>*]:[grid-area:1/1]'}`}>
            <motion.div style={{ opacity: stationOpacity, y: stationY, visibility: stationVis }}>
              <StationText id="station-heading" />
            </motion.div>
            <motion.div style={{ opacity: demoOpacity, y: demoY, visibility: demoVis }} className={wide ? 'absolute' : ''}>
              <DemoText />
            </motion.div>
          </div>

          {/* The phone the code opens. */}
          {geo && (
            <motion.div
              className="absolute"
              style={{ left: geo.phone.x, top: geo.phone.y, y: phoneY, rotateX: phoneRotate, scale: phoneScale, originY: 1 }}
            >
              <PhoneFrame width={geo.phone.w}>
                <MenuScreen interactive={live} />
              </PhoneFrame>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Station() {
  return useReducedMotion() ? <StillStation /> : <MovingStation />
}
