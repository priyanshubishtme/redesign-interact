// Hand-built microphone. The head uses a tiled weave as both colour and relief.
import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
function grille() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const c = tile.getContext('2d')
  c.fillStyle = '#040505'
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
  map.repeat.set(24, 13)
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
  const mic = new T.Group()
  scene.add(mic)
  // An equirectangular studio light rig provides long, distinct metal reflections.
  const studio = document.createElement('canvas')
  studio.width = 1024
  studio.height = 512
  const ctx = studio.getContext('2d')
  ctx.fillStyle = '#060707'
  ctx.fillRect(0, 0, 1024, 512)
  for (const [x, y, w, h, col] of [
    [75, 5, 74, 440, '#e6eadc'],
    [347, 84, 37, 400, '#fff'],
    [432, 0, 138, 165, '#d4d5d8'],
    [625, 30, 20, 360, '#efffb3'],
    [750, 110, 88, 290, '#c8cdd2'],
    [898, 70, 10, 420, '#fff'],
  ]) {
    ctx.fillStyle = col
    ctx.fillRect(x, y, w, h)
  }
  const env = new T.CanvasTexture(studio)
  env.mapping = T.EquirectangularReflectionMapping
  env.colorSpace = T.SRGBColorSpace
  scene.environment = env
  scene.environmentIntensity = 2.4
  const paint = (color, metalness = 0.76, roughness = 0.25) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  function piece(geometry, material, y, x = 0, z = 0, parent = mic) {
    const obj = new T.Mesh(geometry, material)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const handle = paint(0x343634, 0.83, 0.28),
    black = paint(0x101211, 0.4, 0.33),
    steel = paint(0xd1d3cf, 1, 0.19),
    gun = paint(0x81837c, 0.94, 0.26)
  const acid = new T.MeshBasicMaterial({ color: 0xd2fa6c })
  const band = (r, y, h, mat, r2 = r) => piece(new T.CylinderGeometry(r, r2, h, 96), mat, y)
  const bead = (r, y, thickness, mat) => {
    piece(new T.TorusGeometry(r, thickness, 10, 96), mat, y).rotation.x = Math.PI / 2
  }
  const studioMode = !!holder.closest('.room')
  const map = grille()
  let indicator
  if (studioMode) {
    // Capsule held between two pivot pins on a weighted tabletop yoke.
    band(1.26, -2.32, 0.19, black, 1.32)
    band(1.19, -2.18, 0.1, gun, 1.25)
    bead(1.23, -2.205, 0.018, acid)
    band(0.24, -1.99, 0.25, handle, 0.4)
    band(0.15, -1.49, 0.82, gun)
    band(0.196, -1.2, 0.24, black)
    piece(new RoundedBoxGeometry(2.42, 0.24, 0.27, 4, 0.118), handle, -1.06)
    for (const side of [-1, 1]) {
      piece(new RoundedBoxGeometry(0.21, 1.98, 0.28, 4, 0.103), handle, -0.12, 1.11 * side)
      for (const [radius, height, x, mat] of [
        [0.14, 0.36, 0.9, gun],
        [0.28, 0.12, 1.21, steel],
        [0.225, 0.1, 1.32, black],
        [0.115, 0.1, 1.36, gun],
      ]) {
        const bolt = piece(new T.CylinderGeometry(radius, radius, height, 48), mat, 0.7, x * side)
        bolt.rotation.z = Math.PI / 2
      }
    }
    const capsule = new T.Group()
    mic.add(capsule)
    capsule.rotation.x = -0.18
    capsule.position.y = 0.7
    const body = (w, h, d, y, r, mat, z = 0) =>
      piece(new RoundedBoxGeometry(w, h, d, 6, r), mat, y, 0, z, capsule)
    const mesh = new T.MeshStandardMaterial({
      color: 0x91958d,
      map,
      bumpMap: map,
      bumpScale: 0.03,
      metalness: 0.82,
      roughness: 0.52,
    })
    map.repeat.set(10, 12)
    body(1.69, 2.96, 1.36, 0.16, 0.58, gun)
    body(1.62, 2.81, 1.34, 0.17, 0.56, black, 0.05)
    body(1.51, 2.26, 1.24, 0.39, 0.48, mesh, 0.15)
    for (let j = 0; j < 9; j++) {
      const y = 1.28 - j * 0.18
      const length = 1.58 - Math.max(0, y - 1.03) * 0.9
      body(length, 0.072, 1.43, y, 0.036, gun, 0.07)
    }
    body(0.144, 1.9, 0.085, 0.51, 0.04, handle, 0.767)
    body(1.58, 0.81, 1.42, -0.71, 0.34, handle, 0.003)
    body(0.87, 0.37, 0.06, -0.62, 0.03, black, 0.722)
    indicator = new T.MeshBasicMaterial({ color: 0xd2fa6c })
    for (let i = -3; i <= 3; i++)
      piece(
        new RoundedBoxGeometry(0.042, 0.22 - Math.abs(i) * 0.046, 0.035, 2, 0.014),
        indicator,
        -0.62,
        0.085 * i,
        0.76,
        capsule,
      )
    const knob = piece(new T.CylinderGeometry(0.135, 0.135, 0.135, 36), gun, -0.965, 0, 0.655, capsule)
    knob.rotation.x = Math.PI / 2
  } else {
    band(0.405, -0.84, 3.5, handle, 0.292)
    band(0.301, -2.55, 0.28, black, 0.284)
    bead(0.277, -2.686, 0.013, steel)
    band(0.294, -2.5, 0.04, acid)
    for (let j = 0; j < 12; j++) bead(0.298 + j * 0.002, -2.38 + j * 0.039, 0.009, black)
    band(0.416, 0.39, 0.6, black, 0.396)
    for (let i = 0; i < 5; i++) bead(0.416, 0.54 - i * 0.05, 0.013, gun)
    bead(0.405, 0.14, 0.013, steel)
    band(0.545, 0.78, 0.225, gun, 0.421)
    band(0.484, 0.697, 0.035, acid)
    band(0.562, 0.905, 0.068, black)
    bead(0.56, 0.93, 0.023, steel)

    const cover = new T.MeshStandardMaterial({
      color: 0xe6e8e5,
      map,
      bumpMap: map,
      bumpScale: 0.07,
      roughness: 0.33,
      metalness: 0.7,
    })
    piece(new T.SphereGeometry(0.832, 96, 80), cover, 1.64).scale.y = 1.14
    band(0.842, 1.64, 0.108, gun)
    bead(0.831, 1.59, 0.014, steel)
    bead(0.831, 1.69, 0.014, steel)
    // Raised equaliser mark, illuminated power switch and engraved grip.
    for (let side = 0; side < 2; side++) {
      const logo = new T.Group()
      logo.rotation.y = side * Math.PI
      mic.add(logo)
      ;[0.105, 0.21, 0.31, 0.245, 0.127].forEach((h, i) => {
        const u = (i - 2) * 0.061
        piece(new RoundedBoxGeometry(0.036, h, 0.02, 3, 0.01), acid, -0.26, u, 0.396 - u * u * 1.26, logo)
      })
    }
    piece(new RoundedBoxGeometry(0.208, 0.57, 0.05, 5, 0.024), black, -1.09, 0, 0.361)
    piece(new RoundedBoxGeometry(0.144, 0.24, 0.046, 4, 0.021), gun, -1.15, 0, 0.398)
    piece(new RoundedBoxGeometry(0.049, 0.049, 0.023, 3, 0.01), acid, -0.907, 0, 0.395)
    for (let j = 0; j < 4; j++)
      piece(new T.BoxGeometry(0.104, 0.008, 0.01), black, -1.18 + j * 0.024, 0, 0.422)
  }
  scene.add(new T.HemisphereLight(0xffffff, 0x333530, 0.62))
  function light(x, y, z, color, power) {
    const l = new T.DirectionalLight(color, power)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(-4, 6, 2, 0xfffef7, 3.9)
  light(3, 3, -2, 0xedffc3, 6.2)
  light(0.45, -1, 4, 0xe0e3eb, 0.87)
  // Each thread is a single strip sampled in a vertex shader. Some wrap
  // around the microphone and pass in front, others disappear behind it.
  const coords = []
  const vertex = `uniform float time;uniform float gain;varying float intensity;
  void main(){
   float x=position.x,t=position.y;
   float a=sin(time*.46+x*.86+t*1.74),b=cos(time*.42-x*1.17+t*1.3);
   float z=sin(x*.97+time*.21+t*2.)*.9-.52;
   float y=.26*x+.04+(a*.82+b*.39)*(1.+gain*.52)+t*.38;
   intensity=(.08+.33*pow(1.-abs(t),3.))*(.64+.35*cos(x*2.+time+t));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,z,1.);
  }`
  const uniforms = { time: { value: 0 }, gain: { value: 0 } }
  for (let k = -27; k <= 27; k++) {
    const start = coords.length / 3
    for (let i = 0; i <= 164; i++) {
      const x = -7 + (i * 14) / 164
      coords.push(x, k / 27, 0)
      if (i > 0 && i < 164) coords.push(x, k / 27, 0)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const ribbon = new T.LineSegments(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: `varying float intensity;void main(){gl_FragColor=vec4(.78,.96,.47,intensity);}`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(ribbon)
  if (studioMode) ribbon.position.z = -1.4
  const dustGeo = new T.BufferGeometry(),
    dust = []
  for (let j = 0; j < 1200; j++)
    dust.push((Math.random() - 0.5) * 13, (Math.random() - 0.5) * 9, -Math.random() * 3)
  dustGeo.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  const particles = new T.Points(
    dustGeo,
    new T.PointsMaterial({
      size: 0.013,
      color: 0xf9ffe4,
      transparent: true,
      opacity: 0.41,
      depthWrite: false,
    }),
  )
  scene.add(particles)
  let entered = performance.now()
  const enter = () => {
    entered = performance.now()
    wake()
  }
  document.addEventListener('iu:enter', enter)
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
    camera.position.z = 9.55 * Math.max(1, 0.73 / camera.aspect)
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
    const ease = motion.matches ? 0 : Math.pow(1 - Math.min(1, Math.max(0, (now - entered) / 1500)), 4)
    mic.rotation.z = -0.51 + 0.055 * Math.sin(t * 1.1) + scroll * 0.52 + ease * 0.75
    mic.rotation.y = spin + Math.sin(t * 0.92) * 0.29 + scroll * 3 + ease * 4.6
    uniforms.time.value = t
    uniforms.gain.value = holder.closest('.practice')?.classList.contains('active') ? 1 : 0
    particles.rotation.z = t * 0.014
    mic.scale.setScalar(1 + scroll * 0.105 - ease * 0.42)
    if (studioMode) {
      mic.rotation.order = 'XYZ'
      mic.rotation.x = 0.105 + hover * 0.24
      mic.rotation.y = spin + 0.11 * Math.sin(t * 0.57)
      mic.rotation.z = 0
      mic.position.y = 0.09
      mic.scale.setScalar(1.03)
      const level = Number(holder.dataset.level) || 0
      const live = holder.closest('.practice').classList.contains('active')
      indicator.color.set(live ? 0xd2fa6c : 0x929c85)
      uniforms.gain.value = live ? 0.6 + level * 3 : 0
    } else if (!motion.matches) {
      const pass = Number(holder.closest('.sky')?.style.getPropertyValue('--pass')) || 0
      mic.rotation.z -= pass * 0.44
      mic.position.y -= pass * 1.16
      mic.position.x = -pass * 0.68
      mic.scale.multiplyScalar(1 - pass * 0.29)
    }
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
    scroll = holder.closest('.sky')
      ? Math.min((scrollY / innerHeight) * 1.42, 1)
      : Math.min(0.5, scrollY / innerHeight)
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
    document.removeEventListener('iu:enter', enter)
    env.dispose()
    map.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
