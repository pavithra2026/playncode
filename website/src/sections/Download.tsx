import { ArrowRight, Smartphone } from 'lucide-react'
import mascot from '../assets/brand/mascot-progress.webp'
import { Button, Container } from '../components/ui'
import { site } from '../config'

export default function Download() {
  return (
    <section id="download" className="py-20 sm:py-28">
      <Container>
        <div data-reveal className="relative isolate overflow-hidden rounded-[2rem] bg-brand-700 px-8 py-14 sm:px-14 sm:py-16">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_100%_0%,rgb(124_213_194/0.35),transparent_60%),radial-gradient(50%_60%_at_0%_100%,rgb(3_42_38/0.6),transparent_70%)]" />
          <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl/tight">
                Start your first round today.
              </h2>
              <p className="mt-4 max-w-lg text-lg/8 text-brand-100">
                Ten languages, 92 lessons and real code — in a few minutes a day, on the phone you already have.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button href={site.downloadUrl} variant="light" target="_blank" rel="noopener noreferrer">
                  <Smartphone className="size-4" aria-hidden /> Get it for Android <ArrowRight className="size-4" aria-hidden />
                </Button>
                <p className="text-sm text-brand-100/80">{site.minAndroid}</p>
              </div>
            </div>
            <img src={mascot} alt="" width={530} height={754} loading="lazy"
              className="mx-auto hidden w-full max-w-[220px] rounded-3xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)] md:block" />
          </div>
        </div>
      </Container>
    </section>
  )
}
