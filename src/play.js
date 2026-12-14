const icon = (s, w = 24) =>
  '<svg width="' +
  w +
  '" height="' +
  w +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  s +
  '</svg>'
const path = (d) => '<path d="' + d + '"/>'
const sunIcon = icon(
  '<g stroke="#ffb32c" stroke-width="1.4" fill="#ffdf55"><path d="M12 1l2.5 4.4L20 4l-1.3 5.4L23 12l-4.3 2.6L20 20l-5.5-1.4L12 23l-2.6-4.4L4 20l1.3-5.4L1 12l4.3-2.6L4 4l5.4 1.4Z"/><circle cx="12" cy="12" r="6" fill="#fff07b"/><path d="M9 11q.3-1.7 2-2" stroke="#fffcd4"/></g>',
)
const logo =
  '<svg viewBox="0 0 64 64" width="56" height="56"><g transform="rotate(-23 32 32)"><ellipse cx="32" cy="33" rx="30" ry="8.7" fill="none" stroke="#ffd271" stroke-width="4"/><circle cx="32" cy="32" r="21" fill="#f39b43"/><path d="M12 29A21 21 0 0 1 53 32Q35 39 12 29Z" fill="#ffdf72"/><path d="M18 25Q31 29 46 25M24 43Q38 46 47 42" fill="none" stroke="#ffbc51" stroke-width="4" stroke-linecap="round"/><path d="M2 33c0 12 60 12 60 0" stroke="#fff2a9" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="28" cy="16.5" rx="6" ry="2.5" fill="#fff4bc"/></g><path fill="#fffad3" d="M51 1l2.3 6.7L60 10l-6.7 2.3L51 19l-2.3-6.7L42 10l6.7-2.3Z"/></svg>'
$('brand').innerHTML = logo + 'Pocket Planet'
$('menu').innerHTML = icon(path('M4 6h16M4 12h16M4 18h16'))
$('undo').innerHTML = icon(path('M9 5L3 11l6 6M4 11h10q7 0 7 8'))
$('home').innerHTML = icon(
  '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>' +
    path('M12 2v3m0 14v3M2 12h3m14 0h3'),
)
$('photo').innerHTML = icon(
  path('M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z') + '<circle cx="12" cy="13" r="4"/>',
)
$('exit').innerHTML = icon(path('M5 5l14 14M5 19L19 5'))
$('tips').innerHTML =
  icon(
    path(
      'M7 10V7a1.5 1.5 0 0 1 3 0v4V4a1.5 1.5 0 0 1 3 0v7V6a1.5 1.5 0 0 1 3 0v5V8a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-4 0-5-2-9-8-1-2 1-3 2-2l2 2z',
    ),
  ) +
  'Drag to rotate<i></i>' +
  icon('<rect x="5" y="2" width="14" height="20" rx="7"/>' + path('M12 6v4')) +
  'Scroll to zoom'
$('money').innerHTML = sunIcon + '<span id="balance"></span><span id="rate"></span>'
const chapters = [
  [
    'A fresh start',
    [
      [0, 3, 'Plant groves'],
      [1, 2, 'Build cottages'],
    ],
    55,
  ],
  [
    'Harvest season',
    [
      [3, 2, 'Grow orchards'],
      [2, 1, 'Build a windmill'],
    ],
    65,
  ],
  [
    'The signal',
    [
      [4, 2, 'Build beacons'],
      ['far', 1, 'Opposite shores'],
    ],
    80,
  ],
]
let coins = 100,
  stage = 0,
  selected = 0,
  muted = false,
  photo = false,
  passing = 0,
  rotating = false,
  canSave = true,
  collected = 0
const key = 'pocketplanet.world.v2'
const amount = (i) => placed.filter((a) => a.type === i).length
const pairs = () =>
  placed.filter(
    (a) =>
      a.type === 1 && placed.some((b) => (b.type === 0 || b.type === 3) && a.n.distanceTo(b.n) < 0.42),
  ).length
const far = () =>
  placed.some((a) => a.type === 4 && placed.some((b) => b.type === 4 && a.n.dot(b.n) < 0))
function count(i) {
  return i === 'far' ? +far() : i === 'pair' ? pairs() : amount(i)
}
function income() {
  return 3 + amount(2) * 3 + amount(3) + amount(4) * 2 + pairs() * 2
}
function save() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        coins,
        stage,
        muted,
        levels,
        collected,
        memory,
        ending,
        page,
        builds: placed.map((o) => [o.type, ...o.n.toArray(), o.angle]),
      }),
    )
  } catch (e) {
    canSave = false
  }
}
let toastTimeout
function toast(s, dur = 2100) {
  clearTimeout(toastTimeout)
  $('toast').innerHTML = s
  $('toast').classList.add('show')
  toastTimeout = setTimeout(() => $('toast').classList.remove('show'), dur)
}
function updateSound() {
  $('sound').innerHTML = icon(
    path('M3 9h4l5-4v14l-5-4H3Z') + path(muted ? 'M16 10l5 5m0-5l-5 5' : 'M16 9q3 3 0 6m3-9q5 6 0 12'),
  )
  $('sound').title = (muted ? 'Turn on sound' : 'Mute sound') + ' (M) · Sound settings (V)'
  $('sound').setAttribute('aria-pressed', String(!muted))
}
function money() {
  $('balance').textContent = coins
  $('rate').textContent = '+' + income() + ' / 5s'
}
function hud() {
  money()
  updateSound()
  $('undo').disabled = !placed.length
  $('questHead').innerHTML =
    icon(path('M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0')) +
    (stage === 4 ? 'Free play' : 'Chapter 0' + (stage + 1)) +
    icon(path('M6 15l6-6 6 6'))
  $('questBody').innerHTML =
    stage === 4
      ? fieldTag() +
        '<h2>' +
        (ending === 'inside' ? 'Still 8:17' : 'World in bloom') +
        '</h2><div class="task">Creations<span>' +
        placed.length +
        '</span></div><div class="task">Suns collected<span>' +
        collected +
        '</span></div>'
      : fieldTag() +
        '<h2>' +
        chapters[Math.min(stage, 2)][0] +
        '</h2>' +
        chapters[Math.min(stage, 2)][1]
          .map(([i, num, label]) => {
            let c = min(num, count(i)),
              ok = c === num
            return (
              '<div class="task ' +
              (ok ? 'done' : '') +
              '"><span class="check">' +
              (ok ? icon(path('M4 12l5 5L20 6'), 13) : '') +
              '</span>' +
              label +
              '<span>' +
              c +
              ' / ' +
              num +
              '</span></div>'
            )
          })
          .join('') +
        '<div class="reward"><span>Reward</span>+' +
        chapters[Math.min(stage, 2)][2] +
        sunIcon +
        '</div>'
}
function check() {
  if (stage < 3 && chapters[stage][1].every(([i, n]) => count(i) >= n)) {
    chapterFinished()
    return
  }
  hud()
  save()
}
function dismiss() {
  $('shade').hidden = true
  $('hud').inert = false
  $('receiver').inert = false
}
function modal(content) {
  $('hud').inert = true
  $('receiver').inert = true
  $('modal').innerHTML = content
  $('shade').hidden = false
  $('modal').querySelector('button').focus({ preventScroll: true })
  $('modal').scrollTop = 0
}
function menu() {
  if (dark()) return darkMenu()
  modal(
    '<div class="emblem">' +
      logo +
      '</div><h2>Pocket Planet</h2><p>Choose a miniature, then tap open grass to build. Drag to turn your world. Scroll or pinch to zoom.</p><p>Tap floating suns for 15 sunlight each. Orchards, windmills and beacons earn more every five seconds.</p><p>Place cottages near your groves or orchards for a bonus. Build two beacons at least a quarter turn apart.</p><small>' +
      (canSave
        ? 'Saved automatically in this browser'
        : 'Storage unavailable · progress lasts this session') +
      '</small><button class="go" id="ok">Back to world</button><button id="auto">' +
      (rotating ? 'Stop rotation' : 'Start gentle rotation') +
      '</button><button id="toggle">' +
      'Sound settings' +
      '</button><button class="danger" id="new">Start over</button>',
  )
  $('ok').onclick = dismiss
  $('auto').onclick = () => {
    rotating = !rotating
    dismiss()
  }
  $('toggle').onclick = mixer
  $('new').onclick = confirmReset
  if (ending) {
    let b = document.createElement('button')
    b.textContent = 'Revisit the final choice'
    b.id = 'replay'
    b.onclick = replay
    $('modal').insertBefore(b, $('new'))
  }
}
function toggleSound() {
  muted = !muted
  if (!muted) soundscape.unlock()
  soundscape.mix()
  updateSound()
  soundscape.event('on')
  save()
}
$('sound').onclick = toggleSound
$('menu').onclick = menu
$('shade').onclick = (e) => {
  if (!page && e.target === $('shade')) dismiss()
}
$('questHead').onclick = () => $('quest').classList.toggle('compact')
function togglePhoto() {
  photo = !photo
  if (photo) soundscape.event('camera')
  document.body.classList.toggle('photo', photo)
  hover = null
}
$('photo').onclick = $('exit').onclick = togglePhoto
const cards = []
function choose(i) {
  selected = i
  cards.forEach((c, j) => {
    c.classList.toggle('sel', i === j)
    c.setAttribute('aria-pressed', i === j)
  })
}
function thumbs() {
  render.setSize(220, 180, false)
  types.forEach(([name, cost, make], i) => {
    let s = new T.Scene()
    light(s)
    let a = group(s)
    make(a, false)
    // Put the models on little slices of the island.
    const radius = [0.247, 0.33, 0.36, 0.26, 0.31][i]
    tube(a, '#b2743e', 0, -0.048, 0, radius, radius * 0.84, 0.06, 9)
    tube(a, '#9dbc45', 0, -0.011, 0, radius, radius, 0.027, 9)
    a.rotation.y = i === 2 ? -0.27 : -0.55
    a.rotation.x = 0.26
    let bounds = new T.Box3().setFromObject(a, true),
      size = bounds.getSize(V()),
      mid = bounds.getCenter(V())
    let r = max(size.y * 0.544, size.x * 0.455),
      camera = new T.OrthographicCamera(-r * 1.222, r * 1.222, r, -r, 0.1, 20)
    camera.position.set(mid.x, mid.y, 5)
    render.render(s, camera)
    let b = document.createElement('button')
    b.className = 'card'
    b.title =
      i +
      1 +
      ' · ' +
      [
        'Plant three pines',
        'Earn +2 near a grove or orchard',
        'Earn +3 every 5 seconds',
        'Earn +1 every 5 seconds',
        'Earn +2 every 5 seconds',
      ][i]
    b.innerHTML =
      '<span class="keycap" aria-hidden="true">' +
      (i + 1) +
      '</span><img draggable="false" alt="" src="' +
      world.toDataURL() +
      '"><span class="name">' +
      name +
      '</span><span class="price">' +
      sunIcon +
      cost +
      '</span>'
    b.onclick = () => {
      choose(i)
      soundscape.event('select', i)
    }
    $('tools').appendChild(b)
    cards.push(b)
  })
  choose(0)
}
let hover = null,
  drag = null,
  goalRot = null,
  velocity = V(),
  points = new Map(),
  pinch = 0
function resetView() {
  goalRot = new T.Quaternion()
  goalZoom = 1
  velocity.setScalar(0)
  rotating = false
  hover = null
}
$('home').onclick = resetView
function direction(x, y) {
  let u = (x - cx) / (scale * zoom * LAND),
    v = (cy - y) / (scale * zoom * LAND),
    r = u * u + v * v
  if (r >= 0.995) return
  return V(u, v, sqrt(1 - r))
    .applyQuaternion(globe.quaternion.clone().invert())
    .normalize()
}
function valid(n, t = selected) {
  if (!n || field(n) < 0.034 + types[t][3] * 0.102) return 'Choose open grass'
  if (!space(n, types[t][3] * types[t][4] * 0.86)) return 'Give it a little more room'
  if (coins < types[t][1]) return 'Collect more sunlight'
  return ''
}
// Search a small spiral around the cursor for a legal site on the same patch of grass.
function site(x, y) {
  let n = direction(x, y)
  if (!n || !valid(n) || field(n) < 0.009 || coins < types[selected][1]) return n
  for (let i = 1; i <= 74; i++) {
    let a = i * 2.399963,
      r = scale * zoom * 0.052 * sqrt(i)
    let near = direction(x + r * cos(a), y + r * sin(a))
    if (near && !valid(near)) return near
  }
  return n
}
function create(type, n, angle, load = false) {
  let [, , make, r, size] = types[type],
    root = anchored(globe, n, LAND, angle, size)
  make(root, true)
  shadow(root, r * 2.7)
  let baked = bake(root)
  let o = {
    type,
    n,
    angle,
    root,
    baked,
    size,
    slot: occupy(n, r * size * 0.94),
    born: load ? -10 : time,
    rotor: type === 2 ? spinners.at(-1) : null,
  }
  if (type === 1) smokes.push(root)
  placed.push(o)
  if (!load) root.scale.setScalar(0.01)
}
function removeLast() {
  let o = placed.pop()
  if (!o) return
  o.root.removeFromParent()
  o.baked.geometry.dispose()
  occupied.splice(occupied.indexOf(o.slot), 1)
  if (o.type === 1) smokes.splice(smokes.indexOf(o.root), 1)
  if (o.rotor) {
    spinners.splice(spinners.indexOf(o.rotor), 1)
    o.rotor.children.at(-1).geometry.dispose()
  }
  return o
}
function undo() {
  let o = removeLast()
  if (!o) return
  coins += types[o.type][1]
  toast('Undid ' + types[o.type][0].toLowerCase() + ' · +' + types[o.type][1] + ' sunlight')
  soundscape.event('undo')
  hud()
  save()
}
$('undo').onclick = undo
function build(x, y) {
  if (photo || dark()) return
  let gift = giftAt(x, y)
  if (gift) {
    gift.next = time + range(13, 22)
    coins += 15
    collected++
    burst(x, y, 14)
    floater(x, y, '+15')
    soundscape.event('sun', x)
    hud()
    save()
    return
  }
  let n = site(x, y)
  if (!n) return
  let why = valid(n)
  if (why) {
    toast(why)
    soundscape.event('invalid')
    return
  }
  $('toast').classList.remove('show')
  ;[x, y] = xy(n.clone().applyQuaternion(globe.quaternion).multiplyScalar(LAND))
  let before = pairs(),
    t = selected
  create(t, n, range(-0.52, 0.52))
  coins -= types[t][1]
  if (pairs() > before) floater(x, y, '+2 / 5s')
  if (stage === 0 && amount(0) === 3 && amount(1) < 2 && t === 0) choose(1)
  if (stage === 1 && amount(3) === 2 && amount(2) < 1 && t === 3) choose(2)
  if (stage === 2 && t === 4 && !far()) {
    soundscape.knock(2, 0.76)
    toast('Rotate to the far side for the next beacon', 3600)
  }
  burst(x, y, 18)
  soundscape.place(t, x, pairs() > before)
  check()
}
function restore() {
  try {
    let a = JSON.parse(localStorage.getItem(key))
    if (!a) return
    memory = a.memory || 0
    page = a.page || ''
    ending = a.ending || ''
    coins = a.coins
    stage = a.stage
    muted = !!a.muted
    for (const k in levels) if (Number.isFinite(a.levels?.[k])) levels[k] = clamp(a.levels[k], 0, 100)
    collected = a.collected || 0
    a.builds.forEach(([t, x, y, z, angle]) => create(t, V(x, y, z), angle, true))
  } catch {
    canSave = false
  }
}
function spin(dx, dy) {
  let axis = V(dy, dx, 0),
    dist = axis.length()
  if (!dist) return
  globe.quaternion
    .premultiply(new T.Quaternion().setFromAxisAngle(axis.normalize(), dist / (scale * zoom * R)))
    .normalize()
}
world.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || hiding) return
  world.setPointerCapture(e.pointerId)
  points.set(e.pointerId, V(e.clientX, e.clientY, 0))
  hover = null
  goalRot = null
  velocity.setScalar(0)
  rotating = false
  if (points.size === 1) drag = { x: e.clientX, y: e.clientY, move: false, last: performance.now() }
  else {
    drag = null
    let [a, b] = [...points.values()]
    pinch = a.distanceTo(b)
  }
})
world.addEventListener('pointermove', (e) => {
  let x = e.clientX,
    y = e.clientY,
    p = points.get(e.pointerId)
  if (!p) {
    if (e.pointerType !== 'touch') hover = { x, y }
    return
  }
  let dx = x - p.x,
    dy = y - p.y
  p.set(x, y, 0)
  if (points.size >= 2) {
    if (dark()) return
    let [a, b] = [...points.values()],
      d = a.distanceTo(b)
    goalZoom = clamp((goalZoom * d) / max(1, pinch), 0.68, 2.45)
    pinch = d
    return
  }
  if (!drag) return
  if (Math.hypot(x - drag.x, y - drag.y) > 5) drag.move = true
  if (drag.move) {
    let t = performance.now(),
      dt = max(12, t - drag.last)
    spin(dx, dy)
    soundscape.spinBy((Math.hypot(dx, dy) * 1000) / dt)
    velocity.set((dx * 1000) / dt, (dy * 1000) / dt, 0).clampLength(0, 650)
    drag.last = t
  }
})
world.addEventListener('pointerup', (e) => {
  if (drag && !drag.move && points.size === 1) build(e.clientX, e.clientY)
  if (dark() || !drag || performance.now() - drag.last > 80) velocity.setScalar(0)
  drag = null
  points.delete(e.pointerId)
})
world.addEventListener('pointercancel', (e) => {
  drag = null
  points.delete(e.pointerId)
})
world.onpointerleave = () => (hover = null)
world.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    if (dark()) return
    goalZoom = clamp(goalZoom * Math.exp(-e.deltaY * 0.0012), 0.68, 2.45)
  },
  { passive: false },
)
window.onkeydown = (e) => {
  if (!$('shade').hidden) {
    if (e.key.toLowerCase() === 'm' && !e.repeat) {
      if ($('muteAll')) $('muteAll').click()
      else toggleSound()
    }
    if (!page && e.key === 'Escape') dismiss()
    return
  }
  let k = e.key.toLowerCase()
  if (dark() && e.code === 'Space') {
    e.preventDefault()
    hiding = true
    return
  }
  if (dark() && k === 'enter') {
    e.preventDefault()
    listenNow()
    return
  }
  if (k === 'v' && !photo) {
    mixer()
    return
  }
  if (dark() && !['m', 'escape'].includes(k) && !k.startsWith('arrow')) return
  if (k === 'p' || (k === 'escape' && photo)) {
    togglePhoto()
    return
  }
  if (k === 'escape') menu()
  if (k === 'r') resetView()
  if (k === 'm' && !e.repeat) toggleSound()
  if (k === 'z' && !photo) undo()
  if ('12345'.includes(k) && !photo) choose(+k - 1)
  if (k === '+' || k === '=') goalZoom = min(goalZoom * 1.14, 2.45)
  if (k === '-') goalZoom = max(goalZoom / 1.14, 0.68)
  if (k.startsWith('arrow')) {
    e.preventDefault()
    rotating = false
    goalRot = null
    spin(
      (+(k === 'arrowright') - (k === 'arrowleft')) * 32,
      (+(k === 'arrowdown') - (k === 'arrowup')) * 32,
    )
  }
}
const particles = [],
  words = []
function floater(x, y, text) {
  words.push({ x, y, text, born: time })
}
function burst(x, y, n, big = false) {
  for (let i = 0; i < n; i++) {
    let a = rnd() * TAU,
      s = range(0.4, 1) * (big ? 330 : 91)
    particles.push({
      x,
      y,
      dx: s * cos(a),
      dy: s * sin(a) - (big ? 135 : 55),
      born: time,
      life: range(0.51, 1.16) * (big ? 1.6 : 1),
      c: pick(['#fffac2', '#fff', '#ffc84e', '#ff986b', '#8df8da']),
      r: range(3, 8),
    })
  }
}
function resetGifts() {
  gifts = [
    [-31, -9],
    [43, 18],
    [11, -44],
    [-118, 20],
    [143, 0],
    [-172, -41],
    [-80, -18],
    [93, 58],
    [116, -36],
  ].map(([x, y]) => ({ n: normal(x, y), next: 0 }))
}
function giftAt(x, y) {
  return gifts.find(
    (a) => a.visible && time >= a.next && Math.hypot(x - a.x, y - a.y) < max(23, min(32, scale * 0.29)),
  )
}
function drawGift(x, y, r) {
  ctx.save()
  ctx.translate(x, y)
  haze(ctx, 0, 0, r * 2.2, '#ffdf44b9')
  ctx.shadowColor = '#8d462692'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 3
  ctx.beginPath()
  for (let i = 0; i < 16; i++) {
    let a = (i * PI) / 8,
      l = i % 2 ? r * 0.695 : r
    ctx.lineTo(cos(a) * l, sin(a) * l)
  }
  ctx.closePath()
  ctx.lineWidth = 2
  ctx.strokeStyle = '#fffbd3'
  ctx.fillStyle = '#ffb71b'
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.55, 0, TAU)
  ctx.fillStyle = '#ffeb63'
  ctx.fill()
  ctx.strokeStyle = '#fff8ad'
  ctx.lineWidth = 1.5
  ctx.stroke()
  star(ctx, -1, -1, r * 0.35, '#fffde1')
  ctx.restore()
}
function showGifts() {
  for (let [i, a] of gifts.entries()) {
    let v = a.n.clone().applyQuaternion(globe.quaternion)
    a.visible = v.z > 0.19 && time >= a.next
    if (!a.visible) continue
    let [x, y] = xy(v.multiplyScalar(3.37))
    y -= sin(i + time * 2.2) * 4 + 4
    a.x = x
    a.y = y
    let r =
      clamp(scale * 0.214, 13, 21) * (hover && Math.hypot(hover.x - x, hover.y - y) < 24 ? 1.18 : 1)
    drawGift(x, y, r)
    star(ctx, x + r * 0.93, y - r * 0.89, r * 0.31, '#fffbc5', 0.72 + 0.27 * sin(i + time * 5))
  }
}
function effects() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let a = particles[i],
      age = time - a.born,
      t = age / a.life
    if (t > 1) {
      particles.splice(i, 1)
      continue
    }
    star(ctx, a.x + a.dx * age, a.y + a.dy * age + 109 * age * age, a.r * (1 - t * 0.6), a.c, 1 - t * t)
  }
  for (let i = words.length - 1; i >= 0; i--) {
    let a = words[i],
      age = time - a.born
    if (age > 1.4) {
      words.splice(i, 1)
      continue
    }
    ctx.save()
    ctx.globalAlpha = clamp((1.4 - age) * 2.3)
    ctx.textAlign = 'center'
    ctx.font = '600 24px fredoka'
    ctx.strokeStyle = '#573552'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 5
    ctx.fillStyle = '#ffeb88'
    ctx.strokeText(a.text, a.x, a.y - 21 - age * 47)
    ctx.fillText(a.text, a.x, a.y - 21 - age * 47)
    ctx.restore()
  }
}
function cursor() {
  world.style.cursor = drag ? 'grabbing' : 'grab'
  if (!hover || photo || dark() || points.size) return
  let { x, y } = hover
  if (giftAt(x, y)) {
    world.style.cursor = 'pointer'
    return
  }
  let n = site(x, y)
  if (!n) return
  let why = valid(n)
  if (why === 'Choose open grass') return
  ;[x, y] = xy(n.clone().applyQuaternion(globe.quaternion).multiplyScalar(LAND))
  let r = scale * zoom * types[selected][3] * 1.15
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(
    x,
    y,
    r,
    r * sqrt(clamp(1 - ((x - cx) ** 2 + (y - cy) ** 2) / (scale * zoom * LAND) ** 2, 0.12)),
    Math.atan2(y - cy, x - cx) + PI / 2,
    0,
    TAU,
  )
  ctx.fillStyle = why ? '#fb614965' : '#fff9a764'
  ctx.fill()
  ctx.setLineDash([5, 3])
  ctx.strokeStyle = why ? '#ffbaa9' : '#fffbd0'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()
  world.style.cursor = why ? 'not-allowed' : 'crosshair'
}
function details() {
  for (let i = 0; i < 36; i++) {
    let x = ((i * 0.618) % 1) * W,
      y = (0.127 + ((i * 0.357) % 1)) * H * 0.82
    if (Math.hypot(x - cx, y - cy) > scale * zoom * 3.38)
      star(
        ctx,
        x,
        y,
        (3 + (i % 5)) * (0.8 + 0.23 * sin(i * 7 + time * 2)),
        '#fffadc',
        0.5 + 0.46 * sin(time * 1.71 + i * 2.3),
      )
  }
  for (let o of smokes) {
    let v = o.localToWorld(V(0.13, 0.54, -0.08))
    if (v.z < 0.35) continue
    for (let j = 0; j < 4; j++) {
      let t = (time * 0.38 + j * 0.25) % 1
      let [x, y] = xy(v)
      ctx.fillStyle = 'rgba(255,249,232,' + 0.65 * (1 - t) + ')'
      ctx.beginPath()
      ctx.arc(
        x + scale * zoom * (0.22 * t * t + 0.017 * sin(12 * t)),
        y - scale * zoom * 0.42 * t,
        scale * zoom * (0.035 + 0.05 * t),
        0,
        TAU,
      )
      ctx.fill()
    }
  }
}
function orbit(t) {
  return V(5.04 * cos(t), 1.15 * cos(t) + 1.4 * sin(t), -5 * sin(t))
}
function flight() {
  let a = 3.54 + time * 0.156,
    p = orbit(a),
    tangent = orbit(a + 0.001)
      .sub(p)
      .normalize()
  plane.position.copy(p)
  let up = Z.clone().cross(tangent).normalize()
  plane.quaternion.setFromRotationMatrix(
    new T.Matrix4().makeBasis(tangent, up, tangent.clone().cross(up)),
  )
  plane.rotateX(0.92)
  plane.rotateY(-0.24)
  plane.rotateZ(0.055 * sin(time * 1.3))
  prop.rotation.x = time * 26
  for (let j = 0; j < 52; j++) {
    let v = orbit(a - 0.1 - j * 0.018)
    if (Math.hypot(v.x, v.y) < 3.35) continue
    let [x, y] = xy(v)
    ctx.beginPath()
    ctx.arc(x, y, scale * zoom * (0.033 + 0.007 * sin(j)) * (1 - j / 60), 0, TAU)
    ctx.fillStyle = 'rgba(255,249,227,' + (0.88 - j * 0.016) + ')'
    ctx.fill()
  }
  clouds.forEach((o, i) => {
    let t = (i * TAU) / clouds.length + time * 0.033 + 1.83,
      x = 4.02 * cos(t),
      y = 1.85 * sin(t * 2 + 0.8) + 0.65 * sin(t),
      z = 3.94 * sin(t)
    o.position.set(x, y, z)
    o.rotation.z = 0.13 * sin(i + time * 0.2)
    o.visible = Math.hypot(x, y) > 3.09
    o.scale.setScalar((0.84 + 0.26 * sin(i * 7.6)) * clamp((Math.hypot(x, y) - 3.09) * 3.5))
  })
}
let prev = performance.now()
function frame(now) {
  let elapsed = max(0, (now - prev) * 0.001),
    dt = min(0.12, elapsed)
  prev = now
  if (document.hidden || !$('shade').hidden) {
    requestAnimationFrame(frame)
    return
  }
  time += dt
  if (!dark()) passing += min(0.5, elapsed)
  if (passing >= 5) {
    passing -= 5
    coins = min(99999, coins + income())
    money()
    save()
  }
  if (goalRot) {
    globe.quaternion.slerp(goalRot, 1 - Math.exp(-7 * dt))
    if (globe.quaternion.angleTo(goalRot) < 0.001) goalRot = null
  } else if (!points.size) {
    if (rotating) spin(((6 * zoom * scale) / 85) * dt, 0)
    if (velocity.lengthSq() > 0.1) {
      spin(velocity.x * dt, velocity.y * dt)
      velocity.multiplyScalar(Math.exp(-7.4 * dt))
    }
  }
  zoom += (goalZoom - zoom) * (1 - Math.exp(-12 * dt))
  camera()
  spinners.forEach(
    (o, i) =>
      (o.rotation.z = 0.64 - (stage >= 2 && ending !== 'dawn' ? -1 : 1) * time * (0.6 + (i % 3) * 0.12)),
  )
  ships.forEach((o, i) => o.rotateZ(0.073 * cos(time * 1.5 + i) * dt))
  for (let o of placed) {
    let t = clamp((time - o.born) / 0.43)
    if (t < 1.01 && time - o.born < 0.65)
      o.root.scale.setScalar(o.size * (1 + 2.6 * (t - 1) ** 3 + 1.6 * (t - 1) ** 2))
  }
  ctx.clearRect(0, 0, W, H)
  plane.visible = !dark()
  if (!dark()) flight()
  else clouds.forEach((o) => (o.visible = false))
  render.render(scene, cam)
  if (dark() && memory < 3) radio(dt)
  else {
    details()
    portents()
    if (ending === 'inside') veil(time)
    if (!photo) {
      showGifts()
      effects()
    }
  }
  cursor()
  requestAnimationFrame(frame)
}
