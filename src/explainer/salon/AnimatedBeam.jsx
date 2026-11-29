import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

// A curved line from one element to another inside a shared container, with a
// short pulse of light that keeps running down it. The path is measured from the live
// layout and re-measured whenever the container resizes.
//
// fromY / toY pick the anchor height on each element (0 = top edge, 1 = bottom).
// progress is an optional motion value (0 to 1) that draws the line in.
// pulse turns the moving light on or off.
export default function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  fromY = 0.5,
  toY = 0.5,
  progress,
  pulse = true,
  duration = 2.6,
  delay = 0,
  repeatDelay = 0.8,
  pathColor = '#d3dce3',
  pathWidth = 2,
  pulseColor = '#0e1419',
}) {
  const [geo, setGeo] = useState(null)

  useEffect(() => {
    const measure = () => {
      const box = containerRef.current?.getBoundingClientRect()
      const a = fromRef.current?.getBoundingClientRect()
      const b = toRef.current?.getBoundingClientRect()
      if (!box || !a || !b) return
      const sx = a.left - box.left + a.width / 2
      const sy = a.top - box.top + a.height * fromY
      const ex = b.left - box.left + b.width / 2
      const ey = b.top - box.top + b.height * toY
      // Vertical S-curve: leaves straight down, arrives straight down.
      const k = (ey - sy) / 2
      setGeo({
        w: box.width,
        h: box.height,
        sy,
        ey,
        d: `M ${sx},${sy} C ${sx},${sy + k} ${ex},${ey - k} ${ex},${ey}`,
      })
    }
    const ro = new ResizeObserver(measure)
    if (containerRef.current) ro.observe(containerRef.current)
    measure()
    return () => ro.disconnect()
  }, [containerRef, fromRef, toRef, fromY, toY])

  if (!geo) return null
  const drawn = progress ? { pathLength: progress } : undefined
  // The pulse is a short dash that travels the line, then rests before the next run
  // (the rest is the last quarter of each run, set in explainer.css).
  // pathLength="1" measures the dash as a fraction of the line, whatever its real length.
  const run = duration + repeatDelay

  return (
    <svg
      aria-hidden="true"
      fill="none"
      width={geo.w}
      height={geo.h}
      viewBox={`0 0 ${geo.w} ${geo.h}`}
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
    >
      <motion.path d={geo.d} stroke={pathColor} strokeWidth={pathWidth} strokeLinecap="round" style={drawn} />
      {pulse && (
        <path
          d={geo.d}
          pathLength="1"
          stroke={pulseColor}
          strokeWidth={pathWidth + 1}
          strokeLinecap="round"
          className="beam-pulse"
          style={{ animationDuration: `${run}s`, animationDelay: `${delay}s` }}
        />
      )}
    </svg>
  )
}
