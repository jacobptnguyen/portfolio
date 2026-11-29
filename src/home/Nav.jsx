import { useState } from 'react'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { GithubLogo, LinkedinLogo } from '@phosphor-icons/react'
import { profile } from '../content'
import { buttonPrimarySmall } from './ui'

const sections = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]
const resume = { label: 'Resume', href: profile.resume }
const profiles = [
  { label: 'GitHub', href: profile.github, Icon: GithubLogo },
  { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedinLogo },
]

// Links off the site open in a new tab.
const away = (href) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})

// The bar's three looks: full width at the very top, a floating capsule once the
// page has scrolled, and a slimmer capsule while scrolling down.
const capsule =
  'mt-3 border-hair bg-bg/80 shadow-[0_14px_40px_-24px_rgb(var(--shadow)/0.45)] backdrop-blur-md backdrop-saturate-150'
const shell = {
  top: 'h-[68px] max-w-6xl border-transparent',
  float: `h-[58px] max-w-[880px] ${capsule}`,
  slim: `h-[52px] max-w-[760px] ${capsule}`,
}

const link =
  'relative whitespace-nowrap text-sm font-medium text-muted transition-colors hover:text-ink aria-[current=location]:text-ink ' +
  'after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform after:duration-200 ' +
  'hover:after:scale-x-100 aria-[current=location]:after:scale-x-100 motion-reduce:after:transition-none'

// The home page passes nothing. Explainer pages link the name home and pass their own
// links (the project's GitHub) and button (the demo).
export default function Nav({ home = '#top', links = sections, action = resume }) {
  const { scrollY } = useScroll()
  const [look, setLook] = useState('top')
  const [active, setActive] = useState('')

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? y
    if (y < 8) setLook('top')
    else if (y > prev + 4) setLook('slim')
    else if (y < prev - 4) setLook('float')

    // The current section is the last one whose top has risen above 40% of the screen.
    const line = window.innerHeight * 0.4
    const passed = links.filter(({ href }) => {
      const el = href.startsWith('#') && document.querySelector(href)
      return el && el.getBoundingClientRect().top < line
    })
    setActive(passed.at(-1)?.href ?? '')
  })

  return (
    <nav aria-label="Primary" className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 font-sans">
      <div
        className={`pointer-events-auto flex w-full items-center justify-between gap-4 rounded-full sm:gap-6 border pl-5 pr-2.5 transition-[max-width,height,margin,background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${shell[look]}`}
      >
        <a href={home} className="whitespace-nowrap text-lg font-semibold tracking-tight text-ink">
          {profile.name}
        </a>
        {/* The home page's three section links only fit from md up. A lone link fits from 360px. */}
        <div className={`hidden gap-6 ${links.length > 1 ? 'md:flex' : 'min-[360px]:flex'}`}>
          {links.map((l) => (
            <a key={l.href} href={l.href} {...away(l.href)} aria-current={active === l.href ? 'location' : undefined} className={link}>
              {l.label}
              {away(l.href).target && <span aria-hidden="true"> &#8599;</span>}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {/* Profile icons are home-page only: explainers already link the project's GitHub.
              Below 360px they don't fit beside the name and button; the footer has them. */}
          {links === sections &&
            profiles.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                {...away(href)}
                aria-label={label}
                className="hidden size-10 place-items-center min-[360px]:grid rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <Icon aria-hidden="true" weight="fill" className="size-5" />
              </a>
            ))}
          <a href={action.href} {...away(action.href)} className={`${buttonPrimarySmall} ml-1`}>
            {action.label}
            {away(action.href).target && <span aria-hidden="true">&#8599;</span>}
          </a>
        </div>
      </div>
    </nav>
  )
}
