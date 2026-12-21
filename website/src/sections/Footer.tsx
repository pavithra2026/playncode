import { Container, Logo } from '../components/ui'
import { site } from '../config'

const groups = [
  {
    title: 'Product',
    links: [
      { href: '#how-it-works', label: 'How it works' },
      { href: '#features', label: 'Features' },
      { href: '#courses', label: 'Courses' },
      { href: '#try', label: 'Try a round' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '#faq', label: 'FAQ' },
      { href: '#technology', label: 'Technology' },
      { href: site.sourceUrl, label: 'Source code', external: true },
    ],
  },
]

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-slate-200">
      <Container className="grid gap-10 py-14 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">
            Bite-sized lessons, quick quizzes and real code — learn to program a few minutes at a time.
          </p>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="text-sm font-semibold text-ink">{g.title}</h2>
            <ul className="mt-4 space-y-3">
              {g.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm text-slate-600 transition-colors hover:text-brand-700"
                    {...('external' in l && l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container className="flex flex-col gap-2 border-t border-slate-200 py-6 text-sm text-slate-500 sm:flex-row sm:justify-between">
        <p>© {year} PlayNCode. All rights reserved.</p>
        <p>Made for curious learners.</p>
      </Container>
    </footer>
  )
}
