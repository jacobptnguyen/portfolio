// Small shared pieces: buttons, tags, and section shells.

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.97]'
const size = 'h-11 px-5 text-[15px]'
const primary = 'bg-accent text-on-accent hover:bg-accent/90'

export const buttonPrimary = `${base} ${size} ${primary}`
export const buttonPrimarySmall = `${base} h-10 px-4 text-sm ${primary}`
export const buttonSecondary = `${base} ${size} border border-hair bg-surface text-ink hover:border-ink/30`

export const textLink =
  'font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent'

export function Tag({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-chip px-2.5 py-1 text-[13px] leading-none text-body ${className}`}>
      {children}
    </span>
  )
}

export function TechStack({ name, items, className = '' }) {
  return (
    <ul aria-label={`${name} tech stack`} className={`-mb-2 [text-wrap:balance] ${className}`}>
      {items.map((t) => (
        <li key={t} className="mb-2 mr-2 inline-block">
          <Tag>{t}</Tag>
        </li>
      ))}
    </ul>
  )
}

export function Section({ id, title, children, className = '' }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20 ${className}`}>
      <h2 id={`${id}-title`} className="mb-10 text-3xl font-semibold tracking-tight text-ink md:mb-14 md:text-4xl">
        {title}
      </h2>
      {children}
    </section>
  )
}

// Metrics in copy are wrapped in **double asterisks** and render bold.
export function rich(text) {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="whitespace-nowrap font-semibold text-ink">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

export function Bullets({ items, className = '' }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map((b) => (
        <li key={b} className="relative pl-4 text-base font-[450] leading-[1.7] text-body before:absolute before:left-0 before:top-[0.75em] before:h-1 before:w-1 before:rounded-full before:bg-muted">
          {rich(b)}
        </li>
      ))}
    </ul>
  )
}

export const panel =
  'overflow-hidden rounded-2xl border border-hair bg-surface shadow-[0_30px_60px_-34px_rgb(var(--shadow)/0.45)]'

export function PanelHeader({ Icon, children }) {
  return (
    <div className="flex items-center gap-2 border-b border-hair px-5 py-3 text-sm font-medium text-muted">
      <Icon aria-hidden="true" className="size-4" />
      {children}
    </div>
  )
}
