import { useCallback, useContext } from 'react'
import { motion, useTransform } from 'framer-motion'
import ContainerScroll from './ContainerScroll'
import MiniMonth from './MiniMonth'
import { ReadingLayer, ReadingRest, ReadingText, allTyped, useTypingFrom } from './TimeReading'
import { HANDOFF, HandoffContext, useMedia } from './handoff'
import { demo, DEMO_URL } from './content'

// Scene 2, and with motion also scene 3, on one pinned screen: the camera zooms into
// a close-up of today's cell, the card opens and fills as you scroll, and the words
// beside it change in place. Where the diagram fits, it ends on scene 4's first frame.
export default function IntoDemo() {
  const handoff = useContext(HandoffContext)
  const toSaving = useMedia(HANDOFF)
  // Depends only on the setter, which never changes, so reporting can't loop.
  const set = handoff?.set
  const onLanded = useCallback((target) => set?.({ target }), [set])
  return (
    <section id="demo" aria-labelledby="demo-heading" className="relative overflow-x-clip">
      <ContainerScroll
        screen={(reveal, todayRef) => <Screen reveal={reveal} todayRef={todayRef} />}
        still={<Copy />}
        intro={<Copy />}
        words={({ p, t }) => <Words p={p} t={t} toSaving={toSaving} />}
        layer={({ p, t, wide, target }) => <Layer p={p} t={t} wide={wide} target={target} toSaving={toSaving && wide} />}
        rest={({ p, t }) => <Rest p={p} t={t} />}
        onLanded={onLanded}
      />
    </section>
  )
}

// One block of words per scene, stacked in the same spot. Each fades in as the one
// before fades out. A hidden block is also made unreachable, so its links can't be
// tabbed to while it can't be seen.
function Block({ show, children }) {
  const y = useTransform(show, [0, 1], [10, 0])
  const visibility = useTransform(show, (v) => (v < 0.02 ? 'hidden' : 'visible'))
  return (
    <motion.div className="[grid-area:1/1]" style={{ opacity: show, y, visibility }}>
      {children}
    </motion.div>
  )
}

function Words({ p, t, toSaving }) {
  const typing = useTypingFrom(useTransform(p, t.typing, [0, 1]))
  const out2 = useTransform(p, t.toReading, [1, 0])
  const in3 = useTransform(p, t.toReading, [0, 1])
  const out3 = useTransform(p, t.toSaving, [1, 0])
  // Where scene 4 continues on this screen, scene 3's words fade out before the day
  // shrinks into the diagram, whose own heading takes over.
  const show3 = useTransform([in3, out3], ([a, b]) => (toSaving ? Math.min(a, b) : a))
  return (
    <div className="grid items-start">
      <Block show={out2}>
        <Copy />
      </Block>
      <Block show={show3}>
        <ReadingText done={allTyped(typing)} />
      </Block>
    </div>
  )
}

function Layer({ p, t, wide, target, toSaving }) {
  const typing = useTypingFrom(useTransform(p, t.typing, [0, 1]))
  const appear = useTransform(p, t.appear, [0, 1])
  // Before scene 4 the rest of the month fades away, leaving the card on plain ground.
  const clear = useTransform(p, (v) =>
    toSaving ? Math.min(1, Math.max(0, (v - t.clear[0]) / (t.clear[1] - t.clear[0]))) : 0,
  )
  return <ReadingLayer appear={appear} clear={clear} typing={typing} wide={wide} target={target} />
}

function Rest({ p, t }) {
  const typing = useTypingFrom(useTransform(p, t.typing, [0, 1]))
  return <ReadingRest done={allTyped(typing)} />
}

// The rebuilt calendar fades in over the one on the photo's screen. Today's cell then
// picks up the accent ring that marks it for the zoom.
function Screen({ reveal, todayRef }) {
  const opacity = useTransform(reveal, [0, 0.6], [0, 1])
  const ringIn = useTransform(reveal, [0.72, 1], [0, 1])
  const ringScale = useTransform(reveal, [0.72, 1], [1.3, 1])
  return (
    <motion.div className="h-full w-full" style={{ opacity }}>
      <MiniMonth todayRef={todayRef} ringStyle={{ opacity: ringIn, scale: ringScale }} />
    </motion.div>
  )
}

function Copy() {
  return (
    <div className="max-w-md">
      <h2
        id="demo-heading"
        className="text-balance text-[clamp(2.1rem,3.6vw,3.25rem)] font-bold leading-[1.04] tracking-[-0.035em] text-ink"
      >
        {demo.heading}
      </h2>
      <p className="mt-5 max-w-[38ch] text-lede text-body">{demo.body}</p>
      <a
        href={DEMO_URL}
        target="_blank"
        rel="noreferrer"
        className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-on-accent transition-[transform,background-color] duration-200 hover:bg-ink active:scale-[0.98]"
      >
        {demo.cta}
        <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          &#8599;
        </span>
      </a>
    </div>
  )
}
