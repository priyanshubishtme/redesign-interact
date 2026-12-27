const { test } = require('node:test')
const assert = require('node:assert/strict')
const { JSDOM } = require('jsdom')
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..', fs.existsSync(path.join(__dirname, '..', 'index.html')) ? '' : 'dist')
const file = (name) => fs.readFileSync(path.join(root, name), 'utf8')
const moduleURL = (name) => require('node:url').pathToFileURL(path.join(root, 'vendor', name)).href
function setup(t, route = 'home') {
  const dom = new JSDOM(file('index.html'), {
    runScripts: 'outside-only',
    url: 'https://example.test/#' + route,
    pretendToBeVisual: true,
  })
  const w = dom.window
  t.after(() => w.close())
  w.matchMedia = () => ({ matches: true })
  w.scrollTo = () => {}
  w.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  }
  w.URL.createObjectURL = () => 'blob:example'
  w.URL.revokeObjectURL = () => {}
  let stopped = 0
  const track = {
    stop() {
      stopped++
    },
  }
  w.navigator.mediaDevices = {
    getUserMedia: async () => ({ getTracks: () => [track], getAudioTracks: () => [track] }),
  }
  w.MediaRecorder = class {
    mimeType = 'audio/webm'
    start() {
      this.state = 'recording'
    }
    pause() {
      this.state = 'paused'
    }
    resume() {
      this.state = 'recording'
    }
    stop() {
      this.state = 'inactive'
      this.ondataavailable({ data: new w.Blob(['fake']) })
      this.onstop()
    }
  }
  const run = ['catalog.js', 'experience.js', 'booth.js', 'pages.js', 'app.js'].map(file).join('\n;\n')
  w.eval(run + '\n;window.testApp={render,programs,routes,archive};')
  const find = (s) => w.document.querySelector(s)
  const go = (key) => {
    w.history.replaceState(null, '', '#' + key)
    w.testApp.render()
  }
  return { w, go, find, stopped: () => stopped, ...w.testApp }
}
test('every page and detail renders a unique main heading, with valid internal targets', (t) => {
  const { w, go, programs, routes, archive } = setup(t)
  assert.equal(programs.length, 14)
  assert.equal(archive.length, 19)
  for (const page of [
    ...Object.keys(routes).filter((key) => key !== 'program'),
    'partners/brands',
    'partners/immersion',
    ...programs.map((p) => 'program/' + p.id),
  ]) {
    go(page)
    assert.equal(w.document.querySelectorAll('main h1').length, 1, page)
    for (const a of w.document.querySelectorAll('a[href^="#"]')) {
      const [dest, slug] = a.hash.slice(1).split('/')
      assert.ok(dest === 'content' || Object.hasOwn(routes, dest), dest)
      if (dest === 'program')
        assert.ok(
          programs.find((p) => p.id === slug),
          slug,
        )
    }
  }
})
test('all 36 personal matches give two distinct programs and both institutions get a plan', (t) => {
  const { w, go, find } = setup(t)
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 4; b++)
      for (let c = 0; c < 3; c++) {
        go('match')
        for (const n of [a, b, c]) find('[data-answer="' + n + '"]').click()
        const ids = new Set([...w.document.querySelectorAll('main article a')].map((el) => el.hash))
        assert.equal(ids.size, 2)
      }
  for (const i of [3, 4]) {
    go('match')
    find('[data-answer="' + i + '"]').click()
    assert.equal(find('.quiz .btn').hash, i === 3 ? '#partners' : '#partners/brands')
  }
})
test('filters, zero results, clearing, bookmark and removal', (t) => {
  const { go, find, w } = setup(t, 'explore')
  find('[data-filter="2"]').click()
  assert.equal(find('.resultCount').textContent, '2 programs')
  find('#search').value = 'no such opportunity'
  find('#search').dispatchEvent(new w.Event('input'))
  find('#clear').click()
  assert.equal(find('.resultCount').textContent, '14 programs')
  find('[data-save]').click()
  go('saved')
  assert.equal(find('.resultCount').textContent, '1 program')
  find('[data-save]').click()
  assert.ok(find('.empty'))
})
test('only valid institution estimates can prepare an enquiry', (t) => {
  const { find, w } = setup(t, 'partners/immersion')
  assert.match(find('#total').textContent, /1,20,000/)
  for (const n of ['', '19', '20.5', '-3']) {
    find('#count').value = n
    find('#count').dispatchEvent(new w.Event('input'))
    assert.equal(find('#proposal').hidden, true)
  }
  find('#count').value = '50'
  find('#days').value = '7'
  find('#days').dispatchEvent(new w.Event('input'))
  assert.match(find('#total').textContent, /10,50,000/)
  assert.match(decodeURIComponent(find('#proposal').href), /50 students for 7 days/)
})
test('simulated recording supports pause, resume, playback, discard and release on navigation', async (t) => {
  const { go, find, stopped } = setup(t, 'booth')
  find('#record').click()
  await find('#start').onclick()
  find('#start').click()
  assert.match(find('#message').textContent, /Paused/)
  find('#start').click()
  find('#stop').click()
  assert.equal(stopped(), 1)
  assert.ok(find('audio'))
  assert.ok(find('[download]'))
  find('#discard').click()
  assert.equal(find('audio'), null)
  await find('#start').onclick()
  go('home')
  assert.equal(stopped(), 2)
})
test('denied permission restores timer and a late permission grant releases its stream', async (t) => {
  const { w, go, find, stopped } = setup(t, 'booth')
  const get = w.navigator.mediaDevices.getUserMedia
  w.navigator.mediaDevices.getUserMedia = async () => {
    throw Error('denied')
  }
  find('#record').click()
  await find('#start').onclick()
  assert.match(find('#message').textContent, /unavailable/)
  assert.equal(find('#record').checked, false)
  w.navigator.mediaDevices.getUserMedia = get
  find('#record').click()
  const pending = find('#start').onclick()
  go('about')
  await pending
  assert.equal(stopped(), 1)
})
test('portfolio text remains literal', (t) => {
  const { find } = setup(t, 'streak')
  find('#event').value = '<em>demo</em>'
  find('#lesson').value = 'Practice'
  find('#highlight button').click()
  assert.match(find('#draft p').textContent, /<em>demo/)
  assert.equal(find('#draft em'), null)
})
test('intro covers a fresh home load, Escape and replay work, and bundled code exports a renderer', (t) => {
  const { find, w } = setup(t)
  assert.equal(find('.intro').hidden, false)
  assert.equal(w.document.activeElement.textContent, 'Skip intro')
  assert.equal(find('main').inert, true)
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }))
  assert.equal(find('.intro').hidden, true)
  assert.equal(find('main').inert, false)
  find('[data-replay]').click()
  assert.equal(find('.bars').children.length, 49)
  find('.intro button').click()
  assert.equal(find('.intro').hidden, true)
  w.eval(file('scene.js') + ';window.sceneTest=IUScene')
  assert.equal(typeof w.sceneTest.mount, 'function')
})
test('each community has a bookmark, an external action and a working prompt in the booth', (t) => {
  const { find, w, go } = setup(t, 'community')
  const links = [...w.document.querySelectorAll('.community-grid nav a')].map((a) => a.hash.slice(1))
  assert.equal(new Set(links).size, 9)
  for (const key of links) {
    go(key)
    const q = find('.ice h3').textContent
    assert.ok(find('.circle-view [data-save]'))
    assert.ok(find('.circle-view a[target="_blank"]').href.startsWith('https://'))
    go(find('.ice a').hash.slice(1))
    assert.equal(find('#topic').textContent, q)
    find('#shuffle').click()
    assert.notEqual(find('#topic').textContent, q)
  }
})
test('pitch and debate topics change with modes and are locked during a take', (t) => {
  const { find } = setup(t, 'booth')
  find('[data-deck="1"]').click()
  const debate = find('#topic').textContent
  find('[data-deck="2"]').click()
  assert.notEqual(find('#topic').textContent, debate)
  find('#start').click()
  assert.equal(find('[data-deck="1"]').disabled, true)
  find('#stop').click()
  assert.equal(find('[data-deck="1"]').disabled, false)
})
test('real Three geometry, scroll and drag transforms work with a test renderer', async (t) => {
  const three = await import(moduleURL('three.module.min.js'))
  const { RoundedBoxGeometry } = await import(moduleURL('RoundedBoxGeometry.js'))
  const { w, find } = setup(t, 'home')
  find('.intro button').click()
  let objects,
    camera,
    frame,
    disposed = false
  class Render {
    domElement = w.document.createElement('canvas')
    setSize() {}
    setPixelRatio() {}
    render(scene, c) {
      objects = scene
      camera = c
    }
    dispose() {
      disposed = true
    }
  }
  const ctx = {
    fillRect() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
  }
  w.HTMLCanvasElement.prototype.getContext = () => ctx
  w.requestAnimationFrame = (cb) => {
    frame = cb
    return 1
  }
  w.cancelAnimationFrame = () => {}
  w.IntersectionObserver = class {
    constructor(cb) {
      this.cb = cb
    }
    observe() {
      this.cb([{ isIntersecting: true }])
    }
    disconnect() {}
  }
  w.ResizeObserver = class {
    observe() {}
    disconnect() {}
  }
  const holder = find('.model')
  Object.defineProperties(holder, { clientWidth: { value: 870 }, clientHeight: { value: 710 } })
  const mount = w.Function(
    'T',
    'RoundedBoxGeometry',
    file('mic.mjs')
      .replace(/^import .*$/gm, '')
      .replace('export function mount', 'function mount') + ';return mount',
  )({ ...three, WebGLRenderer: Render }, RoundedBoxGeometry)
  const cleanup = mount(holder, { matches: false, addEventListener() {}, removeEventListener() {} })
  frame(5000)
  assert.ok(objects.children.some((c) => c.isLineSegments))
  const group = objects.children.find((c) => c.isGroup)
  assert.ok(group.children.length > 25)
  const pose = group.rotation.z
  const bounds = new three.Box3().setFromObject(group)
  assert.ok(bounds.max.y - bounds.min.y > 4)
  assert.ok(camera.position.z > 8)
  const sceneFrame = frame
  w.scrollY = 350
  w.dispatchEvent(new w.Event('scroll'))
  sceneFrame(5000)
  assert.notEqual(group.rotation.z, pose)
  const yaw = group.rotation.y
  const canvas = find('.model canvas')
  canvas.setPointerCapture = () => {}
  canvas.onpointerdown({ clientX: 100 })
  canvas.onpointermove({ clientX: 180 })
  frame(5000)
  assert.notEqual(group.rotation.y, yaw)
  cleanup()
  assert.equal(disposed, true)
  assert.equal(find('.model canvas'), null)
})

test('program cards open tailored lessons and self reviews persist only on this origin', (t) => {
  const { go, find, programs, w } = setup(t, 'explore')
  assert.equal(w.document.querySelectorAll('.courseGrid article').length, 14)
  const topics = new Set()
  for (const p of programs) {
    go('program/' + p.id)
    assert.equal(w.document.querySelectorAll('.lesson details').length, 3)
    go(find('.lesson a').hash.slice(1))
    topics.add(find('#topic').textContent)
  }
  assert.equal(topics.size, 14)
  go('program/students')
  find('#review input[value="4"]').click()
  find('#review textarea').value = '<img src=bad>'
  find('#review button').click()
  go('program/theatre')
  assert.equal(find('#review textarea').value, '')
  go('program/students')
  assert.equal(find('#review textarea').value, '<img src=bad>')
  assert.equal(find('#review input:checked').value, '4')
  assert.equal(find('#review img'), null)
  find('#removeReview').click()
  go('program/students')
  assert.equal(find('#review textarea').value, '')
})
test('all event entries have internal detail pages, plans and archive links are separate', (t) => {
  const { go, w, find } = setup(t, 'events')
  const urls = [...w.document.querySelectorAll('.sessions a,#gallery a')].map((a) => a.hash.slice(1))
  assert.equal(new Set(urls).size, 22)
  for (const [i, key] of urls.entries()) {
    assert.ok(key.startsWith('event/'))
    go(key)
    assert.equal(w.document.querySelectorAll('main h1').length, 1)
    assert.ok(find('.single-event'))
    if (i >= 3) {
      assert.ok(find('.details a[target]').href.includes('assets/gallery/'))
      assert.equal(find('.booking'), null)
    } else {
      assert.equal(w.document.querySelectorAll('[data-date]').length, 3)
      const chosen = find('[data-date]').textContent
      find('[data-date]').click()
      assert.ok(find('#calendar').download.endsWith('.ics'))
      const href = find('#pass a').href
      assert.equal(new URL(href).hostname, 'wa.me')
      assert.ok(decodeURIComponent(href).includes(chosen))
      go('events')
      assert.ok(find('.sessions').textContent.includes(chosen))
      go(key)
      assert.ok(find('#calendar'))
      find('#cancelPlan').click()
      assert.equal(find('#calendar'), null)
    }
  }
})
test('partner brief stays local until opening the request link', (t) => {
  const { go, w, find } = setup(t, 'partners')
  for (const key of ['partners', 'partners/brands']) {
    go(key)
    const f = find('#brief')
    f.elements.organisation.value = '<org> & Co.'
    f.elements.city.value = 'Delhi'
    find('#brief button').click()
    assert.equal(find('#summary').hidden, false)
    assert.ok(find('#summary p').textContent.includes('<org> & Co.'))
    assert.ok(decodeURIComponent(find('#summary a').href).includes('<org> & Co.'))
    assert.equal(find('#summary org'), null)
    f.dispatchEvent(new w.Event('input'))
    assert.equal(find('#summary').hidden, true)
    assert.equal(find('#summary a').hasAttribute('href'), false)
  }
})
test('homepage feedback and talk banner controls work', (t) => {
  const { find, go } = setup(t)
  find('.intro button').click()
  find('[data-motion]').click()
  assert.ok(find('.network.still'))
  find('[data-step="-1"]').click()
  assert.equal(find('.voiceNav small').textContent, '03 / 03')
  find('[data-step="1"]').click()
  assert.equal(find('.voiceNav small').textContent, '01 / 03')
  go(find('.ribbon a').hash.slice(1))
  assert.match(find('main h1').textContent, /Volvo/)
})
test('booth cues change and clock status follows the round', (t) => {
  const { find } = setup(t, 'booth')
  find('[data-deck="2"]').click()
  assert.equal(find('.coach span').textContent, 'Name the problem')
  find('#start').click()
  assert.equal(find('#studioState').textContent, 'On the clock')
  assert.equal(find('.coach .now').textContent, 'Name the problem')
  find('#start').click()
  assert.equal(find('#studioState').textContent, 'Paused')
  find('#stop').click()
  assert.equal(find('#studioState').textContent, 'Take complete')
})

test('the handoff follows scroll and only speaks on request with a local voice', (t) => {
  const { w, find, go } = setup(t, 'about')
  let spoken = [],
    stopped = 0,
    frame
  w.speechSynthesis = {
    getVoices: () => [{ localService: true, lang: 'en-IN' }],
    speak: (line) => spoken.push(line),
    cancel: () => stopped++,
    addEventListener() {},
    removeEventListener() {},
  }
  w.SpeechSynthesisUtterance = class {
    constructor(s) {
      this.text = s
    }
  }
  w.requestAnimationFrame = (fn) => {
    frame = fn
    return 2
  }
  go('home')
  assert.equal(spoken.length, 0)
  w.scrollY = 1
  w.dispatchEvent(new w.Event('scroll'))
  frame()
  assert.ok(find('.sky.chatting'))
  assert.equal(find('.conversation').inert, false)
  assert.equal(find('.listen').hidden, false)
  find('.listen').click()
  assert.equal(spoken.length, 2)
  assert.equal(spoken[0].voice.localService, true)
  find('[data-choice="0"]').click()
  assert.equal(stopped, 1)
  assert.equal(find('.replies a').hash, '#booth')
  find('.listen').click()
  go('booth')
  assert.equal(stopped, 2)
})
