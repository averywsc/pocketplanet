let occupied = [],
  placed = [],
  gifts = []
function space(n, r) {
  return occupied.every((o) => o.n.distanceToSquared(n) * R * R > (o.r + r) ** 2)
}
function occupy(n, r) {
  let o = { n, r }
  occupied.push(o)
  return o
}
function initial(t, x, y, a = 0, s = 1) {
  let n = normal(x, y),
    root = anchored(flora, n, LAND, a, s),
    r = types[t][3]
  types[t][2](root, true)
  shadow(root, r * 2.7)
  occupy(n, r * s)
  if (t === 1) smokes.push(root)
}
function populate() {
  for (let [x, y, h, r] of [
    [-24, 57, 1.04, 0.56],
    [-42, 53, 0.82, 0.46],
    [-8, 56, 0.69, 0.43],
    [-57, 49, 0.47, 0.32],
    [142, 43, 1.1, 0.64],
    [166, 44, 0.67, 0.43],
    [-108, -34, 0.83, 0.44],
    [-87, -37, 0.71, 0.43],
    [87, 16, 0.82, 0.38],
    [116, -42, 0.75, 0.45],
    [131, -38, 1.02, 0.56],
  ]) {
    let n = normal(x, y),
      p = anchored(flora, n)
    mountain(p, h, r)
    shadow(p, r * 2.7)
    occupy(n, r * 0.85)
  }
  initial(2, -7, 31, 0.17, 1.13)
  initial(1, 11, 28, -0.46, 1.07)
  initial(1, 23, 35, -0.36, 0.91)
  initial(1, -34, 19, 0.45, 0.92)
  initial(4, 64, -11, -0.5, 0.74)
  initial(1, -58, -41, 0.36, 0.85)
  initial(2, 134, 31, -0.23, 0.82)
  initial(1, 148, 24, 0.27)
  initial(4, -153, 5, 0.4, 0.82)
  for (let [x, y, k, s] of [
    [-19, 26, 0, 0.94],
    [1, 31, 1, 1.25],
    [19, 19, 3, 0.83],
    [-43, 13, 0, 1],
    [-35, 32, 1, 1.3],
    [-28, 33, 1, 0.9],
    [-18, 8, 0, 1],
    [5, 12, 2, 1.1],
    [30, 28, 0, 1],
    [58, -23, 0, 1.1],
    [-13, -11, 1, 0.96],
    [8, -2, 0, 0.84],
    [-51, -47, 3, 1.2],
  ]) {
    let n = normal(x, y),
      a = anchored(flora, n, LAND, 0, s)
    decid(a, 0, 0, 1, k)
    shadow(a, 0.47)
    occupy(n, 0.135)
  }
  for (let [x, y, a, s] of [
    [-19, -34, 0.33, 1.14],
    [40, 3, -0.42, 1.05],
    [-58, -8, 0.6, 0.63],
    [71, 30, 0.65, 0.86],
    [156, -20, 0.5, 0.87],
    [-111, -12, 0.23, 0.9],
  ]) {
    let n = normal(x, y),
      a1 = anchored(globe, n, 3, a, s)
    sail(a1)
    shadow(a1, 0.52, 0.24)
    bake(a1)
    ships.push(a1)
  }
  for (let [x, y, ex, ey] of [
    [-7, 23, -3, 12],
    [-3, 12, 10, 22],
    [10, 22, 22, 29],
    [-3, 12, -10, -6],
    [-3, 12, -31, 15],
  ]) {
    let len = Math.hypot(ex - x, ey - y)
    for (let i = 0; i < len; i += 1.35) {
      let n = normal(x + ((ex - x) * i) / len + sin(i * 0.35) * 0.68, y + ((ey - y) * i) / len),
        o = anchored(flora, n, LAND - 0.008)
      ball(o, pick(['#edd17b', '#e3bb68', '#f2d395']), 0, 0, 0, 0.08, 0.015, 0.072, ico)
    }
  }
  for (let [x, y, angle] of [
    [-15, 19, -0.35],
    [16, 14, 0.54],
    [-31, 9, -0.42],
    [-5, 4, 0.31],
  ]) {
    let a = anchored(flora, normal(x, y), LAND, angle)
    for (let i = -2; i <= 2; i++) box(a, wood, i * 0.112, 0.052, 0, 0.023, 0.119, 0.023)
    for (let h of [0.036, 0.082]) box(a, '#ffc478', 0, h, 0, 0.47, 0.022, 0.023)
  }
  const randN = () => normal(range(-180, 180), Math.asin(range(-1, 1)) / D)
  function tree(n, s, k) {
    if (field(n) < 0.037 || !space(n, s * 0.104)) return
    let a = anchored(flora, n, LAND, range(0, 6), s)
    if (k < 4) pine(a, 0, 0, 1, k)
    else decid(a, 0, 0, 1, k - 4)
    shadow(a, 0.397, 0.345, 0.034, 0.015)
    occupy(n, 0.083 * s)
  }
  for (let [x, y, num] of [
    [-47, 30, 23],
    [-26, 39, 12],
    [-31, 0, 11],
    [14, 46, 13],
    [29, 22, 10],
    [-11, -10, 6],
    [67, -18, 6],
    [72, -3, 12],
    [-54, -51, 10],
    [-47, 62, 11],
    [46, 54, 6],
    [-78, 38, 13],
  ]) {
    for (let i = 0; i < num; i++)
      tree(
        normal(x + range(-11, 11), y + range(-8, 8)),
        range(0.62, 1.29),
        pick([0, 0, 1, 2, 2, 3, 0, 1]),
      )
  }
  for (let i = 0; i < 105; i++) {
    let n = randN()
    if (field(n) < 0.047 || n.z > 0.54) continue
    for (let j = 0; j < 8; j++) {
      let pos = n
        .clone()
        .add(V(range(-0.106, 0.106), range(-0.109, 0.109), range(-0.105, 0.105)))
        .normalize()
      tree(pos, range(0.47, 1.03), pick([0, 0, 0, 1, 1, 2, 3, 4, 5, 6]))
    }
  }
  for (let i = 0; i < 2600; i++) {
    let n = randN(),
      v = field(n)
    if (v > 0.038 && space(n, 0.041)) {
      let p = anchored(flora, n, LAND, rnd() * PI, range(0.55, 1.23)),
        t = rnd()
      if (t < 0.33) {
        for (let j = 0; j < 3; j++)
          ball(
            p,
            pick(['#fffcce', '#ffdfa0', '#ff8e41', '#ffec69']),
            range(-0.068, 0.068),
            0.028,
            range(-0.06, 0.06),
            0.025,
            0.034,
            0.025,
            ico,
          )
      } else if (t < 0.75) {
        for (let j = -1; j <= 1; j++)
          tube(
            p,
            pick(['#4c9d34', '#67aa31', '#d7e951']),
            j * 0.026,
            0.025,
            0,
            0,
            0.017,
            range(0.05, 0.098),
            4,
          ).rotation.z = -j * 0.52
      } else ball(p, pick(['#8dbe25', '#439b39', '#84b333']), 0, 0.02, 0, 0.07, 0.075, 0.065, ico)
    } else if (v < -0.02 && v > -0.095 && rnd() < 0.34) {
      let a = anchored(flora, n, 3, 0, range(0.38, 1.25))
      ball(a, '#6f7584', 0, 0, 0, 0.095, 0.102, 0.079, ico)
      ball(a, '#a79387', 0.084, 0, 0.034, 0.062, 0.061, 0.055, ico)
    } else if (v < -0.035 && rnd() < 0.28) {
      let a = anchored(flora, n, 3.001)
      box(a, pick(['#88e5de', '#53cfde', '#b2f8e4']), 0, 0, 0, range(0.029, 0.119), 0.005, 0.014)
    }
  }
  bake(flora)
  // All stationary contact shadows share one draw call.
  let shadows = []
  flora.traverse((o) => {
    if (o.material === shadeMat) shadows.push(o)
  })
  let batch = new T.InstancedMesh(shadeGeo, shadeMat, shadows.length)
  shadows.forEach((o, i) => {
    batch.setMatrixAt(i, o.matrixWorld)
    o.removeFromParent()
  })
  flora.add(batch)
  for (let o of [...flora.children]) {
    if (o.isGroup && !smokes.includes(o) && !spinners.some((r) => r.parent === o)) o.removeFromParent()
  }
}
populate()
// Light at the edge of the atmosphere
function atmosphere() {
  let o = mesh(
    scene,
    new T.SphereGeometry(3.115, 80, 48),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec3 norm; void main(){norm=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 norm; void main(){vec3 n=normalize(norm); float power=pow(1.-abs(n.z),3.2); float shade=smoothstep(.21,1.,.49*n.x-.85*n.y-.15*n.z); vec3 rgb=mix(vec3(.8,.99,1.),vec3(.18,.12,.42),smoothstep(.0,.52,shade));gl_FragColor=vec4(rgb,(.58*power+.42*shade));}',
    }),
  )
  o.renderOrder = 2
}
atmosphere()
const plane = group(scene)
function aeroplane(p) {
  let coral = '#f44932'
  ball(p, yellow, 0, 0, 0, 0.375, 0.112, 0.113)
  box(p, coral, -0.274, 0.044, 0, 0.152, 0.184, 0.04).rotation.z = 0.27
  box(p, coral, -0.252, 0.005, 0, 0.125, 0.037, 0.381)
  for (let h of [-0.054, 0.143]) {
    box(p, '#ffad1b', 0.05, h, 0, 0.208, 0.047, 0.954)
    for (let i of [-1, 1]) box(p, coral, 0.05, h, 0.415 * i, 0.21, 0.049, 0.073)
  }
  for (let i of [-1, 1])
    for (let x of [-0.009, 0.121]) box(p, bark, x, 0.045, i * 0.312, 0.018, 0.23, 0.018)
  ball(p, teal, 0.077, 0.075, 0, 0.109, 0.097, 0.091)
  ball(p, coral, 0.292, 0.001, 0, 0.105, 0.107, 0.107)
  bake(p)
  let prop = group(p, 0.385, 0, 0)
  box(prop, bark, 0, 0, 0, 0.024, 0.433, 0.048)
  ball(prop, cream, 0.014, 0, 0, 0.043)
  return prop
}
let prop = aeroplane(plane)
function cloud(p) {
  let c = pick(['#fff8ef', '#fff9f0', '#fffaf6'])
  for (let [x, y, r] of [
    [-0.28, 0, 0.17],
    [-0.109, 0.076, 0.215],
    [0.117, 0.039, 0.181],
    [0.29, -0.013, 0.129],
    [0, -0.02, 0.21],
  ])
    ball(p, c, x, y, range(-0.062, 0.062), r * 1.23, r * 0.84, r * 0.87)
  bake(p)
}
let clouds = []
for (let i = 0; i < 9; i++) {
  let p = group(scene)
  cloud(p)
  p.scale.setScalar(range(0.64, 1.14))
  clouds.push(p)
}
let W,
  H,
  cx,
  cy,
  scale,
  zoom = 1,
  goalZoom = 1,
  dpr,
  time = 0
function resize() {
  W = innerWidth
  H = innerHeight
  dpr = min(2, devicePixelRatio)
  cx = W * 0.5
  cy = H * (W / H < 0.84 ? 0.515 : 0.455)
  scale = min(H * (W / H < 0.84 ? 0.084 : 0.102), W * 0.124)
  if (H < 560 && W > 760) scale = H * 0.091
  render.setPixelRatio(min(1.65, dpr))
  render.setSize(W, H, false)
  for (let c of [sky, fx]) {
    c.width = W * dpr
    c.height = H * dpr
    c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  paintSky()
  camera()
}
function camera() {
  let k = scale * zoom
  cam.left = -cx / k
  cam.right = (W - cx) / k
  cam.top = cy / k
  cam.bottom = (cy - H) / k
  cam.updateProjectionMatrix()
}
function xy(v) {
  return [cx + scale * zoom * v.x, cy - scale * zoom * v.y]
}
function star(g, x, y, r, c, alpha = 1) {
  g.save()
  g.translate(x, y)
  g.globalAlpha = alpha
  g.fillStyle = c
  g.beginPath()
  g.moveTo(0, -r)
  g.quadraticCurveTo(r * 0.13, -r * 0.1, r * 0.75, 0)
  g.quadraticCurveTo(r * 0.13, r * 0.1, 0, r)
  g.quadraticCurveTo(-r * 0.13, r * 0.1, -r * 0.75, 0)
  g.quadraticCurveTo(-r * 0.13, -r * 0.1, 0, -r)
  g.fill()
  g.restore()
}
function haze(g, x, y, r, c) {
  let grd = g.createRadialGradient(x, y, 0, x, y, r)
  grd.addColorStop(0, c)
  grd.addColorStop(1, c.slice(0, 7) + '00')
  g.fillStyle = grd
  g.fillRect(x - r, y - r, r * 2, r * 2)
}
function paintSky() {
  let g = sky.getContext('2d'),
    n = seed
  seed = 4542
  let grad = g.createLinearGradient(0, 0, W * 0.23, H)
  for (let [s, c] of [
    [0, '#453e89'],
    [0.26, '#8164b7'],
    [0.54, '#de8cad'],
    [0.75, '#ffbd90'],
    [1, '#af669c'],
  ])
    grad.addColorStop(s, c)
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  haze(g, 0.12 * W, 0.72 * H, 0.58 * H, '#ffdb91fc')
  haze(g, W, 0.16 * H, 0.71 * H, '#342b82ad')
  haze(g, cx, cy, scale * 4.9, '#fff2bebe')
  for (let i = 0; i < (W * H) / 3000; i++) {
    let x = rnd() * W,
      y = rnd() * H * 0.91
    g.fillStyle = 'rgba(255,245,213,' + range(0.29, 0.88) + ')'
    g.beginPath()
    g.arc(x, y, range(0.4, 1.4), 0, TAU)
    g.fill()
    if (i % 12 === 0) star(g, x, y, range(3, 7), '#fff4d4', 0.81)
  }
  let mx = W * 0.804,
    my = H * 0.237,
    mr = min(W * 0.033, H * 0.049)
  haze(g, mx, my, mr * 3.5, '#ffe7b049')
  g.save()
  g.translate(mx, my)
  g.rotate(0.48)
  g.fillStyle = '#fff2bc'
  g.beginPath()
  g.arc(0, 0, mr, -0.36, PI * 1.41)
  g.bezierCurveTo(-mr * 0.52, mr * 0.04, mr * 0.39, mr * 0.49, mr * 0.936, -0.35 * mr)
  g.fill()
  g.restore()
  star(g, mx + mr * 1.15, my - mr * 0.76, mr * 0.255, '#fff2c0')
  star(g, mx + mr * 1.61, my + mr * 0.41, mr * 0.135, '#fff4c9')
  for (let i = 0; i < 12; i++) {
    g.save()
    g.translate(rnd() * W, rnd() * H * 0.62)
    g.rotate(-0.35)
    let a = g.createLinearGradient(0, 0, 96, 0)
    a.addColorStop(0, '#fff0d45e')
    a.addColorStop(1, '#fff0d400')
    g.fillStyle = a
    g.fillRect(0, 0, 96, 1)
    g.restore()
  }
  function bank(y, r, c1, c2, rim, offset) {
    let grad = g.createLinearGradient(0, H * y - r, 0, H)
    grad.addColorStop(0, c1)
    grad.addColorStop(1, c2)
    g.beginPath()
    g.moveTo(-r, H * 1.5)
    for (let x = -r * 1.5; x < W + 2 * r; ) {
      let u = x / W,
        v =
          H * (y + offset * sin(u * 5 + range(-0.26, 0.26)) + 0.105 * sin(PI * u)) +
          range(-0.16, 0.16) * r
      let a = range(0.34, 1.08) * r
      g.lineTo(x - a, v)
      g.arc(x, v, a, PI, TAU)
      x += a * 0.92
    }
    g.lineTo(W + r, H * 1.5)
    g.closePath()
    g.strokeStyle = rim
    g.lineWidth = r * 0.075
    g.stroke()
    g.fillStyle = grad
    g.fill()
  }
  bank(0.727, H * 0.123, '#ffe6bb', '#ffac97', '#fff2cda8', 0.06)
  bank(0.812, H * 0.137, '#ffb9a7', '#d177a2', '#ffe0baaa', 0.033)
  bank(0.94, H * 0.196, '#d887ac', '#99599a', '#ffc3b4a6', -0.064)
  bank(0.978, H * 0.135, '#ab669f', '#674887', '#fd9bb069', 0.045)
  bank(1.09, H * 0.202, '#815097', '#47336d', '#c983b44d', -0.055)
  let vignette = g.createRadialGradient(cx, cy, H * 0.26, cx, cy, max(W * 0.62, H * 0.82))
  vignette.addColorStop(0, '#33174c00')
  vignette.addColorStop(1, '#31184455')
  g.fillStyle = vignette
  g.fillRect(0, 0, W, H)
  let gr = document.createElement('canvas')
  gr.width = gr.height = 172
  let gc = gr.getContext('2d'),
    pixels = gc.createImageData(172, 172)
  for (let i = 0; i < pixels.data.length; i += 4) {
    let v = rnd() > 0.5 ? 255 : 0
    pixels.data.set([v, v, v, rnd() * 11], i)
  }
  gc.putImageData(pixels, 0, 0)
  g.fillStyle = g.createPattern(gr, 'repeat')
  g.fillRect(0, 0, W, H)
  if (!document.documentElement.style.getPropertyValue('--fiber')) {
    for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] *= 1.95
    gc.putImageData(pixels, 0, 0)
    document.documentElement.style.setProperty('--fiber', 'url(' + gr.toDataURL() + ')')
  }
  seed = n
}
