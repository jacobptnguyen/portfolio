import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight } from '@phosphor-icons/react'
import { experience } from '../content'
import PanelRow from './PanelRow'
import { useMedia } from './motion'
import { Bullets, Section, TechStack, panel, textLink } from './ui'

// The timeline fill's leading edge and each dot both key off this line on the screen.
const LINE = '70%'

function Dot({ reduce }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${LINE}`, 'start 62%'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="absolute left-0 top-4 grid size-4 place-items-center rounded-full border-2 border-hair bg-bg md:left-1 md:size-5"
    >
      <motion.span style={{ scale: reduce ? 1 : scale }} className="size-2 rounded-full bg-accent md:size-2.5" />
    </span>
  )
}

const roleCard = (job) => (
  <div className={panel}>
    <div className="flex items-start gap-4 p-5 md:p-6">
      <img src={job.logo} alt="" width="320" height="320" className="size-12 shrink-0 rounded-xl border border-hair bg-white md:size-14" />
      <div className="min-w-0">
        <h3 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">{job.role}</h3>
        <p data-single-line className="mt-1 text-sm font-medium tracking-tight text-body min-[390px]:text-base min-[390px]:tracking-normal lg:text-sm xl:text-base">{job.company}</p>
        <p data-single-line className="mt-3 text-sm text-muted">{job.dates}</p>
        <p data-single-line className="text-sm text-muted">{job.location}</p>
      </div>
    </div>
  </div>
)

const workCard = (job) => (
  <div className={panel}>
    <div className="p-5 md:p-6">
      <Bullets items={job.bullets} />
      {job.stack && <TechStack name={job.company} items={job.stack} className="mt-6" />}
      {job.link && (
        <a href={job.link.href} className={`mt-5 inline-flex items-center gap-1 text-[15px] ${textLink}`}>
          {job.link.label}
          <ArrowUpRight aria-hidden="true" weight="bold" className="size-3.5" />
        </a>
      )}
      {job.image && (
        <figure className="mt-6 max-w-lg">
          <img src={job.image.src} alt={job.image.alt} width="1487" height="1127" className="w-full rounded-lg border border-hair" />
          <figcaption className="mt-2 text-sm text-muted">{job.image.caption}</figcaption>
        </figure>
      )}
    </div>
  </div>
)

// One role: a small card for who and when, a wide card for the work, both turned inward.
function Role({ job, angled, reduce }) {
  return (
    <li className="relative pl-10 md:pl-14">
      <Dot reduce={reduce} />
      <PanelRow
        angled={angled}
        className="grid items-start gap-5 lg:grid-cols-[1fr_1.9fr] lg:gap-6"
        items={[
          { key: 'role', turn: 1, node: roleCard(job) },
          { key: 'work', turn: -1, node: workCard(job) },
        ]}
      />
    </li>
  )
}

export default function Experience() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const wide = useMedia('(min-width: 1024px)')
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${LINE}`, `end ${LINE}`] })

  return (
    <Section id="experience" title="Experience">
      <div ref={ref} className="relative">
        <div aria-hidden="true" className="absolute bottom-0 left-[7px] top-4 w-0.5 rounded-full bg-hair md:left-[13px]" />
        <motion.div
          aria-hidden="true"
          style={{ scaleY: reduce ? 1 : scrollYProgress }}
          className="absolute bottom-0 left-[7px] top-4 w-0.5 origin-top rounded-full bg-accent md:left-[13px]"
        />
        <ol className="space-y-12 md:space-y-16">
          {experience.map((job) => (
            <Role key={`${job.company}-${job.role}`} job={job} angled={wide && !reduce} reduce={reduce} />
          ))}
        </ol>
      </div>
    </Section>
  )
}
