import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import mascot from '../assets/brand/mascot-question.webp'
import { Button, Container, Section, SectionHeader } from '../components/ui'
import { cx } from '../lib'
import { sampleRound } from '../data/courses'

const letters = ['A', 'B', 'C', 'D']

export default function TryRound() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const done = index >= sampleRound.length
  const q = sampleRound[Math.min(index, sampleRound.length - 1)]

  const choose = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }
  const next = () => { setIndex((n) => n + 1); setPicked(null) }
  const restart = () => { setIndex(0); setPicked(null); setScore(0) }

  return (
    <Section id="try" className="bg-paper">
      <Container>
        <SectionHeader
          eyebrow="Try it"
          title="Take a quick round."
          intro="Three real questions from PlayNCode lessons. Pick an answer to see the feedback learners get in the app."
        />

        <div className="mx-auto mt-14 grid max-w-4xl items-center gap-10 md:grid-cols-[1fr_220px]">
          <div className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-slate-200/70" aria-live="polite">
            {!done ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 sm:px-8">
                  <p className="text-sm text-slate-500">
                    <span className="font-semibold text-ink">{q.course}</span> · {q.lesson}
                  </p>
                  <p className="text-sm font-medium text-slate-500">Question {index + 1} of {sampleRound.length}</p>
                </div>
                <div className="h-1 bg-slate-100">
                  <div className="h-full bg-brand-500 transition-all duration-500" style={{ width: `${((index + (picked !== null ? 1 : 0)) / sampleRound.length) * 100}%` }} />
                </div>

                <div key={index} className="animate-rise px-6 py-7 sm:px-8">
                  <h3 className="text-xl font-semibold sm:text-2xl">{q.question}</h3>
                  <div className="mt-6 grid gap-3" role="group" aria-label="Answer options">
                    {q.options.map((opt, i) => {
                      const isAnswer = i === q.answer
                      const isPicked = i === picked
                      const revealed = picked !== null
                      return (
                        <button
                          key={opt + i}
                          type="button"
                          onClick={() => choose(i)}
                          disabled={revealed}
                          aria-pressed={isPicked}
                          className={cx(
                            'flex items-center gap-4 rounded-xl px-4 py-3.5 text-left ring-1 transition-all',
                            !revealed && 'ring-slate-200 hover:bg-brand-50/60 hover:ring-brand-300',
                            revealed && isAnswer && 'bg-emerald-50 ring-emerald-300',
                            revealed && isPicked && !isAnswer && 'bg-rose-50 ring-rose-300',
                            revealed && !isAnswer && !isPicked && 'opacity-60 ring-slate-200',
                          )}
                        >
                          <span className={cx(
                            'flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-semibold',
                            revealed && isAnswer ? 'bg-emerald-500 text-white'
                              : revealed && isPicked ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600',
                          )}>
                            {revealed && isAnswer ? <Check className="size-4" aria-hidden />
                              : revealed && isPicked ? <X className="size-4" aria-hidden /> : letters[i]}
                          </span>
                          <span className="font-mono text-[15px] text-ink">{opt}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className={cx('flex items-center justify-between gap-4 px-6 py-4 transition-colors sm:px-8',
                  picked === null ? 'bg-slate-50' : picked === q.answer ? 'bg-brand-700 text-white' : 'bg-rose-600 text-white')}>
                  <p className="text-sm font-medium">
                    {picked === null ? 'Choose an answer'
                      : picked === q.answer ? "Nice! That's the correct answer."
                        : `Oops! Correct: ${q.options[q.answer]}`}
                  </p>
                  {picked !== null && (
                    <button type="button" onClick={next}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-100">
                      {index + 1 < sampleRound.length ? 'Next' : 'See result'} <ArrowRight className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="animate-rise px-8 py-12 text-center">
                <p className="font-display text-5xl font-extrabold text-brand-600">{score}/{sampleRound.length}</p>
                <h3 className="mt-3 text-2xl font-bold">{score === sampleRound.length ? 'Perfect round!' : 'Round complete'}</h3>
                <p className="mx-auto mt-2 max-w-sm text-slate-600">
                  In the app, the next step is a short coding exercise that runs on a real compiler.
                </p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button href="#download">Get the app</Button>
                  <button type="button" onClick={restart}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
                    <RotateCcw className="size-4" aria-hidden /> Try again
                  </button>
                </div>
              </div>
            )}
          </div>

          <img src={mascot} alt="" width={642} height={456} loading="lazy"
            className="mx-auto hidden w-full max-w-[220px] rounded-3xl md:block" />
        </div>
      </Container>
    </Section>
  )
}
