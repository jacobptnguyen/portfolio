import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Angled, Reveal, Tilt, useSwing } from './motion'

/**
 * A row of cards that swings upright as it scrolls in, sits flat to read in the middle of
 * the screen, and tilts again as it leaves past the top. Each item's `turn` sets its
 * sideways turn: 1 inward from the left, -1 inward from the right, 0 straight. With `angled` off (phones, reduced motion) the cards just rise into place.
 */
export default function PanelRow({ angled, className, items }) {
  const ref = useRef(null)
  const { tilt, rotateX, scale } = useSwing(ref)
  const cards = (
    <div className={className}>
      {items.map(({ key, turn, className: itemClass = '', node }) => (
        <div key={key} className={itemClass}>
          <Angled enabled={angled} tilt={tilt} from={turn * 25}>
            <Tilt max={4}>{node}</Tilt>
          </Angled>
        </div>
      ))}
    </div>
  )

  // The ref stays on this one wrapper in both modes. Moving it to a new element when the
  // window crosses the breakpoint left the swing tracking a detached node, stuck mid-tilt.
  return (
    <div ref={ref} style={angled ? { perspective: 1400 } : undefined}>
      {angled ? <motion.div style={{ rotateX, scale }}>{cards}</motion.div> : <Reveal>{cards}</Reveal>}
    </div>
  )
}
