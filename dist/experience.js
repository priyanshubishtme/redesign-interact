'use strict'
// The catalogue IDs also identify groups, lessons and event links.
const courses = {
  fluency: [
    0,
    'From a first line to a clear finish',
    'Open with a personal detail. Tell the story again, replacing each filler with one quiet pause.',
    'Ask a listener to repeat the main point. If it gets lost, cut one detail and try again.',
    'Describe a moment when a pause helped you.',
  ],
  students: [
    3,
    'Tell an interview story',
    'Choose a recent team challenge. Explain the problem, the action you took and the result in three sentences.',
    'Ask a classmate which part of the story sounds most like you.',
    'What did you teach yourself this year?',
  ],
  weekends: [
    8,
    'Make a case in a minute',
    'Start with one claim. Add an example, then switch sides and give the strongest objection to your claim.',
    'Ask which of your two positions was clearer and why.',
    'Would you trade exams for group projects?',
  ],
  theatre: [
    9,
    'Give a line two meanings',
    'Read “I knew you’d come” once as a welcome and once as a warning. Keep the words the same and change only the pauses.',
    'Have a partner name the emotion they heard before explaining your intention.',
    'Make a single line sound hopeful, then doubtful.',
  ],
  projects: [
    5,
    'Design a useful field observation',
    'Choose a service desk. Write a question you can answer by observation, then define what counts as evidence.',
    'Check whether another observer could use your definition to reach the same result.',
    'How would you measure the wait at a busy counter?',
  ],
  professionals: [
    6,
    'Introduce your work without a job title',
    'Connect a recent decision to a person it helped. Use one concrete example and close with a question.',
    'Ask a peer from another field to flag any unfamiliar language.',
    'Explain your job to someone outside your industry.',
  ],
  nutrients: [
    11,
    'Turn research into a short lesson',
    'Choose a topic your group already cares about. Explain a single principle using a familiar object or a short demonstration.',
    'Ask the group to use your principle on a different example.',
    'Teach a difficult idea using an ordinary object.',
  ],
  inspire: [
    1,
    'Ask a better guest question',
    'Find a turning point in a speaker’s career. Ask what alternatives they considered and how they chose.',
    'Listen for a trade-off. Ask one follow-up that changes a detail of the decision.',
    'What decision would you ask a founder to revisit?',
  ],
  linkedin: [
    2,
    'Show evidence in a profile',
    'Replace a generic strength with one project, one action and one measurable outcome you can stand behind.',
    'Read the new line aloud. Ask what skill someone can infer without being told.',
    'Introduce your strongest project without using buzzwords.',
  ],
  startup: [
    10,
    'Interview a potential user',
    'Ask about the last time the problem happened. Find out what the person did and what that workaround cost.',
    'Bring back one observation that changed your mind and one assumption still to test.',
    'Describe the person you are building for.',
  ],
  blueprint: [
    5,
    'Test a prototype',
    'Sketch the shortest route from one user problem to a visible result. Invite someone to try it without help.',
    'Write down the first point where the tester stopped. Change one step and rerun the test.',
    'Pitch one experiment you can run in a week.',
  ],
  connect: [
    4,
    'Start a real conversation',
    'Share a small win from the last week. Ask someone else what happened just before their own win.',
    'Reflect one detail back to your partner before offering advice.',
    'Which small win would you share with a new group?',
  ],
  social: [
    7,
    'Plan a local activity',
    'Pick a skill you could teach. Outline one achievable task and the supplies a local organiser would need.',
    'Ask the organiser to check the timing and accessibility of your plan.',
    'What could you teach a group in ten minutes?',
  ],
  international: [
    11,
    'Compare two local perspectives',
    'Describe an everyday custom from your city and the reason behind it. Invite a delegate to share a contrasting example.',
    'Find one thing the two places have in common and one question that remains.',
    'What would surprise a visitor to your neighbourhood?',
  ],
}
const stories = [
  [
    'Arjun S.',
    'Postgraduate fellow',
    'Arjun recalls feeling nervous when called on in class. After four weeks of speaking practice, he felt more confident answering in front of others.',
    'fluency',
  ],
  [
    'Rhea K.',
    'Delhi chapter',
    'Rhea appreciated being able to speak up without worrying about seniority. She remembers other members celebrating each small improvement.',
    'students',
  ],
  [
    'Tanvi M.',
    'Core committee',
    'During placement season, Tanvi found it easier to handle the pressure when she had a regular group of peers to talk to.',
    'connect',
  ],
]
function memberPanel(i = 0) {
  return `<section class="voices" aria-label="Member feedback"><div><span class="kicker">Community feedback</span><h2>Member <em>stories.</em></h2><small>Summaries from ${link(official + 'impact', 'InteractUp’s impact stories', 'textlink')}</small></div>
 <div><div class="voicebox" aria-live="polite">${stories.map(([name, role, body, id], idx) => `<div data-voice="${idx}" ${i === idx ? '' : 'hidden'}><p>${body}</p><a href="#program/${id}"><b>${name}</b><span>${role}</span></a></div>`).join('')}</div><div class="voiceNav"><button class="round" data-step="-1" aria-label="Previous member">←</button><small>0${i + 1} / 03</small><button class="round" data-step="1" aria-label="Next member">→</button></div></div></section>`
}
function network() {
  const names = [
    ['Volvo India', 'volvo_talk'],
    ['Paytm', 'paytm_talk'],
    ['Bain & Company', 'bain_talk'],
  ]
  return `<section class="network"><div class="section-title"><span class="kicker">Past talks · Speakers from</span><button data-motion class="textlink" aria-pressed="false">Pause</button></div>
 <div class="mask"><div class="ribbon">${[0, 1].map((i) => `<div ${i ? 'aria-hidden="true"' : ''}>${[...names, ...names].map(([name, id], j) => `<a href="#event/${id}" ${i || j > 2 ? 'tabindex="-1"' : ''}>${name}</a>`).join('')}</div>`).join('')}</div></div></section>`
}
function wireShared() {
  const pause = $('[data-motion]')
  if (pause)
    pause.onclick = () => {
      const paused = $('.network').classList.toggle('still')
      pause.textContent = paused ? 'Play' : 'Pause'
      pause.setAttribute('aria-pressed', String(paused))
    }
  all('[data-step]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const panes = all('[data-voice]')
        const next =
          (panes.findIndex((p) => !p.hidden) + Number(btn.dataset.step) + panes.length) % panes.length
        panes.forEach((p, i) => (p.hidden = i !== next))
        $('.voiceNav small').textContent = `0${next + 1} / 03`
      }),
  )
}
function readHere(key) {
  try {
    return JSON.parse(localStorage.getItem('iu.preview.' + key))
  } catch {
    return null
  }
}
function keepHere(key, data) {
  try {
    if (data === null) localStorage.removeItem('iu.preview.' + key)
    else localStorage.setItem('iu.preview.' + key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
function card(p) {
  return `<article class="course"><a href="#program/${p.id}">${art(courses[p.id][0])}<small>${tracks[p.track][0]} · ${p.when}</small><h3>${p.name}</h3><p>${p.summary}</p><div><b>${p.cost}</b><span>See program ↗</span></div></a><button class="round" data-save="${p.id}"></button></article>`
}
function syllabus(p) {
  const [, lesson, tryIt, check] = courses[p.id]
  const group = circleData().some((g) => g[0] === p.id)
  return `<div class="split columns lesson"><div><span class="kicker">Practice guide</span><h2>Try a <em>lesson.</em></h2><p>A short exercise to try before you apply.</p>
 <div class="actions"><a class="btn" href="#booth/lesson-${p.id}">${icon('mic')} Rehearse this topic</a>${group ? `<a class="btn light" href="#community/${p.id}">Meet the group</a>` : ''}</div></div>
 <div>${faq([
   ['01   ' + lesson, tryIt],
   ['02   Ask for feedback', check],
   ['03   Take it further', p.prep],
 ])}</div></div>
 ${memberPanel(p.id === 'connect' ? 2 : p.track === 0 ? 0 : 1)}
 <section class="split columns reviews"><div><span class="kicker">Your review</span><h2>How did it <em>go?</em></h2><p>Keep a private note about ${p.name}. Your rating and comments stay in this browser.</p></div>
 <form id="review" class="panel"><fieldset><legend>Rate your experience</legend>${[1, 2, 3, 4, 5].map((i) => `<label><input type="radio" name="stars" value="${i}" required aria-label="${i} out of 5"><span aria-hidden="true">★</span></label>`).join('')}</fieldset>
 <label>What helped you?<textarea name="note" maxlength="500" rows="3" placeholder="One thing I would tell the next group…"></textarea></label>
 <div class="actions"><button class="btn">Save review</button><button type="button" class="textlink" id="removeReview" hidden>Delete review</button></div><small role="status"></small></form></section>`
}
function reviewForm(id) {
  const form = $('#review'),
    key = 'review.' + id,
    stored = readHere(key),
    msg = $('small', form),
    remove = $('#removeReview')
  $('.lesson details').open = true
  if (stored) {
    form.elements.stars.value = stored.stars
    form.elements.note.value = stored.note
    remove.hidden = false
    msg.textContent = 'Saved on this device.'
  }
  form.oninput = () => (msg.textContent = 'Unsaved changes')
  form.onsubmit = (e) => {
    e.preventDefault()
    if (!keepHere(key, { stars: form.elements.stars.value, note: form.elements.note.value.trim() })) {
      msg.textContent = 'Storage is unavailable. Please copy your note before leaving.'
      return
    }
    remove.hidden = false
    msg.textContent = 'Review saved on this device.'
  }
  remove.onclick = () => {
    if (keepHere(key, null)) {
      form.reset()
      remove.hidden = true
      msg.textContent = 'Review deleted.'
    }
  }
}
function steps(items) {
  return `<ol class="steps">${items.map(([a, b], i) => `<li><span>0${i + 1}</span><div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ol>`
}
function connectSteps(p) {
  return `<div class="joinSteps"><h3>How to connect</h3>${steps([
    [p.action, 'Use the official link below and check the next meeting time with the organisers.'],
    ['Introduce yourself', p.prep],
    ['Follow up', courses[p.id][3]],
  ])}</div>`
}
function brief(brand) {
  return `<div class="split columns"><div><span class="kicker">Partnerships</span><h2>Plan the <em>first call.</em></h2><p>${brand ? 'Bring a challenge for a student team.' : 'Start with one activity at your college.'} Build a short enquiry to review on WhatsApp.</p></div><form id="brief" class="panel">
 <label>${brand ? 'Organisation' : 'College'}<input required name="organisation" maxlength="90" placeholder="Name of your ${brand ? 'organisation' : 'college'}"></label><label>City or region<input name="city" required maxlength="70" placeholder="Where would this run?"></label><label>${brand ? 'Project type' : 'Chapter activity'}<select name="activity">${(brand ? ['Market research', 'Campus campaign', 'Hosted competition', 'Field audit'] : ['Speaking workshop', 'Debate', 'Career session', 'Student chapter']).map((a) => `<option>${a}</option>`).join('')}</select></label>
 <button class="btn">Prepare enquiry</button><div id="summary" hidden><p></p><a class="textlink" target="_blank" rel="noopener noreferrer">Review in WhatsApp ↗</a></div></form></div>`
}
function wireBrief() {
  const f = $('#brief')
  if (!f) return
  $('#briefStart').onclick = () => {
    f.elements.organisation.focus({ preventScroll: true })
    f.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' })
  }
  const result = $('#summary')
  f.oninput = () => {
    result.hidden = true
    $('#summary a').removeAttribute('href')
  }
  f.onsubmit = (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(f))
    if (!values.organisation.trim() || !values.city.trim()) {
      notify('Enter your organisation and city.')
      return
    }
    const text = `Hello InteractUp! I’m from ${values.organisation.trim()} in ${values.city.trim()}. We’re interested in a collaboration (${values.activity}). Could we discuss dates, the team and next steps?`
    $('#summary p').textContent = text
    $('#summary a').href = contact(text)
    result.hidden = false
    $('#summary a').focus()
  }
}

// Upcoming dates are visitor preferences. No availability is inferred.
const sessions = [
  [
    'weekends',
    'Speaking showcase',
    'Weekends',
    'Online',
    8,
    'Try an impromptu speaking round, a short debate or a guest workshop with the weekend group.',
    [6, 0],
  ],
  [
    'startup',
    'Founder check-in',
    'Weekly',
    'Online',
    10,
    'Share an early product, get a second opinion and leave with one experiment to run.',
    null,
  ],
  [
    'international',
    'Global youth meet',
    'Monthly',
    'Online',
    11,
    'Compare local experiences with an international group and find a common question to take back to your city.',
    null,
  ],
]
const past = [
  [
    'weekends',
    'Just a Minute opens with a surprise topic and a 60-second turn. Watch how a speaker gets to the first point without a long introduction.',
  ],
  [
    'weekends',
    'A second set of short talks shows how a speaker can bring an answer back to its starting point as the clock runs down.',
  ],
  [
    'weekends',
    'Participants field questions in a simulated press conference. Listen for the difference between answering directly and moving to another point.',
  ],
  [
    'weekends',
    'In this mock press exercise, speakers take on a public role and handle follow-up questions under time pressure.',
  ],
  [
    'weekends',
    'A tournament built around changing topics and peer evaluation. Compare how a strong opening and a clear close affect a round.',
  ],
  [
    'weekends',
    'Each participant argues for a position and then changes sides. The challenge is to give each argument equal care.',
  ],
  [
    'weekends',
    'A weekend debate coached by Shweta Shukla. Participants build a case from an unfamiliar prompt and respond to others.',
  ],
  [
    'weekends',
    'A fast impromptu tournament designed to give hesitant speakers more practice under pressure.',
  ],
  [
    'students',
    'A career workshop pairing CV feedback with a practice interview. Review one project you could describe more precisely.',
  ],
  [
    'inspire',
    'Agam Agarwal explored technical leadership and how teams adapt their operations as software projects grow.',
  ],
  [
    'inspire',
    'Rajeev Tiwari discussed team leadership, the habits behind execution and ways to develop communication skills.',
  ],
  [
    'inspire',
    'A finance masterclass introduced structured approaches to business problems for students across disciplines.',
  ],
  [
    'inspire',
    'An HR leader from Volvo India discussed the hiring process, CV reviews and what candidates communicate in interviews.',
  ],
  [
    'inspire',
    'A Paytm vice president explored product growth, technology operations and the early decisions facing young founders.',
  ],
  [
    'inspire',
    'Darpan Vashishtha discussed career planning, self-doubt and how to communicate a professional identity.',
  ],
  [
    'inspire',
    'A Bain & Company vice president introduced case interviews and ways to organise an unfamiliar operations problem.',
  ],
  [
    'startup',
    'Satya Mehta discussed the path from a minimum viable product to a business that can grow, including operations and pitching.',
  ],
  [
    'blueprint',
    'A practical marketing session used brand cases and collaborative worksheets to develop new ideas.',
  ],
  [
    'professionals',
    'A Bengaluru mixer connected students and professionals across disciplines through conversations about career choices.',
  ],
]
const eventKey = (file) => file.replace('.mp4', '')
const localISO = (d) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
function datesFor(s) {
  const out = [],
    d = new Date()
  d.setHours(12, 0, 0, 0)
  for (let i = 1; out.length < 3; i++) {
    d.setDate(d.getDate() + 1)
    if (
      s[6]
        ? s[6].includes(d.getDay())
        : i === 1 || i === (s[0] === 'startup' ? 8 : 31) || i === (s[0] === 'startup' ? 15 : 61)
    )
      out.push(localISO(d))
  }
  return out
}
const niceDate = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
function savedPlan(id) {
  const iso = readHere('event.' + id)
  return typeof iso === 'string' && /^\d{4}-\d\d-\d\d$/.test(iso) && iso >= localISO(new Date()) ? iso : null
}
function sessionCards() {
  return `<div class="event-grid sessions">${sessions.map(([id, name, when, where, img]) => `<a href="#event/${id}">${art(img)}<small>${when} · ${where}</small><h3>${name}</h3><span class="textlink">${savedPlan(id) ? 'Plan · ' + niceDate(savedPlan(id)) : 'Dates & booking'} ↗</span></a>`).join('')}</div>`
}
function eventDetail() {
  const s = sessions.find((item) => item[0] === part)
  const idx = archive.findIndex((item) => eventKey(item[2]) === part)
  if (!s && idx < 0) {
    events()
    return
  }
  const [id, name, when, where, img, detail] = s || [
    past[idx][0],
    archive[idx][0],
    'Past event',
    archive[idx][2].endsWith('.mp4') ? 'Event clip' : 'Event poster',
    courses[past[idx][0]][0],
    past[idx][1],
  ]
  const program = programs.find((p) => p.id === id)
  const related = sessions.find((a) => a[0] === id) || sessions[program.track === 2 ? 1 : 0]
  document.title = name + ' · InteractUp'
  main.innerHTML = `<section class="wrap pageblock single-event"><a href="#events" class="textlink">← All events</a>
 <div class="split details"><div>${heading(when + ' · ' + where, name, detail)}
 ${s ? `<button class="btn" id="plan">${savedPlan(id) ? 'View my plan' : 'Plan a booking'}</button>` : `<div class="actions">${link(official + 'assets/gallery/' + archive[idx][2] + (where === 'Event clip' ? '' : '.png'), 'View original ' + (where === 'Event clip' ? 'clip' : 'poster'))}<a class="btn light" href="#event/${related[0]}">Explore ${related[1].toLowerCase()}</a></div>`}
 <small>${s ? 'Choose a preferred date below. The organiser confirms the session time and your place.' : 'Archived session · Registration closed'}</small></div>${art(img)}</div>
 <div class="split columns"><div><span class="kicker">${s ? 'Session guide' : 'After the event'}</span><h2>${s ? 'What to <em>expect.</em>' : 'Try it <em>yourself.</em>'}</h2>
 ${steps([
   ['Prepare', program.prep],
   [courses[id][1], courses[id][2]],
   ['Get feedback', courses[id][3]],
 ])}
 <a class="textlink" href="#booth/lesson-${id}">Practice a related question ↗</a></div>
 ${
   s
     ? `<div class="panel booking"><span class="kicker">Booking planner</span><h3>Choose a preferred date</h3><p>These are suggested dates. Save a plan on this device, then request a place from InteractUp.</p><div id="preferences"></div><div id="pass"></div></div>`
     : `<div class="panel"><span class="kicker">Continue learning</span><h3>${program.name}</h3><p>${program.detail}</p><a class="btn" href="#program/${id}">View program</a></div>`
 }</div>
 ${s ? `<div class="band"><div><h3>How do I join?</h3><p>Ask the organiser for the final date, time zone and meeting link. You can also follow the official community for schedule changes.</p></div>${link(whats, 'Open community', 'btn light')}</div>` : ''}</section>`
  if (s) wirePlan(s)
}
function wirePlan(s) {
  const [id, name] = s
  const key = 'event.' + id
  let date = savedPlan(id)
  const choices = datesFor(s)
  if (date && !choices.includes(date)) choices.unshift(date)
  let calendar
  function release() {
    if (calendar) URL.revokeObjectURL(calendar)
    calendar = null
  }
  clean.push(release)
  function show() {
    release()
    $('#preferences').innerHTML = choices
      .map(
        (iso) =>
          `<button class="option" data-date="${iso}" aria-pressed="${iso === date}">${niceDate(iso)}<span></span></button>`,
      )
      .join('')
    const pass = $('#pass')
    if (!date) {
      pass.innerHTML = '<small>Select a date to prepare your request. No seat has been reserved.</small>'
      return
    }
    pass.innerHTML = `<div role="status"><b>${savedPlan(id) === date ? 'Plan saved on this device' : 'Plan for this visit'} · ${niceDate(date)}</b><small>Send your request to check availability. This plan does not reserve a seat.</small></div>${link(contact(`Hi InteractUp, could I book a place at the ${name} around ${niceDate(date)}? Please confirm availability, time zone and how to join.`), 'Request a place on WhatsApp')}
 <div class="actions"><a class="textlink" download="interactup-${id}.ics" id="calendar">Calendar reminder</a><button class="textlink" id="cancelPlan">Remove plan</button></div>`
    const next = new Date(date + 'T12:00:00')
    next.setDate(next.getDate() + 1)
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//InteractUp concept//Planner//EN',
      'BEGIN:VEVENT',
      'UID:' + date + '-' + id + '@interactup.local',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART;VALUE=DATE:' + date.replaceAll('-', ''),
      'DTEND;VALUE=DATE:' + localISO(next).replaceAll('-', ''),
      'STATUS:TENTATIVE',
      'TRANSP:TRANSPARENT',
      'SUMMARY:Check availability - ' + name,
      'DESCRIPTION:Personal reminder only. Confirm with InteractUp.',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ]
    calendar = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }))
    $('#calendar').href = calendar
    $('#cancelPlan').onclick = () => {
      if (savedPlan(id) && !keepHere(key, null)) {
        notify('This browser blocked changes to the plan.')
        return
      }
      date = null
      show()
      $('#plan').textContent = 'Plan a booking'
      $('[data-date]').focus()
      notify('Local plan removed')
    }
  }
  $('#plan').onclick = () => {
    const first = $('[data-date]')
    first.focus({ preventScroll: true })
    $('.booking').scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' })
  }
  $('#preferences').onclick = (e) => {
    const choice = e.target.closest('[data-date]')
    if (!choice) return
    date = choice.dataset.date
    keepHere(key, date)
    show()
    $('#plan').textContent = 'View my plan'
    $('[aria-pressed="true"]', $('#preferences')).focus({ preventScroll: true })
  }
  show()
}
