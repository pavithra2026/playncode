import { BookOpen, Code2, ListChecks } from 'lucide-react'
import { useState } from 'react'
import coding from '../assets/screens/coding.webp'
import lesson from '../assets/screens/lesson.webp'
import quiz from '../assets/screens/quiz.webp'
import success from '../assets/screens/success.webp'
import { Container, Phone, Section, SectionHeader } from '../components/ui'
import { cx } from '../lib'

const steps = [
  {
    icon: BookOpen,
    label: 'Learn',
    title: 'Read one focused idea',
    body: 'Each lesson covers a single concept in plain language, with a short example you can read at a glance. No lecture, no filler.',
    screens: [{ src: lesson, alt: 'Lesson screen: Introduction to Python with explanation and example code' }],
  },
  {
    icon: ListChecks,
    label: 'Check',
    title: 'Answer three timed questions',
    body: 'A quick quiz checks the idea while it is fresh. Right answers turn green; wrong ones show the correct answer straight away.',
    screens: [{ src: quiz, alt: 'Quiz screen with a correctly answered question highlighted in green' }],
  },
  {
    icon: Code2,
    label: 'Code',
    title: 'Fix a real program',
    body: 'Edit a small piece of starter code. It runs on a real compiler in the cloud and is checked against the expected output in seconds.',
    screens: [
      { src: coding, alt: 'Coding practice screen with a task, starter code and terminal output' },
      { src: success, alt: 'Success screen after the code produced the expected output' },
    ],
  },
]

export default function HowItWorks() {
  const [active, setActive] = useState(0)
  const step = steps[active]
  const select = (i: number) => {
    setActive(i)
    document.getElementById(`step-tab-${i}`)?.focus()
  }

  return (
    <Section id="how-it-works">
      <Container>
        <SectionHeader
          eyebrow="How it works"
          title="One round. Three steps. A few minutes."
          intro="Every lesson in PlayNCode follows the same rhythm, so building a daily habit takes no planning."
        />

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div role="tablist" aria-label="Steps of a round" aria-orientation="vertical" className="flex flex-col gap-3">
            {steps.map((s, i) => {
              const selected = i === active
              return (
                <button
                  key={s.label}
                  role="tab"
                  id={`step-tab-${i}`}
                  aria-selected={selected}
                  aria-controls="step-panel"
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % steps.length) }
                    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select((i + steps.length - 1) % steps.length) }
                  }}
                  tabIndex={selected ? 0 : -1}
                  className={cx(
                    'group flex gap-5 rounded-2xl p-6 text-left transition-all duration-200',
                    selected ? 'bg-white shadow-card ring-1 ring-brand-200' : 'hover:bg-slate-50',
                  )}
                >
                  <span className={cx(
                    'flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors',
                    selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:text-slate-700',
                  )}>
                    <s.icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                      Step {i + 1} · {s.label}
                    </span>
                    <span className="mt-1 block font-display text-lg font-semibold text-ink">{s.title}</span>
                    <span className={cx('block overflow-hidden leading-7 text-slate-600 transition-all duration-300',
                      selected ? 'mt-2 max-h-40 opacity-100' : 'max-h-0 opacity-0')}>
                      {s.body}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          <div id="step-panel" role="tabpanel" aria-labelledby={`step-tab-${active}`}
            className="relative flex min-h-[420px] items-center justify-center gap-5 rounded-3xl bg-gradient-to-b from-brand-50 to-white px-6 py-10 ring-1 ring-brand-100 sm:min-h-[600px]">
            {step.screens.map((sc, i) => (
              <Phone key={sc.src} src={sc.src} alt={sc.alt}
                className={cx('w-[56%] animate-rise max-w-[260px]', step.screens.length > 1 && 'w-[46%]', step.screens.length > 1 && i === 1 && 'translate-y-8')} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
