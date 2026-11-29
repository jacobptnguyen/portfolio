import StickyScroll from './StickyScroll'
import { ToolLogo } from './logos'
import { stack } from './content'

const tints = { react: '#e2f4fa', supabase: '#e2f7ec', auth: '#e8f1ec', vercel: '#eaeef2' }

export default function Stack() {
  const items = stack.items.map((item) => ({
    key: item.id,
    title: item.name,
    description: item.text,
    tint: tints[item.id],
    visual: (
      <ToolLogo
        id={item.id}
        size={item.id === 'supabase' || item.id === 'auth' ? 'h-24 w-24' : 'h-20 w-20'}
        badge="h-10 w-10 p-2"
      />
    ),
    icon: <ToolLogo id={item.id} size="h-8 w-8" badge="h-5 w-5 p-[3px]" />,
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
