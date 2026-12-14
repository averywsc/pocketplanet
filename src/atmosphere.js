// The village's little music-box phrase comes apart as the weather changes.
let melodyAt = 0,
  beat = 0
const melody = [659, 784, 988, 0, 880, 784, 659, 0, 523, 659, 587, 0, 494, 0, 0, 0]
function music() {
  if (!audio || muted || dark() || time < melodyAt) return
  let eerie = stage === 2 || ending === 'inside'
  let note = melody[eerie ? 15 - beat : beat]
  if (note) {
    let hz = eerie ? note * 0.49 : note
    noise(hz, hz * 0.998, 1.7, 0.029)
    noise(hz * 2.005, hz * 2.001, 0.6, 0.009)
  }
  if (beat % 4 === 0) {
    let bass = [130.8, 110, 87.3, 98][beat / 4]
    noise(bass, bass, 2.6, 0.028)
    if (eerie) noise(bass + 2, bass - 1, 3, 0.045)
  }
  beat = (beat + 1) % 16
  melodyAt = time + (beat === 0 ? 6 : eerie ? 0.81 : 0.46)
}
function portents() {
  music()
  if (stage !== 2) return
  let g = ctx
  g.save()
  let w = clamp(scale * 0.06, 2, 7)
  for (let building of placed) {
    if (building.type !== 4) continue
    let point = building.root.localToWorld(V(0, 0.91, 0))
    if (point.z < 0) continue
    let [x, y] = xy(point)
    haze(g, x, y, 6 * w, '#ffdc6eaa')
    g.save()
    g.translate(x, y)
    g.rotate(time * 0.91)
    let beam = g.createLinearGradient(0, 0, scale * 4, 0)
    beam.addColorStop(0, '#fff6b1c4')
    beam.addColorStop(1, '#fff1b900')
    g.fillStyle = beam
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(scale * 4, -scale * 0.54)
    g.lineTo(scale * 4, scale * 0.54)
    g.fill()
    g.restore()
  }
  let x = W * 0.804,
    y = H * 0.237,
    size = min(W * 0.033, H * 0.049)
  let blink = clamp((cos(time * 0.91) - 0.57) * 3)
  if (blink > 0) {
    g.globalAlpha = blink
    eye(g, x, y, size * 0.83, blink, -0.45)
  }
  g.restore()
}
