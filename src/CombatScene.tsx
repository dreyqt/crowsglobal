import { useEffect, useRef, useState } from 'react'
import Particles from './Particles'
import { reducedMotion } from './transitions'

type Vec3 = [number, number, number]
/** kind: 0 fire, 1 blue magic, 2 the white-gold clash. */
type Blast = { at: number; kind: 0 | 1 | 2; place: Vec3; size: number }
/** A camera shot. Hero and foe are [x, z, height]. */
type Shot = { from: number; eye: Vec3; aim: Vec3; push: number; roll: number; hero: Vec3; foe: Vec3; blasts: Blast[] }

// One loop, cut like a trailer. Times are in seconds from the start of the loop.
const length = 7.6
const shots: Shot[] = [
  { from: 0, eye: [0.4, 0.9, -6], aim: [0, 1.7, 3], push: 0.35, roll: -0.03, hero: [-2.3, -1.4, 1.75], foe: [2.9, 0.8, 2.5], blasts: [{ at: 0.35, kind: 0, place: [0.9, 1.1, 3.2], size: 2.7 }, { at: 1.25, kind: 0, place: [-2.6, 0.9, 4.6], size: 2 }] },
  { from: 2.3, eye: [-1.2, 0.6, -5], aim: [0.2, 1.5, 3], push: 0.5, roll: 0.05, hero: [2, -1.5, 1.6], foe: [-2.7, 1.4, 2.5], blasts: [{ at: 2.55, kind: 1, place: [-0.9, 1.2, 3], size: 2.4 }, { at: 3.3, kind: 1, place: [2.6, 1, 4.4], size: 2 }] },
  { from: 4.4, eye: [0, 1.3, -7], aim: [0, 1.8, 3], push: 0.7, roll: 0, hero: [-2.9, -0.6, 1.8], foe: [3, -0.2, 2.5], blasts: [{ at: 4.6, kind: 0, place: [-3.1, 1, 3.4], size: 1.8 }, { at: 4.95, kind: 1, place: [3.1, 1, 3.4], size: 1.8 }, { at: 5.75, kind: 2, place: [0, 1.4, 3.2], size: 3.2 }] },
]
const stillTime = 6.05

const vertex = `#version 300 es
in vec2 spot; void main(){ gl_Position = vec4(spot, 0., 1.); }`

const fragment = `#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D noise;
uniform vec2 size;
uniform float time, roll, flash, spread;
uniform vec3 eye, aim, hero, foe;
uniform vec4 blast[3];   // place, age (below zero: not yet)
uniform vec2 blastInfo[3]; // kind, size
out vec4 color;

float cloud(vec3 p){ return texture(noise, p).r; }

vec3 glow(float kind){ return kind < .5 ? vec3(1.9,.62,.16) : kind < 1.5 ? vec3(.42,.62,2.2) : vec3(1.9,1.2,.62); }
vec3 burn(float kind, float heat){
  vec3 smoke = kind < .5 ? vec3(.055,.036,.03) : kind < 1.5 ? vec3(.03,.035,.1) : vec3(.07,.05,.045);
  vec3 body = kind < .5 ? vec3(1.75,.36,.05) : kind < 1.5 ? vec3(.22,.3,1.9) : vec3(1.9,.62,.14);
  vec3 core = kind < 1.5 && kind > .5 ? vec3(1.5,2.1,3.4) : vec3(3.2,2.05,.85);
  return mix(mix(smoke, body, smoothstep(.12,.55,heat)), core, smoothstep(.55,1.,heat));
}

// Light that a blast throws on its surroundings.
float power(float age){ return age < 0. ? 0. : (1. - exp(-age*30.)) * exp(-age*1.7); }

// A rolling ball of fire or magic, marched through 3D noise.
vec4 volume(vec3 ro, vec3 rd, float limit, vec4 b, vec2 info, float dither){
  float age = b.w;
  if (age < 0. || age > 3.2) return vec4(0);
  float radius = info.y * (.2 + .8*(1. - exp(-age*5.5)) + age*.1);
  vec3 middle = b.xyz + vec3(0, age*.32, 0);
  vec3 oc = ro - middle;
  float reach = radius*1.45, half_ = dot(oc, rd), h = half_*half_ - dot(oc,oc) + reach*reach;
  if (h < 0.) return vec4(0);
  h = sqrt(h);
  float near = max(0., -half_-h), far = min(limit, -half_+h);
  if (far <= near) return vec4(0);
  const int STEPS = 30;
  float stride = (far-near)/float(STEPS), t = near + stride*dither;
  vec3 light = vec3(0); float clear = 1.;
  float cool = info.x > .5 && info.x < 1.5 ? .62 : .5;
  for (int i = 0; i < STEPS; i++){
    vec3 q = (ro + rd*t - middle);
    float away = length(q)/radius;
    vec3 s = q*.105 + b.xyz*.17 - q/max(length(q),.01)*age*.045;
    float n = cloud(s)*.66 + cloud(s*3.1 + vec3(0,-age*.09,.3))*.34;
    float shape = (1.-away)*.9 + (n-.5)*2.5 - max(0., age-.35)*.26;
    float dens = smoothstep(0., .5, shape);
    if (dens > .004){
      float heat = clamp(1.12 - age*cool + (n-.5)*2.3 - away*.42, 0., 1.);
      float a = 1. - exp(-dens*stride*(2.7/info.y)*1.9);
      light += clear*a*burn(info.x, heat);
      clear *= 1.-a;
      if (clear < .02) break;
    }
    t += stride;
  }
  return vec4(light, 1.-clear);
}

float slope(vec2 p, vec2 a, vec2 b, float ra, float rb){ // tapered limb
  vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  return length(pa-ba*h) - mix(ra,rb,h);
}
// Cloaked swordsman, one unit tall. "side" is the way he faces.
float swordsman(vec2 p, float side){
  p.x *= side;
  float sway = (cloud(vec3(p*.35 + vec2(-time*.09,0), .2))-.5);
  vec2 c = p; c.x += sway*.42*smoothstep(.75,.0,p.y);
  float d = slope(c, vec2(-.03,.74), vec2(-.15,.1), .085, .17);
  d = min(d, slope(p, vec2(.0,.45), vec2(.1,.02), .06, .035));
  d = min(d, slope(p, vec2(-.05,.42), vec2(-.12,.02), .06, .035));
  d = min(d, length((p-vec2(.03,.92))*vec2(1.12,1.)) - .068);
  d = min(d, slope(p, vec2(-.03,.95), vec2(.02,.84), .075, .085));
  d = min(d, slope(p, vec2(.05,.72), vec2(.23,.58), .042, .03));
  d = min(d, slope(p, vec2(.18,.55), vec2(.62,.86), .017, .003));
  d = min(d, slope(p, vec2(.2,.63), vec2(.27,.55), .012, .012));
  return d;
}
// Horned brute.
float brute(vec2 p, float side){
  p.x *= side;
  float rough = (cloud(vec3(p*.9, .7))-.5)*.09;
  float d = slope(p, vec2(-.02,.62), vec2(-.04,.4), .2, .15);
  d = min(d, slope(p, vec2(-.12,.36), vec2(-.17,.03), .095, .06));
  d = min(d, slope(p, vec2(.07,.36), vec2(.13,.03), .095, .06));
  d = min(d, length(p-vec2(.09,.82)) - .083);
  d = min(d, slope(p, vec2(.15,.66), vec2(.34,.46), .085, .06));
  d = min(d, slope(p, vec2(.34,.46), vec2(.42,.62), .055, .045));
  d = min(d, slope(p, vec2(-.18,.68), vec2(-.32,.36), .09, .06));
  d = min(d, slope(p, vec2(.12,.87), vec2(.25,.95), .03, .017));
  d = min(d, slope(p, vec2(.25,.95), vec2(.27,1.08), .017, .003));
  d = min(d, slope(p, vec2(.04,.88), vec2(-.09,.97), .03, .017));
  d = min(d, slope(p, vec2(-.09,.97), vec2(-.1,1.1), .017, .003));
  d = min(d, slope(p, vec2(.36,.38), vec2(.5,1.02), .014, .014));
  vec2 axe = p-vec2(.52,.96);
  d = min(d, max(length(axe)-.15, .1-length(axe-vec2(-.1,.09))));
  return d + rough;
}

void figure(inout vec3 col, vec3 ro, vec3 rd, vec3 who, float side, bool beast, vec3 light){
  float t = (who.y - ro.z)/rd.z;
  if (t < 0.) return;
  vec3 p = ro + rd*t;
  vec2 q = vec2(p.x - who.x*spread, p.y)/who.z;
  if (abs(q.x) > 1.1 || q.y > 1.4 || q.y < -.1) return;
  float d = beast ? brute(q, side) : swordsman(q, side);
  float soft = 1.6*t/(size.y*who.z);
  float body = smoothstep(soft, -soft, d);
  float rim = smoothstep(-.05, 0., d);
  vec3 skin = vec3(.012,.01,.012) + light*(rim*rim*.42 + .02);
  col = mix(col, skin, body);
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5*size)/size.y;
  float cs = cos(roll), sn = sin(roll);
  uv = mat2(cs,-sn,sn,cs)*uv;
  vec3 ro = eye, w = normalize(aim-ro), u = normalize(cross(vec3(0,1,0), w)), v = cross(w,u);
  vec3 rd = normalize(uv.x*u + uv.y*v + 1.25*w);
  float dither = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))) + time*7.);

  vec3 light = vec3(0);
  for (int i = 0; i < 3; i++) light += glow(blastInfo[i].x)*power(blast[i].w)*blastInfo[i].y*.4;

  // Storm sky lit from below, with a ruined skyline.
  float up = max(rd.y, 0.);
  float storm = cloud(vec3(rd.xy*.55/(up+.35) + time*.006, .1))*.65 + cloud(vec3(rd.xy*1.7/(up+.35) - time*.004, .5))*.35;
  vec3 col = mix(vec3(.12,.045,.03), vec3(.018,.017,.026), smoothstep(0.,.4,up)) * (.35 + storm*1.5);
  col += light*.16*pow(storm,2.)*exp(-up*2.2);
  float along = rd.x/max(rd.z,.1);
  float tower = floor(along*13.); float rise = fract(sin(tower*71.7)*437.5);
  float skyline = .035 + cloud(vec3(along*.3,.3,.8))*.13 + step(.62,rise)*rise*.1*step(.18,fract(along*13.))*step(fract(along*13.),.82);
  col = mix(col, vec3(.016,.011,.012) + light*.018, smoothstep(.004,-.004, rd.y - skyline));

  // Broken stone ground.
  float limit = 60.;
  if (rd.y < -.001){
    limit = -ro.y/rd.y;
    vec3 p = ro + rd*limit;
    float stone = cloud(vec3(p.xz*.21,.2))*.6 + cloud(vec3(p.xz*.83,.6))*.4;
    float crack = 1.-abs(cloud(vec3(p.xz*.13,.9))*2.-1.);
    vec3 floor_ = vec3(.034,.028,.028)*(.25+stone*1.6);
    for (int i = 0; i < 3; i++){
      float age = blast[i].w; if (age < 0.) continue;
      vec3 g = glow(blastInfo[i].x); float s = blastInfo[i].y;
      float r = length(p.xz - blast[i].xz);
      floor_ += g*power(age)*s*(.12+stone*stone*1.5)/(1.+r*r*.28);
      floor_ += g*smoothstep(.93,1.,crack)*exp(-r*.42)*exp(-age*.8)*2.2;
      float wave = r - age*7.5;
      floor_ += g*exp(-wave*wave*5.)*exp(-age*2.4)*1.6*(.4+stone);
    }
    col = mix(col, floor_, exp(-limit*.035));
  }

  // The dome that races out of every hit.
  for (int i = 0; i < 3; i++){
    float age = blast[i].w; if (age < 0. || age > .9) continue;
    float r = age*8.*(.5+blastInfo[i].y*.2);
    vec3 oc = ro - blast[i].xyz; float b = dot(oc,rd); float miss = sqrt(max(dot(oc,oc)-b*b,0.));
    if (b < 0.) col += glow(blastInfo[i].x)*exp(-pow((miss-r)*4.5,2.))*exp(-age*5.)*.75;
  }
  for (int i = 0; i < 3; i++){
    vec4 v4 = volume(ro, rd, limit, blast[i], blastInfo[i], dither);
    col = col*(1.-v4.a) + v4.rgb;
    float age = blast[i].w;
    if (age >= 0.){ vec3 oc = blast[i].xyz - ro; float miss = length(cross(oc, rd)); col += glow(blastInfo[i].x)*power(age)*blastInfo[i].y*.16/(1.+miss*miss*1.3); }
  }
  // Lightning crawls over blue magic.
  for (int i = 0; i < 3; i++){
    float age = blast[i].w; if (blastInfo[i].x < .5 || age < 0. || age > 1.) continue;
    vec3 p = ro + rd*((blast[i].z-ro.z)/rd.z) - blast[i].xyz;
    float turn = atan(p.y,p.x), far = length(p.xy);
    float jag = cloud(vec3(p.xy*.33, floor(time*17.)*.37))*2. - 1.;
    float bolt = .012/(abs(sin(turn*2.5 + float(i)*2. + floor(time*17.)*1.7 + jag*5.))*far + .02);
    col += vec3(.5,.7,1.7)*min(bolt,1.4)*smoothstep(blastInfo[i].y*1.7,.3,far)*(1.-age);
  }

  float facing = hero.x < foe.x ? 1. : -1.;
  figure(col, ro, rd, foe, -facing, true, light);
  figure(col, ro, rd, hero, facing, false, light);

  col += (light*.05 + vec3(.05))*flash;
  col = 1. - exp(-col*1.35);
  color = vec4(pow(col, vec3(.86)), 1.);
}`

const side = 48
let baked: Uint8Array | undefined
/** Tiling 3D cloud noise, four octaves deep. */
function cloudTexture() {
  if (baked) return baked
  const total = new Float32Array(side ** 3)
  for (const [cells, weight] of [[4, 0.5], [8, 0.27], [16, 0.15], [24, 0.08]]) {
    const grid = Float32Array.from({ length: cells ** 3 }, Math.random)
    const low = new Int32Array(side), high = new Int32Array(side), mix = new Float32Array(side)
    for (let i = 0; i < side; i++) {
      const at = i * cells / side
      low[i] = Math.floor(at)
      high[i] = (low[i] + 1) % cells
      const f = at - low[i]
      mix[i] = f * f * (3 - 2 * f)
    }
    let index = 0
    for (let z = 0; z < side; z++) for (let y = 0; y < side; y++) {
      const rows = [low[z] * cells + low[y], low[z] * cells + high[y], high[z] * cells + low[y], high[z] * cells + high[y]].map(row => row * cells)
      for (let x = 0; x < side; x++) {
        const [a, b, c, d] = rows.map(row => grid[row + low[x]] + (grid[row + high[x]] - grid[row + low[x]]) * mix[x])
        const near = a + (b - a) * mix[y]
        const far = c + (d - c) * mix[y]
        total[index++] += (near + (far - near) * mix[z]) * weight
      }
    }
  }
  // Stretch the contrast so that the clouds use the whole range.
  baked = Uint8Array.from(total, value => Math.max(0, Math.min(255, (value - 0.5) * 1.75 * 255 + 128)))
  return baked
}

/** Draws the battle into `host`. Returns undefined where WebGL2 is missing, and the plain backdrop stays. */
function battle(host: HTMLElement, onHit: (kind: Blast['kind']) => void) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  const release = () => { canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Combat scene:', gl.getProgramInfoLog(program))
    release()
    return
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const spot = gl.getAttribLocation(program, 'spot')
  gl.enableVertexAttribArray(spot)
  gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture())
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, side, side, side, 0, gl.RED, gl.UNSIGNED_BYTE, cloudTexture())
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const places = Object.fromEntries(['size', 'time', 'roll', 'flash', 'spread', 'eye', 'aim', 'hero', 'foe', 'blast', 'blastInfo'].map(name => [name, at(name)]))
  host.append(canvas)

  const view = host.closest<HTMLElement>('.look')
  let quality = 0.7
  let look = [0, 0]
  const resize = () => {
    const scale = Math.min(quality, 1000 / Math.max(host.clientWidth, 1) * quality / 0.7)
    canvas.width = Math.max(1, Math.round(host.clientWidth * scale))
    canvas.height = Math.max(1, Math.round(host.clientHeight * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  const draw = (time: number, step = 0) => {
    const shot = shots.filter(item => item.from <= time).at(-1)!
    const aspect = canvas.width / canvas.height
    const spread = Math.min(1, aspect / 1.55)
    let shake = 0
    let flash = 0
    const spots = new Float32Array(12).fill(-1)
    const info = new Float32Array(6).fill(1)
    shot.blasts.forEach((blast, index) => {
      const age = time - blast.at
      spots.set([blast.place[0] * spread, blast.place[1], blast.place[2], age], index * 4)
      info.set([blast.kind, blast.size], index * 2)
      if (age < 0) return
      shake += Math.exp(-age * 4.5) * blast.size * 0.045
      flash += Math.exp(-age * 11) * blast.size * 0.5
    })
    const ease = Math.min(1, step * 4)
    look = ['--look-x', '--look-y'].map((name, index) => look[index] + (Number(view?.style.getPropertyValue(name) || 0) - look[index]) * ease)
    const wobble = (speed: number) => (Math.sin(time * speed) + Math.sin(time * speed * 1.73 + 2)) * shake
    const travel = (time - shot.from) * shot.push
    gl.uniform2f(places.size, canvas.width, canvas.height)
    gl.uniform1f(places.time, time)
    gl.uniform1f(places.roll, shot.roll + wobble(53) * 0.13)
    gl.uniform1f(places.flash, flash)
    gl.uniform1f(places.spread, spread)
    gl.uniform3f(places.eye, shot.eye[0] + look[0] * 0.45 + wobble(61), Math.max(0.25, shot.eye[1] - look[1] * 0.2 + wobble(47)), shot.eye[2] + travel)
    gl.uniform3f(places.aim, shot.aim[0] + wobble(37) * 0.7, shot.aim[1] + wobble(43) * 0.7, shot.aim[2])
    gl.uniform3fv(places.hero, shot.hero)
    gl.uniform3fv(places.foe, shot.foe)
    gl.uniform4fv(places.blast, spots)
    gl.uniform2fv(places.blastInfo, info)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  let frame = 0
  let previous = 0
  let time = 0
  let slow = 0
  const tick = (now: number) => {
    const gap = previous ? (now - previous) / 1000 : 0
    previous = now
    const step = Math.min(gap, 0.05)
    const next = time + step
    for (const blast of shots.flatMap(shot => shot.blasts)) if (blast.at > time && blast.at <= next) onHit(blast.kind)
    time = next % length
    // Slower graphics chips get a softer picture instead of a stutter.
    slow = gap > 0.024 && gap < 0.4 ? slow + 1 : Math.max(0, slow - 0.5)
    if (slow > 14 && quality > 0.3) { quality *= 0.78; slow = 0; resize() }
    draw(time, step)
    frame = requestAnimationFrame(tick)
  }
  const stop = () => { cancelAnimationFrame(frame); frame = 0; previous = 0 }
  const sizes = new ResizeObserver(() => { resize(); draw(frame ? time : reducedMotion() ? stillTime : time) })
  sizes.observe(host)
  return {
    play() { if (frame || reducedMotion()) return; time = 0; frame = requestAnimationFrame(tick) },
    stop,
    end() { stop(); sizes.disconnect(); release() },
  }
}

const sparkColors = ['#ffb054', '#9db8ff', '#ffe3ac']

/** Fire and magic in real time: volumetric blasts, a shaking camera and quick cuts between shots. */
export default function CombatScene({ playing }: { playing: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof battle>>(undefined)
  const [hit, setHit] = useState<{ count: number; kind: Blast['kind'] }>({ count: 0, kind: 0 })

  useEffect(() => {
    if (!host.current) return
    scene.current = battle(host.current, kind => setHit(last => ({ count: last.count + 1, kind })))
    return () => scene.current?.end()
  }, [])
  useEffect(() => {
    if (!host.current || !playing) return
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) scene.current?.play(); else scene.current?.stop() })
    observer.observe(host.current)
    // Keep moving while the slide fades out.
    return () => { observer.disconnect(); const leaving = scene.current; setTimeout(() => leaving?.stop(), 1000) }
  }, [playing])

  return <div className="feature-combat"><div ref={host} className="absolute inset-0"/><Particles count={0} burst={hit.count} color={sparkColors[hit.kind]}/></div>
}
