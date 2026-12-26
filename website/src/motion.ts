import Lenis from 'lenis'
import { useLayoutEffect } from 'react'

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/**
 * Page motion: smooth wheel scrolling, and a one-time soft rise for `data-reveal` elements.
 * Visitors who ask their system for reduced motion get neither.
 */
export function usePageMotion() {
  useLayoutEffect(() => {
    // The page is rendered after load, so the browser misses links such as /#faq: go there now.
    if (location.hash) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' })
    }

    // Only content still below the screen is hidden, so nothing visible ever flickers.
    const waiting = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight)
    waiting.forEach((el) => el.classList.add('reveal'))

    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
        const el = target as HTMLElement
        observer.unobserve(el)
        el.style.animationDelay = `${Math.min(i, 3) * 70}ms`
        el.classList.replace('reveal', 'reveal-in')
        el.addEventListener('animationend', () => {
          el.classList.remove('reveal-in')
          el.style.animationDelay = ''
        }, { once: true })
      })
    }, { rootMargin: '0px 0px -6% 0px' })
    waiting.forEach((el) => observer.observe(el))

    // `anchors`: Lenis must also drive menu links, or its last wheel frames cancel the browser's own scroll.
    // It follows the reduced-motion setting by itself.
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: { duration: 1, easing: easeInOut } })

    return () => {
      lenis.destroy()
      observer.disconnect()
      waiting.forEach((el) => el.classList.remove('reveal', 'reveal-in'))
    }
  }, [])
}
