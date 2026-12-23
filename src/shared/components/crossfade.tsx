import { Component, createRef, type ReactNode } from 'react'

type Props = {
  value: string | number
  className?: string
  children: ReactNode
}

// Capture the old chart before React updates its axes. Only the live chart
// receives input, and a second change can interrupt the fade immediately.
export class Crossfade extends Component<Props> {
  private current = createRef<HTMLDivElement>()
  private outgoing = createRef<HTMLDivElement>()

  getSnapshotBeforeUpdate(previous: Props) {
    if (
      previous.value === this.props.value ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return null
    return this.current.current?.cloneNode(true) ?? null
  }

  componentDidUpdate(
    _: Props,
    _state: unknown,
    snapshot: HTMLDivElement | null,
  ) {
    const old = this.outgoing.current
    const next = this.current.current
    if (!snapshot || !old || !next) return
    snapshot
      .querySelectorAll('[id]')
      .forEach((node) => node.removeAttribute('id'))
    old.replaceChildren(snapshot)
    const timing = { duration: 180, easing: 'ease-out' }
    const fade = snapshot.animate([{ opacity: 1 }, { opacity: 0 }], timing)
    fade.onfinish = fade.oncancel = () => snapshot.remove()
    next.animate([{ opacity: 0 }, { opacity: 1 }], timing)
  }

  render() {
    return (
      <div className={this.props.className}>
        <div className="relative">
          <div ref={this.current}>{this.props.children}</div>
          <div
            ref={this.outgoing}
            inert
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden empty:hidden"
          />
        </div>
      </div>
    )
  }
}
