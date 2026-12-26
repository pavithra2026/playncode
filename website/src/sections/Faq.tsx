import { Plus } from 'lucide-react'
import { Container, Section, SectionHeader } from '../components/ui'

const faqs = [
  {
    q: 'Who is PlayNCode for?',
    a: 'Complete beginners and anyone picking up a new language. Lessons assume no prior knowledge and build one idea at a time.',
  },
  {
    q: 'Do I need a laptop or any software?',
    a: 'No. Everything happens in the app. Coding exercises run on a compiler in the cloud, so there is nothing to install or configure.',
  },
  {
    q: 'Which languages can I learn?',
    a: 'Python, Java, C, C++, JavaScript, Kotlin, PHP, SQL, HTML and CSS — 92 lessons in total. Every language except HTML and CSS includes runnable coding exercises.',
  },
  {
    q: 'What is in a single round?',
    a: 'A short lesson with an example, three timed quiz questions with instant feedback, and one small program to fix. A round fits into a few minutes.',
  },
  {
    q: 'Is my code really executed?',
    a: 'Yes. Your code is sent to a real compiler, and its actual output is shown in the in-app terminal and compared with the expected result.',
  },
  {
    q: 'Does it work offline?',
    a: 'An internet connection is needed: lessons, quizzes and code execution come from the server, which keeps content up to date.',
  },
  {
    q: 'Which phones are supported?',
    a: 'Any Android phone running Android 7.0 or newer.',
  },
]

export default function Faq() {
  return (
    <Section id="faq" className="bg-paper">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <SectionHeader
          align="left"
          eyebrow="FAQ"
          title="Questions, answered."
          intro="Everything you need to know before your first round."
        />
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md text-left">
                <h3 className="font-display text-base font-semibold sm:text-lg">{f.q}</h3>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform duration-200 group-open:rotate-45 group-open:bg-brand-600 group-open:text-white">
                  <Plus className="size-4" aria-hidden />
                </span>
              </summary>
              <p className="mt-3 pr-14 group-open:animate-rise leading-7 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  )
}
