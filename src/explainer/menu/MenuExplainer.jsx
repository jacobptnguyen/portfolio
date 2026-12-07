import { useEffect } from 'react'
import ScrollProgress from '../salon/ScrollProgress'
import '../salon/explainer.css'
import ScrollMorph from './ScrollMorph'
import Station from './Station'
import Detour from './Detour'
import Parts from './Parts'
import LoadFlow from './LoadFlow'
import Stack from './Stack'
import { DEMO_URL, GITHUB_URL } from './content'
import Nav from '../../home/Nav'
import Footer from '../../home/Footer'

export default function MenuExplainer() {
  useEffect(() => {
    document.title = 'How Salon Menu Works | Jacob Nguyen'
  }, [])

  return (
    <div className="explainer-page min-h-screen bg-bg text-body">
      <ScrollProgress />
      <Nav home="/" links={[{ label: 'GitHub', href: GITHUB_URL }]} action={{ label: 'Demo', href: DEMO_URL }} />
      <main>
        <ScrollMorph />
        <Station />
        <Detour />
        <Parts />
        <LoadFlow />
        <Stack />
      </main>
      <Footer />
    </div>
  )
}
