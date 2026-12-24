import { useEffect } from 'react'

/**
 * Observes all `.iamjos-reveal` and `.iamjos-reveal-slide` elements inside `containerRef`
 * and sets `data-revealed="true"` once they enter the viewport.
 * Using a data attribute instead of classList prevents React re-renders with dynamic
 * `className` props (such as FAQ accordions) from ever wiping out the revealed state.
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
    ).filter((el) => el.getAttribute('data-revealed') !== 'true')
    if (targets.length === 0) return

    const markRevealed = (el: Element) => {
      el.setAttribute('data-revealed', 'true')
      el.classList.add('iamjos-reveal-visible')
    }

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach(markRevealed)
      return
    }

    const rafIds: number[] = []
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target
            const id = window.requestAnimationFrame(() => markRevealed(el))
            rafIds.push(id)
            observer.unobserve(el)
          }
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
    )

    targets.forEach((el) => observer.observe(el))
    return () => {
      rafIds.forEach((id) => window.cancelAnimationFrame(id))
      observer.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, ...deps])
}
