import Nav from './home/Nav'
import Hero from './home/Hero'
import Education from './home/Education'
import Experience from './home/Experience'
import Projects from './home/Projects'
import Skills from './home/Skills'
import Certifications from './home/Certifications'
import Footer from './home/Footer'

// Sections follow the resume's order. Site-only extras (certifications) come last.
export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-full bg-ink px-5 py-3 font-medium text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
      >
        Skip to content
      </a>
      <Nav />
      <Hero />
      <main id="main">
        <Education />
        <Experience />
        <Projects />
        <Skills />
        <Certifications />
      </main>
      <Footer />
    </>
  )
}
