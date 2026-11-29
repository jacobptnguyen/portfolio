import { ArrowUpRight } from '@phosphor-icons/react'
import { certifications } from '../content'
import { Reveal, Tilt } from './motion'
import { Section } from './ui'

export default function Certifications() {
  return (
    <Section id="certifications" title="Certifications">
      <ul className="grid gap-5 sm:grid-cols-3">
        {certifications.map((c, i) => (
          <Reveal as="li" i={i} key={c.name}>
            <a
              href={c.href}
              className="group flex h-full flex-col items-center rounded-2xl border border-hair bg-surface p-6 text-center transition-colors hover:border-ink/25 md:p-8"
            >
              <Tilt max={12} className="size-32 rounded-full">
                <img src={c.badge} alt="" width="256" height="256" loading="lazy" className="size-32" />
              </Tilt>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">{c.name}</h3>
              <p className="mt-1 text-sm text-muted">{c.issued}</p>
              <p className="text-sm text-muted">{c.expires}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
                Verify on Credly
                <ArrowUpRight aria-hidden="true" weight="bold" className="size-3.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
