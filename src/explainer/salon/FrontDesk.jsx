import { motion, useTransform } from 'framer-motion'
import { photo } from './content'

// Scene 2 opens on a photo of the front desk, and the rebuilt calendar is laid over the
// calendar on its screen. Everything is in % of the photo, and the shear below is a
// unitless matrix, so the overlay stays on the screen at any width (the zoom changes
// the width every frame). The box lines the rebuilt grid up with the grid in the photo,
// and the clip follows his shoulder, both measured off the photo's pixels.
const BOX = { left: '53.97%', top: '42.28%', width: '32.17%', height: '25.19%' }
// The screen's angle in the photo, as matrix(a, b, c, d) around the box's top left.
const FIT = [0.99956, -0.0297, 0.01, 1]
// What of the box shows on the photo: above the taskbar and right of his shoulder.
// Each point has a partner in CLIP_FULL, so one can turn smoothly into the other.
const CLIP_FIT =
  'polygon(0% 0%, 100% 0%, 100% 84%, 9.7% 80.6%, 8.8% 73.3%, 7.8% 65.8%, 6.8% 58.3%, 5.5% 50.8%, 4.3% 43.3%, 2.6% 35.8%, 1.1% 28.2%, 0% 22%)'
const CLIP_FULL =
  'polygon(0% 0%, 100% 0%, 100% 100%, 9.7% 100%, 8.8% 100%, 7.8% 100%, 6.8% 100%, 5.5% 100%, 4.3% 100%, 2.6% 100%, 1.1% 100%, 0% 100%)'

const clamp = (v) => Math.min(1, Math.max(0, v))

// fade is a 0 to 1 motion value: 0 shows the photo with the overlay fitted to its
// screen, 1 has the photo gone and the overlay squared up and whole, a plain calendar.
// children is what goes on the screen. Leave it out to show the photo as taken.
export default function FrontDesk({ fade, children }) {
  return (
    <div className="relative aspect-[3/2]">
      <Picture fade={fade} />
      {children && <Overlay fade={fade}>{children}</Overlay>}
    </div>
  )
}

function Picture({ fade }) {
  const opacity = useTransform(fade, [0, 1], [1, 0])
  const visibility = useTransform(fade, (v) => (v > 0.99 ? 'hidden' : 'visible'))
  return (
    <motion.img
      src={photo.src}
      alt={photo.alt}
      width={2400}
      height={1600}
      decoding="async"
      draggable={false}
      className="absolute inset-0 h-full w-full select-none rounded-[14px] object-cover shadow-[0_30px_60px_-20px_rgba(14,20,25,0.45)]"
      style={{ opacity, visibility }}
    />
  )
}

function Overlay({ fade, children }) {
  const transform = useTransform(fade, (v) => {
    const k = 1 - clamp(v)
    return `matrix(${1 + (FIT[0] - 1) * k}, ${FIT[1] * k}, ${FIT[2] * k}, ${1 + (FIT[3] - 1) * k}, 0, 0)`
  })
  const clipPath = useTransform(fade, [0, 1], [CLIP_FIT, CLIP_FULL])
  return (
    <motion.div className="absolute origin-top-left overflow-hidden" style={{ ...BOX, transform, clipPath }}>
      {children}
    </motion.div>
  )
}

export function Caption({ style }) {
  return (
    <motion.p className="mt-3 max-w-[60ch] text-micro text-muted" style={style}>
      {photo.caption}
    </motion.p>
  )
}
