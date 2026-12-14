import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $ = (id) => document.getElementById(id),
  V = (...a) => new T.Vector3(...a),
  C = (s) => new T.Color(s),
  { sin, cos, PI, sqrt, abs, max, min, floor, round } = Math,
  TAU = 2 * PI,
  D = PI / 180,
  clamp = (a, l = 0, h = 1) => min(h, max(l, a))
let seed = 132
function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const pick = (a) => a[floor(rnd() * a.length)],
  range = (a, b) => a + (b - a) * rnd()
const R = 3,
  LAND = 3.095,
  Y = V(0, 1, 0),
  Z = V(0, 0, 1)
function normal(lon, lat) {
  lon *= D
  lat *= D
  return V(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat))
}
const world = $('world'),
  sky = $('sky'),
  fx = $('fx'),
  ctx = fx.getContext('2d')
const render = new T.WebGLRenderer({
  canvas: world,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
})
render.setClearColor(0, 0)
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 80)
cam.position.z = 20
const group = (parent, x = 0, y = 0, z = 0) => {
  let g = new T.Group()
  g.position.set(x, y, z)
  parent?.add(g)
  return g
}
const globe = group(scene),
  terrain = group(globe),
  flora = group(globe),
  animate = [],
  spinners = [],
  smokes = [],
  ships = []
function light(sc) {
  sc.add(new T.HemisphereLight(0xfff8f5, 0xffd2de, 1.48))
  let sun = new T.DirectionalLight(0xffefd1, 2.12)
  sun.position.set(-5, 7, 4)
  sc.add(sun)
  let edge = new T.DirectionalLight(0xffd1ab, 2.2)
  edge.position.set(-3, 4, -5)
  sc.add(edge)
  let fill = new T.DirectionalLight(0xa2ccff, 0.53)
  fill.position.set(5, 0, 2)
  sc.add(fill)
}
light(scene)
const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }),
  materials = {}
function mesh(p, geo, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(geo, m)
  o.position.set(x, y, z)
  p.add(o)
  return o
}
function part(p, geo, c, ...pos) {
  return mesh(
    p,
    geo,
    (materials[c] ??= new T.MeshLambertMaterial({ color: c, flatShading: true, side: T.DoubleSide })),
    ...pos,
  )
}
let cube = new T.BoxGeometry(),
  rock = new T.DodecahedronGeometry(1, 0),
  ico = new T.IcosahedronGeometry(1, 0)
function box(p, c, x, y, z, w, h, d) {
  let o = part(p, cube, c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
function ball(p, c, x, y, z, w, h = w, d = w, geo = rock) {
  let o = part(p, geo, c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
const geos = {}
function tube(p, c, x, y, z, top, base, h, n = 8) {
  return part(p, (geos[[top, base, h, n]] ??= new T.CylinderGeometry(top, base, h, n)), c, x, y, z)
}
function stick(p, c, a, b, r) {
  let start = V(...a),
    end = V(...b),
    dif = end.clone().sub(start),
    o = tube(p, c, ...start.lerp(end, 0.5).toArray(), r, r, dif.length(), 6)
  o.quaternion.setFromUnitVectors(Y, dif.normalize())
  return o
}
function bake(p) {
  p.updateWorldMatrix(true, true)
  let inv = p.matrixWorld.clone().invert(),
    geos = [],
    objs = []
  p.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.userData.live) return
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    g.deleteAttribute('uv')
    if (!g.attributes.color) {
      let l = g.attributes.position.count,
        col = new Float32Array(l * 3)
      for (let i = 0; i < l; i++) o.material.color.toArray(col, i * 3)
      g.setAttribute('color', new T.BufferAttribute(col, 3))
    }
    geos.push(g)
    objs.push(o)
  })
  objs.forEach((o) => o.removeFromParent())
  if (geos.length) {
    let o = mesh(p, mergeGeometries(geos), mat)
    geos.forEach((g) => g.dispose())
    return o
  }
}
function anchored(p, n, r = LAND, angle = 0, size = 1) {
  let a = group(p, ...n.clone().multiplyScalar(r).toArray())
  let east = Y.clone().cross(n).normalize()
  if (east.lengthSq() < 0.1) east = V(1, 0, 0)
  let south = east.clone().cross(n)
  a.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east, n, south))
  a.rotateY(angle)
  a.scale.setScalar(size)
  return a
}
const continents = [
  [-20, 30, 36],
  [13, 31, 28],
  [-8, 5, 24],
  [-36, 5, 20],
  [12, 6, 13],
  [27, 20, 14],
  [-32, 61, 28],
  [43, 57, 13],
  [73, -16, 17],
  [56, -25, 9],
  [93, 4, 20],
  [96, 36, 19],
  [124, 44, 31],
  [150, 22, 23],
  [176, 18, 31],
  [-152, 40, 30],
  [-117, 16, 22],
  [-90, 2, 16],
  [-79, 38, 22],
  [-62, -51, 23],
  [-34, -57, 9],
  [-98, -38, 26],
  [-135, -24, 15],
  [2, -79, 12],
  [134, -45, 34],
  [176, -55, 27],
  [96, -60, 17],
  [14, -28, 5],
  [25, -33, 3],
  [-52, -18, 6],
  [-65, -23, 5],
  [-62, 16, 8],
  [56, 19, 6],
  [114, 2, 9],
  [108, -17, 6],
  [-146, -55, 6],
  [-135, 0, 6],
  [-7, -38, 4],
].map(([a, b, r]) => [normal(a, b), 2 * sin((r * D) / 2)])
function field(n) {
  let v = -5
  for (let [dir, r] of continents) v = max(v, r - dir.distanceTo(n))
  let { x, y, z } = n
  return (
    v +
    0.034 * sin(x * 14 + y * 13 + z * 7) * cos(y * 9 - z * 7) +
    0.021 * sin(y * 25 - z * 11) * sin(z * 21 + x * 17) +
    0.012 * sin(x * 40 + z * 29) * sin(y * 34 + x * 13)
  )
}
function geometry(pos, clrs) {
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(clrs, 3))
  g.computeVertexNormals()
  return g
}
function makeWorld() {
  let base = new T.IcosahedronGeometry(1, 29),
    arr = base.attributes.position,
    positions = [],
    colors = [],
    cache = new Map()
  function sample(i) {
    let n = V().fromBufferAttribute(arr, i),
      key = n.toArray().join()
    if (!cache.has(key)) cache.set(key, { n, f: field(n) })
    return cache.get(key)
  }
  function cut(poly, d, sign) {
    let out = []
    for (let i = 0; i < poly.length; i++) {
      let a = poly[i],
        b = poly[(i + 1) % poly.length],
        in1 = (a.f - d) * sign >= 0,
        in2 = (b.f - d) * sign >= 0
      if (in1) out.push(a)
      if (in1 !== in2)
        out.push({
          f: d,
          n: a.n
            .clone()
            .lerp(b.n, (d - a.f) / (b.f - a.f))
            .normalize(),
        })
    }
    return out
  }
  let layers = [
    [-5, -0.12, 3, 3, '#148ebb'],
    [-0.12, -0.06, 3, 3, '#19b5cd'],
    [-0.06, -0.022, 3, 3, '#43d7d4'],
    [-0.022, -0.014, 3, 3.008, '#c1f7dc'],
    [-0.014, 0.015, 3.008, 3.04, '#ffdb89'],
    [0.015, 0.023, 3.04, LAND, '#cd8748'],
    [0.023, 2, LAND, LAND, '#88cb47'],
  ]
  for (let i = 0; i < arr.count; i += 3) {
    let poly = [sample(i), sample(i + 1), sample(i + 2)],
      fs = poly.map((a) => a.f),
      l = min(...fs),
      h = max(...fs)
    let n = poly[0].n,
      grass = sin(n.y * 13 + n.x * 7) * cos(n.z * 16 - n.x * 4) * 0.43 + 0.5
    for (let [a, b, r, s, hex] of layers) {
      if (h < a || l > b) continue
      let p = l < a ? cut(poly, a, 1) : poly
      if (h > b) p = cut(p, b, -1)
      let color = C(hex)
      if (a === 0.023) color = C('#65b848').lerp(C('#bed954'), grass)
      if (a === -5) color = C('#1264ae').lerp(C('#19b7da'), clamp(1.3 + h * 3.1))
      color.multiplyScalar(range(0.925, 1.066))
      for (let j = 2; j < p.length; j++)
        for (let { n, f } of [p[0], p[j - 1], p[j]]) {
          let rad = r + ((s - r) * (f - a)) / (b - a)
          positions.push(n.x * rad, n.y * rad, n.z * rad)
          colors.push(...color.toArray())
        }
    }
  }
  mesh(terrain, geometry(positions, colors), mat)
}
makeWorld()
let shadeGeo = new T.PlaneGeometry(1, 1)
shadeGeo.rotateX(-PI / 2)
let shadowTex = (() => {
  let c = document.createElement('canvas')
  c.width = c.height = 64
  let g = c.getContext('2d'),
    f = g.createRadialGradient(32, 32, 3, 32, 32, 32)
  f.addColorStop(0, 'rgba(22,47,63,.56)')
  f.addColorStop(0.58, 'rgba(22,47,63,.35)')
  f.addColorStop(1, 'rgba(22,47,63,0)')
  g.fillStyle = f
  g.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
})()
let shadeMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
function shadow(p, w, d = w, x = 0.04, z = 0.018) {
  let o = mesh(p, shadeGeo, shadeMat, x, 0.005, z)
  o.scale.set(w, 1, d)
  return o
}
const wood = '#854534',
  bark = '#673838',
  cream = '#fff2c7',
  red = '#db4433',
  yellow = '#ffb628',
  teal = '#226579'
function pine(p, x, z, s = 1, k = 0) {
  let a = group(p, x, 0, z)
  a.scale.setScalar(s)
  let palette = [
    ['#125761', '#177760', '#2b9c60'],
    ['#126451', '#20884c', '#58b441'],
    ['#174662', '#166669', '#328e74'],
    ['#bf5126', '#e66f26', '#ffb32c'],
  ][k]
  tube(a, bark, 0, 0.085, 0, 0.021, 0.028, 0.2, 6)
  for (let i = 0; i < 3; i++) {
    let r = 0.133 - i * 0.021
    tube(a, palette[i], 0, 0.209 + 0.095 * i, 0, 0, r, 0.24, 7).rotation.y = i * 0.57
  }
}
function decid(p, x, z, s = 1, k = 0) {
  let a = group(p, x, 0, z)
  a.scale.setScalar(s)
  let [c1, c2, c3] = [
    ['#d95c25', '#ff912d', '#ffc639'],
    ['#df5467', '#ff8580', '#ffb996'],
    ['#529531', '#7ec339', '#b4d635'],
    ['#b74244', '#fa6351', '#ff9152'],
  ][k]
  tube(a, wood, 0, 0.14, 0, 0.024, 0.041, 0.32, 6)
  stick(a, wood, [0, 0.095, 0], [-0.09, 0.25, 0.01], 0.017)
  ball(a, c1, 0.062, 0.249, -0.021, 0.151, 0.152, 0.13, ico)
  ball(a, c2, -0.074, 0.269, 0.013, 0.123, 0.14, 0.131, ico)
  ball(a, c3, 0, 0.36, 0.01, 0.143, 0.142, 0.138, ico)
}
function grove(p) {
  pine(p, -0.083, -0.034, 1.15, 0)
  pine(p, 0.097, -0.024, 0.86, 1)
  pine(p, -0.002, 0.088, 0.62, 2)
  ball(p, '#9abd3e', 0.123, 0.038, 0.054, 0.063, 0.068, 0.057, ico)
}
function cottage(p) {
  box(p, cream, 0, 0.145, 0, 0.39, 0.3, 0.33)
  box(p, '#ac6242', 0, 0.034, 0, 0.418, 0.068, 0.354)
  for (let i of [-1, 1]) {
    let a = box(p, i === 1 ? '#d84332' : '#fc5835', i * 0.117, 0.356, 0, 0.334, 0.052, 0.432)
    a.rotation.z = -i * 0.745
    box(p, '#9c422f', i * 0.231, 0.241, 0, 0.034, 0.042, 0.44)
    box(p, wood, i * 0.187, 0.144, 0.168, 0.025, 0.231, 0.02)
    box(p, teal, i * 0.193, 0.158, 0.02, 0.018, 0.107, 0.129)
    box(p, '#ffca5e', i * 0.204, 0.16, 0.02, 0.008, 0.075, 0.099)
    box(p, wood, i * 0.21, 0.16, 0.02, 0.009, 0.076, 0.012)
  }
  box(p, cream, 0, 0.276, 0, 0.246, 0.246, 0.329).rotation.z = PI / 4
  box(p, wood, -0.055, 0.104, 0.173, 0.108, 0.201, 0.025)
  ball(p, yellow, -0.025, 0.09, 0.193, 0.012)
  box(p, teal, 0.088, 0.146, 0.174, 0.103, 0.104, 0.021)
  box(p, '#ffbd4c', 0.088, 0.146, 0.187, 0.075, 0.076, 0.008)
  box(p, wood, 0.088, 0.146, 0.194, 0.01, 0.082, 0.008)
  box(p, red, 0, 0.473, 0, 0.052, 0.046, 0.45)
  box(p, '#954535', 0.131, 0.412, -0.082, 0.064, 0.181, 0.067)
  box(p, '#673838', 0.131, 0.506, -0.082, 0.082, 0.041, 0.081)
  box(p, '#eda25a', -0.055, 0.028, 0.206, 0.156, 0.034, 0.067)
  ball(p, '#669f25', -0.188, 0.062, 0.179, 0.073, 0.082, 0.071, ico)
}
function mill(p, live) {
  tube(p, cream, 0, 0.35, 0, 0.139, 0.208, 0.705, 12)
  tube(p, '#c46b3f', 0, 0.05, 0, 0.208, 0.223, 0.113, 12)
  tube(p, wood, 0, 0.644, 0, 0.169, 0.166, 0.08, 12)
  tube(p, red, 0, 0.817, 0, 0.019, 0.24, 0.295, 12)
  ball(p, yellow, 0, 0.977, 0, 0.042)
  box(p, wood, 0, 0.133, 0.196, 0.114, 0.22, 0.037)
  for (let i = -2; i <= 2; i++) {
    let a = i * 1.18
    box(p, teal, 0.175 * sin(a), 0.34, 0.175 * cos(a), 0.053, 0.083, 0.035).rotation.y = a
  }
  let rotor = group(p, 0, 0.635, 0.244)
  rotor.rotation.z = 0.53
  for (let i = 0; i < 4; i++) {
    let arm = group(rotor)
    arm.rotation.z = (PI * i) / 2
    box(arm, wood, 0, 0.238, 0, 0.032, 0.494, 0.033)
    box(arm, '#fff4cd', -0.055, 0.323, 0, 0.098, 0.326, 0.022)
    for (let j = 0; j < 4; j++) box(arm, '#d89556', -0.055, 0.19 + 0.096 * j, 0.014, 0.108, 0.013, 0.021)
  }
  ball(rotor, wood, 0, 0, 0.02, 0.079)
  ball(rotor, yellow, 0, 0, 0.079, 0.04)
  if (live) {
    let blades = bake(rotor)
    blades.userData.live = true
    spinners.push(rotor)
  }
}
function orchard(p) {
  decid(p, -0.115, -0.051, 0.86, 2)
  decid(p, 0.109, -0.025, 1.12, 1)
  for (let i = 0; i < 8; i++)
    ball(p, i % 2 ? red : yellow, -0.115 + 0.106 * cos(i * 2.4), 0.24 + 0.07 * sin(i * 2.4), 0.042, 0.03)
  for (let i of [-1, 0, 1]) box(p, cream, i * 0.144, 0.075, 0.139, 0.03, 0.169, 0.03)
  box(p, '#fada9d', 0, 0.093, 0.142, 0.357, 0.032, 0.03)
}
function tower(p) {
  for (let i = 0; i < 5; i++)
    tube(
      p,
      i % 2 ? red : cream,
      0,
      0.081 + 0.155 * i,
      0,
      0.189 - 0.016 * i,
      0.205 - 0.016 * i,
      0.156,
      10,
    )
  tube(p, teal, 0, 0.805, 0, 0.18, 0.18, 0.076, 10)
  tube(p, '#ffcc3c', 0, 0.912, 0, 0.102, 0.108, 0.16, 8)
  for (let i = 0; i < 6; i++)
    box(p, teal, 0.111 * sin((i * PI) / 3), 0.913, 0.111 * cos((i * PI) / 3), 0.019, 0.166, 0.019)
  tube(p, red, 0, 1.056, 0, 0, 0.18, 0.165, 10)
  ball(p, yellow, 0, 1.144, 0, 0.035)
  box(p, wood, 0, 0.106, 0.199, 0.104, 0.21, 0.031)
  for (let i = 0; i < 2; i++) box(p, teal, 0, 0.38 + 0.304 * i, 0.167 - 0.033 * i, 0.052, 0.078, 0.019)
}
const types = [
  ['Grove', 10, grove, 0.19, 1.07],
  ['Cottage', 20, cottage, 0.263, 0.94],
  ['Windmill', 35, mill, 0.33, 0.84],
  ['Orchard', 15, orchard, 0.225, 1],
  ['Beacon', 45, tower, 0.245, 0.83],
]
function mountain(p, h, w) {
  let N = 7,
    col = [],
    pos = [],
    ring = []
  for (let i = 0; i < N; i++) {
    let t = (i * TAU) / N,
      r = w * range(0.86, 1.18)
    ring.push(V(cos(t) * r, -0.045, sin(t) * r))
  }
  let summit = V(-0.12 * w, h, 0.05 * w)
  const mid = ring.map((v, i) => v.clone().lerp(summit, (i % 2 ? 0.47 : 0.66) + range(-0.04, 0.04)))
  function tri(a, b, c, co) {
    pos.push(...a.toArray(), ...b.toArray(), ...c.toArray())
    for (let i = 0; i < 3; i++) col.push(...C(co).toArray())
  }
  for (let i = 0; i < N; i++) {
    let j = (i + 1) % N
    tri(ring[i], mid[i], mid[j], pick(['#64717d', '#697382', '#8a8391']))
    tri(ring[i], mid[j], ring[j], pick(['#4c5b70', '#6f6d7c', '#887c82']))
    tri(mid[i], summit, mid[j], pick(['#fff7ed', '#e9f9ff', '#e3ebff']))
  }
  mesh(p, geometry(pos, col), mat)
}
function sail(p) {
  tube(p, wood, 0, 0.054, 0, 0.224, 0.149, 0.096, 8).scale.z = 0.45
  tube(p, cream, 0, 0.1, 0, 0.229, 0.225, 0.021, 8).scale.z = 0.45
  stick(p, bark, [0, 0.082, 0], [0, 0.534, 0], 0.013)
  for (let i of [-1, 1]) {
    let g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [i * 0.021, 0.159, 0, i * 0.195, 0.159, 0, i * 0.021, i < 0 ? 0.501 : 0.412, 0],
        3,
      ),
    )
    g.computeVertexNormals()
    part(p, g, i < 0 ? cream : '#ff7454')
  }
  box(p, red, 0.05, 0.52, 0, 0.11, 0.047, 0.015)
}
