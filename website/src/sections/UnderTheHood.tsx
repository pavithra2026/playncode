import { Bot, Cpu, Database, Smartphone } from 'lucide-react'
import { Container, Section, SectionHeader } from '../components/ui'

const nodes = [
  { icon: Smartphone, title: 'Android app', body: 'Native Java app with Material components. Works on Android 7.0 and newer.' },
  { icon: Database, title: 'REST API', body: 'PHP 8 + MySQL serve accounts, lessons, quizzes and exercises as JSON.' },
  { icon: Cpu, title: 'Code runner', body: 'Learner code is compiled and run in the cloud, then compared with the expected output.' },
  { icon: Bot, title: 'AI assistant', body: 'A language model answers programming questions in plain language, with examples.' },
]

const facts = [
  { value: '69', label: 'automated API checks' },
  { value: 'bcrypt', label: 'password hashing' },
  { value: '100%', label: 'parameterised SQL' },
]

export default function UnderTheHood() {
  return (
    <Section id="technology">
      <Container>
        <SectionHeader
          eyebrow="Under the hood"
          title="Simple on the surface. Solid underneath."
          intro="A native Android client talks to a small, well-tested API, with code execution and AI help delegated to specialised services."
        />

        <div className="relative mt-16">
        <div aria-hidden className="absolute top-[34px] right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 md:block" />
        <ol className="relative grid gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
          {nodes.map(({ icon: Icon, title, body }) => (
            <li key={title} data-reveal className="relative text-center">
              <span className="relative mx-auto flex size-[68px] items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card ring-1 ring-brand-200">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mx-auto mt-2 max-w-[15rem] text-sm leading-6 text-slate-600">{body}</p>
            </li>
          ))}
        </ol>
        </div>

        <dl data-reveal className="mx-auto mt-16 grid max-w-3xl gap-px overflow-hidden rounded-2xl bg-slate-200/70 ring-1 ring-slate-200/70 sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end bg-white px-6 py-5 text-center">
              <dt className="mt-1 text-sm text-slate-500">{f.label}</dt>
              <dd className="font-display text-2xl font-bold text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  )
}
