import { test, expect } from '../support/fixtures'
import { findSeedQuestion } from '../support/seed'
import type { TryRound } from '../pages/SitePage'

const Q = [
  { course: 'python' as const, label: 'Python', lesson: 'Introduction to Python', question: 'Which function shows text on the screen?', options: ['print()', 'show()', 'echo()', 'write()'], answer: 0 },
  { course: 'javascript' as const, label: 'JavaScript', lesson: 'JavaScript Basics & Syntax', question: 'Which symbol starts a one-line comment?', options: ['#', '//', '--', '<!--'], answer: 1 },
  { course: 'sql' as const, label: 'SQL', lesson: 'SELECT Statement', question: 'Which symbol means all columns?', options: ['#', '%', '*', '&'], answer: 2 },
]
const wrongOf = (i: number) => (Q[i].answer + 1) % 4

/** Answers question i (correctly or not) and clicks Next / See result. */
async function play(round: TryRound, i: number, correct: boolean) {
  await round.options.nth(correct ? Q[i].answer : wrongOf(i)).click()
  await round.nextButton.click()
}

test.describe('Try a round – sample quiz', () => {
  test.beforeEach(async ({ site, round }) => {
    await site.goto('/')
    await round.root.scrollIntoViewIfNeeded()
  })

  test('[WEB-196] Sample round starts at "Question 1 of 3"', async ({ round }) => {
    await expect(round.progressText()).toHaveText('Question 1 of 3')
  })

  test('[WEB-197] Question 1 shows the Python question with four options A-D', async ({ round }) => {
    await expect(round.question()).toHaveText(Q[0].question)
    await expect(round.options).toHaveCount(4)
    await expect(round.options.locator('span.font-mono.text-\\[15px\\]')).toHaveText(Q[0].options)
    await expect(round.options.locator('> span').first()).toHaveText('A')
  })

  test('[WEB-198] Question header shows course and lesson name', async ({ round }) => {
    await expect(round.card.locator('p.text-slate-500').first()).toHaveText(`${Q[0].label} · ${Q[0].lesson}`)
  })

  test('[WEB-199] Feedback bar prompts "Choose an answer" before answering', async ({ round }) => {
    await expect(round.card.getByText('Choose an answer')).toBeVisible()
    await expect(round.nextButton).toHaveCount(0)
  })

  test('[WEB-200] Q1 correct answer print() shows success feedback', async ({ round }) => {
    await round.options.nth(0).click()
    await expect(round.card.getByText("Nice! That's the correct answer.")).toBeVisible()
  })

  test('[WEB-201] Q1 wrong answer show() reveals the correct answer print()', async ({ round }) => {
    await round.options.nth(1).click()
    await expect(round.card.getByText('Oops! Correct: print()')).toBeVisible()
  })

  test('[WEB-202] Q2 correct answer // shows success feedback', async ({ round }) => {
    await play(round, 0, true)
    await expect(round.question()).toHaveText(Q[1].question)
    await round.options.nth(1).click()
    await expect(round.card.getByText("Nice! That's the correct answer.")).toBeVisible()
  })

  test('[WEB-203] Q2 wrong answer # reveals the correct answer //', async ({ round }) => {
    await play(round, 0, true)
    await round.options.nth(0).click()
    await expect(round.card.getByText('Oops! Correct: //')).toBeVisible()
  })

  test('[WEB-204] Q3 correct answer * shows success feedback', async ({ round }) => {
    await play(round, 0, true)
    await play(round, 1, true)
    await expect(round.question()).toHaveText(Q[2].question)
    await round.options.nth(2).click()
    await expect(round.card.getByText("Nice! That's the correct answer.")).toBeVisible()
  })

  test('[WEB-205] Q3 wrong answer % reveals the correct answer *', async ({ round }) => {
    await play(round, 0, true)
    await play(round, 1, true)
    await round.options.nth(1).click()
    await expect(round.card.getByText('Oops! Correct: *')).toBeVisible()
  })

  test('[WEB-206] Options are disabled after an answer is chosen (single attempt)', async ({ round }) => {
    await round.options.nth(2).click()
    for (let i = 0; i < 4; i++) await expect(round.options.nth(i)).toBeDisabled()
  })

  test('[WEB-207] Chosen option is marked aria-pressed="true"', async ({ round }) => {
    await round.options.nth(3).click()
    const pressed = await round.options.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-pressed')))
    expect(pressed).toEqual(['false', 'false', 'false', 'true'])
  })

  test('[WEB-208] Correct option turns green and wrong pick turns red', async ({ round }) => {
    await round.options.nth(1).click()
    await expect(round.options.nth(0)).toHaveClass(/bg-emerald-50/)
    await expect(round.options.nth(1)).toHaveClass(/bg-rose-50/)
  })

  test('[WEB-209] Progress bar advances to one third after answering question 1', async ({ round }) => {
    const bar = round.card.locator('div.h-1 > div')
    await expect(bar).toHaveAttribute('style', /width: 0%/)
    await round.options.nth(0).click()
    await expect(bar).toHaveAttribute('style', /width: 33\.3/)
  })

  test('[WEB-210] Next button advances to "Question 2 of 3"', async ({ round }) => {
    await play(round, 0, true)
    await expect(round.progressText()).toHaveText('Question 2 of 3')
    await expect(round.card.getByText('Choose an answer')).toBeVisible()
  })

  test('[WEB-211] Last question shows "See result" instead of "Next"', async ({ round }) => {
    await play(round, 0, true)
    await play(round, 1, true)
    await round.options.nth(0).click()
    await expect(round.nextButton).toHaveText(/See result/)
  })

  test('[WEB-212] All three correct gives score 3/3 and "Perfect round!"', async ({ round }) => {
    for (const i of [0, 1, 2]) await play(round, i, true)
    await expect(round.card.getByText('3/3')).toBeVisible()
    await expect(round.card.locator('h3')).toHaveText('Perfect round!')
  })

  test('[WEB-213] All three wrong gives score 0/3 and "Round complete"', async ({ round }) => {
    for (const i of [0, 1, 2]) await play(round, i, false)
    await expect(round.card.getByText('0/3')).toBeVisible()
    await expect(round.card.locator('h3')).toHaveText('Round complete')
  })

  test('[WEB-214] Mixed answers (2 right, 1 wrong) give score 2/3', async ({ round }) => {
    await play(round, 0, true)
    await play(round, 1, false)
    await play(round, 2, true)
    await expect(round.card.getByText('2/3')).toBeVisible()
  })

  test('[WEB-215] "Try again" resets the round to question 1 with score 0', async ({ round }) => {
    for (const i of [0, 1, 2]) await play(round, i, true)
    await round.card.getByRole('button', { name: 'Try again' }).click()
    await expect(round.progressText()).toHaveText('Question 1 of 3')
    for (const i of [0, 1, 2]) await play(round, i, false)
    await expect(round.card.getByText('0/3')).toBeVisible()
  })

  test('[WEB-216] Result screen "Get the app" links to #download', async ({ round }) => {
    for (const i of [0, 1, 2]) await play(round, i, true)
    await expect(round.card.getByRole('link', { name: 'Get the app' })).toHaveAttribute('href', '#download')
  })

  test('[WEB-217] Round card is an aria-live="polite" region for feedback', async ({ round }) => {
    await expect(round.card).toHaveAttribute('aria-live', 'polite')
  })

  test('[WEB-218] Sample questions and answers are real questions from backend/seed', async () => {
    for (const q of Q) {
      const hit = findSeedQuestion(q.course, q.question)
      expect(hit, q.question).toBeTruthy()
      expect(hit!.lesson.title).toBe(q.lesson)
      expect([hit!.quiz.a, hit!.quiz.b, hit!.quiz.c, hit!.quiz.d]).toEqual(q.options)
      expect('ABCD'.indexOf(hit!.quiz.correct)).toBe(q.answer)
    }
  })

  test('[WEB-219] Whole round can be completed with the keyboard only', async ({ round, page }) => {
    for (const i of [0, 1, 2]) {
      await round.options.nth(Q[i].answer).focus()
      await page.keyboard.press('Enter')
      await round.nextButton.focus()
      await page.keyboard.press('Enter')
    }
    await expect(round.card.getByText('3/3')).toBeVisible()
  })

  test('[WEB-220] Mascot illustration is decorative (empty alt)', async ({ round }) => {
    await expect(round.root.locator('img')).toHaveAttribute('alt', '')
  })
})
