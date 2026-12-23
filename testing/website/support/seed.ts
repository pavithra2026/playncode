import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Reads backend/seed/*.json – the content the Android app serves – as the oracle for course data. */
const here = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(here, '..', '..', '..')
export const WEBSITE_DIR = resolve(REPO_ROOT, 'website')

export type SeedQuiz = { question: string; a: string; b: string; c: string; d: string; correct: string }
export type SeedLesson = { id: number; title: string; description: string; quiz: SeedQuiz[]; coding: unknown }
export type SeedCourse = { language: string; lessons: SeedLesson[] }

export const COURSE_IDS = ['python', 'java', 'c', 'cpp', 'javascript', 'kotlin', 'php', 'sql', 'html', 'css'] as const
export type CourseId = (typeof COURSE_IDS)[number]

export const COURSE_NAMES: Record<CourseId, string> = {
  python: 'Python', java: 'Java', c: 'C', cpp: 'C++', javascript: 'JavaScript',
  kotlin: 'Kotlin', php: 'PHP', sql: 'SQL', html: 'HTML', css: 'CSS',
}

const cache = new Map<string, SeedCourse>()
export function seed(id: CourseId): SeedCourse {
  if (!cache.has(id)) {
    cache.set(id, JSON.parse(readFileSync(resolve(REPO_ROOT, 'backend', 'seed', `${id}.json`), 'utf-8')))
  }
  return cache.get(id)!
}

export function seedTotals() {
  let lessons = 0, quiz = 0, coding = 0
  for (const id of COURSE_IDS) {
    const c = seed(id)
    lessons += c.lessons.length
    quiz += c.lessons.reduce((n, l) => n + (l.quiz?.length ?? 0), 0)
    coding += c.lessons.filter((l) => !!l.coding).length
  }
  return { languages: COURSE_IDS.length, lessons, quiz, coding }
}

/** Finds a seed quiz question by its text (used to verify the sample round). */
export function findSeedQuestion(courseId: CourseId, question: string) {
  for (const l of seed(courseId).lessons) {
    const q = l.quiz.find((x) => x.question === question)
    if (q) return { lesson: l, quiz: q }
  }
  return undefined
}
