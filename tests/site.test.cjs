const { test } = require('node:test')
const assert = require('node:assert/strict')
const { JSDOM } = require('jsdom')
const fs = require('node:fs')
const path = require('node:path')
const file = (name) => fs.readFileSync(path.join(__dirname, '..', 'dist', name), 'utf8')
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
  const run = ['catalog.js', 'booth.js', 'pages.js', 'app.js'].map(file).join('\n;\n')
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
