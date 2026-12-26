import { useEffect, useRef, type VideoHTMLAttributes } from 'react'
import { reducedMotion } from './transitions'

type Props = Omit<VideoHTMLAttributes<HTMLVideoElement>, 'src'> & { src: string; playing?: boolean; still?: number }

/** A silent clip that only downloads near the screen and only plays while it is visible. Without `playing`, reduced-motion visitors get a still. `still` is the second shown while paused. `src` is a .webm with an .mp4 beside it, or a lone .mp4. */
export default function LazyVideo({ src, playing = !reducedMotion(), still = 0.01, loop = true, ...props }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const element = video.current
    if (!element) return
    if (playing && still > 0.1) element.currentTime = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && element.preload === 'none') element.preload = 'metadata'
      if (entry.isIntersecting && playing) element.play().catch(() => { /* autoplay blocked: the still stays */ })
      else element.pause()
    }, { threshold: 0.15 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [playing, src, still])
  return <video key={src} ref={video} muted playsInline loop={loop} preload="none" {...props}>
    {src.endsWith('.webm')&&<source src={`${src}#t=${still}`} type="video/webm"/>}<source src={`${src.replace(/\.webm$/, '.mp4')}#t=${still}`} type="video/mp4"/>
  </video>
}
