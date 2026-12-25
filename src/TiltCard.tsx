import type { PointerEvent, ReactNode } from 'react'

/** Tilts its child towards the mouse. Touch and reduced-motion visitors get a still card. */
export default function TiltCard({ children }: { children: ReactNode }) {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--tilt-x', String((event.clientX - box.left) / box.width - 0.5))
    event.currentTarget.style.setProperty('--tilt-y', String((event.clientY - box.top) / box.height - 0.5))
  }
  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty('--tilt-x')
    event.currentTarget.style.removeProperty('--tilt-y')
  }
  return <div className="tilt-card" onPointerMove={tilt} onPointerLeave={reset}>{children}</div>
}
