import { ArrowRight, Check, Smartphone } from 'lucide-react'
import home from '../assets/screens/home.webp'
import quiz from '../assets/screens/quiz.webp'
import { Button, Container, Phone } from '../components/ui'
import { totals } from '../data/courses'

const stats = [
  { value: totals.languages, label: 'languages' },
  { value: totals.lessons, label: 'lessons' },
  { value: totals.quizQuestions, label: 'quiz questions' },
  { value: totals.codingExercises, label: 'coding exercises' },
]

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* soft brand glow */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_75%_30%,var(--color-brand-100),transparent_70%),radial-gradient(40%_40%_at_10%_10%,var(--color-brand-50),transparent_70%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      <Container className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm font-medium text-brand-800 ring-1 ring-brand-200 backdrop-blur">
            <Smartphone className="size-4" aria-hidden /> Coding practice for Android
          </p>

          <h1 className="mt-6 text-[2.6rem]/[1.08] font-extrabold tracking-tight sm:text-6xl/[1.05]">
            Learn to code in minutes, <span className="text-brand-600">not hours.</span>
          </h1>

          <p className="mt-6 text-lg/8 text-slate-600 sm:text-xl/8">
            PlayNCode turns programming into short daily rounds. Read a bite-sized lesson,
            answer a timed quiz, then fix real code that runs instantly — right on your phone.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href="#download">
              Get the app <ArrowRight className="size-4" aria-hidden />
            </Button>
            <Button href="#how-it-works" variant="secondary">See how it works</Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            {['No laptop needed', 'No setup or installs', 'Feedback in seconds'].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand-600" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual: two real screens */}
        <div className="relative mx-auto h-[470px] w-full max-w-[460px] sm:h-[600px]">
          <Phone src={home} alt="PlayNCode home screen with the daily Quick Round and course categories"
            className="absolute top-0 left-0 w-[58%] -rotate-[4deg]" priority />
          <Phone src={quiz} alt="A quiz question answered correctly, with green feedback"
            className="absolute top-16 right-0 w-[58%] rotate-[3deg] sm:top-20" priority />

          <div className="absolute bottom-0 left-[4%] animate-float rounded-2xl bg-white/95 px-4 py-3 shadow-card ring-1 ring-slate-200/80 backdrop-blur sm:bottom-12">
            <p className="text-xs font-medium text-slate-500">Terminal output</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-brand-700">Hello, Python!</p>
          </div>
        </div>
      </Container>

      <Container className="mt-20 sm:mt-24">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200/70 ring-1 ring-slate-200/70 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white/90 px-6 py-6 text-center backdrop-blur">
              <dd className="block font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{s.value}</dd>
              <dt className="mt-1 text-sm text-slate-500">{s.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
