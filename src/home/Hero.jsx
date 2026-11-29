import { hero, profile } from '../content'
import { Tilt } from './motion'
import { buttonPrimary, buttonSecondary } from './ui'

export default function Hero() {
  return (
    <header
      id="top"
      className="fade-in mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-28 sm:px-6 md:grid-cols-[1.3fr_0.7fr] md:gap-16 md:pb-20 md:pt-40"
    >
      <div className="order-2 md:order-1">
        <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
          {hero.lead}
          {hero.highlight}
          {hero.tail}
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-body">{hero.sub}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="#experience" className={buttonSecondary}>
            View work
          </a>
          <a href={profile.resume} className={buttonPrimary}>
            Resume
          </a>
        </div>
      </div>
      <Tilt className="order-1 w-36 sm:w-44 md:order-2 md:w-full md:max-w-sm md:justify-self-end" max={8}>
        <img
          src={profile.photo.src}
          alt={profile.photo.alt}
          width="600"
          height="600"
          className="aspect-square w-full rounded-full border border-hair object-cover shadow-[0_30px_60px_-35px_rgb(var(--shadow)/0.55)]"
        />
      </Tilt>
    </header>
  )
}
