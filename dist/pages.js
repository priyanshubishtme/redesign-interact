'use strict'
function model() {
  return `<div class="model" data-model aria-hidden="true"><div class="placeholder">${art(0)}</div></div>`
}
function home() {
  main.innerHTML = `<section class="journey" aria-label="Meet InteractUp">
    <div class="sky">
      <div class="theatre"><img src="assets/speaker.webp" alt=""></div>
      <div class="sonic">${model()}<div class="dragname">${icon('compass', 17)} Drag to rotate · Tap to pass</div></div>
      <div class="hero-copy">
        <span class="kicker">Public speaking &amp; leadership</span>
        <h1>Your voice.<br><em>Amplified.</em></h1>
        <p>Practice public speaking, lead real projects and find your circle in a free community of 6,000+ members.</p>
        <div class="actions"><a class="btn" href="#match">${icon('compass', 20)}Find your circle</a><a class="btn frost" href="#booth">${icon('mic', 19)}Speaker Booth</a></div>
      </div>
      <button id="meet" class="scroll-hint">${icon('mouse', 19)} Scroll to pass the mic</button>
      <div class="conversation" inert><span class="kicker">Before you go on stage</span><div class="lines" aria-live="polite"></div><div class="replies"></div><div class="actions"><button class="listen btn frost" hidden>${icon('play', 16)} Hear the exchange</button><button class="browseStory textlink">Explore all interests</button></div></div>
    </div>
  </section>
  <div class="numbers"><div class="wrap"><div><strong>6,000+</strong> community members</div><div><strong>45+</strong> campuses reached</div><div><strong>120+</strong> speaking & debate showcases</div></div></div>
  <section class="wrap block reveal" id="directions"><div class="section-title"><div><span class="kicker">Explore InteractUp</span><h2>Choose your <em>focus.</em></h2></div><a class="btn light" href="#explore">All programs</a></div>
  <div class="tracks">${tracks.map(([title, sub], i) => `<a href="#explore/${i}">${art(i)}<h3>${title}</h3><p>${sub}</p></a>`).join('')}</div></section>
  <section class="studio reveal"><div class="wrap"><span class="kicker">Speaker Booth</span><h2>30 seconds.<br><em>Your mic.</em></h2><p>Choose a debate, a pitch or a surprise topic. Record a private take or practice with just a timer.</p><a class="btn" href="#booth">${icon('mic')}Open the booth</a></div></section>
  <section class="wrap block split campus reveal"><img loading="lazy" src="assets/courtyard.webp" alt="Students in a small outdoor conversation circle" width="1040" height="1040"><div><span class="kicker">The community</span><h2>Meet your <em>people.</em></h2><p>Start with a small peer group, take the stage on a weekend or join a founder check-in. Find out how each group works before you join.</p><a href="#community" class="btn">Explore communities</a></div></section>
  <div class="wrap reveal">${memberPanel()}${network()}</div><section class="wrap endcap reveal"><h2>Work with InteractUp.</h2><p>Start a college chapter or bring an industry brief to student teams.</p><a class="btn light" href="#partners">Partner with us</a></section>`
  const section = $('.journey'),
    sky = $('.sky'),
    story = $('.conversation'),
    start = $('.hero-copy'),
    cue = $('#meet')
  const pass = $('.sonic')
  let down
  pass.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY]
  })
  pass.addEventListener('pointerup', (e) => {
    if (
      down &&
      Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6 &&
      !sky.classList.contains('chatting')
    )
      cue.click()
    down = null
  })
  const choices = [
    [
      'Stage nerves',
      'What if I go blank halfway through?',
      'Start with one sentence. We’ve got a 30-second booth where you can try again in private.',
      'Try a practice round',
      'booth',
    ],
    [
      'Meeting people',
      'Can I join without knowing anyone?',
      'That’s the idea. Connect Circle puts you in a small group where everyone gets a turn.',
      'Meet Connect Circle',
      'program/connect',
    ],
    [
      'My pitch',
      'Who can help me test an idea?',
      'Bring a rough prototype to the Start-Up Group. Ask the other builders what they’d change first.',
      'Meet the builders',
      'program/startup',
    ],
  ]
  const synthesis = window.speechSynthesis,
    listen = $('.listen')
  let reading = false,
    readLines = [],
    available = [],
    serial = 0
  function findVoices() {
    available = synthesis.getVoices().filter((v) => v.localService && /^en/i.test(v.lang))
    listen.hidden = !available.length
  }
  function stopReading() {
    ++serial
    if (reading) {
      reading = false
      synthesis.cancel()
    }
    listen.innerHTML = icon('play', 16) + ' Hear the exchange'
    all('.bubble').forEach((el) => el.classList.remove('talking'))
  }
  if (synthesis && window.SpeechSynthesisUtterance) {
    findVoices()
    synthesis.addEventListener('voiceschanged', findVoices)
    clean.push(() => {
      synthesis.removeEventListener('voiceschanged', findVoices)
      stopReading()
    })
    listen.onclick = () => {
      if (reading) {
        stopReading()
        return
      }
      const id = ++serial
      reading = true
      listen.innerHTML = icon('pause', 16) + ' Stop listening'
      readLines.forEach((line, i) => {
        const voice = new SpeechSynthesisUtterance(line)
        voice.voice = available[i % available.length]
        voice.lang = voice.voice.lang
        voice.rate = 0.97
        voice.onstart = () => {
          if (id === serial) all('.bubble').forEach((el, j) => el.classList.toggle('talking', i === j))
        }
        voice.onend = () => {
          if (id === serial && i === 1) stopReading()
        }
        voice.onerror = () => {
          if (id === serial) {
            stopReading()
            notify('Voice playback is unavailable on this device.')
          }
        }
        synthesis.speak(voice)
      })
    }
  }
  function say(i) {
    stopReading()

    const first = i === undefined
    const [, a, b, label, href] = first
      ? ['', 'I’m about to join my first session.', 'What do you want to work on first?']
      : choices[i]
    readLines = [a, b]
    $('.lines').innerHTML =
      `<div class="bubble"><span class="by">Ari</span>${a}</div><div class="bubble other"><span class="by">Dev</span>${b}</div>`
    $('.replies').innerHTML = first
      ? choices.map(([name], j) => `<button data-choice="${j}" class="btn frost">${name}</button>`).join('')
      : `<a class="btn" href="#${href}">${label}</a><button class="btn frost" data-choice="">Start over</button>`
  }
  say()
  $('.browseStory').onclick = () =>
    $('#directions').scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' })
  story.onclick = (e) => {
    const c = e.target.closest('[data-choice]')
    if (c) {
      say(c.dataset.choice === '' ? undefined : +c.dataset.choice)
      $('.replies > *').focus({ preventScroll: true })
    }
  }
  cue.onclick = () => {
    window.scrollTo({
      top: section.offsetHeight - sky.offsetHeight,
      behavior: reduce.matches ? 'instant' : 'smooth',
    })
  }
  let frame = 0,
    prev = false
  function draw() {
    frame = 0
    const p = Math.max(0, Math.min(1, scrollY / Math.max(1, section.offsetHeight - sky.offsetHeight)))
    const on = p > 0.42
    const t = reduce.matches ? 0 : p
    sky.style.setProperty('--p', t)
    sky.style.setProperty('--pass', reduce.matches ? Number(on) : Math.max(0, Math.min(1, (p - 0.1) / 0.4)))
    if (reading && scrollY > section.offsetHeight - sky.offsetHeight * 0.35) stopReading()
    sky.classList.toggle('chatting', on)
    if (prev !== on) {
      if (!on) stopReading()
      prev = on
      const focusCue = cue === document.activeElement
      story.inert = !on
      start.inert = on
      cue.inert = on
      if (on && focusCue) $('.replies button')?.focus({ preventScroll: true })
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  draw()
  function move(e) {
    if (reduce.matches || e.pointerType !== 'mouse') return
    sky.style.setProperty('--mx', (e.clientX / innerWidth - 0.5) * 12 + 'px')
    sky.style.setProperty('--my', (e.clientY / innerHeight - 0.5) * 8 + 'px')
  }
  sky.onpointermove = move
  window.addEventListener('resize', schedule)
  window.addEventListener('scroll', schedule, { passive: true })
  clean.push(() => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  })
}
function heading(tag, title, sub = '') {
  return `<div class="title"><span class="kicker">${tag}</span><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`
}
function row(p) {
  return `<article class="row"><a href="#program/${p.id}">${art(courses[p.id][0])}<div><small>${tracks[p.track][0]} · ${p.when}</small><h3>${p.name}</h3><p>${p.summary}</p></div><span class="cost">${p.cost}</span></a><button class="round" data-save="${p.id}"></button></article>`
}
function filters() {
  return `<div class="filters" role="group" aria-label="Filter by interest">${['All', ...tracks.map((t) => t[0])].map((name, i) => `<button data-filter="${i - 1}" aria-pressed="${i - 1 === category}">${name}</button>`).join('')}</div>`
}
let category = -1,
  search = '',
  prevList = '',
  eventCategory = -1
function explore() {
  const isSaved = page === 'saved'
  if (prevList !== location.hash) {
    category = /^[0-3]$/.test(part) ? +part : -1
    search = ''
  }
  prevList = location.hash
  main.innerHTML = `<section class="wrap pageblock">${isSaved ? heading('Your shortlist', 'Saved programs', 'Bookmarks stay in this browser.') : heading('The directory', 'Explore programs', 'Find your next speaking session, project or community.')}
  ${isSaved ? '' : `<div class="searchbar"><label>${icon('search', 23)}<input type="search" id="search" placeholder="Search by interest, program or skill" aria-label="Search programs"></label><a class="btn dark" href="#match">${icon('compass')}Find your circle</a></div>${filters()}`}
  <div id="results"></div></section>`
  if (!isSaved) {
    $('#search').value = search
    $('#search').oninput = (e) => {
      search = e.target.value
      renderList()
    }
    wireFilters(renderList)
  }
  renderList()
}
function wireFilters(refresh) {
  $('.filters').onclick = (e) => {
    if (!e.target.matches('button')) return
    category = +e.target.dataset.filter
    all('[data-filter]').forEach((btn) => btn.setAttribute('aria-pressed', String(btn === e.target)))
    refresh()
  }
}
function renderList() {
  const isSaved = page === 'saved'
  const list = programs.filter((p) =>
    isSaved
      ? saved.has(p.id)
      : (category === -1 || p.track === category) &&
        search
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .every((word) =>
            [p.name, p.detail, p.cost, p.summary, tracks[p.track][0], p.when]
              .join(' ')
              .toLowerCase()
              .includes(word),
          ),
  )
  $('#results').innerHTML =
    `<p class="resultCount" role="status">${list.length} program${list.length === 1 ? '' : 's'}</p>` +
    (list.length
      ? `<div class="courseGrid">${list.map(card).join('')}</div>`
      : `<div class="empty"><h3>${isSaved ? 'Your shortlist is empty' : 'No matching programs'}</h3><p>${isSaved ? 'Select the bookmark beside a program to keep it here.' : 'Try a different search or choose another category.'}</p>${isSaved ? '<a class="btn" href="#explore">Browse programs</a>' : '<button class="btn" id="clear">Clear filters</button>'}</div>`)
  if ($('#clear'))
    $('#clear').onclick = () => {
      search = ''
      $('#search').value = ''
      $('[data-filter="-1"]').click()
      $('#search').focus()
    }
  syncBookmarks()
}
function programPage() {
  const p = programs.find((p) => p.id === part)
  if (!p) {
    location.replace('#explore')
    return
  }
  main.innerHTML = `<section class="wrap pageblock"><a class="textlink" href="#explore/${p.track}">${tracks[p.track][0]}</a>
    <div class="split details"><div>${heading(p.cost + ' · ' + p.when, p.name, p.detail)}
    <h3>How to prepare</h3><p>${p.prep}</p><div class="actions">${link(p.url, p.action)}<button class="btn light" data-save="${p.id}"></button></div>
    ${p.id === 'professionals' ? link(form('LbWEk6DzjZNLBHP2A'), 'Corporate network registration', 'textlink') : ''}
    ${p.id === 'projects' ? '<a class="textlink" href="#partners/brands">Propose a project as a company</a>' : ''}
    <small>Applications and contact links open outside this site.</small></div>${art(courses[p.id][0])}</div>${syllabus(p)}
    <h2>Also worth a look</h2>${programs
      .filter((n) => n.track === p.track && n !== p)
      .slice(0, 2)
      .map(row)
      .join('')}</section>`
  reviewForm(p.id)
}
function match() {
  const questions = [
    [
      'Who are you here for?',
      [
        'Myself as a student',
        'Myself as a professional',
        'My startup',
        'My campus',
        'My company or community',
      ],
    ],
    [
      'What would you like to do?',
      ['Speak with confidence', 'Try a project', 'Build a new idea', 'Meet people'],
    ],
    ['What fits your schedule?', ['Weekends', 'A weekly commitment', 'Something flexible']],
  ]
  let answers = []
  function step(focus = false) {
    const i = answers.length
    const [a, b, c] = answers
    const partner = a >= 3
    if (partner || i === 3) {
      const id = [
        ['weekends', 'fluency', 'students'],
        ['inspire', 'nutrients', 'projects'],
        ['blueprint', 'startup', 'blueprint'],
        ['connect', 'connect', a === 1 ? 'professionals' : 'international'],
      ][b]?.[c]
      const best = programs.find((p) => p.id === id)
      const other =
        a === 1 && b === 3 && id !== 'professionals'
          ? 'professionals'
          : a === 2 && b === 2 && id !== 'startup'
            ? 'startup'
            : null
      const alt = programs.find((p) => p.id === other) || programs.find((p) => p.track === b && p !== best)
      main.innerHTML = `<section class="wrap quiz results">${heading('Find your circle', partner ? 'Let’s work together.' : 'Your best match', partner ? 'Start with a partnership plan for your organisation.' : answers.map((v, k) => questions[k][1][v]).join(' · '))}
      ${partner ? `<a href="#partners${a === 3 ? '' : '/brands'}" class="btn">${a === 3 ? 'Plan a campus chapter' : 'Plan a collaboration'}</a>` : row(best) + `<h3 class="alt">Another option</h3>${row(alt)}`}
      <div class="actions"><button class="textlink" id="reset">Start over</button><a class="textlink" href="#explore">Browse all programs</a></div></section>`
      $('#reset').onclick = () => {
        answers = []
        step(true)
      }
      syncBookmarks()
    } else {
      const [question, options] = questions[i]
      main.innerHTML = `<section class="wrap quiz">${heading('Find your circle · ' + (i + 1) + ' of 3', question)}
      <div class="choices">${options.map((label, j) => `<button data-answer="${j}">${label}<span></span></button>`).join('')}</div>
      ${i ? '<button class="textlink" id="back">Previous question</button>' : '<a class="textlink" href="#explore">Browse all programs</a>'}</section>`
      all('[data-answer]').forEach(
        (btn) =>
          (btn.onclick = () => {
            answers.push(+btn.dataset.answer)
            step(true)
          }),
      )
      if (i)
        $('#back').onclick = () => {
          answers.pop()
          step(true)
        }
    }
    if (focus) {
      window.scrollTo(0, 0)
      $('main h1').tabIndex = -1
      $('main h1').focus({ preventScroll: true })
    }
  }
  step()
}

function events() {
  const priorCategory = category
  category = eventCategory
  clean.push(() => {
    eventCategory = category
    category = priorCategory
  })
  main.innerHTML = `<section class="wrap pageblock">
    ${heading('Community calendar', 'Events & gallery', 'Pick a recurring session or look back at past events. Confirm dates and availability with the organisers.')}
    ${sessionCards()}
    <div class="band"><div><h3>Looking for a competition?</h3><p>Check the latest announcements or visit the Streak Arena to see challenges, rankings and certificate verification.</p></div><div class="actions"><a class="btn white" href="#announcements">Announcements</a><a class="btn dark" href="#streak">Streak Arena</a></div></div>
    <div class="section-title"><div><span class="kicker">Past events</span><h2>From the archive</h2></div>${link(official + 'gallery', 'Official gallery', 'textlink')}</div>
    ${filters()}<div id="gallery"></div>
    </section>`
  function update() {
    $('#gallery').innerHTML = archive
      .filter(([, t]) => category === -1 || category === t)
      .map(([name, t, file]) => {
        const clip = file.endsWith('.mp4')
        const number = archive.findIndex((a) => a[2] === file) + 1
        return `<a class="mediaRow" href="#event/${eventKey(file)}"><span class="archiveNo">${String(number).padStart(2, '0')}</span><strong>${name}</strong><span>${clip ? 'Clip' : 'Poster'} · Details ↗</span></a>`
      })
      .join('')
  }
  update()
  wireFilters(update)
}
function faq(items) {
  return items
    .map(([q, a]) => `<details><summary>${q}${icon('plus', 24)}</summary><p>${a}</p></details>`)
    .join('')
}
function partners() {
  const kind = ['brands', 'immersion'].includes(part) ? part : 'college'
  const college = kind === 'college',
    brand = kind === 'brands'
  const info = college
    ? [
        'Launch a campus chapter.',
        'Bring peer speaking sessions, competitions and project briefs to students across departments. Start with a faculty contact and a group of student organisers.',
        'Plan a chapter',
      ]
    : brand
      ? [
          'Bring a real brief.',
          'Work with student teams across India. Set a goal, choose the places you need to reach and agree on what each team will deliver.',
          'Discuss a brief',
        ]
      : [
          'Learn in New Delhi.',
          'Plan two to seven days of applied workshops, market challenges, team exercises and city visits with a group of at least twenty students.',
          'Estimate a cohort',
        ]
  main.innerHTML = `<section class="wrap pageblock partner"><span class="kicker">Partner with InteractUp</span>
    <nav class="filters tabs" aria-label="Partnership options">${[
      ['college', 'Colleges'],
      ['brands', 'Companies & communities'],
      ['immersion', 'Delhi immersion'],
    ]
      .map(
        ([key, name]) =>
          `<a href="#partners${key === 'college' ? '' : '/' + key}" ${key === kind ? 'aria-current="page"' : ''}>${name}</a>`,
      )
      .join('')}</nav>
    <div class="split feature"><div><h1>${info[0]}</h1><p>${info[1]}</p>
      ${kind === 'immersion' ? '<button id="estimate" class="btn">Estimate a cohort</button>' : `<button id="briefStart" class="btn">${icon('talk')}${info[2]}</button>`}
    </div>${art(college ? 7 : brand ? 5 : 3)}</div>
    ${network()}
    ${
      college
        ? `<div class="split columns"><h2>Inside a chapter</h2><div>${faq([
            [
              'Practice & competitions',
              'Gather a founding team and pick a repeatable format, such as a weekly debate, guest session or mock interview.',
            ],
            [
              'Industry & research',
              'Bring audits, research briefs and internship opportunities to students. Work with faculty to connect each assignment to the curriculum.',
            ],
            [
              'Leadership & exchange',
              'Give students the chance to organise a competition and represent the campus at international discussions.',
            ],
          ])}</div></div><div class="band"><h3>Planning a university visit?</h3><a class="btn white" href="#partners/immersion">Explore Delhi immersion</a></div>`
        : brand
          ? `<div class="split columns"><div><h2>Project tracks</h2><p>Include your locations, preferred dates, sample size and deliverables when you contact the team.</p></div><div>${faq(
              [
                [
                  'Mystery audits · Past project',
                  'Student observers evaluated customer service and the experience of visiting a branch.',
                ],
                [
                  'Fixed asset audits · Past project',
                  'Field teams verified asset tags against physical items and reconciled their locations.',
                ],
                [
                  'Stock audits · Past project',
                  'Teams checked physical inventory in retail stores and warehouses.',
                ],
                [
                  'Market research',
                  'Collect first-hand responses through field surveys, retail checks and interviews with young consumers.',
                ],
                [
                  'Campus campaigns',
                  'Introduce a product or a cause through chapter events, launch activities and awareness drives.',
                ],
                [
                  'Hosted competitions',
                  'Build a case competition around a real business decision or community problem.',
                ],
              ],
            )}</div></div>`
          : immersion()
    }
    ${kind === 'immersion' ? '' : brief(brand)}
    </section>`
  wireBrief()
  if (kind === 'immersion') {
    const count = $('#count'),
      days = $('#days')
    const money = (v) =>
      v.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
    $('#estimate').onclick = () => {
      count.focus({ preventScroll: true })
      $('.estimate').scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' })
    }
    function calculate() {
      const n = count.valueAsNumber,
        d = +days.value,
        ok = count.checkValidity() && Number.isSafeInteger(n) && n >= 20
      $('#duration').textContent = d + ' days'
      $('#total').textContent = ok ? money(n * d * 3000) : 'Enter at least 20 students'
      $('#rate').textContent = money(d * 3000) + ' per student'
      const request = $('#proposal')
      request.hidden = !ok
      request.href = contact(
        'Hi InteractUp! Please share a Delhi immersion proposal for ' + n + ' students for ' + d + ' days.',
      )
    }
    count.oninput = days.oninput = calculate
    calculate()
  }
}
function immersion() {
  return `<div class="split estimate columns"><div><h2>Plan the visit</h2><p>Starting at ₹3,000 per student per day. Accommodation, activities and industry visits can change the final quote.</p>
    ${link(official + 'immersion.html', 'Official itinerary & terms', 'textlink')}</div><div class="calculator">
    <label for="count">Students</label><input type="number" min="20" step="1" id="count" value="20" required>
    <label for="days">Duration <strong id="duration"></strong></label><input type="range" min="2" max="7" value="2" id="days">
    <small>Starting estimate</small><output id="total" for="count days"></output><p id="rate"></p>
    <a id="proposal" target="_blank" rel="noopener noreferrer" class="btn">Request a quote on WhatsApp</a></div></div>
    <h2>What to expect</h2>${faq([
      [
        'Workshops & market simulations',
        'Students respond to a practical brief in teams. A facilitator leads a discussion about how the group made decisions under time pressure.',
      ],
      [
        'Observation & faculty feedback',
        'Facilitators watch for leadership, teamwork, communication and analysis, then share observations with faculty.',
      ],
      [
        'Travel & coordination',
        'The official outline includes accommodation arrangements, meals, local coordination, materials and a Delhi sightseeing itinerary. Confirm inclusions in the tailored proposal.',
      ],
    ])}`
}
function about() {
  main.innerHTML = `<section class="wrap pageblock">
    <div class="split feature"><div>${heading('About InteractUp', 'A place to speak up.', 'Students, professionals and founders meet to practice public speaking, lead projects and share what they know. InteractUp reports 6,000+ members and a reach of 45+ campuses.')}
    ${link(official + 'impact', 'See official impact highlights')}</div>${art(3)}</div>
    <div class="band"><div><h3>National Core Committee</h3><p>Student and alumni leaders coordinate sessions and campus activities. Browse current tenures and the recognition available for service.</p></div><div class="actions"><a href="#committee" class="btn white">Leadership & benefits</a></div></div>
    <div class="split columns"><h2>Good to know</h2><div>${faq([
      [
        'Can I join as a beginner?',
        'Yes. Start with a private 30-second prompt in the Speaker Booth or join a small fluency batch. Students from all disciplines are welcome.',
      ],
      [
        'Is everything free?',
        'Joining the community is free. Some offerings, including personal branding and university immersion, have separate fees. Check the official terms before applying.',
      ],
      [
        'Can I take part outside India?',
        'The international program has online monthly meets. Some in-person events and project assignments require a specific location.',
      ],
      [
        'How do I verify a certificate?',
        'Open the ' +
          link(official + 'streak', 'official Streak Arena', 'textlink') +
          ' and enter the exact certificate ID in its verification form.',
      ],
      [
        'What does this website save?',
        'This independent challenge entry keeps program bookmarks and a practice-day count, saved event plans and private program reviews in this browser. A recording is temporary unless you download it. Official forms and WhatsApp have their own privacy policies.',
      ],
    ])}</div></div></section>`
}

function committee() {
  main.innerHTML = `<section class="wrap pageblock">
    <div class="split feature"><div>${heading('National Core Committee', 'Lead a team.', 'Volunteer with student and alumni organisers to coordinate events and help new members find their place. Browse the official directory for names and current tenures.')}
    ${link(official + 'committee', 'View team directory')}</div>${art(3)}</div>
    <div class="split columns"><div><h2>What volunteers receive</h2><p>Eligibility depends on the role, performance and length of service. Check the current terms before committing.</p>
    ${link(official + 'committee-benefits', 'Official benefits & eligibility', 'textlink')}</div><div>${faq([
      ['At the start', 'An appointment letter records the executive role and dates of service.'],
      [
        'At completion',
        'Members who finish their tenure can receive a certificate with a verification code.',
      ],
      [
        'References & alumni',
        'Recommendations depend on individual contributions. Former committee members can also connect with the executive alumni network.',
      ],
    ])}</div></div>
    <div class="band"><h3>Interested in volunteering?</h3>${link(ask('the National Core Committee as a volunteer'), 'Contact the team', 'btn white')}</div></section>`
}
function announcements() {
  main.innerHTML = `<section class="wrap pageblock">${heading('Community notices', 'Announcements', 'These updates are from May 2026. Check the official feed for the latest openings.')}
    ${[
      [
        0,
        'Fluency coaching',
        'A Monday and Wednesday coaching batch opened for small-group speaking practice.',
        '#program/fluency',
        'Explore coaching',
      ],
      [
        3,
        'Bengaluru meetup',
        'Connect Circle announced an in-person gathering for students and working professionals.',
        '#program/connect',
        'Explore Connect Circle',
      ],
      [
        1,
        '5,000 members',
        'The community marked its first 5,000 members. The main site now reports more than 6,000.',
        '#about',
        'About InteractUp',
      ],
    ]
      .map(
        ([i, name, summary, href, action]) =>
          `<article class="row"><a href="${href}">${art(i)}<div><small>May 2026</small><h3>${name}</h3><p>${summary}</p></div><span class="cost">${action}</span></a></article>`,
      )
      .join('')}
    <div class="band"><h3>Check for new sessions</h3>${link(official + 'announcements', 'Official announcements', 'btn white')}</div></section>`
}
function arena() {
  main.innerHTML = `<section class="wrap pageblock">
    <div class="split feature"><div>${heading('Competition guide', 'Streak Arena', 'Win a central event to claim a block on the InteractUp map. Challenge another player to compete for a block they own.')}
    ${link(official + 'streak', 'Open the official arena')}</div>${art(1)}</div>
    <div class="split columns"><div><h2>Keep track of your wins.</h2><p>Use the official arena for player sign-in, the live map, rankings and certificate checks.</p></div><div>${faq(
      [
        [
          'How are players ranked?',
          'Block ownership comes first, followed by the number of different opponents defeated and central events won.',
        ],
        [
          'How do I verify a certificate?',
          'Take the complete ID from the certificate. In the official arena, look for “Verify Certificate by ID” and enter it there.',
        ],
        [
          'Does a practice round count?',
          'The Speaker Booth counts local practice days. Only InteractUp can award competition blocks or certificates.',
        ],
      ],
    )}</div></div>
    <div class="split note"><div><span class="kicker">Portfolio builder</span><h2>Share a highlight.</h2><p>Write a post about a real experience. Your draft stays on this page and nothing is posted automatically.</p></div>
    <form class="calculator" id="highlight"><label for="event">Event name</label><input id="event" maxlength="90" required placeholder="e.g. Weekend debate">
    <label for="lesson">What did you learn?</label><textarea id="lesson" rows="3" maxlength="650" required placeholder="One specific moment or takeaway"></textarea>
    <button class="btn" type="submit">Create draft</button><div id="draft" hidden><p></p><button type="button" class="btn dark">Copy text</button></div></form></div></section>`
  const draft = $('#draft')
  $('#highlight').oninput = () => {
    draft.hidden = true
  }
  $('#highlight').onsubmit = (e) => {
    e.preventDefault()
    const title = $('#event').value.trim(),
      lesson = $('#lesson').value.trim()
    if (!title || !lesson) {
      notify('Add an event and a takeaway.')
      return
    }
    $('p', draft).textContent = `I took part in ${title} with InteractUp.\n\n${lesson}\n\n#InteractUp`
    draft.hidden = false
  }
  $('button', draft).onclick = async () => {
    try {
      await navigator.clipboard.writeText($('p', draft).textContent)
      notify('Draft copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents($('p', draft))
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      notify('Use your device’s copy command.')
    }
  }
}

function community() {
  const groups = circleData()

  const g = groups.find((a) => a[0] === part) || groups[0],
    p = programs.find((o) => o.id === g[0])
  main.innerHTML = `<section class="wrap pageblock">
 <div class="section-title"><div><span class="kicker">Community directory</span><h1>Find your <em>people.</em></h1></div><a href="#match" class="btn light">Help me choose</a></div>
 <div class="community-grid">
 <nav aria-label="Communities">${groups.map((item) => `<a href="#community/${item[0]}" ${item === g ? 'aria-current="page"' : ''}>${item[1]}${icon('plus', 18)}</a>`).join('')}</nav>
 <div class="circle-view"><div class="circle-head">${art(courses[p.id][0])}<div><span class="kicker">${g[2]}</span><h2>${g[1]}</h2><small>${g[3]} · ${p.cost}</small></div></div>
 <p>${g[4]}</p>
 <div class="ice"><small>Try this conversation starter</small><h3>${g[5]}</h3><a class="textlink" href="#booth/${p.id}">Practice this prompt</a></div>
 ${connectSteps(p)}<div class="actions">${link(p.url, p.action)}<button class="btn light" data-save="${p.id}"></button><a class="textlink" href="#program/${p.id}">Full details</a></div></div></div>
 <div class="band"><div><h3>Want to organise a session?</h3><p>Get to know the National Core Committee and the work volunteers do across campuses.</p></div><a class="btn light" href="#committee">Meet the organisers</a></div></section>`
  const selected = $('.community-grid nav a[aria-current]')
  if (selected)
    selected.parentNode.scrollLeft = Math.max(0, selected.offsetLeft - selected.parentNode.offsetLeft - 20)
}
