import type { CSSProperties } from 'react'
import { useSiteContent } from './site-content'

/** One figure: a class family (cut-out) or a weapon (render on black). x runs from -1 to 1, depth 0 is the front. */
type Figure = { family?: number; weapon?: number; awakened?: boolean; x: number; depth: number }
type Scene = { glow: string; figures: Figure[] }

const army: Figure[] = [{ family: 0, x: -0.8, depth: 2 }, { family: 4, x: 0.8, depth: 2 }, { family: 1, x: -0.42, depth: 1 }, { family: 3, x: 0.42, depth: 1 }, { family: 2, x: 0, depth: 0 }]
const solo = (weapon: number, glow: string, awakened = false): Scene => ({ glow, figures: [{ weapon, awakened, x: 0, depth: 0 }] })

/** 3D scenes built from the class renders. Any artwork name listed here is drawn as a scene instead of a picture. */
export const artScenes: Record<string, Scene> = {
  hero: { glow: '#c23a1c', figures: [{ family: 1, x: -0.4, depth: 1 }, { family: 0, x: 0.22, depth: 0 }] },
  community: { glow: '#a8691c', figures: army },
  citadel: { glow: '#a8691c', figures: army },
  battle: { glow: '#c23a1c', figures: [{ family: 3, x: -0.62, depth: 1 }, { family: 4, x: 0.62, depth: 1 }, { family: 0, x: 0, depth: 0 }] },
  dragon: { glow: '#7a4fd0', figures: [{ family: 0, x: -0.5, depth: 1 }, { family: 2, x: 0.5, depth: 1 }, { family: 3, x: 0, depth: 0 }] },
  duel: { glow: '#c23a1c', figures: [{ family: 1, x: -0.42, depth: 0 }, { family: 0, x: 0.42, depth: 0 }] },
  warrior: solo(0, '#a8691c'), swordman: solo(4, '#c23a1c'), hunter: solo(5, '#6f8f2c'), witch: solo(8, '#6a4fd8'), gunner: solo(11, '#1f8f86'),
  spear: solo(1, '#a8691c', true), shield: solo(2, '#8c6a3a'), twin: solo(3, '#c23a1c'), dagger: solo(6, '#6f8f2c'), rapier: solo(7, '#a8691c'), wand: solo(9, '#5f8fd8'), orb: solo(10, '#a8691c', true),
}

export default function ArtScene({ scene, alt = '', className = '' }: { scene: Scene; alt?: string; className?: string }) {
  const { classes } = useSiteContent()
  const weapons = classes.flatMap(family => family.weapons)
  return <div role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`art-scene ${className}`} style={{ '--glow': scene.glow } as CSSProperties}>
    <i className="art-rays"/><i className="art-ring"/>
    {scene.figures.map((figure, index) => {
      const weapon = figure.weapon === undefined ? undefined : weapons[figure.weapon]
      const stills = weapon?.stageCharacterImages
      const src = weapon ? (figure.awakened ? stills?.[4] : undefined) ?? stills?.[3] ?? stills?.[2] ?? classes[0]?.image : classes[figure.family ?? 0]?.image
      return src && <img key={index} src={src} alt="" loading="lazy" className={weapon ? 'art-render' : ''} style={{ '--x': figure.x, '--depth': figure.depth } as CSSProperties}/>
    })}
  </div>
}
