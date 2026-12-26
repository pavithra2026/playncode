import { Clock, MessageSquareOff, Wrench } from 'lucide-react'
import { Container, Section, SectionHeader } from '../components/ui'

const problems = [
  {
    icon: Clock,
    title: 'Hours of passive content',
    body: 'Long videos and articles feel productive, but without practice very little sticks. Most learners drift away before the ideas click.',
  },
  {
    icon: Wrench,
    title: 'Setup before the first line',
    body: 'Installing compilers, editors and SDKs is a wall for beginners — and impossible on the phone most people carry every day.',
  },
  {
    icon: MessageSquareOff,
    title: 'No feedback loop',
    body: "Without a quick check, learners can't tell whether they actually understood — mistakes surface weeks later, if ever.",
  },
]

export default function Problem() {
  return (
    <Section id="problem" className="bg-paper">
      <Container>
        <SectionHeader
          eyebrow="The problem"
          title="Most people stop learning to code before it clicks."
          intro="Learning to program isn't held back by a lack of material. It's held back by friction: too much time before practice, too much setup, and too little feedback."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {problems.map(({ icon: Icon, title, body }) => (
            <article key={title} data-reveal className="card-lift rounded-2xl bg-white p-7 shadow-card ring-1 ring-slate-200/70">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{body}</p>
            </article>
          ))}
        </div>

        <p data-reveal className="mx-auto mt-14 max-w-2xl text-center text-lg/8 text-slate-700">
          <span className="font-semibold text-ink">PlayNCode removes all three.</span>{' '}
          Every concept is a few minutes of reading, followed immediately by questions and real code —
          with no installation, on any Android phone.
        </p>
      </Container>
    </Section>
  )
}
