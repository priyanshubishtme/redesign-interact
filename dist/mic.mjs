// Hand-built microphone. The head uses a tiled weave as both colour and relief.
import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
function grille() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const c = tile.getContext('2d')
  c.fillStyle = '#0c1230'
  c.fillRect(0, 0, 128, 128)
  for (let i = -2; i < 5; i++) {
    for (const d of [-1, 1]) {
      const x = i * 64
      const g = c.createLinearGradient(x - 10, 10 * d, x + 10, -10 * d)
      ;['#181b2c', '#65687d', '#eaefff', '#989db0', '#2a334a'].forEach((color, j) =>
        g.addColorStop(j / 4, color),
      )
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x + d * 128, 128)
      c.lineWidth = 23
      c.strokeStyle = g
      c.stroke()
    }
  }
  const map = new T.CanvasTexture(tile)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(31, 16)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}
export function mount(holder, motion) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 40)
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  const canvas = renderer.domElement
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
  const mic = new T.Group(),
    sparkles = new T.Group()
  scene.add(mic, sparkles)
  const paint = (color, metalness = 0.1, roughness = 0.28) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  function piece(geometry, material, y, x = 0, z = 0, parent = mic) {
    const obj = new T.Mesh(geometry, material)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const cobalt = paint(0x163be1, 0.38, 0.24),
    orange = paint(0xff600f, 0.18, 0.26),
    dark = paint(0x121832, 0.35),
    silver = paint(0xc3cbdf, 0.6, 0.23),
    cream = paint(0xfff1dc, 0.06, 0.22)
  const band = (r, y, h, mat, r2 = r) => piece(new T.CylinderGeometry(r, r2, h, 80), mat, y)
  const bead = (r, y, thickness, mat) => {
    piece(new T.TorusGeometry(r, thickness, 14, 80), mat, y).rotation.x = Math.PI / 2
  }
  band(0.46, -0.94, 3.24, cobalt, 0.33)
  band(0.36, -2.56, 0.18, dark, 0.325)
  bead(0.335, -2.65, 0.03, silver)
  band(0.364, -2.44, 0.11, orange)
  band(0.352, -2.33, 0.045, cream)
  band(0.44, 0.485, 0.17, dark)
  band(0.51, 0.68, 0.3, silver, 0.44)
  bead(0.51, 0.8, 0.05, dark)
  const map = grille()
  piece(
    new T.SphereGeometry(0.975, 88, 55),
    new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.045, roughness: 0.52, metalness: 0.38 }),
    1.625,
  )
  band(1.002, 1.63, 0.115, silver)
  bead(0.985, 1.59, 0.026, dark)
  bead(0.985, 1.7, 0.03, silver)
  band(0.62, 0.842, 0.105, orange)
  bead(0.58, 0.802, 0.04, orange)
  // Rounded reporter flag with a sculpted waveform on each face.
  piece(new RoundedBoxGeometry(1.48, 1.24, 1.48, 5, 0.15), cream, -0.1)
  for (let side = 0; side < 4; side++) {
    const flag = new T.Group()
    mic.add(flag)
    flag.rotation.y = (side * Math.PI) / 2
    ;[0.21, 0.51, 0.76, 0.4, 0.27].forEach((h, i) =>
      piece(new RoundedBoxGeometry(0.105, h, 0.055, 4, 0.045), cobalt, -0.1, (i - 2) * 0.166, 0.753, flag),
    )
  }
  for (let i = 0; i < 6; i++) bead(0.378 - i * 0.003, -1.68 - i * 0.074, 0.013, dark)
  function sparkle(x, y, s) {
    const shape = new T.Shape()
    shape.moveTo(0, 1)
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2,
        cos = Math.cos(a),
        sin = Math.sin(a)
      shape.quadraticCurveTo(0.14 * cos + 0.14 * sin, 0.14 * cos - 0.14 * sin, cos, -sin)
    }
    const star = piece(
      new T.ExtrudeGeometry(shape, { depth: 0.16, bevelSize: 0.065, bevelThickness: 0.08, bevelSegments: 4 }),
      paint(0xffb115, 0.35, 0.23),
      y,
      x,
      0.05,
      sparkles,
    )
    star.scale.setScalar(s)
  }
  sparkle(1.64, 0.42, 0.37)
  sparkle(1.98, 1.1, 0.16)
  sparkle(-1.63, -1.21, 0.26)
  scene.add(new T.HemisphereLight(0xe6f1ff, 0x9e9bff, 1.95))
  function light(x, y, z, color, power) {
    const l = new T.DirectionalLight(color, power)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(-4, 5, 3, 0xffedce, 3.1)
  light(4, 1, -3, 0xffffff, 4.8)
  light(2, -2, 5, 0xaddaff, 1.4)
  let startX = null,
    spin = -0.24,
    target = spin,
    hover = 0,
    scroll = 0,
    raf,
    seen = false,
    dead = false
  function resize() {
    const w = holder.clientWidth,
      h = holder.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.position.z = 10.3 * Math.max(1, 0.78 / camera.aspect)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    wake()
  }
  function paintFrame(now) {
    raf = null
    if (dead || !seen || document.hidden) return
    const t = motion.matches ? 0 : now * 0.001
    spin += (target - spin) * 0.115
    mic.position.y = 0.11 * Math.sin(t * 1.55)
    mic.rotation.order = 'ZXY'
    mic.rotation.x = 0.17 + hover
    mic.rotation.z = 0.47 + 0.065 * Math.sin(t * 1.22)
    mic.rotation.y = spin + Math.sin(t * 0.92) * 0.22 + scroll
    sparkles.rotation.y = Math.sin(t) * 0.23
    sparkles.rotation.z = Math.sin(t * 1.3) * 0.075
    renderer.render(scene, camera)
    if (!motion.matches || Math.abs(target - spin) > 0.003) wake()
  }
  function wake() {
    if (!raf && !dead) raf = requestAnimationFrame(paintFrame)
  }
  function scrollScene() {
    if (!seen || motion.matches) {
      scroll = 0
      return
    }
    const b = holder.getBoundingClientRect()
    scroll = ((b.top + b.height / 2 - innerHeight / 2) / innerHeight) * 1.9
  }
  const observer = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting
    scrollScene()
    wake()
  })
  const sizeObserver = new ResizeObserver(resize)
  canvas.onpointerdown = (e) => {
    startX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (startX !== null) {
      target += (e.clientX - startX) * 0.019
      startX = e.clientX
    } else if (!motion.matches) hover = (e.offsetY / canvas.clientHeight - 0.5) * 0.45
    wake()
  }
  canvas.onlostpointercapture = () => {
    startX = null
  }
  canvas.onpointerleave = () => {
    hover = 0
  }
  const fallback = holder.querySelector('.placeholder')
  canvas.addEventListener('webglcontextlost', () => {
    fallback.hidden = false
    canvas.hidden = true
    seen = false
  })
  holder.append(canvas)
  fallback.hidden = true
  resize()
  observer.observe(holder)
  sizeObserver.observe(holder)
  window.addEventListener('scroll', scrollScene, { passive: true })
  document.addEventListener('visibilitychange', wake)
  motion.addEventListener('change', wake)
  return () => {
    dead = true
    cancelAnimationFrame(raf)
    observer.disconnect()
    sizeObserver.disconnect()
    window.removeEventListener('scroll', scrollScene)
    document.removeEventListener('visibilitychange', wake)
    motion.removeEventListener('change', wake)
    scene.traverse((mesh) => {
      mesh.geometry?.dispose()
      mesh.material?.dispose()
    })
    map.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
