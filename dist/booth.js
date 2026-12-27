'use strict'
// Only an explicit opt-in requests audio. Blobs and device handles stay on this page.
function booth() {
  const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder)
  main.innerHTML = `<section class="booth-stage"><div class="wrap split"><div><span class="kicker">Private practice</span><h1>Speaker Booth</h1><p>Pick a topic, take a breath and speak for 30 seconds.</p></div>${model()}</div></section>
    <section class="wrap practice"><div class="prompt"><div class="section-title"><span class="kicker">Your topic</span><button class="round" aria-label="New topic" title="New topic" id="shuffle">${icon('shuffle')}</button></div><h2 id="topic" aria-live="polite"></h2>
    <p id="advice">Try a simple structure. Make your point, give one example, then return to your point.</p>
    <div class="streak"><b id="progress"></b><small>Completed practice days on this browser</small></div></div>
    <div class="recorder"><div id="timer" role="timer">0:30</div><div class="rail"><div></div></div>
    <div class="controls"><button class="btn" id="start"></button><button class="btn light" id="stop" hidden>Finish</button></div>
    <label class="opt" ${canRecord ? '' : 'hidden'}><input type="checkbox" id="record"> Record with my microphone</label>
    <p id="message" role="status"></p><div id="take"></div></div></section>`
  let n = Math.floor(Math.random() * prompts.length),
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
  function release() {
    stream?.getTracks().forEach((t) => t.stop())
    stream = null
  }
  function label() {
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
    $('#topic').textContent = prompts[n]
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
    n = (n + 1) % prompts.length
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
