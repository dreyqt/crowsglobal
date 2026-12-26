import { flushSync } from 'react-dom'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Cross-fades the page while `update` changes it. Browsers without view transitions, and visitors who
 * prefer reduced motion, get the change straight away. `page` keeps the header still (see index.css).
 */
export function smoothly(update: () => void, page = false) {
  if (!document.startViewTransition || reducedMotion()) {
    flushSync(update)
    return
  }
  const root = document.documentElement
  root.classList.toggle('changing-page', page)
  const transition = document.startViewTransition(() => flushSync(update))
  // Starting another change early cancels the animation, not the update.
  transition.ready.catch(() => {})
  void transition.finished.finally(() => root.classList.remove('changing-page'))
}
