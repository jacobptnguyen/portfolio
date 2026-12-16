import { readFileSync } from 'node:fs'
import { experience } from '../src/content.js'

const file = process.argv[2] ?? 'resume/resume.tex'
const tex = readFileSync(file, 'utf8')
const problems = []

const section = (name) => tex.split(`\\section{${name}}`)[1]?.split('\\section{')[0] ?? ''

const jobs = [...section('Experience').matchAll(/\\resumeSubheading\s*\{([^}]*)\}\s*\{[^}]*\}\s*\{([^}]*)\}/g)]
if (!jobs.length) problems.push('No Experience entries found. Don\'t rename \\section{Experience} or \\resumeSubheading. Update scripts/lint-resume.mjs with them instead.')
for (const [, top, below] of jobs) {
  if (experience.some((job) => job.role === top && job.company === below)) continue
  const job = experience.find(({ role, company }) => [role, company].includes(top) || [role, company].includes(below))
  problems.push(
    job
      ? `Don't write "${top}" above "${below}". Put the job title "${job.role}" on the bold top line and the company "${job.company}" below it instead.`
      : `Don't list "${top}" at "${below}" only on the resume. Add it to experience in src/content.js with the same title and company instead.`,
  )
}

const projects = [...section('Projects').matchAll(/\\resumeProjectHeading\s*\{(.*)\}\{\}/g)]
if (!projects.length) problems.push('No Projects entries found. Don\'t rename \\section{Projects} or \\resumeProjectHeading. Update scripts/lint-resume.mjs with them instead.')
for (const [, heading] of projects) {
  if (/^\\textbf\{[^}]*\} \$\|\$ [^\\$]+ \$\|\$ \\href\{/.test(heading)) continue
  problems.push(`Don't restyle the project heading "${heading.slice(0, 60)}...". Write it as \\textbf{Name} $|$ plain tech list $|$ \\href{url}{label} instead.`)
}

if (problems.length) {
  console.error(problems.map((p) => `[resume] ${p}`).join('\n'))
  process.exit(1)
}
console.log('Resume headings OK.')
