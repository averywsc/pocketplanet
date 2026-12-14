function portents() {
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
