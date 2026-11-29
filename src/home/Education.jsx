import { education } from '../content'
import { Reveal } from './motion'
import { Section, Tag, panel } from './ui'

export default function Education() {
  return (
    <Section id="education" title="Education">
      <Reveal className={`${panel} flex items-start gap-4 p-5 md:gap-5 md:p-8`}>
        <img src="/images/logos/ucdavis.png" alt="" width="320" height="320" className="size-12 shrink-0 rounded-xl border border-hair md:size-14" />
        <div className="min-w-0">
          <h3 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">{education.degree}</h3>
          <p className="mt-1 font-medium text-body">{education.school}</p>
          <p className="mt-3 text-sm text-muted">
            GPA <strong className="font-semibold text-ink">{education.gpa}</strong> · {education.graduated}
          </p>
          <h4 className="mb-3 mt-6 text-sm font-medium text-muted">Relevant coursework</h4>
          <ul className="flex flex-wrap gap-2">
            {education.coursework.map((c) => (
              <li key={c}>
                <Tag className="px-3 py-1.5 text-sm">{c}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  )
}
