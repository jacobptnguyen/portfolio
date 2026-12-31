import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react'
import { agentsTitle, rootCause, salon } from '../content'
import MorphCard from './MorphCard'
import { Reveal } from './motion'
import { Bullets, Section, Tag, TechStack, buttonSecondary } from './ui'

function Shot({ p }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-hair bg-chip shadow-[0_30px_60px_-30px_rgb(var(--shadow)/0.45)]">
      <img
        src={p.image.src}
        alt={p.image.alt}
        className="aspect-[16/10] w-full object-cover object-top"
      />
    </div>
  )
}

function Links({ p }) {
  return (
    <div className="mt-7 flex flex-wrap gap-2">
      {p.demo && (
        <a href={p.demo} className={buttonSecondary}>
          {p.demoLabel ?? 'Live demo'}
          <ArrowUpRight aria-hidden="true" weight="bold" className="size-4" />
        </a>
      )}
      <a href={p.github} aria-label={`${p.name} on GitHub`} className={`${buttonSecondary} w-11 !px-0`}>
        <GithubLogo aria-hidden="true" weight="fill" className="size-5" />
      </a>
    </div>
  )
}

function Text({ p }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="text-3xl font-semibold tracking-tight text-ink">{p.name}</h3>
        {p.status && <Tag>{p.status}</Tag>}
      </div>
      <Bullets items={p.bullets} className="mt-5" />
      <Links p={p} />
    </>
  )
}

const groupTitle = 'text-xl font-semibold tracking-tight text-ink md:text-2xl'

function SalonPair() {
  return (
    <Reveal>
      <h3 className={groupTitle}>{salon.title}</h3>
      {/* The opened card holds two full bullets, so it needs more height where lines wrap more. */}
      <div className="mt-5 grid gap-10 [--card-h:700px] sm:[--card-h:600px] lg:grid-cols-2 lg:gap-8 xl:[--card-h:580px]">
        {salon.cards.map(({ id, stack, ...card }) => (
          <div key={id}>
            <MorphCard width="100%" height="var(--card-h)" {...card} />
            <TechStack name={card.title} items={stack} className="mt-4" />
          </div>
        ))}
      </div>
    </Reveal>
  )
}

function RootCause() {
  return (
    <Reveal className="mt-14 md:mt-20">
      <h3 className={groupTitle}>{agentsTitle}</h3>
      <div className="mt-5 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12 xl:gap-16">
        <div>
          <Shot p={rootCause} />
          <TechStack name={rootCause.name} items={rootCause.stack} className="mt-5" />
        </div>
        <div>
          <Text p={rootCause} />
        </div>
      </div>
    </Reveal>
  )
}

export default function Projects() {
  return (
    <Section id="projects" title="Projects">
      <SalonPair />
      <RootCause />
    </Section>
  )
}
