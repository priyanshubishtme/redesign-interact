'use strict'
// Only an explicit opt-in requests audio. Blobs and device handles stay on this page.
function booth() {
  const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder)
  const lesson = programs.find((p) => 'lesson-' + p.id === part)
  const custom = lesson
    ? [lesson.id, 'Lesson', null, null, null, courses[lesson.id][4]]
    : circleData().find((g) => g[0] === part)
  const decks = [
    ['Impromptu', prompts, 'Make your point, give one example, then return to your point.'],
    [
      'Debate',
      [
        'Should all internships be paid?',
        'Argue against replacing grades with portfolios.',
        'Should universities allow AI during exams?',
        'Is it better to specialise early?',
      ],
      'State your position. Anticipate an objection and answer it.',
    ],
    [
      'Pitch',
      [
        'Sell a campus bike-sharing service.',
        'Pitch an idea that makes city life less lonely.',
        'Persuade a local business to sponsor a college festival.',
        'Pitch your first product to a potential co-founder.',
      ],
      'Introduce the problem, explain your solution and make one clear request.',
    ],
  ]
  if (custom) decks.unshift([custom[1], [custom[5], ...prompts], decks[0][2]])
  main.innerHTML = `<section class="wrap practice">
    <div class="room"><span class="kicker">Private practice studio</span><h1>Speaker <em>Booth</em></h1><div class="boothPortrait">${model()}<div class="onair"><i></i><span id="studioState">Ready</span></div></div><div class="streak"><b id="progress"></b><small>Completed practice days</small></div></div>
    <div class="recorder">${custom ? `<a class="return" href="#${lesson ? 'program' : 'community'}/${custom[0]}">← ${lesson?.name || custom[1]}</a>` : ''}<div class="modes">${decks.map(([d], i) => `<button data-deck="${i}" aria-pressed="${!i}">${d}</button>`).join('')}</div>
    <div class="section-title"><span class="mono">Your prompt</span><button class="round" aria-label="New topic" title="New topic" id="shuffle">${icon('shuffle')}</button></div>
    <h2 id="topic" aria-live="polite"></h2><p id="advice"></p>
    <div class="coach" aria-label="Speaking guide"><span>Open</span><span>Give an example</span><span>Close</span></div><div id="tip" role="status"></div><div class="instrument"><div id="timer" role="timer">0:30</div><div class="meter"><canvas width="480" height="108" id="wave" aria-hidden="true"></canvas><div class="rail"><div></div></div></div></div>
    <div class="controls"><button class="btn" id="start"></button><button class="btn light" id="stop" hidden>Finish</button>
    <label class="opt" ${canRecord ? '' : 'hidden'}><input type="checkbox" id="record"> Record audio</label></div>
    <p id="message" role="status"></p><div id="take"></div></div></section>`
  let deck = 0,
    n = custom ? 0 : Math.floor(Math.random() * prompts.length),
    mode = 'ready',
    time = 0,
    tick = 0,
    stream,
    recorder,
    url,
    disposed = false,
    attempt = 0
  const start = $('#start'),
    stop = $('#stop'),
    record = $('#record'),
    message = $('#message'),
    shuffle = $('#shuffle'),
    timer = $('#timer'),
    take = $('#take'),
    meter = $('.rail div')
  const daysKey = 'iu.practice.v1'
  let days = []
  try {
    const parsed = JSON.parse(localStorage.getItem(daysKey))
    if (Array.isArray(parsed)) days = parsed.filter((d) => typeof d === 'string')
  } catch {}
  function score() {
    $('#progress').textContent = days.length + (days.length === 1 ? ' day' : ' days')
  }
  function clearTake() {
    if (url) {
      URL.revokeObjectURL(url)
      url = null
    }
    take.replaceChildren()
  }
  const wave = $('#wave'),
    painter = window.CanvasRenderingContext2D ? wave.getContext('2d') : null
  let audioContext, analyser, samples, vizFrame
  function drawMeter() {
    if (!painter || disposed) return
    painter.clearRect(0, 0, 480, 108)
    painter.fillStyle = mode === 'active' ? '#d2fa6c' : '#888f81'
    const t = mode === 'active' && !reduce.matches ? performance.now() / 370 : 0
    if (analyser && mode === 'active') analyser.getByteFrequencyData(samples)
    const level =
      analyser && mode === 'active' ? samples.slice(0, 60).reduce((sum, i) => sum + i, 0) / 15300 : 0
    $('.room .model').dataset.level = level
    for (let j = 0; j < 60; j++) {
      const h =
        analyser && mode === 'active'
          ? 3 + samples[j] * 0.39
          : 4 + Math.abs(Math.sin(j * 0.41 + t) * Math.sin(j * 0.08 - t * 0.45)) * 86
      painter.fillRect(j * 8, 54 - h / 2, 4, h)
    }
    if (mode === 'active' && !reduce.matches) vizFrame = requestAnimationFrame(drawMeter)
  }
  function meterAudio(stream) {
    if (!window.AudioContext) return
    try {
      audioContext = new AudioContext()
      analyser = audioContext.createAnalyser()
      analyser.fftSize = 512
      samples = new Uint8Array(analyser.frequencyBinCount)
      audioContext.createMediaStreamSource(stream).connect(analyser)
    } catch {
      analyser = null
    }
  }
  function release() {
    if (audioContext) audioContext.close().catch(() => {})
    audioContext = analyser = null
    stream?.getTracks().forEach((t) => t.stop())
    stream = null
  }
  all('[data-deck]').forEach(
    (btn) =>
      (btn.onclick = () => {
        attempt++
        deck = Number(btn.dataset.deck)
        n = 0
        ready()
      }),
  )
  const stages = all('.coach span')
  function guide(left) {
    const phase = left > 23000 ? 0 : left > 6000 ? 1 : 2
    const lines =
      decks[deck][0] === 'Pitch'
        ? ['Name the problem', 'Show how it works', 'Make one ask']
        : decks[deck][0] === 'Debate'
          ? ['State your case', 'Answer an objection', 'Sum it up']
          : ['Open', 'Give an example', 'Close']
    stages.forEach((el, i) => {
      if (el.textContent !== lines[i]) el.textContent = lines[i]
      el.classList.toggle('now', i === phase && ['active', 'paused'].includes(mode))
    })
    const tip =
      mode === 'active'
        ? lines[phase]
        : mode === 'done'
          ? 'What’s one sentence you would keep for your next take?'
          : ''
    if ($('#tip').textContent !== tip) $('#tip').textContent = tip
  }
  function label() {
    $('#studioState').textContent = {
      ready: 'Ready',
      active: stream ? 'Recording' : 'On the clock',
      paused: 'Paused',
      waiting: 'Mic check',
      done: 'Take complete',
    }[mode]
    guide(mode === 'paused' ? time : mode === 'active' ? Math.max(0, time - performance.now()) : 30000)

    $('.practice').classList.toggle('active', mode === 'active')
    cancelAnimationFrame(vizFrame)
    drawMeter()
    all('[data-deck]').forEach((btn) => {
      btn.disabled = shuffle.disabled
      btn.setAttribute('aria-pressed', String(+btn.dataset.deck === deck))
    })
    start.innerHTML =
      mode === 'active'
        ? icon('pause') + 'Pause'
        : mode === 'paused'
          ? icon('play') + 'Resume'
          : mode === 'waiting'
            ? 'Waiting for permission…'
            : mode === 'done'
              ? 'Try again'
              : record.checked
                ? icon('mic') + 'Start recording'
                : icon('play') + 'Start timer'
  }
  function ready() {
    mode = 'ready'
    time = 0
    clearTake()
    $('#topic').textContent = decks[deck][1][n]
    $('#advice').textContent = decks[deck][2]
    message.textContent = record.checked
      ? 'You can play back or save this take. It stays on your device.'
      : canRecord
        ? 'Timer only. No microphone needed.'
        : 'Timer only. Recording requires a compatible browser and a secure connection.'
    timer.textContent = '0:30'
    meter.style.width = '100%'
    label()
  }
  function unlock() {
    start.disabled = record.disabled = shuffle.disabled = false
    stop.hidden = true
    stop.textContent = 'Finish'
  }
  function finish(full) {
    clearInterval(tick)
    mode = 'done'
    if (full) {
      const today = new Date().toDateString()
      if (!days.includes(today)) days.push(today)
      try {
        localStorage.setItem(daysKey, JSON.stringify(days))
      } catch {}
      score()
    }
    message.textContent = full
      ? '30 seconds complete. What was your strongest sentence?'
      : 'Round ended early. Try a full round to count a practice day.'
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    recorder = null
    release()
    unlock()
    label()
  }
  function advance() {
    if (mode !== 'active') return
    const left = Math.max(0, time - performance.now())
    timer.textContent = '0:' + String(Math.ceil(left / 1000)).padStart(2, '0')
    guide(left)
    meter.style.width = left / 300 + '%'
    if (left <= 0) finish(true)
  }
  function run(ms) {
    time = performance.now() + ms
    mode = 'active'
    label()
    message.textContent = stream ? 'Recording on this device…' : 'Timer running. You have the floor.'
    tick = setInterval(advance, 80)
    advance()
  }
  start.onclick = async () => {
    if (mode === 'active') {
      advance()
      if (mode !== 'active') return
      time = Math.max(0, time - performance.now())
      clearInterval(tick)
      mode = 'paused'
      recorder?.pause()
      label()
      message.textContent = 'Paused. Resume when you’re ready.'
      return
    }
    if (mode === 'paused') {
      recorder?.resume()
      run(time)
      return
    }
    const id = ++attempt
    shuffle.disabled = record.disabled = true
    stop.hidden = false
    clearTake()
    if (record.checked) {
      mode = 'waiting'
      stop.textContent = 'Cancel'
      start.disabled = true
      label()
      message.textContent = 'Allow microphone access in your browser to begin.'
      try {
        const audio = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (disposed || attempt !== id) {
          audio.getTracks().forEach((t) => t.stop())
          return
        }
        stream = audio
        meterAudio(stream)
        const r = new MediaRecorder(audio),
          chunks = []
        recorder = r
        r.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data)
        }
        r.onstop = () => {
          if (disposed || id !== attempt || !chunks.length) return
          const blob = new Blob(chunks, { type: r.mimeType })
          url = URL.createObjectURL(blob)
          const ext = r.mimeType.includes('mp4') ? 'm4a' : r.mimeType.includes('ogg') ? 'ogg' : 'webm'
          take.innerHTML = `<audio controls aria-label="Your recording" src="${url}"></audio><a class="textlink" download="interactup-take.${ext}" href="${url}">Download take</a><button class="textlink" id="discard">Discard</button>`
          $('#discard').onclick = clearTake
        }
        r.onerror = () => {
          if (id === attempt && !disposed) {
            finish(false)
            message.textContent = 'Recording stopped unexpectedly. Please retry with the timer.'
          }
        }
        audio.getAudioTracks()[0].onended = () => {
          if (id === attempt && !disposed && mode !== 'done') finish(false)
        }
        r.start()
      } catch {
        if (disposed || attempt !== id) return
        release()
        recorder = null
        record.checked = false
        unlock()
        ready()
        message.textContent =
          'Microphone unavailable. Use the timer or allow microphone access and try again.'
        return
      }
    }
    start.disabled = false
    stop.textContent = 'Finish'
    run(30000)
  }
  stop.onclick = () => {
    if (mode === 'waiting') {
      attempt++
      unlock()
      ready()
      return
    }
    finish(false)
  }
  shuffle.onclick = () => {
    attempt++
    n = (n + 1) % decks[deck][1].length
    ready()
  }
  record.onchange = () => {
    attempt++
    ready()
  }
  score()
  ready()
  const leave = () => {
    disposed = true
    cancelAnimationFrame(vizFrame)
    attempt++
    clearInterval(tick)
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    release()
    clearTake()
  }
  window.addEventListener('pagehide', leave)
  clean.push(() => {
    window.removeEventListener('pagehide', leave)
    leave()
  })
}
