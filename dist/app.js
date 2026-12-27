'use strict'
const $ = (s, root = document) => root.querySelector(s)
const all = (s, root = document) => [...root.querySelectorAll(s)]
const main = $('main'),
  modal = $('#join')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const shapes = {
  mic: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8"/>',
  compass: '<circle cx="12" cy="12" r="9.6"/><path d="m16.6 7.4-3 6.2-6.2 3 3-6.2z"/>',
  saved: '<path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-4-7 4z"/>',
  users:
    '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2m0-18a4 4 0 0 1 0 8m2 3q4 1 4 6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
  mouse: '<rect x="5.5" y="1" width="13" height="22" rx="6.5"/><path d="M12 6v4"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
  shuffle:
    '<path d="M3 5h2c6 0 7 14 14 14h2m-3-3 3 3-3 3M3 19h2c2 0 3-1 5-4m4-6c2-3 3-4 5-4h2m-3-3 3 3-3 3"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  play: '<path d="m7 4 12 8-12 8z" fill="currentColor"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  x: '<path d="m5 5 14 14M5 19 19 5"/>',
  check: '<path d="m4 12 6 6L21 6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  talk: '<path d="M20 15c5-9-7-16-14-10a8 8 0 0 0-1 11l-1 5 5-2q7 2 11-4Z"/><path d="M8 10h8m-8 4h5"/>',
}
function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">${shapes[name]}</svg>`
}
function logo() {
  return `<a class="brand" href="#home" aria-label="InteractUp home"><img alt="" src="assets/mark.svg">InteractUp</a>`
}
function link(url, label, cls = 'btn') {
  return `<a href="${url}" class="${cls}" target="_blank" rel="noopener noreferrer">${label}</a>`
}
function art(i) {
  return `<span class="tile pic${i}" aria-hidden="true"></span>`
}
const nav = [
  ['community', 'Community'],
  ['explore', 'Explore'],
  ['events', 'Events'],
  ['booth', 'Speaker Booth'],
  ['partners', 'Partners'],
]
const savedKey = 'iu.saved.v1'
let saved = new Set(),
  clean = [],
  page = '',
  part = '',
  toastTimeout
try {
  saved = new Set(
    JSON.parse(localStorage.getItem(savedKey) || '[]').filter((id) => programs.some((p) => p.id === id)),
  )
} catch {}
function notify(text) {
  const el = $('#status')
  el.textContent = text
  clearTimeout(toastTimeout)
  el.classList.add('shown')
  toastTimeout = setTimeout(() => el.classList.remove('shown'), 2400)
}
function syncBookmarks() {
  all('[data-save]').forEach((el) => {
    const on = saved.has(el.dataset.save)
    el.setAttribute('aria-pressed', String(on))
    const name = programs.find((p) => p.id === el.dataset.save).name
    el.setAttribute('aria-label', (on ? 'Remove from saved programs, ' : 'Save ') + name)
    el.innerHTML = icon('saved') + (el.classList.contains('btn') ? (on ? 'Saved' : 'Save') : '')
  })
  $('.savedCount').textContent = saved.size || ''
  $('.savedLink').setAttribute('aria-label', `Saved programs (${saved.size})`)
}
function saveItem(id) {
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  let note = saved.has(id) ? 'Program saved' : 'Removed from saved programs'
  try {
    localStorage.setItem(savedKey, JSON.stringify([...saved]))
  } catch {
    note += ' for this visit only'
  }
  if (page === 'saved') renderList()
  syncBookmarks()
  notify(note)
}
function chromeUI() {
  $('header').innerHTML = `<div class="nav-inner">${logo()}
    <nav id="menu" aria-label="Main">${nav.map(([key, label]) => `<a href="#${key}" ${page === key || (key === 'events' && ['streak', 'announcements', 'event'].includes(page)) || (key === 'explore' && ['match', 'program'].includes(page)) ? 'aria-current="page"' : ''}>${label}</a>`).join('')}<a class="mobile" href="#about">About InteractUp</a></nav>
    <div class="nav-actions"><a href="#saved" title="Saved programs" class="round savedLink">${icon('saved', 21)}<span class="savedCount"></span></a>
    <button class="btn dark joinBtn" data-join>Join free</button>
    <button class="round mobile" id="menu-toggle" aria-controls="menu" aria-expanded="false" aria-label="Open navigation">${icon('menu')}</button></div></div>`
  $('footer').innerHTML =
    `<div class="wrap foot-grid"><div>${logo()}<p>Public speaking, projects and people<br> to grow with.</p></div>
    <div><b>Discover</b><a href="#explore">All programs</a><a href="#match">Find your circle</a><a href="#booth">Speaker Booth</a><a href="#events">Events & gallery</a><a href="#streak">Streak Arena</a><a href="#announcements">Announcements</a></div>
    <div><b>Community</b><a href="#community">Browse circles</a><a href="#about">About & impact</a><a href="#committee">Leadership</a><a href="#partners">For colleges</a><a href="#partners/brands">For companies</a><a href="#partners/immersion">Delhi immersion</a></div>
    <div><b>Official links</b>${link(whats, 'WhatsApp', '')}${link('https://www.linkedin.com/company/interactup/', 'LinkedIn', '')}${link('https://www.instagram.com/interactup/', 'Instagram', '')}${link(official + 'streak', 'Verify a certificate', '')}</div></div>
    <div class="wrap colophon"><span>Independent design concept · Illustrative imagery</span><button data-replay>Replay intro</button>${link(official, 'Official InteractUp site', '')}</div>`
}
modal.innerHTML = `<button class="round close" aria-label="Close" data-close>${icon('x')}</button><img width="56" src="assets/mark.svg" alt=""><h2 id="join-title">Join InteractUp</h2><p>Start with the free WhatsApp community for session links, competitions and new opportunities.</p>${link(whats, icon('talk') + 'Open WhatsApp')}<a href="#match" class="btn light">Find a smaller circle</a><small>Official groups and applications open in a new tab. You choose whether to join.</small>`
modal.addEventListener('click', (e) => {
  if (e.target === modal || e.target.closest('[data-close],a[href^="#"]')) modal.close()
})
function toggleNav(open) {
  const btn = $('#menu-toggle')
  $('#menu').classList.toggle('open', open)
  btn.setAttribute('aria-expanded', String(open))
  btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  btn.innerHTML = icon(open ? 'x' : 'menu')
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#menu.open')) {
    toggleNav(false)
    $('#menu-toggle').focus()
  }
})
document.addEventListener('click', (e) => {
  const target = e.target.closest('a,button')
  if ($('#menu.open') && !target?.matches('#menu-toggle')) toggleNav(false)
  if (!target) return
  if (target.matches('#menu-toggle')) toggleNav(!$('#menu.open'))
  if (target.hasAttribute('data-join')) modal.showModal()
  if (target.dataset.save) saveItem(target.dataset.save)
  if (target.matches('.skip')) {
    e.preventDefault()
    main.focus({ preventScroll: true })
    return
  }
  if (target.tagName === 'A' && target.hash && target.hash === location.hash && !target.target) {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' })
  }
})
function motion() {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      }),
    { rootMargin: '0px 0px 120px 0px' },
  )
  all('.reveal').forEach((el) => observer.observe(el))
  clean.push(() => observer.disconnect())
  const holder = $('[data-model]')
  if (holder && window.IUScene) {
    let canceled = false
    const loadModel = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        loadModel.disconnect()
        Promise.resolve(window.IUScene)
          .then(({ mount }) => {
            if (!canceled) clean.push(mount(holder, reduce))
          })
          .catch(() => holder.classList.add('fallback'))
      },
      { rootMargin: '380px' },
    )
    loadModel.observe(holder)
    clean.push(() => {
      canceled = true
      loadModel.disconnect()
    })
  }
}
const routes = {
  home: ['Your voice. Amplified.', home],
  community: ['Community', community],
  explore: ['Explore programs', explore],
  saved: ['Saved programs', explore],
  program: ['Program', programPage],
  events: ['Events & gallery', events],
  event: ['Event details', eventDetail],
  partners: ['Partners', partners],
  match: ['Find your circle', match],
  about: ['About & impact', about],
  booth: ['Speaker Booth', booth],
  streak: ['Streak Arena', arena],
  announcements: ['Announcements', announcements],
  committee: ['Leadership & benefits', committee],
}
function render(first = false) {
  clean.splice(0).forEach((fn) => fn())
  if (modal.open) modal.close()
  ;[page, part = ''] = location.hash.slice(1).split('/')
  if (!Object.hasOwn(routes, page)) page = 'home'
  document.body.className = page === 'home' ? 'home' : 'inner ' + (page === 'event' ? 'eventDetail' : page)
  document.title =
    (page === 'program' ? programs.find((p) => p.id === part)?.name || 'Explore' : routes[page][0]) +
    ' · InteractUp'
  chromeUI()
  main.innerHTML = ''
  $('#status').textContent = ''
  $('#status').classList.remove('shown')
  window.scrollTo(0, 0)
  routes[page][1]()
  wireShared()
  syncBookmarks()
  motion()
  if (!first) main.focus({ preventScroll: true })
}
window.addEventListener('hashchange', () => render())
history.scrollRestoration = 'manual'
window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 32), {
  passive: true,
})
function intro() {
  const el = $('.intro')
  if (!el.hidden) return
  el.innerHTML = `<div class="overture"><div class="bars">${Array.from({ length: 49 }, (_, i) => `<i style="--i:${i};--peak:${13 + Math.abs(Math.cos(i * 0.61)) * 96 * (1 - Math.abs(24 - i) / 26)}px"></i>`).join('')}</div><strong>InteractUp</strong><span>Public speaking & leadership</span></div><button class="btn frost">Skip intro</button>`
  el.hidden = false
  el.removeAttribute('aria-hidden')
  const targets = [$('main'), $('header'), $('footer')]
  targets.forEach((n) => (n.inert = true))
  document.documentElement.classList.add('opening')
  const skip = $('button', el)
  skip.focus({ preventScroll: true })
  const timer = setTimeout(close, reduce.matches ? 950 : 2750)
  function escape(e) {
    if (e.key === 'Escape') close()
  }
  function close() {
    clearTimeout(timer)
    document.removeEventListener('keydown', escape)
    window.removeEventListener('hashchange', close)
    targets.forEach((n) => (n.inert = false))
    document.documentElement.classList.remove('opening')
    el.hidden = true
    main.focus({ preventScroll: true })
    document.dispatchEvent(new Event('iu:enter'))
  }
  skip.onclick = close
  document.addEventListener('keydown', escape)
  window.addEventListener('hashchange', close)
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-replay]')) intro()
})
render(true)
if (page === 'home') intro()
