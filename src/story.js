// Persistent story checkpoints. The building phase can be completed in any order.
let memory = 0,
  ending = '',
  page = '',
  phaseTime = 0,
  menace = 0,
  hiding = false,
  lock = 0,
  locked = false,
  lost = 0,
  lastPulse = -1
let evaded = false
const dark = () => stage === 3
const letters = [
  [
    'Post from Kit',
    'Dear June,',
    [
      'You got the red roofs right! Will you put the orchard back next? Leave a gap in the fence so we can sneak through.',
      'I saved you a pear. It’s the funny one with two bottoms.',
      'Your little brother, Kit',
    ],
    'Plant the orchard',
  ],
  [
    'Post from Kit',
    'June?',
    [
      'The mill just started running backwards. The yellow plane’s gone round eleven times and it’s still 8:17.',
      'I can see you through the sky. Can you see me?',
      'Put up two beacons, far apart. I’ll stand in the light.',
    ],
    'Find Kit',
  ],
  [
    '20:17  /  Open channel',
    'Two knocks',
    [
      'The light sweeps an empty orchard. Two slow knocks come from inside the globe.',
      'A voice you haven’t used in twenty years comes through the mill.',
      '“June, listen to the tapes before you answer him.”',
    ],
    'Tune the receiver',
  ],
]
const recordings = [
  [
    '01  /  14 June 1996  /  16:02',
    'The hiding place',
    [
      'KIT  “You can’t look, June. Shut your eyes.”',
      'A cupboard door clicks. You knock twice on the wood. Three knocks come back. The last one is barely there.',
      'KIT  “That’s how you’ll know it’s me. Two for my big sister. Three for me.”',
      'Through the kitchen window, Dad’s yellow crop duster skims the orchard.',
    ],
    'Turn the dial',
  ],
  [
    '02  /  17 June 1996  /  20:17',
    'The mill',
    [
      'The river has taken the bridge. The rescue boat bumps against the mill roof. Dad is holding you by the belt.',
      'JUNE  “Wait. He’s in the cupboard.”',
      'You knock twice on the roof. Three small sounds come up through your shoes. You pull until your nails tear.',
      'A crack like a tree splitting. The roof comes away in your hands.',
    ],
    'Find the last tape',
  ],
  [
    '03  /  17 June 2016  /  20:16',
    'Your workbench',
    [
      'JUNE  “I carved this village from the mill roof. I only wanted to hear those three knocks again.”',
      '“The first night it asked for a house. Then a forest. Every morning I forget a little more, so I made these tapes.”',
      '“Today I found a new cupboard inside the mill. My name is on the door.”',
    ],
    'Play the last second',
  ],
]
function storyPage(id) {
  page = id
  save()
  hiding = false
  lock = 0
  locked = false
  let rec = id[0] === 't',
    i = +id.slice(1)
  let [label, title, lines, button] = rec ? recordings[i] : letters[i]
  if (dark()) rumble(0.22)
  if (rec && i < 2) knocks(3)
  $('shade').className = 'reading ' + (dark() ? 'transmission' : '')
  modal(
    '<div class="label">' +
      label +
      '</div><h2>' +
      title +
      '</h2>' +
      lines.map((s) => '<p>' + s + '</p>').join('') +
      '<button id="continue" class="go">' +
      button +
      '</button>',
  )
  $('continue').onclick = () => {
    page = ''
    closeStory()
    if (dark()) soundContext()
    if (rec) memory = i + 1
    if (memory === 3 && dark()) finale()
    else if (!dark() && stage < 3) check()
    else {
      phaseTime = 0
      menace = 0
      evaded = false
      resetView()
      syncStory()
      save()
    }
  }
}
function closeStory() {
  $('shade').className = ''
  dismiss()
}
function finale() {
  page = 'choice'
  save()
  hiding = false
  locked = false
  endDrone()
  $('shade').className = 'reading transmission'
  modal(
    '<div class="label">LIVE &nbsp; / &nbsp; 20:17:00</div><h2>Knock. Knock.</h2><p>Two knocks. Your part of the game.</p><p>“Come on, June. Just three little taps and we can trade places.”</p><p>The mill key is turning under your thumb. Behind the cupboard door, something is practising the sound of your breathing.</p><button id="answer">Knock back three times</button><button id="break">Snap the key</button>',
  )
  knocks(2)
  $('answer').onclick = () => finish('inside')
  $('break').onclick = () => finish('dawn')
}
function finish(which) {
  ending = which
  stage = 4
  page = 'end'
  save()
  if (which === 'inside') {
    knocks(3)
    rumble(0.44)
  } else chime([392, 523, 659, 784], 1.5)
  showEnding()
}
function showEnding() {
  const inside = ending === 'inside'
  $('shade').className = 'reading ' + (inside ? 'transmission' : '')
  let text = inside
    ? [
        'The other side',
        'The third tap lands softly. There is a smell of wet coats. Your knees are drawn up to your chin.',
        'Through a knot in the cupboard door you see a boy at your workbench. He slides your face over his like a paper mask.',
        'He winds the key. A little yellow plane goes past the window.',
        'It’s 8:17.',
      ]
    : [
        'One minute later',
        'The key breaks. The river takes the voice with it. You sit in the quiet workshop until the clock ticks over to 8:18.',
        'Under the base, in your brother’s lopsided writing, you find two little pears joined at the stem. You remember him drawing them.',
        'For the first time in twenty years you remember how he laughed.',
        'Outside, it’s morning.',
      ]
  modal(
    '<div class="label">Ending ' +
      (inside ? 'II' : 'I') +
      ' / II</div><h2>' +
      text[0] +
      '</h2>' +
      text
        .slice(1)
        .map((s) => '<p>' + s + '</p>')
        .join('') +
      '<button id="continue" class="go">' +
      (inside ? 'Look through the door' : 'Keep the village') +
      '</button>',
  )
  $('continue').onclick = () => {
    page = ''
    closeStory()
    resetView()
    syncStory()
    hud()
    save()
  }
}
function replay() {
  closeStory()
  stage = 3
  ending = ''
  memory = 3
  syncStory()
  finale()
}
function syncStory() {
  document.body.classList.toggle('dusk', stage === 2)
  document.body.classList.toggle('night', dark() || ending === 'inside')
  document.body.classList.toggle('searching', dark())
  document.body.classList.toggle('morning', ending === 'dawn')
  if (dark()) {
    rotating = false
    photo = false
    document.body.classList.remove('photo')
    $('toast').classList.remove('show')
  }
  if (!dark()) endDrone()
  $('brand').innerHTML = dark()
    ? 'WICK MILL &nbsp; / &nbsp; 20:17'
    : ending === 'inside'
      ? 'Kit’s Planet'
      : logo + 'Pocket Planet'
  if (!dark()) return
  $('frequency').textContent = ['93.6', '101.4', '107.7', '—'][memory] + ' MHz'
  $('number').textContent = 'TAPE 0' + min(memory + 1, 3) + ' / 03'
  $('listen').disabled = true
}
function resumeStory() {
  if (stage === 1) choose(amount(3) < 2 ? 3 : 2)
  if (stage === 2) choose(4)
  if (stage === 0 && amount(0) >= 3) choose(1)
  syncStory()
  if (page === 'end') showEnding()
  else if (page === 'choice') finale()
  else if (page) storyPage(page)
}
function chapterFinished() {
  let prize = chapters[stage][2]
  coins += prize
  stage++
  hud()
  syncStory()
  save()
  if (stage < 3) {
    chime(stage === 1 ? [523, 659, 784, 1046] : [523, 494, 392, 277], 0.85)
    $('quest').classList.remove('compact')
    burst(cx, cy, 42, true)
    choose(stage === 1 ? 3 : 4)
  } else {
    knocks(2)
    rotating = false
    resetView()
  }
  storyPage('l' + (stage - 1))
}
// The receiver uses a positional target on the globe. Bring it into the central aperture.
const sources = [normal(-53, 22), normal(68, -15), normal(172, 37)]
const rx = $('receiver'),
  listen = $('listen'),
  hide = $('hide')
let drone = null
function soundContext() {
  if (muted) return null
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
    return audio
  } catch {
    return null
  }
}
function noise(hz, to, duration, gain, delay = 0, kind = 'sine') {
  let ac = soundContext()
  if (!ac) return
  let osc = ac.createOscillator(),
    volume = ac.createGain(),
    t = ac.currentTime + delay
  osc.type = kind
  osc.frequency.setValueAtTime(hz, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + duration)
  volume.gain.setValueAtTime(0.0001, t)
  volume.gain.exponentialRampToValueAtTime(gain, t + 0.012)
  volume.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(volume)
  volume.connect(ac.destination)
  osc.start(t)
  osc.stop(t + duration + 0.04)
}
function knocks(n) {
  for (let j = 0; j < n; j++) {
    noise(185, 70, 0.19, j === 2 ? 0.11 : 0.31, j * 0.44)
    noise(705, 210, 0.07, 0.047, j * 0.44, 'triangle')
  }
}
function rumble(strength) {
  noise(88, 24, 1.9, strength, 0, 'triangle')
  noise(119, 32, 2.6, strength * 0.44)
}
function endDrone() {
  if (!drone) return
  drone.gain.disconnect()
  drone.nodes.forEach((o) => o.stop())
  drone = null
}
function ambient() {
  if (muted || document.hidden || !dark() || !audio) {
    endDrone()
    return
  }
  if (!drone) {
    let gain = audio.createGain()
    gain.gain.value = 0.04
    gain.connect(audio.destination)
    let nodes = [48, 49.1, 72.4, 96.2].map((h) => {
      let o = audio.createOscillator()
      o.frequency.value = h
      o.connect(gain)
      o.start()
      return o
    })
    drone = { gain, nodes }
  }
  drone.gain.gain.setTargetAtTime(hiding ? 0.009 : 0.028 + menace * 0.029, audio.currentTime, 0.12)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    endDrone()
    hiding = false
  }
})
function darkMenu() {
  hiding = false
  endDrone()
  modal(
    '<h2>Wick Mill</h2><p>Drag the red signal inside the centre ring. If the signal is behind the planet, drag in the direction of the arrow. Tune in, then press Listen.</p><p>When the eye opens, hold Hide or the space bar until it closes. If it catches you, the signal moves.</p><button id="ok" class="go">Resume</button><button id="toggle">' +
      (muted ? 'Sound off' : 'Sound on') +
      '</button><button id="again">Read last message</button><button class="danger" id="new">Start over</button>',
  )
  $('ok').onclick = dismiss
  $('toggle').onclick = () => {
    toggleSound()
    darkMenu()
  }
  $('again').onclick = () => {
    dismiss()
    storyPage(memory ? 't' + (memory - 1) : 'l2')
  }
  $('new').onclick = confirmReset
}
function confirmReset() {
  modal(
    '<h2>Start over?</h2><p>This clears your buildings, sunlight and chapter progress.</p><button class="go" id="cancel">Keep my planet</button><button id="clear">Reset planet</button>',
  )
  $('cancel').onclick = menu
  $('clear').onclick = () => {
    while (placed.length) removeLast()
    coins = 100
    stage = 0
    collected = 0
    passing = 0
    rotating = false
    memory = 0
    ending = ''
    page = ''
    phaseTime = 0
    menace = 0
    hiding = false
    evaded = false
    lost = 0
    lock = 0
    locked = false
    hud()
    save()
    syncStory()
    choose(0)
    resetView()
    closeStory()
    resetGifts()
  }
}
function listenNow() {
  if (locked && !hiding && dark() && !page) {
    endDrone()
    storyPage('t' + memory)
  }
}
listen.onclick = listenNow
hide.onpointerdown = (e) => {
  hide.setPointerCapture(e.pointerId)
  hiding = true
  noise(105, 35, 0.5, 0.21)
}
hide.onlostpointercapture = hide.onpointerup = hide.onpointercancel = () => (hiding = false)
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') hiding = false
})
window.addEventListener('blur', () => {
  hiding = false
})
function eye(g, x, y, r, open, dir = 0) {
  g.save()
  g.translate(x, y)
  g.scale(1, max(0.015, open))
  g.beginPath()
  g.moveTo(-r, 0)
  g.bezierCurveTo(-0.33 * r, -0.67 * r, 0.42 * r, -0.63 * r, r, 0)
  g.bezierCurveTo(r * 0.26, 0.68 * r, -r * 0.29, 0.56 * r, -r, 0)
  g.fillStyle = '#ffc195'
  g.shadowColor = '#db2125'
  g.shadowBlur = 22
  g.fill()
  g.clip()
  g.shadowBlur = 0
  for (let i = 0; i < 35; i++) {
    let u = sin(i * 14.79),
      v = cos(i * 29.47)
    g.strokeStyle = '#c0342e90'
    g.lineWidth = 0.9
    g.beginPath()
    g.moveTo(u * r, v * r)
    g.lineTo(u * 0.79 * r, v * 0.56 * r)
    g.lineTo(u * 0.62 * r + 0.03 * r, v * 0.42 * r)
    g.stroke()
  }
  g.translate(dir * r * 0.24, 0)
  for (let [s, c] of [
    [0.56, '#360916'],
    [0.49, '#ae1920'],
    [0.34, '#1d0610'],
    [0.29, '#03010a'],
  ]) {
    g.beginPath()
    g.arc(0, 0, r * s, 0, TAU)
    g.fillStyle = c
    g.fill()
  }
  g.beginPath()
  g.arc(-r * 0.195, -r * 0.24, r * 0.07, 0, TAU)
  g.fillStyle = '#fff8d6'
  g.fill()
  g.restore()
}
function veil(t) {
  let g = ctx,
    wide = W > 720,
    r = scale * zoom * R
  g.save()
  let grad = g.createRadialGradient(cx, cy, 0, cx, cy, max(W * 0.63, H * 0.74))
  grad.addColorStop(0, '#03112220')
  grad.addColorStop(0.46, '#0b0a19a1')
  grad.addColorStop(1, '#06040efa')
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  for (let j = 0; j < 110; j++) {
    let x = (j * 173.145 + t * 47) % W,
      y = (j * 291.4 + t * 340) % H
    g.strokeStyle = 'rgba(212,231,255,' + (0.08 + (j % 7) * 0.017) + ')'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + 3, y + 17)
    g.stroke()
  }
  let m = dark() ? menace : 0.48 + 0.18 * sin(t * 0.7)
  if (lost > 0) m = 1
  for (let side of [-1, 1]) {
    g.save()
    g.translate(side < 0 ? 0 : W, 0)
    g.scale(side, 1)
    let w = W * (0.05 + 0.14 * m)
    for (let i = 0; i < 14; i++) {
      let y = ((i + 0.6) * H) / 14,
        len = w * (0.42 + 0.6 * abs(sin(i * 41.3 + side * 7 + t * 0.28))),
        thick = H * (0.034 + 0.043 * m)
      g.beginPath()
      g.moveTo(0, y - thick)
      g.quadraticCurveTo(len * 0.7, y - thick * 0.2, len, y + sin(t + i) * 0.14 * len)
      g.quadraticCurveTo(len * 0.45, y, 0, y + thick)
      g.fillStyle = '#06060ddb'
      g.fill()
    }
    g.restore()
  }
  let x = wide ? W * 0.836 : cx,
    y = wide ? H * 0.28 : H * 0.144,
    sz = min(W * 0.12, H * 0.135)
  if (lost > 0) {
    x = cx
    y = cy
    sz = min(W * 0.37, H * 0.32)
    g.fillStyle = '#09050cce'
    g.fillRect(0, 0, W, H)
  }
  haze(g, x, y, sz * 1.64, '#ed18253b')
  eye(g, x, y, sz, 0.023 + 0.97 * m, sin(t * 0.71))
  if (memory > 0 && wide) {
    eye(g, W * 0.13, H * 0.43, sz * 0.45, m, -1)
    if (memory > 1) eye(g, W * 0.2, H * 0.54, sz * 0.31, m, -1)
  }
  g.restore()
}
function radio(dt) {
  let g = ctx
  tuneTime(dt)
  ambient()
  veil(time)
  let p = sources[memory].clone().applyQuaternion(globe.quaternion),
    r = scale * zoom * R
  let angle = Math.atan2(-p.y, p.x),
    dist = Math.hypot(p.x, p.y),
    front = p.z > 0.06
  let x = cx + r * p.x,
    y = cy - r * p.y,
    center = p.z > 0.961
  let ring = 0.283 * r
  let pulse = 0.5 + 0.5 * sin(time * 5)
  if (!hiding && lost <= 0) {
    g.save()
    g.lineWidth = 1.5
    g.strokeStyle = '#f5f9ed9f'
    g.setLineDash([6, 7])
    g.beginPath()
    g.arc(cx, cy, ring, 0, TAU)
    g.stroke()
    g.setLineDash([])
    g.lineWidth = 3
    g.strokeStyle = '#b9ffdf'
    g.beginPath()
    g.arc(cx, cy, ring, -PI / 2, -PI / 2 + TAU * lock)
    g.stroke()
    if (front) {
      haze(g, x, y, 52 + 15 * pulse, '#ff2021e6')
      star(g, x, y, 19 + 6 * pulse, '#ffebe2')
      g.lineWidth = 2
      g.strokeStyle = '#ff9b87'
      g.beginPath()
      g.arc(x, y, 18 + 7 * pulse, 0, TAU)
      g.stroke()
    }
    if (!center) {
      g.save()
      g.translate(cx, cy)
      g.rotate(angle + (front ? 0 : PI))
      g.translate(ring + 16 + 4 * pulse, 0)
      g.beginPath()
      g.moveTo(9, 0)
      g.lineTo(-5, -7)
      g.lineTo(-5, 7)
      g.closePath()
      g.fillStyle = front ? '#ffd7ba' : '#ff7666'
      g.fill()
      g.restore()
    }
    g.restore()
  }
  if (hiding) {
    g.fillStyle = '#04040bf7'
    g.fillRect(0, 0, W, H)
  }
  // The second frequency draws its attention even when the player tunes quickly.
  if (
    memory === 1 &&
    !evaded &&
    center &&
    menace < 0.01 &&
    lost === 0 &&
    phaseTime % (17 - memory * 0.6) < 6.5
  )
    phaseTime = 7
  if (center && !hiding && lost <= 0 && menace < 0.22 && (memory !== 1 || evaded))
    lock = clamp(lock + dt * 1.18)
  else lock = 0
  if (lock === 1 && !locked) chime([310, 620])
  locked = lock >= 1
  listen.disabled = !locked
  let msg =
    lost > 0
      ? 'It saw you. The signal moved.'
      : hiding
        ? menace > 0.05
          ? 'Stay still.'
          : 'Safe to let go.'
        : menace > 0.22
          ? 'Hold HIDE until the eye shuts'
          : locked
            ? 'Signal found. Press Listen.'
            : center
              ? 'Tuning in…'
              : front
                ? 'Drag the red light into the ring'
                : 'Drag the planet in the arrow’s direction'
  if ($('instruction').textContent !== msg) $('instruction').textContent = msg
  rx.classList.toggle('alert', menace > 0.22 && !hiding)
  hide.classList.toggle('held', hiding)
  $('strength').style.width = 50 + 50 * p.z + '%'
}
function tuneTime(dt) {
  phaseTime += dt
  lost = max(0, lost - dt)
  let cycle = phaseTime % (17 - memory * 0.6)
  menace = clamp((cycle - 6.5) / 3) * clamp((11.3 - cycle) / 1.4)
  if (menace > 0.2 && time - lastPulse > 0.78) {
    noise(98, 39, 0.34, 0.15)
    noise(74, 33, 0.31, 0.13, 0.18)
    lastPulse = time
  }
  if (menace > 0.95 && hiding) evaded = true
  if (menace > 0.95 && !hiding && lost === 0) {
    lost = 1.5
    phaseTime = 0
    menace = 0
    lock = 0
    rumble(0.38)
    spin(1.59 * scale * zoom * R, 0.33 * scale * zoom * R)
    velocity.setScalar(0)
  }
}
