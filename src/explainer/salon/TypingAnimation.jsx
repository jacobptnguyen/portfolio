import { useEffect, useRef, useState } from 'react'

// Types one string a character at a time once `start` turns true, then calls
// onComplete once. Restart it by changing its key. A thin blinking caret
// follows the text while it types.
export default function TypingAnimation({ text, start, speed = 75, delay = 0, onComplete, className = '' }) {
  const chars = Array.from(text)
  const [count, setCount] = useState(0)
  const done = count >= chars.length
  const finished = useRef(false)
  const complete = useRef(onComplete)
  complete.current = onComplete

  useEffect(() => {
    if (!start) return
    if (done) {
      if (!finished.current) {
        finished.current = true
        complete.current?.()
      }
      return
    }
    // A little jitter per key reads as a person typing, not a metronome.
    const wait = count === 0 ? delay : speed * (0.6 + Math.random() * 0.8)
    const t = setTimeout(() => setCount((c) => c + 1), wait)
    return () => clearTimeout(t)
  }, [start, count, done, delay, speed])

  return (
    <span className={className}>
      {chars.slice(0, count).join('')}
      {start && !done && <span className="caret" style={{ width: 2, marginLeft: 1 }} />}
    </span>
  )
}
