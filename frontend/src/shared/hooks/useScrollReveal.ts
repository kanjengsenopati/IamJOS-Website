import { useEffect } from 'react'

/**
 * Observes all `.iamjos-reveal` and `.iamjos-reveal-slide` elements inside `containerRef`
 * and adds `.iamjos-reveal-visible` once they enter the viewport.
 */
export function useScrollReveal(
  containerRef: React.RefObject<HTMLElement | null>,
  deps: ReadonlyArray<unknown> = [],
) {
  useEffect(() => {
    const root = containerRef.current
    if (!root) return

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>('.iamjos-reveal, .iamjos-reveal-slide'),
    )
    if (targets.length === 0) return

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('iamjos-reveal-visible'))
      return
    }

    let rafId = 0
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target
            rafId = window.requestAnimationFrame(() => {
              el.classList.add('iamjos-reveal-visible')
            })
            observer.unobserve(el)
          }
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
    )

    targets.forEach((el) => observer.observe(el))
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, ...deps])
}
