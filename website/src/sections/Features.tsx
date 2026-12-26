import { Bookmark, Bot, Flame, Map, Play, ShieldCheck, Zap } from 'lucide-react'
import learn from '../assets/screens/learn.webp'
import coding from '../assets/screens/coding.webp'
import { Container, Section, SectionHeader } from '../components/ui'
import { cx } from '../lib'

type Feature = { icon: typeof Zap; title: string; body: string }

const small: Feature[] = [
  { icon: Zap, title: 'Instant feedback', body: 'Every quiz answer is marked immediately, and wrong answers reveal the right one so the lesson lands.' },
  { icon: Flame, title: 'Daily streaks', body: 'A daily streak and a one-tap Quick Round make it easy to come back tomorrow.' },
  { icon: Bot, title: 'AI coding assistant', body: 'Stuck on something? Ask any programming question in the built-in chat and get an explanation with examples.' },
  { icon: Bookmark, title: 'Bookmarks', body: 'Save facts and code snippets to revisit later, searchable from your profile.' },
  { icon: ShieldCheck, title: 'Your own account', body: 'Sign up in seconds. Passwords are stored hashed, never in plain text.' },
]

function Card({ f, className }: { f: Feature; className?: string }) {
  return (
    <article data-reveal className={cx('card-lift rounded-2xl bg-white p-7 shadow-card ring-1 ring-slate-200/70', className)}>
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
        <f.icon className="size-5" aria-hidden />
      </span>
      <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
      <p className="mt-2 leading-7 text-slate-600">{f.body}</p>
    </article>
  )
}

export default function Features() {
  return (
    <Section id="features" className="bg-paper">
      <Container>
        <SectionHeader
          eyebrow="Features"
          title="Everything a beginner needs. Nothing they don't."
          intro="PlayNCode is built around short, active practice — the things that actually move a learner forward."
        />

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {/* Hero feature: real code execution */}
          <article data-reveal className="relative overflow-hidden rounded-3xl bg-brand-950 p-8 text-white sm:p-10 lg:col-span-2 lg:row-span-2">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_100%_100%,rgb(20_157_136/0.45),transparent_70%)]" />
            <div className="relative grid h-full gap-8 sm:grid-cols-[1.1fr_1fr] sm:items-center">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white/10 text-brand-300 ring-1 ring-white/15">
                  <Play className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-2xl font-bold text-white sm:text-3xl/tight">Real code, real compiler — no setup.</h3>
                <p className="mt-3 leading-7 text-brand-100/80">
                  Coding exercises run on a real compiler in the cloud and are checked against the expected output.
                  Nothing to install, so learners can practise anywhere.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Languages you can run">
                  {['Python', 'Java', 'C', 'C++', 'JavaScript', 'Kotlin', 'PHP', 'SQL'].map((l) => (
                    <li key={l} className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-brand-100 ring-1 ring-white/10">{l}</li>
                  ))}
                </ul>
              </div>
              <div className="mx-auto w-full max-w-[230px] rounded-[2rem] bg-black/40 p-2 ring-1 ring-white/10">
                <img src={coding} alt="Coding Practice screen: task, expected output and a code editor" width={600} height={1227}
                  loading="lazy" className="block h-auto w-full rounded-[1.6rem]" />
              </div>
            </div>
          </article>

          <Card f={small[0]} />
          <Card f={small[1]} />

          {/* Learning path with screenshot */}
          <article data-reveal className="card-lift overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200/70 lg:row-span-2">
            <div className="p-7">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                <Map className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold">A clear learning path</h3>
              <p className="mt-2 leading-7 text-slate-600">Ten languages, each split into short lessons that build on one another — always know what comes next.</p>
            </div>
            <div className="relative h-72 overflow-hidden bg-gradient-to-b from-brand-50 to-white px-10 pt-4">
              <img src={learn} alt="Learning Path screen listing Python, Java, C, C++, JavaScript and HTML courses"
                width={600} height={1227} loading="lazy"
                className="mx-auto block h-auto w-full max-w-[240px] rounded-t-[1.6rem] shadow-card ring-1 ring-slate-200" />
            </div>
          </article>

          <Card f={small[2]} />
          <Card f={small[3]} />
          <article data-reveal className="card-lift flex flex-col gap-6 rounded-2xl bg-white p-7 shadow-card ring-1 ring-slate-200/70 sm:flex-row sm:items-center lg:col-span-2">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{small[4].title}</h3>
              <p className="mt-1 leading-7 text-slate-600">{small[4].body}</p>
            </div>
            <ul className="flex flex-wrap gap-2 sm:max-w-[200px] sm:justify-end" aria-label="Account features">
              {['Sign up', 'Log in', 'Reset password', 'Profile'].map((t) => (
                <li key={t} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{t}</li>
              ))}
            </ul>
          </article>
        </div>
      </Container>
    </Section>
  )
}
