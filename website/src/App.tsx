import { usePageMotion } from './motion'
import Courses from './sections/Courses'
import Download from './sections/Download'
import Faq from './sections/Faq'
import Features from './sections/Features'
import Footer from './sections/Footer'
import Hero from './sections/Hero'
import HowItWorks from './sections/HowItWorks'
import Navbar from './sections/Navbar'
import Problem from './sections/Problem'
import TryRound from './sections/TryRound'
import UnderTheHood from './sections/UnderTheHood'

export default function App() {
  usePageMotion()

  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Problem />
        <HowItWorks />
        <Features />
        <Courses />
        <TryRound />
        <UnderTheHood />
        <Faq />
        <Download />
      </main>
      <Footer />
    </>
  )
}
