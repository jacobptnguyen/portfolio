import { useEffect, useMemo, useState } from 'react'
import ScrollProgress from './ScrollProgress'
import './explainer.css'
import Hook from './Hook'
import IntoDemo from './IntoDemo'
import TimeReading from './TimeReading'
import SaveFlow from './SaveFlow'
import TwoSites from './TwoSites'
import Stack from './Stack'
import NextProject from '../NextProject'
import { DEMO_URL, GITHUB_URL, next } from './content'
import { HandoffContext } from './handoff'
import Nav from '../../home/Nav'
import Footer from '../../home/Footer'

export default function SalonExplainer() {
  useEffect(() => {
    document.title = 'How Salon Calendar Works | Jacob Nguyen'
  }, [])

  // Where scene 2 leaves the card, so scene 4 can start on that frame.
  const [value, set] = useState(null)
  const handoff = useMemo(() => ({ value, set }), [value])

  return (
    <div className="explainer-page min-h-screen bg-bg text-body">
      <a
        href="#demo"
        className="sr-only rounded-lg bg-ink px-5 py-3 font-semibold text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
      >
        Skip to the app
      </a>
      <ScrollProgress />
      <Nav home="/" links={[{ label: 'GitHub', href: GITHUB_URL }]} action={{ label: 'Demo', href: DEMO_URL }} />
      <main>
        <Hook />
        <HandoffContext.Provider value={handoff}>
          <IntoDemo />
          <TimeReading />
          <SaveFlow />
        </HandoffContext.Provider>
        <TwoSites />
        <Stack />
        <NextProject {...next} />
      </main>
      <Footer />
    </div>
  )
}
