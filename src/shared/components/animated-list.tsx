import { Component, createRef, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className: string
  changeKey: boolean | string | number
}

type Snapshot = {
  height: number
  rows: Map<HTMLElement, number>
}

export class AnimatedList extends Component<Props> {
  private list = createRef<HTMLUListElement>()

  getSnapshotBeforeUpdate(previous: Props): Snapshot | null {
    const list = this.list.current
    if (
      !list ||
      previous.changeKey === this.props.changeKey ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return null
    list.getAnimations().forEach((animation) => animation.cancel())
    list.querySelectorAll(':scope > [inert]').forEach((node) => node.remove())
    return {
      height: list.offsetHeight,
      rows: new Map(
        Array.from(list.children, (child) => {
          const row = child as HTMLElement
          return [row, row.offsetTop]
        }),
      ),
    }
  }

  componentDidUpdate(_: Props, _state: unknown, before: Snapshot | null) {
    const list = this.list.current
    if (!list || !before) return
    const timing = { duration: 200, easing: 'ease-out' }
    const height = list.offsetHeight
    if (height !== before.height) {
      list.animate(
        [
          { height: before.height + 'px', overflow: 'hidden' },
          { height: height + 'px', overflow: 'hidden' },
        ],
        timing,
      )
    }
    const bounds = list.getBoundingClientRect()
    for (const child of list.children) {
      const row = child as HTMLElement
      if (bounds.top + row.offsetTop > window.innerHeight) break
      const top = before.rows.get(row)
      if (top === undefined)
        row.animate([{ opacity: 0 }, { opacity: 1 }], timing)
      else if (top !== row.offsetTop)
        row.animate(
          [
            { transform: `translateY(${top - row.offsetTop}px)` },
            { transform: 'none' },
          ],
          timing,
        )
    }
    // Keep removed rows out of the interactive list while it contracts.
    for (const [row, top] of before.rows) {
      if (
        row.isConnected ||
        bounds.top + top > window.innerHeight ||
        bounds.top + top < -window.innerHeight
      )
        continue
      row.inert = true
      Object.assign(row.style, {
        position: 'absolute',
        top: top + 'px',
        left: '0',
        width: '100%',
      })
      list.append(row)
      const exit = row.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 120,
      })
      exit.onfinish = exit.oncancel = () => row.remove()
    }
  }

  render() {
    return (
      <ul ref={this.list} className={'relative ' + this.props.className}>
        {this.props.children}
      </ul>
    )
  }
}
