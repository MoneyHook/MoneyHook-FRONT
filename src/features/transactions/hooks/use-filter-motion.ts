import { useLayoutEffect, useRef } from 'react'

const selector =
  '[data-filter-chips] > *, [data-month-summary], [data-transaction-id], [data-day-heading]'
const timing = { duration: 200, easing: 'ease-out' }

export function useFilterMotion(locationKey: string) {
  const content = useRef<HTMLDivElement>(null)
  const previous = useRef<Map<HTMLElement, DOMRect> | null>(null)

  // Measure only on user actions, before the URL update changes the list.
  function captureFilters() {
    const root = content.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    previous.current = new Map(
      Array.from(root.querySelectorAll<HTMLElement>(selector), (element) => [
        element,
        element.getBoundingClientRect(),
      ]),
    )
  }

  useLayoutEffect(() => {
    const root = content.current
    const before = previous.current
    previous.current = null
    if (!root || !before) return

    const positions = Array.from(
      root.querySelectorAll<HTMLElement>(selector),
      (element) => ({
        element,
        rect: element.getBoundingClientRect(),
      }),
    )
    for (const { element, rect } of positions) {
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue
      const old = before.get(element)
      if (!old) {
        element.animate([{ opacity: 0 }, { opacity: 1 }], timing)
        continue
      }
      const x = old.left - rect.left
      const y = old.top - rect.top
      if (x || y)
        element.animate(
          [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }],
          timing,
        )
    }

    // Removed chips fade independently and never intercept the next tap.
    for (const [element, rect] of before) {
      if (element.isConnected || !element.hasAttribute('data-filter-chip'))
        continue
      const ghost = element.cloneNode(true) as HTMLElement
      ghost.inert = true
      Object.assign(ghost.style, {
        position: 'fixed',
        left: `${rect.left}px`,
        top: `${rect.top}px`,
      })
      document.body.append(ghost)
      const fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 120,
      })
      fade.onfinish = fade.oncancel = () => ghost.remove()
    }
  }, [locationKey])

  return { content, captureFilters }
}
