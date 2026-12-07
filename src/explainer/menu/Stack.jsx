import { FileCode, MagnifyingGlassPlus } from '@phosphor-icons/react'
import StickyScroll from '../salon/StickyScroll'
import { ToolLogo } from '../salon/logos'
import { stack } from './content'

// Scene 7, laid out like the calendar page's tools section. Two of the tools have no brand
// mark, so they get a plain icon in the same spot.
const tints = { react: '#e2f4fa', zoom: '#f6ecef', list: '#eef0e6', vercel: '#eaeef2' }
const Icon = { zoom: MagnifyingGlassPlus, list: FileCode }

function Visual({ id, size }) {
  const Glyph = Icon[id]
  return Glyph ? <Glyph aria-hidden="true" weight="duotone" className={`${size} text-ink`} /> : <ToolLogo id={id} size={size} />
}

export default function Stack() {
  const items = stack.items.map((item) => ({
    key: item.id,
    title: item.name,
    description: item.text,
    tint: tints[item.id],
    visual: <Visual id={item.id} size={item.id === 'react' || item.id === 'vercel' ? 'h-20 w-20' : 'h-24 w-24'} />,
    icon: <Visual id={item.id} size="h-8 w-8" />,
  }))

  return (
    <section id="stack" aria-labelledby="stack-heading" className="overflow-x-clip px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <h2
          id="stack-heading"
          className="max-w-2xl text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-ink"
        >
          {stack.heading}
        </h2>
        <div className="mt-10 lg:mt-6">
          <StickyScroll items={items} />
        </div>
      </div>
    </section>
  )
}
