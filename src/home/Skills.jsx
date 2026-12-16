import {
  siArduino,
  siClaude,
  siEspressif,
  siExpress,
  siFlask,
  siGit,
  siGithub,
  siGoogleappsscript,
  siHtml5,
  siJavascript,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siNumpy,
  siOllama,
  siPandas,
  siPostgresql,
  siPython,
  siReact,
  siReactrouter,
  siSanity,
  siScikitlearn,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
} from 'simple-icons'
import { skills } from '../content'
import { Reveal } from './motion'
import { Section, Tag } from './ui'

const logos = {
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  Python: siPython,
  'HTML/CSS': siHtml5,
  React: siReact,
  'React Router': siReactrouter,
  'Next.js': siNextdotjs,
  'Tailwind CSS': siTailwindcss,
  Vite: siVite,
  'Node.js': siNodedotjs,
  Express: siExpress,
  Flask: siFlask,
  PostgreSQL: siPostgresql,
  Supabase: siSupabase,
  MongoDB: siMongodb,
  'Claude API': siClaude,
  Ollama: siOllama,
  'scikit-learn': siScikitlearn,
  pandas: siPandas,
  NumPy: siNumpy,
  Git: siGit,
  GitHub: siGithub,
  Vercel: siVercel,
  'Google Apps Script': siGoogleappsscript,
  Arduino: siArduino,
  ESP32: siEspressif,
  'Sanity CMS': siSanity,
}

export default function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map(({ group, items }) => (
          <div key={group}>
            <h3 className="mb-3 text-sm font-medium text-muted">{group}</h3>
            <ul className="flex flex-wrap gap-2">
              {items.map((name, i) => (
                <Reveal as="li" i={i} key={name}>
                  <Tag className="px-3 py-1.5 text-sm text-ink transition-transform duration-150 hover:-translate-y-0.5">
                    {logos[name] && (
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
                        <path d={logos[name].path} />
                      </svg>
                    )}
                    {name}
                  </Tag>
                </Reveal>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
