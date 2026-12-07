import { ArrowRight } from '@phosphor-icons/react'

// The last block of an explainer. It points at the sibling project's explainer, so the
// two salon pages read as one story in either order. The picture previews where the link
// goes, so it is decorative: the link's words already name the page.
export default function NextProject({ eyebrow, text, label, href, image, className = 'px-4 pb-24 sm:px-8 sm:pb-32' }) {
  return (
    <section aria-label={eyebrow} className={className}>
      <a
        href={href}
        className="group mx-auto grid max-w-5xl overflow-hidden rounded-[20px] border border-hair bg-surface shadow-[0_24px_48px_-32px_rgba(14,20,25,0.35)] transition-colors duration-200 hover:border-ink/30 md:grid-cols-[1.15fr_1fr]"
      >
        <span className="flex flex-col justify-center p-7 sm:p-9 md:order-2">
          <span className="block text-sm font-semibold text-muted">{eyebrow}</span>
          <span className="mt-2 block text-lg leading-relaxed text-body">{text}</span>
          <span className="mt-6 inline-flex items-center gap-2 text-lg font-semibold text-ink">
            {label}
            <ArrowRight aria-hidden="true" weight="bold" className="size-5 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
          </span>
        </span>
        <span className="relative block h-56 overflow-hidden border-t border-hair bg-chip md:order-1 md:h-auto md:min-h-72 md:border-r md:border-t-0">
          <img
            src={image.src}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            style={{ objectPosition: image.position }}
          />
        </span>
      </a>
    </section>
  )
}
