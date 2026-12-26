import { useEffect, useRef } from 'react'
import { useSiteContent } from './site-content'
import { Art } from './ui'

// The artwork is a surface pushed towards the camera by a depth map (white = near), with embers
// floating in the same 3D space. World units: the artwork is 1 high and lies on z = 0.
const art = { image: '/art/hero-scene.jpg', depth: '/art/hero-depth.png', aspect: 480 / 268 }
const camera = { distance: 1.7, yaw: 0.13, pitch: 0.06, pivot: 0.12 }
const relief = 0.3
// Part of the artwork kept in view when the hero crops it (0-1 from the left / top).
const focus = { x: 0.71, y: 0.2 }
const columns = 240
const rows = 134

const cameraShader = `
uniform vec2 look, offset, scale;
const float distance_ = ${camera.distance.toFixed(3)};
const float pivot = ${camera.pivot.toFixed(3)};
const float pivotX = ${((focus.x - 0.5) * art.aspect).toFixed(3)};
// Turns around the character, not the middle of the picture.
vec4 project(vec3 p) {
  p -= vec3(pivotX, 0.0, pivot);
  p.xz = mat2(cos(look.x), sin(look.x), -sin(look.x), cos(look.x)) * p.xz;
  p.yz = mat2(cos(look.y), sin(look.y), -sin(look.y), cos(look.y)) * p.yz;
  p += vec3(pivotX, 0.0, pivot);
  float w = distance_ - p.z;
  return vec4((p.xy * distance_ + offset * w) * scale, (0.5 - p.z * 0.4) * w, w);
}`

const surfaceVertex = `#version 300 es
in vec2 uv;
uniform sampler2D depthMap;
uniform float time;
out vec2 vUv;
${cameraShader}
void main() {
  vUv = uv;
  float depth = texture(depthMap, uv).r;
  float z = depth * ${relief.toFixed(3)} * (1.0 + 0.03 * sin(time * 1.2));
  vec2 xy = vec2((uv.x - 0.5) * ${art.aspect.toFixed(4)}, 0.5 - uv.y);
  // Undo the perspective growth so the artwork looks unchanged from straight ahead.
  gl_Position = project(vec3(xy * (distance_ - z) / distance_, z));
}`

const surfaceFragment = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D image, depthMap;
uniform vec2 light;
uniform float time;
out vec4 color;
float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float depth = texture(depthMap, vUv).r;
  // Heat shimmer on the sky and water only.
  float far = 1.0 - smoothstep(0.1, 0.35, depth);
  vec2 uv = vUv + far * vec2(sin(vUv.y * 70.0 + time * 1.4), cos(vUv.x * 40.0 + time)) * 0.0012;
  vec3 base = texture(image, uv).rgb;
  // A warm light follows the pointer and catches the sides that face it.
  vec2 e = vec2(0.012, 0.0);
  vec2 slope = vec2(texture(depthMap, vUv - e.xy).r - texture(depthMap, vUv + e.xy).r,
                    texture(depthMap, vUv - e.yx).r - texture(depthMap, vUv + e.yx).r);
  float facing = clamp(dot(slope, light) * -1.1, -0.2, 0.28);
  base *= 1.0 + facing * smoothstep(0.1, 0.4, depth);
  base += vec3(0.9, 0.32, 0.1) * max(facing, 0.0) * 0.12;
  base *= 1.0 - 0.85 * smoothstep(0.93, 1.02, vUv.x);
  base += (noise(gl_FragCoord.xy + fract(time) * 61.0) - 0.5) * 0.035;
  color = vec4(base, 1.0);
}`

const emberVertex = `#version 300 es
in vec4 seed;
uniform float time, pixels;
out float glow;
out float blur;
${cameraShader}
void main() {
  float life = fract(seed.y + time * (0.03 + seed.w * 0.05));
  float z = seed.z * 1.05;
  vec3 p = vec3((seed.x - 0.5) * 2.2 + sin(time * 0.7 + seed.w * 40.0) * 0.05 + life * 0.12, life * 1.3 - 0.65, z);
  gl_Position = project(p);
  blur = smoothstep(0.55, 1.0, seed.z);
  gl_PointSize = pixels * (0.009 + 0.009 * seed.w + blur * 0.022) * distance_ / gl_Position.w;
  glow = sin(life * 3.1416) * (0.55 + 0.45 * sin(time * 4.0 + seed.w * 50.0)) * mix(1.0, 0.4, blur);
}`

const emberFragment = `#version 300 es
precision highp float;
in float glow;
in float blur;
out vec4 color;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float shape = mix(exp(-r * r * 7.0), 0.5, blur) * (1.0 - smoothstep(0.7, 1.0, r));
  color = vec4(mix(vec3(1.0, 0.36, 0.1), vec3(1.0, 0.75, 0.4), exp(-r * 4.0)) * shape * glow, 0.0);
}`

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  console.error('Hero scene shader failed:', gl.getProgramInfoLog(program))
  return null
}

function createShape(gl: WebGL2RenderingContext, program: WebGLProgram, attribute: string, size: number, data: Float32Array) {
  const shape = gl.createVertexArray()
  const location = gl.getAttribLocation(program, attribute)
  gl.bindVertexArray(shape)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(location)
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0)
  return shape
}

function createTexture(gl: WebGL2RenderingContext, unit: number, image: HTMLImageElement) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  // Mirroring continues the picture past its edges when the camera turns.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT)
}

/** Grid of triangles covering the artwork plus a mirrored border. */
function gridVertices() {
  const border = 0.15
  const at = (value: number, count: number) => (value / count) * (1 + border * 2) - border
  const points: number[] = []
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    const [left, right, top, bottom] = [at(x, columns), at(x + 1, columns), at(y, rows), at(y + 1, rows)]
    points.push(left, top, right, top, left, bottom, right, top, right, bottom, left, bottom)
  }
  return new Float32Array(points)
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

function startScene(canvas: HTMLCanvasElement, section: HTMLElement, image: HTMLImageElement, depth: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!gl) return
  const surface = createProgram(gl, surfaceVertex, surfaceFragment)
  const ember = createProgram(gl, emberVertex, emberFragment)
  if (!surface || !ember) return

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const emberCount = window.innerWidth < 700 ? 70 : 170
  const grid = createShape(gl, surface, 'uv', 2, gridVertices())
  const embers = createShape(gl, ember, 'seed', 4, Float32Array.from({ length: emberCount * 4 }, Math.random))
  createTexture(gl, 0, image)
  createTexture(gl, 1, depth)
  const uniforms = (program: WebGLProgram) => (name: string) => gl.getUniformLocation(program, name)
  const inSurface = uniforms(surface)
  const inEmber = uniforms(ember)
  const surfaceView = { look: inSurface('look'), offset: inSurface('offset'), scale: inSurface('scale'), time: inSurface('time') }
  const emberView = { look: inEmber('look'), offset: inEmber('offset'), scale: inEmber('scale'), time: inEmber('time') }
  const lightAt = inSurface('light')
  const pixelsAt = inEmber('pixels')
  gl.useProgram(surface)
  gl.uniform1i(inSurface('image'), 0)
  gl.uniform1i(inSurface('depthMap'), 1)
  gl.blendFunc(gl.ONE, gl.ONE)

  let frame = 0
  let previous = 0
  let time = 10
  let lastPointer = -Infinity
  const target = { x: 0, y: 0 }
  const current = { x: 0, y: 0 }
  const view = { offsetX: 0, offsetY: 0, scaleX: 1, scaleY: 1, pixels: 1 }

  const render = () => {
    const scroll = Math.min(1, Math.max(0, window.scrollY / section.clientHeight))
    const zoom = 1 + scroll * 0.25
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    for (const [program, at] of [[surface, surfaceView], [ember, emberView]] as const) {
      gl.useProgram(program)
      gl.uniform2f(at.look, -current.x * camera.yaw, current.y * camera.pitch - scroll * 0.18)
      gl.uniform2f(at.offset, view.offsetX, view.offsetY)
      gl.uniform2f(at.scale, view.scaleX * zoom, view.scaleY * zoom)
      gl.uniform1f(at.time, time)
    }
    gl.uniform1f(pixelsAt, view.pixels * zoom)
    gl.useProgram(surface)
    gl.uniform2f(lightAt, current.x, current.y - 0.3)
    gl.enable(gl.DEPTH_TEST)
    gl.bindVertexArray(grid)
    gl.drawArrays(gl.TRIANGLES, 0, columns * rows * 6)
    // Embers behind the character stay hidden by it.
    gl.useProgram(ember)
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    gl.bindVertexArray(embers)
    gl.drawArrays(gl.POINTS, 0, emberCount)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
  }
  const resize = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    // Cover the hero, with a little spare for the camera to turn.
    const artHeight = Math.max(height, width / art.aspect) * 1.06
    const visibleX = width / artHeight
    const visibleY = height / artHeight
    const spareX = Math.max(0, art.aspect - visibleX) / 2
    const spareY = Math.max(0, 1 - visibleY) / 2
    view.offsetX = -Math.max(-spareX, Math.min(spareX, (focus.x - 0.5) * art.aspect))
    view.offsetY = -Math.max(-spareY, Math.min(spareY, 0.5 - focus.y))
    view.scaleX = 2 / visibleX
    view.scaleY = 2 / visibleY
    view.pixels = artHeight * ratio
    render()
  }
  const draw = (now: number) => {
    const step = previous ? Math.min(0.05, (now - previous) / 1000) : 0
    previous = now
    time += step
    // Drift gently when nobody is moving the pointer, and on phones.
    if (now - lastPointer > 2500) {
      target.x = Math.sin(time * 0.5) * 0.7
      target.y = Math.cos(time * 0.4) * 0.5
    }
    const ease = 1 - Math.exp(-4 * step)
    current.x += (target.x - current.x) * ease
    current.y += (target.y - current.y) * ease
    render()
    frame = requestAnimationFrame(draw)
  }
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const box = section.getBoundingClientRect()
    target.x = ((event.clientX - box.left) / box.width) * 2 - 1
    target.y = ((event.clientY - box.top) / box.height) * 2 - 1
    lastPointer = performance.now()
  }
  // Fall back to the flat picture underneath if the browser takes the graphics context away.
  const onLost = () => { cancelAnimationFrame(frame); canvas.style.opacity = '0' }

  const sizeObserver = new ResizeObserver(resize)
  sizeObserver.observe(canvas)
  // Stop all work while the hero is off screen.
  const viewObserver = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    previous = 0
    if (entry.isIntersecting && !still && !gl.isContextLost()) frame = requestAnimationFrame(draw)
  })
  viewObserver.observe(canvas)
  section.addEventListener('pointermove', onPointer)
  canvas.addEventListener('webglcontextlost', onLost)
  resize()
  canvas.style.opacity = '1'
  return () => {
    cancelAnimationFrame(frame)
    sizeObserver.disconnect()
    viewObserver.disconnect()
    section.removeEventListener('pointermove', onPointer)
    canvas.removeEventListener('webglcontextlost', onLost)
  }
}

function DepthScene() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    const section = element?.closest('section')
    if (!element || !section) return
    let active = true
    let stop: (() => void) | undefined
    Promise.all([loadImage(art.image), loadImage(art.depth)])
      .then(([image, depth]) => { if (active) stop = startScene(element, section, image, depth) })
      .catch(() => { /* the flat picture stays visible */ })
    return () => { active = false; stop?.() }
  }, [])

  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-30 overflow-hidden bg-ink">
    <img src={art.image} alt="" className="absolute inset-0 size-full object-cover object-[78%_20%]"/>
    <canvas ref={canvas} className="absolute inset-0 size-full opacity-0 transition-opacity duration-500"/>
  </div>
}

export default function HeroScene() {
  const { siteImages } = useSiteContent()
  // Artwork uploaded in the admin dashboard has no depth map, so show it flat.
  if (siteImages.hero) return <Art name="hero" className="absolute inset-0 -z-30 size-full object-cover object-[62%_25%] md:object-[center_17%]"/>
  return <DepthScene/>
}
