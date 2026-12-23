import { test, expect } from '../support/fixtures'
import { COURSE_IDS, COURSE_NAMES, seed, type CourseId } from '../support/seed'

/** One row per course; the five titles are the five catalog cases executed for that course. */
const COURSE_CASES: { id: CourseId; tagline: string; titles: [string, string, string, string, string] }[] = [
  { id: 'python', tagline: 'Automation, data and AI', titles: [
    '[WEB-136] Python tab label shows its seed lesson count',
    '[WEB-137] Selecting Python shows its name and tagline as the only selected tab',
    '[WEB-138] Python lesson titles match backend/seed in order',
    '[WEB-139] Python lesson descriptions match backend/seed',
    '[WEB-140] Python badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'java', tagline: 'Android apps and enterprise software', titles: [
    '[WEB-141] Java tab label shows its seed lesson count',
    '[WEB-142] Selecting Java shows its name and tagline as the only selected tab',
    '[WEB-143] Java lesson titles match backend/seed in order',
    '[WEB-144] Java lesson descriptions match backend/seed',
    '[WEB-145] Java badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'c', tagline: 'How computers really work', titles: [
    '[WEB-146] C tab label shows its seed lesson count',
    '[WEB-147] Selecting C shows its name and tagline as the only selected tab',
    '[WEB-148] C lesson titles match backend/seed in order',
    '[WEB-149] C lesson descriptions match backend/seed',
    '[WEB-150] C badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'cpp', tagline: 'Games, performance and systems', titles: [
    '[WEB-151] C++ tab label shows its seed lesson count',
    '[WEB-152] Selecting C++ shows its name and tagline as the only selected tab',
    '[WEB-153] C++ lesson titles match backend/seed in order',
    '[WEB-154] C++ lesson descriptions match backend/seed',
    '[WEB-155] C++ badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'javascript', tagline: 'The language of the web', titles: [
    '[WEB-156] JavaScript tab label shows its seed lesson count',
    '[WEB-157] Selecting JavaScript shows its name and tagline as the only selected tab',
    '[WEB-158] JavaScript lesson titles match backend/seed in order',
    '[WEB-159] JavaScript lesson descriptions match backend/seed',
    '[WEB-160] JavaScript badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'kotlin', tagline: 'Modern Android development', titles: [
    '[WEB-161] Kotlin tab label shows its seed lesson count',
    '[WEB-162] Selecting Kotlin shows its name and tagline as the only selected tab',
    '[WEB-163] Kotlin lesson titles match backend/seed in order',
    '[WEB-164] Kotlin lesson descriptions match backend/seed',
    '[WEB-165] Kotlin badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'php', tagline: 'Server-side web apps', titles: [
    '[WEB-166] PHP tab label shows its seed lesson count',
    '[WEB-167] Selecting PHP shows its name and tagline as the only selected tab',
    '[WEB-168] PHP lesson titles match backend/seed in order',
    '[WEB-169] PHP lesson descriptions match backend/seed',
    '[WEB-170] PHP badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'sql', tagline: 'Querying and shaping data', titles: [
    '[WEB-171] SQL tab label shows its seed lesson count',
    '[WEB-172] Selecting SQL shows its name and tagline as the only selected tab',
    '[WEB-173] SQL lesson titles match backend/seed in order',
    '[WEB-174] SQL lesson descriptions match backend/seed',
    '[WEB-175] SQL badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'html', tagline: 'Structure of every web page', titles: [
    '[WEB-176] HTML tab label shows its seed lesson count',
    '[WEB-177] Selecting HTML shows its name and tagline as the only selected tab',
    '[WEB-178] HTML lesson titles match backend/seed in order',
    '[WEB-179] HTML lesson descriptions match backend/seed',
    '[WEB-180] HTML badges show quiz-question count and runnable status from seed'
  ] },
  { id: 'css', tagline: 'Layout, colour and style', titles: [
    '[WEB-181] CSS tab label shows its seed lesson count',
    '[WEB-182] Selecting CSS shows its name and tagline as the only selected tab',
    '[WEB-183] CSS lesson titles match backend/seed in order',
    '[WEB-184] CSS lesson descriptions match backend/seed',
    '[WEB-185] CSS badges show quiz-question count and runnable status from seed'
  ] },
]
test.describe('Courses – per language (oracle: backend/seed/*.json)', () => {
  test.beforeEach(async ({ site, courses }) => {
    await site.goto('/')
    await courses.root.scrollIntoViewIfNeeded()
  })

  for (const c of COURSE_CASES) {
    const s = seed(c.id)
    const name = COURSE_NAMES[c.id]

    test(c.titles[0], async ({ courses }) => {
      await expect(courses.tab(c.id)).toContainText(name)
      await expect(courses.tab(c.id).locator('span.text-xs')).toHaveText(`${s.lessons.length} lessons`)
    })

    test(c.titles[1], async ({ courses }) => {
      await courses.select(c.id)
      await expect(courses.heading()).toHaveText(name)
      await expect(courses.panel.locator('p').first()).toHaveText(c.tagline)
      await expect(courses.tablist.locator('[aria-selected="true"]')).toHaveCount(1)
      await expect(courses.panel).toHaveAttribute('aria-labelledby', `course-tab-${c.id}`)
    })

    test(c.titles[2], async ({ courses }) => {
      await courses.select(c.id)
      await expect(courses.lessonItems()).toHaveCount(s.lessons.length)
      expect(await courses.lessonTitles()).toEqual(s.lessons.map((l) => l.title))
      const numbers = await courses.lessonItems().locator('> span:first-child').allTextContents()
      expect(numbers).toEqual(s.lessons.map((_, i) => String(i + 1).padStart(2, '0')))
    })

    test(c.titles[3], async ({ courses }) => {
      await courses.select(c.id)
      expect(await courses.lessonDescriptions()).toEqual(s.lessons.map((l) => l.description))
    })

    test(c.titles[4], async ({ courses }) => {
      await courses.select(c.id)
      const quiz = s.lessons.reduce((n, l) => n + l.quiz.length, 0)
      const runnable = s.lessons.some((l) => !!l.coding)
      await expect(courses.badge(/^\d+ lessons$/)).toHaveText(`${s.lessons.length} lessons`)
      await expect(courses.badge(/quiz questions/)).toHaveText(`${quiz} quiz questions`)
      await expect(courses.badge('Runnable code')).toHaveCount(runnable ? 1 : 0)
    })
  }
})

test.describe('Courses – general behaviour', () => {
  test.beforeEach(async ({ site, courses }) => {
    await site.goto('/')
    await courses.root.scrollIntoViewIfNeeded()
  })

  test('[WEB-186] Courses tablist shows exactly ten language tabs in seed order', async ({ courses }) => {
    await expect(courses.tabs).toHaveCount(10)
    const ids = await courses.tabs.evaluateAll((ts) => ts.map((t) => t.id.replace('course-tab-', '')))
    expect(ids).toEqual([...COURSE_IDS])
  })

  test('[WEB-187] Python is the default selected course', async ({ courses }) => {
    await expect(courses.tab('python')).toHaveAttribute('aria-selected', 'true')
    await expect(courses.heading()).toHaveText('Python')
  })

  test('[WEB-188] Sum of lessons over all course tabs equals the hero "92 lessons"', async ({ courses, site }) => {
    const counts = await courses.tabs.locator('span.text-xs').allTextContents()
    const sum = counts.reduce((n, t) => n + parseInt(t, 10), 0)
    const hero = await site.section('top').locator('dl dd').nth(1).textContent()
    expect(sum).toBe(Number(hero))
  })

  test('[WEB-189] Quiz badge equals three questions per lesson for every course', async ({ courses }) => {
    for (const id of COURSE_IDS) {
      await courses.select(id)
      const n = await courses.lessonItems().count()
      await expect(courses.badge(/quiz questions/)).toHaveText(`${n * 3} quiz questions`)
    }
  })

  test('[WEB-190] Only HTML and CSS lack the "Runnable code" badge', async ({ courses }) => {
    const notRunnable: string[] = []
    for (const id of COURSE_IDS) {
      await courses.select(id)
      if ((await courses.badge('Runnable code').count()) === 0) notRunnable.push(id)
    }
    expect(notRunnable).toEqual(['html', 'css'])
  })

  test('[WEB-191] Switching courses replaces (not appends) the lesson list', async ({ courses }) => {
    await courses.select('java')
    await expect(courses.lessonItems()).toHaveCount(seed('java').lessons.length)
    await courses.select('css')
    await expect(courses.lessonItems()).toHaveCount(seed('css').lessons.length)
  })

  test('[WEB-192] Course tabs are keyboard reachable and activate with Enter', async ({ courses, page }) => {
    await courses.tab('kotlin').focus()
    await page.keyboard.press('Enter')
    await expect(courses.tab('kotlin')).toHaveAttribute('aria-selected', 'true')
  })

  test('[WEB-193] Every course tab has aria-controls="course-panel"', async ({ courses }) => {
    const c = await courses.tabs.evaluateAll((ts) => ts.map((t) => t.getAttribute('aria-controls')))
    expect(new Set(c)).toEqual(new Set(['course-panel']))
  })

  test('[WEB-194] Language monogram badges are decorative (aria-hidden)', async ({ courses }) => {
    const hidden = await courses.root.locator('span.font-mono.font-bold').evaluateAll((s) => s.map((e) => e.getAttribute('aria-hidden')))
    expect(hidden.length).toBeGreaterThanOrEqual(11)
    expect(hidden.every((h) => h === 'true')).toBe(true)
  })

  test('[WEB-195] Lesson list is an ordered list (ol) for screen readers', async ({ courses }) => {
    await expect(courses.panel.locator('ol')).toHaveCount(1)
  })
})

