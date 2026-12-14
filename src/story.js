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
  soundscape.pageSound(id)
  $('shade').className = 'reading ' + (dark() ? 'transmission' : '')
  modal(
    (rec ? tapeArt(i) : dark() ? '' : postmark()) +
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
  soundscape.stopPage()
  $('shade').className = ''
  dismiss()
}
function finale() {
  page = 'choice'
  save()
  hiding = false
  locked = false
  $('shade').className = 'reading transmission'
  modal(
    '<div class="label">LIVE &nbsp; / &nbsp; 20:17:00</div><h2>Knock. Knock.</h2><p>Two knocks. Your part of the game.</p><p>“Come on, June. Just three little taps and we can trade places.”</p><p>The mill key is turning under your thumb. Behind the cupboard door, something is practising the sound of your breathing.</p><button id="answer">Knock back three times</button><button id="break">Snap the key</button>',
  )
  soundscape.pageSound('choice')
  $('answer').onclick = () => finish('inside')
  $('break').onclick = () => finish('dawn')
}
function finish(which) {
  ending = which
  stage = 4
  page = 'end'
  save()
  soundscape.pageSound(which)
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
  $('brand').innerHTML = dark()
    ? receiverName()
    : ending === 'inside'
      ? 'Kit’s Planet'
      : logo + 'Pocket Planet'
  if (!dark()) return
  $('frequency').textContent = ['93.6', '101.4', '107.7', '—'][memory] + ' MHz'
  $('tuning').querySelector('i').style.left = [28, 67, 98.5, 0][memory] + '%'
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
    $('quest').classList.remove('compact')
    burst(cx, cy, 42, true)
    choose(stage === 1 ? 3 : 4)
  } else {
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
function darkMenu() {
  hiding = false
  modal(
    '<h2>Wick Mill</h2><p>Drag the red signal inside the centre ring. If the signal is behind the planet, drag in the direction of the arrow. Tune in, then press Listen.</p><p>When the eye opens, hold Hide or the space bar until it closes. If it catches you, the signal moves.</p><button id="ok" class="go">Resume</button><button id="toggle">' +
      'Sound settings' +
      '</button><button id="again">Read last message</button><button class="danger" id="new">Start over</button>',
  )
  $('ok').onclick = dismiss
  $('toggle').onclick = mixer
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
    storyPage('t' + memory)
  }
}
listen.onclick = listenNow
hide.onpointerdown = (e) => {
  hide.setPointerCapture(e.pointerId)
  hiding = true
}
hide.onlostpointercapture = hide.onpointerup = hide.onpointercancel = () => (hiding = false)
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') hiding = false
})
window.addEventListener('blur', () => {
  hiding = false
})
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
  nightBackdrop(g, t, m)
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
  haze(g, x, y, sz * 1.72, '#f7321640')
  eye(g, x, y, sz, 0.078 + 0.922 * m, 0.85 * sin(t * 0.71))
  if (memory > 0 && wide) {
    eye(g, W * 0.13, H * 0.43, sz * 0.45, m, -1)
    if (memory > 1) eye(g, W * 0.2, H * 0.54, sz * 0.31, m, -1)
  }
  g.restore()
}
function radio(dt) {
  let g = ctx
  tuneTime(dt)
  veil(time)
  let p = sources[memory].clone().applyQuaternion(globe.quaternion),
    r = scale * zoom * R
  soundscape.follow(p.x, p.z)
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
    reticle(g, ring)
    g.setLineDash([21, 3])
    g.beginPath()
    g.arc(cx, cy, ring, 0, TAU)
    g.stroke()
    g.setLineDash([])
    g.lineWidth = 3
    g.strokeStyle = '#ffca70'
    g.beginPath()
    g.arc(cx, cy, ring, -PI / 2, -PI / 2 + TAU * lock)
    g.stroke()
    if (front) {
      haze(g, x, y, 52 + 15 * pulse, '#ff2021e6')
      star(g, x, y, 14 + 6 * pulse, '#ffebe2')
      g.lineWidth = 2
      g.strokeStyle = '#ff9b87'
      g.beginPath()
      g.arc(x, y, 15 + 7 * pulse, 0, TAU)
      g.stroke()
    }
    if (!center) {
      g.save()
      g.translate(cx, cy)
      g.rotate(angle + (front ? 0 : PI))
      g.translate(ring + 20 + 4 * pulse, 0)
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
  if (lock === 1 && !locked) soundscape.event('lock')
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
  $('needle').style.transform = 'rotate(' + (44 * p.z + sin(time * 12) * 0.5) + 'deg)'
}
function tuneTime(dt) {
  phaseTime += dt
  lost = max(0, lost - dt)
  let cycle = phaseTime % (17 - memory * 0.6)
  menace = clamp((cycle - 6.5) / 3) * clamp((11.3 - cycle) / 1.4)
  if (menace > 0.2 && time - lastPulse > 0.78) {
    soundscape.event('pulse')
    lastPulse = time
  }
  if (menace > 0.95 && hiding) evaded = true
  if (menace > 0.95 && !hiding && lost === 0) {
    lost = 1.5
    phaseTime = 0
    menace = 0
    lock = 0
    soundscape.event('lost')
    spin(1.59 * scale * zoom * R, 0.33 * scale * zoom * R)
    velocity.setScalar(0)
  }
}
