// Ink silhouette printed over the viewing glass, cached between resizes.
let forestLayer
function drawForest() {
  let sheet = document.createElement('canvas')
  sheet.width = fx.width
  sheet.height = fx.height
  let g = sheet.getContext('2d')
  g.scale(dpr, dpr)
  let s = 7229
  const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  function fir(x, y, h, ink) {
    g.save()
    g.translate(x, y)
    g.rotate(0.09 * (random() - 0.5))
    g.fillStyle = ink
    g.beginPath()
    g.moveTo(0, -h)
    for (let side of [-1, 1]) {
      g.moveTo(0, -h)
      for (let j = 1; j <= 20; j++) {
        let p = j / 21,
          v = h * (p - 1),
          w = side * h * (p * 0.16 + 0.01) * (0.57 + 0.48 * random())
        g.lineTo(w * 0.24, v - h * 0.083)
        for (let k = 0; k < 6; k++) {
          let f = (k + 1) / 6
          g.lineTo(w * f, v - h * 0.062 * (1 - f) + random() * 0.013 * h)
          g.lineTo(w * (f - 0.05), v - h * 0.052 * (1 - f) + random() * 0.024 * h)
        }
        g.lineTo(w * 0.42, v - 0.017 * h)
      }
      g.lineTo(side * 0.01 * h, 0)
      g.lineTo(0, 0)
    }
    g.closePath()
    g.fill()
    g.restore()
  }
  let bg = g.createLinearGradient(0, H * 0.2, 0, H)
  bg.addColorStop(0, '#75221900')
  bg.addColorStop(0.55, '#b54427a8')
  bg.addColorStop(1, '#230d10d3')
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'destination-out'
  let mask = g.createRadialGradient(cx, cy, scale * R * 0.97, cx, cy, scale * R * 1.59)
  mask.addColorStop(0, '#000')
  mask.addColorStop(1, '#0000')
  g.fillStyle = mask
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'source-over'
  for (let j = 0; j < 3; j++) {
    const ink = ['#3a2024', '#1f141b', '#090910'][j]
    let spacing = H * (0.009 + 0.014 * j)
    let base = (x) =>
      H *
      (0.69 +
        0.105 * j +
        0.24 * sin((PI * x) / W) +
        0.039 * sin((11 * x) / W + j) +
        0.021 * cos((21 * x) / W + j))
    g.beginPath()
    g.moveTo(0, H)
    for (let x = 0; x <= W + 3; x += 3) g.lineTo(x, base(x))
    g.lineTo(W, H)
    g.fillStyle = ink
    g.fill()
    for (let x = -10; x < W + 12; x += spacing * (0.65 + random())) {
      let h = H * (0.07 + 0.145 * j) * (0.25 + random() * 0.77) * (0.99 - 0.78 * sin((PI * x) / W))
      fir(x, base(x) + h * 0.072, h, ink)
    }
  }
  return sheet
}
function nightBackdrop(g, t, m) {
  if (!forestLayer || forestLayer.width !== fx.width || forestLayer.height !== fx.height)
    forestLayer = drawForest()
  g.save()
  g.globalAlpha = 0.86
  g.drawImage(forestLayer, 0, 0, W, H)
  let bloom = g.createRadialGradient(cx, cy, scale * 2.5, cx, cy, Math.max(W * 0.57, scale * 6))
  bloom.addColorStop(0, '#d32a1a00')
  bloom.addColorStop(1, '#9b120b')
  g.globalAlpha = 0.28 * m
  g.fillStyle = bloom
  g.fillRect(0, 0, W, H)
  g.restore()
}
function eye(g, x, y, r, open, dir = 0) {
  g.save()
  g.translate(x, y)
  g.scale(r, r)
  g.rotate(-0.065)
  const m = clamp(open)
  g.beginPath()
  g.moveTo(-1, 0)
  g.bezierCurveTo(-0.58, -0.14 - m * 0.58, 0.26, -0.14 - m * 0.65, 1, 0)
  g.bezierCurveTo(0.42, -0.13 + m * 0.7, -0.4, -0.12 + m * 0.56, -1, 0)
  let tone = g.createRadialGradient(0, 0, 0.16, 0, 0, 1)
  tone.addColorStop(0, '#fff1bd')
  tone.addColorStop(0.52, '#f09266')
  tone.addColorStop(1, '#5c120e')
  g.fillStyle = tone
  g.shadowBlur = 21
  g.shadowColor = '#d92109'
  g.fill()
  g.shadowBlur = 0
  g.save()
  g.clip()
  g.lineWidth = 0.009
  for (let i = 0; i < 58; i++) {
    let u = sin(i * 14.79),
      v = cos(i * 29.47)
    g.strokeStyle = '#a52c2675'
    g.beginPath()
    g.moveTo(u, v)
    g.lineTo(u * 0.79, v * 0.56)
    g.lineTo(u * 0.62 + 0.03, v * 0.42)
    g.stroke()
  }
  g.translate(dir * 0.18, -0.05)
  const circle = (radius, c) => {
    g.beginPath()
    g.arc(0, 0, radius, 0, TAU)
    g.fillStyle = c
    g.fill()
  }
  circle(0.505, '#1d0908')
  circle(0.445, '#741b11')
  for (let i = 0; i < 146; i++) {
    let a = i * 0.043,
      l = 0.33 + 0.105 * abs(sin(i * 491))
    g.strokeStyle = i % 2 ? '#ff8b41b8' : '#200700ae'
    g.lineWidth = 0.011
    g.beginPath()
    g.moveTo(cos(a) * 0.18, sin(a) * 0.18)
    g.lineTo(cos(a) * l, sin(a) * l)
    g.stroke()
  }
  circle(0.248, '#f14a19')
  circle(0.239, '#080505')
  g.translate(-0.159, -0.192)
  circle(0.048, '#fff9de')
  g.translate(-0.085, 0.069)
  circle(0.015, '#ffecc8')
  g.restore()
  for (let j of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      let d = 0.12 + j * (m * 0.68 + i * 0.046)
      g.beginPath()
      g.moveTo(-1.05 - i * 0.018, 0)
      g.bezierCurveTo(-0.48, -d, 0.32, -d, 1 + i * 0.031, 0.02)
      g.strokeStyle = i === 0 ? '#26090b' : '#bd4a2644'
      g.lineWidth = i === 0 ? 0.022 : 0.007
      g.stroke()
    }
    for (let i = 0; i < 44; i++) {
      let u = i / 22 - 1,
        v = -(1 - u * u) * (0.102 + j * m * 0.5)
      g.beginPath()
      g.moveTo(u, v)
      g.quadraticCurveTo(u * 1.09, v - 0.046 * j, u * 1.12, v - j * (0.151 + 0.12 * sin(177 * i)))
      g.lineWidth = 0.009
      g.strokeStyle = '#240e0db3'
      g.stroke()
    }
  }
  g.restore()
}
function reticle(g, r) {
  g.save()
  g.translate(cx, cy)
  g.lineWidth = 1
  for (let i = 0; i < 48; i++) {
    g.rotate(PI / 24)
    const major = i % 12 === 0
    g.strokeStyle = major ? '#ffe3a7' : '#f6e2b598'
    g.beginPath()
    g.moveTo(r + 3, 0)
    g.lineTo(r + (major ? 12 : i % 3 === 0 ? 7 : 5), 0)
    g.stroke()
  }
  g.strokeStyle = '#ffe3bfac'
  g.beginPath()
  g.moveTo(-6, 0)
  g.lineTo(6, 0)
  g.moveTo(0, -6)
  g.lineTo(0, 6)
  g.stroke()
  g.restore()
}
