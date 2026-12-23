export function highlightTransactionChange(element: HTMLElement | null) {
  if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  const backgroundColor = 'var(--accent)'
  element.animate(
    [
      { backgroundColor, offset: 0 },
      { backgroundColor, offset: 0.35 },
      { backgroundColor: getComputedStyle(element).backgroundColor },
    ],
    { duration: 950, easing: 'ease-out' },
  )
}
