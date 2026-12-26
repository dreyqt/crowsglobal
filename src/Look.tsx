import type { HTMLAttributes, PointerEvent } from 'react'
import { reducedMotion } from './transitions'

function look(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || reducedMotion()) return
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--look-x', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3))
  event.currentTarget.style.setProperty('--look-y', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3))
}

/** A section whose 3D layers (see "Look" in index.css) follow the mouse, and drift gently on touch screens. */
export default function Look({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section {...props} onPointerMove={look} className={`look ${className}`}/>
}
