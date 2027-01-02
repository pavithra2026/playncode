import { Code2 } from 'lucide-react'
import { useState } from 'react'
import { Container, LangMark, Section, SectionHeader } from '../components/ui'
import { cx } from '../lib'
import { courses } from '../data/courses'

export default function Courses() {
  const [activeId, setActiveId] = useState(courses[0].id)
  const course = courses.find((c) => c.id === activeId)!

  return (
    <Section id="courses">
      <Container>
        <SectionHeader
          eyebrow="Courses"
          title="Ten languages. One simple path."
          intro="Start with the language you need, or explore them all. Pick one to see its lessons."
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-[320px_1fr]">
          <div role="tablist" aria-label="Languages" className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-1">
            {courses.map((c) => {
              const selected = c.id === activeId
              return (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={selected}
                  aria-controls="course-panel"
                  id={`course-tab-${c.id}`}
                  onClick={() => setActiveId(c.id)}
                  className={cx(
                    'flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all',
                    selected ? 'bg-white shadow-card ring-1 ring-brand-200' : 'hover:bg-slate-50',
                  )}
                >
                  <LangMark mark={c.mark} color={c.color} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">{c.name}</span>
                    <span className="block text-xs text-slate-500">{c.lessons.length} lessons</span>
                  </span>
                </button>
              )
            })}
          </div>

          <div id="course-panel" role="tabpanel" aria-labelledby={`course-tab-${course.id}`}
            className="rounded-3xl bg-paper p-6 ring-1 ring-slate-200/70 sm:p-8">
            <div className="flex flex-wrap items-center gap-4">
              <LangMark mark={course.mark} color={course.color} />
              <div>
                <h3 className="text-2xl font-bold">{course.name}</h3>
                <p className="text-slate-600">{course.tagline}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs sm:ml-auto font-medium">
                <span className="rounded-full bg-white px-3 py-1 text-slate-700 ring-1 ring-slate-200">{course.lessons.length} lessons</span>
                <span className="rounded-full bg-white px-3 py-1 text-slate-700 ring-1 ring-slate-200">{course.lessons.length * 3} quiz questions</span>
                {course.runnable && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-brand-800 ring-1 ring-brand-200">
                    <Code2 className="size-3.5" aria-hidden /> Runnable code
                  </span>
                )}
              </div>
            </div>

            <ol key={course.id} className="mt-8 animate-rise grid gap-3 sm:grid-cols-2">
              {course.lessons.map((l, i) => (
                <li key={l.title} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200/70">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-semibold text-slate-600">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{l.title}</span>
                    <span className="mt-0.5 block text-sm leading-6 text-slate-600">{l.description}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </Section>
  )
}
