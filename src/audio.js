// Pocket Planet • "Two for June". Every instrument is synthesized locally.
// An independent clock schedules short phrases ahead of the graphics.
const levels = { music: 78, effects: 80, ambience: 65 }
const soundscape = (() => {
  let ac,
    master,
    limiter,
    room,
    noiseBuffer,
    initialized = false
  let mode = '',
    tick = 0,
    next = 0,
    nextBird = 0,
    lastTime = 0,
    tapeBus,
    pulsePhase = 0,
    previousDuck = 1
  let panSignal = 0,
    strength = 0,
    directionSpeed = 0
  const instruments = {},
    bus = {},
    loops = {}
  const random = Math.random
  const noteHz = (n) => 440 * 2 ** ((n - 69) / 12)
  function gain(to, v = 1) {
    const g = ac.createGain()
    g.gain.value = v
    g.connect(to)
    return g
  }
  function filter(to, type, hz, q = 0.65) {
    const f = ac.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    f.Q.value = q
    f.connect(to)
    return f
  }
  function stereo(to, pan) {
    const p = ac.createStereoPanner()
    p.pan.value = clamp(pan, -1, 1)
    p.connect(to)
    return p
  }
  function volume(g, v, speed = 0.04) {
    g.gain.setTargetAtTime(v, ac.currentTime, speed)
  }
  function mix() {
    if (!initialized) return
    for (const name in levels)
      volume(bus[name], (levels[name] / 100) ** 1.5 * (name === 'music' ? previousDuck : 1))
    volume(master, muted || document.hidden ? 0 : 0.91, 0.012)
  }
  function buffer(seconds, fn, channels = 1, sr = 24000) {
    const b = ac.createBuffer(channels, Math.ceil(sr * seconds), sr)
    for (let ch = 0; ch < channels; ch++) {
      const wave = b.getChannelData(ch)
      for (let i = 0; i < wave.length; i++) wave[i] = fn(i / sr, ch, i)
    }
    return b
  }
  function instrument(name, root, length, partials, attack, impact = 0, vibrato = 0) {
    // Each partial has its own pitch drift, decay and initial phase.
    const freq = TAU * noteHz(root)
    const sample = buffer(length, (t) => {
      const phase = freq * t + vibrato * sin(t * 30) + impact * 0.14 * (1 - Math.exp(-t * 70))
      let value = 0
      for (let i = 0; i < partials.length; i++) {
        let [ratio, amount, decay] = partials[i]
        value += sin(phase * ratio + i * 0.57) * amount * Math.exp(-decay * t)
      }
      value += (random() - 0.5) * impact * 0.18 * Math.exp(-t * 83)
      return value * (1 - Math.exp(-t / attack)) * clamp((length - t) * 6)
    })
    instruments[name] = { root, sample }
  }
  function orchestra() {
    instrument(
      'felt',
      60,
      4.5,
      [
        [1, 0.66, 0.99],
        [1.0014, 0.26, 1.3],
        [2.001, 0.32, 2.1],
        [3.004, 0.12, 2.7],
        [4.012, 0.09, 4.7],
        [5.034, 0.068, 6.2],
        [7.07, 0.055, 13],
      ],
      0.004,
      1,
    )
    instrument(
      'harp',
      62,
      3,
      [
        [1, 0.78, 1.65],
        [2, 0.31, 2.9],
        [3, 0.21, 4.1],
        [4.001, 0.1, 4.5],
        [6, 0.078, 6.9],
        [8, 0.05, 9],
      ],
      0.002,
      1.75,
      0.014,
    )
    instrument(
      'glass',
      76,
      3.9,
      [
        [1, 0.76, 1.6],
        [1.003, 0.24, 2.5],
        [2.005, 0.11, 3.9],
        [2.756, 0.19, 5.5],
        [5.407, 0.093, 8.5],
        [8.92, 0.052, 15],
      ],
      0.003,
      0.4,
    )
    instrument(
      'bass',
      40,
      3.1,
      [
        [1, 0.92, 1.45],
        [2, 0.34, 2.9],
        [3, 0.16, 3.9],
        [4.08, 0.055, 6.5],
      ],
      0.012,
      1.6,
    )
    instrument(
      'strings',
      55,
      5.7,
      [
        [0.996, 0.39, 0.21],
        [1, 0.44, 0.18],
        [1.005, 0.26, 0.22],
        [1.997, 0.14, 0.36],
        [2.008, 0.105, 0.32],
        [3, 0.064, 0.42],
        [4.02, 0.033, 0.65],
      ],
      0.35,
      0,
      0.105,
    )
    instrument(
      'flute',
      72,
      3.2,
      [
        [1, 0.8, 0.52],
        [2, 0.087, 0.58],
        [3, 0.045, 1.2],
      ],
      0.061,
      0,
      0.17,
    )
    instrument(
      'wood',
      57,
      1,
      [
        [1, 0.79, 15],
        [1.47, 0.48, 21],
        [2.08, 0.35, 24],
        [3.53, 0.24, 35],
        [5.7, 0.26, 57],
        [8.04, 0.12, 58],
      ],
      0.001,
      3,
    )
    instrument(
      'bow',
      45,
      7,
      [
        [1, 0.56, 0.13],
        [1.009, 0.31, 0.15],
        [0.985, 0.22, 0.18],
        [2, 0.16, 0.2],
        [2.994, 0.13, 0.29],
        [4.08, 0.062, 0.22],
        [6.02, 0.045, 0.4],
      ],
      0.57,
      0,
      0.25,
    )
  }
  function loop(name, hz, q, kind = 'bandpass', pitch = 0) {
    let p = stereo(bus.ambience, 0),
      out = gain(p, 0),
      f = filter(out, kind, hz, q)
    const src = pitch ? ac.createOscillator() : ac.createBufferSource()
    if (pitch) {
      src.frequency.value = pitch
      src.type = 'triangle'
    } else {
      src.buffer = noiseBuffer
      src.loop = true
    }
    src.connect(f)
    if (pitch) src.start()
    else src.start(0, random() * 3)
    loops[name] = { p, out, f, src }
  }
  function init() {
    ac = new AudioContext({ latencyHint: 'interactive' })
    limiter = ac.createDynamicsCompressor()
    limiter.threshold.value = -13
    limiter.knee.value = 10
    limiter.ratio.value = 5
    limiter.attack.value = 0.004
    limiter.release.value = 0.22
    limiter.connect(ac.destination)
    master = gain(limiter, 0)
    const dry = filter(master, 'highpass', 32)
    room = ac.createConvolver()
    room.buffer = buffer(
      2.72,
      (t) => {
        const early = t < 0.025 ? 0 : t < 0.11 ? 1.55 : 1
        return (random() * 2 - 1) * early * Math.exp(-2.55 * t)
      },
      2,
      ac.sampleRate,
    )
    room.connect(filter(gain(dry, 0.52), 'lowpass', 4300))
    for (const name in levels) {
      bus[name] = gain(dry, 0)
      bus[name].connect(gain(room, { music: 0.65, effects: 0.38, ambience: 0.17 }[name]))
    }
    // Slightly different reflections in each ear, with no feedback loop.
    for (let i of [-1, 1]) {
      let echo = ac.createDelay()
      echo.delayTime.value = i < 0 ? 0.303 : 0.456
      bus.music.connect(echo)
      echo.connect(filter(stereo(gain(dry, 0.094), i * 0.74), 'lowpass', 2440))
    }
    noiseBuffer = buffer(5, () => random() * 2 - 1)
    orchestra()
    loop('surf', 490, 0.6, 'lowpass')
    loop('breeze', 1550, 0.61)
    loop('rain', 2850, 0.4, 'highpass')
    loop('hiss', 1360, 1.4)
    loop('signal', 1180, 1, 'lowpass', 530)
    loop('engine', 285, 1, 'lowpass', 87)
    loop('wing', 190, 0.75)
    initialized = true
    mix()
    next = ac.currentTime + 0.045
    schedule()
    setInterval(schedule, 56)
  }
  function unlock() {
    if (muted || document.hidden) return
    if (!ac) {
      try {
        init()
      } catch (error) {
        console.warn('Audio unavailable', error)
        return
      }
    }
    if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {})
  }
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('pointerup', unlock, true)
  window.addEventListener('keydown', unlock, true)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiding = false
    if (!initialized) return
    mix()
    if (document.hidden) ac.suspend().catch(() => {})
    else if (!muted && initialized) unlock()
  })
  function play(name, key, t, v, pan = 0, duration = 2, to = bus.music, detune = 0) {
    if (!initialized || muted) return
    const { sample, root } = instruments[name]
    const src = ac.createBufferSource()
    src.buffer = sample
    src.playbackRate.value = 2 ** ((key - root + detune * 0.01) / 12)
    const env = gain(stereo(to, pan), v)
    const end = t + duration
    env.gain.setValueAtTime(v, t + duration * 0.72)
    env.gain.linearRampToValueAtTime(0, end)
    src.connect(env)
    src.start(t)
    src.stop(end + 0.01)
  }
  function sweep(
    from,
    to,
    seconds,
    v,
    delay = 0,
    kind = 'sine',
    pan = 0,
    out = bus.effects,
    attack = 0.009,
  ) {
    if (!initialized || muted) return
    let t = ac.currentTime + delay
    const src = ac.createOscillator(),
      env = gain(stereo(out, pan), 0)
    src.type = kind
    src.frequency.setValueAtTime(from, t)
    src.frequency.exponentialRampToValueAtTime(to, t + seconds)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(v, t + attack)
    env.gain.exponentialRampToValueAtTime(0.00001, t + seconds)
    src.connect(env)
    src.start(t)
    src.stop(t + seconds)
  }
  function brush(hz, to, duration, v, delay = 0, pan = 0, q = 1, attack = 0.012, out = bus.effects) {
    if (!initialized || muted) return
    const t = ac.currentTime + delay,
      src = ac.createBufferSource()
    let env = gain(stereo(out, pan), 0),
      f = filter(env, 'bandpass', hz, q)
    f.frequency.setValueAtTime(hz, t)
    f.frequency.exponentialRampToValueAtTime(to, t + duration)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(v, t + attack)
    env.gain.exponentialRampToValueAtTime(0.00001, t + duration)
    src.buffer = noiseBuffer
    src.loop = true
    src.connect(f)
    src.start(t, random() * 3)
    src.stop(t + duration)
  }
  // Six eighth notes per bar. The opening call returns as a response in the upper part.
  const changes = [
    [38, 50, 57, 61, 66],
    [33, 49, 57, 59, 64],
    [35, 47, 54, 57, 62],
    [30, 45, 54, 57, 61],
    [31, 47, 50, 57, 62],
    [38, 50, 54, 57, 64],
    [28, 47, 52, 55, 62],
    [33, 49, 52, 59, 64],
    [35, 47, 54, 57, 62],
    [30, 45, 54, 57, 61],
    [31, 47, 55, 59, 62],
    [38, 50, 54, 57, 64],
    [28, 43, 52, 59, 62],
    [31, 47, 50, 57, 62],
    [33, 52, 57, 61, 64],
    [38, 50, 54, 57, 62],
  ]
  const tune = [
    [66, 0, 69, 73, 0, 69],
    [71, 0, 0, 64, 0, 0],
    [66, 0, 69, 74, 73, 69],
    [66, 0, 0, 0, 64, 62],
    [59, 62, 0, 69, 0, 67],
    [66, 0, 64, 62, 0, 0],
    [64, 0, 67, 71, 0, 74],
    [73, 0, 71, 69, 0, 0],
    [74, 0, 73, 71, 69, 66],
    [69, 0, 0, 0, 61, 64],
    [67, 0, 71, 74, 0, 76],
    [78, 0, 0, 76, 74, 0],
    [71, 0, 67, 64, 0, 66],
    [67, 69, 71, 74, 0, 71],
    [69, 0, 64, 61, 0, 0],
    [62, 0, 0, 0, 0, 0],
  ]
  const minor = (n) => ([1, 6, 11].includes(n % 12) ? n - 1 : n)
  const nightChords = [
    [38, 45, 53, 64],
    [34, 41, 50, 57],
    [31, 38, 46, 57],
    [33, 40, 49, 58],
  ]
  function compose(i, t, step) {
    const bar = floor(i / 6) % 16,
      s = i % 6,
      repeat = floor(i / 96) % 2
    const night = mode === 'night' || mode === 'trapped',
      dusk = mode === 'dusk'
    const lush = mode === 'harvest' || mode === 'morning'
    const note = (name, n, level, side, len, delay = 0, drift = 0) => {
      play(name, n, t + delay, level * (0.93 + random() * 0.11), side, len * step, bus.music, drift)
    }
    if (night) {
      let c = nightChords[floor(bar / 2) % 4]
      if (s === 0) {
        note('bow', c[0], 0.132, -0.34, 8)
        note('bow', c[1], 0.079, 0.39, 7.7, 0.072, -11)
        if (bar % 2 === 0) note('strings', c[3], 0.052, 0.55, 8.3, 0.34, 9)
        else note('felt', c[2], 0.06, -0.45, 5.8, 0.22)
      }
      if (bar % 2 === 0 && [0, 2, 3].includes(s)) {
        let n = [65, 0, 69, 72][s] - (bar % 4 ? 12 : 0)
        note('glass', n, 0.063, s === 2 ? 0.5 : -0.4, 5.4, 0.14, -10 - s * 4)
      }
      if (s === 4 && bar % 4 === 3) note('bow', c[1] + 13, 0.062, -0.73, 6)
      return
    }
    const c = changes[bar].map((n) => (dusk ? minor(n) : n))
    const melody = tune[bar][s]
    if (s === 0) {
      note('bass', c[0], 0.167, 0, 5.45)
      for (let j = 1; j <= 3; j++) {
        note(
          'strings',
          c[j],
          lush ? 0.058 : 0.039,
          j === 1 ? -0.58 : j === 2 ? 0.49 : 0.22,
          7.12,
          0.015 * j,
          random() * 5 - 2.5,
        )
      }
      note('felt', c[2], 0.064, -0.2, 4.3, 0.024)
      if (dusk) note('bow', c[0] + 0.13, 0.1, 0.2, 7)
    }
    if (s === 3 && lush) note('bass', c[0] + 12, 0.066, 0.06, 2.44)
    const pluck = [1, 2, 3, 4, 3, 2][s]
    if (!dusk || s % 2 === 0) {
      let chordTone = c[pluck] + (repeat && s === 4 ? 12 : 0)
      note(
        'harp',
        chordTone,
        [0.074, 0.055, 0.048, 0.077, 0.047, 0.051][s],
        -0.39 + pluck * 0.041,
        2.65,
        s % 2 ? 0.014 : 0,
      )
    }
    if (melody) {
      let pitch = dusk ? minor(melody) : melody
      note('felt', pitch, s % 3 === 0 ? 0.152 : 0.116, 0.18, 3.86, 0.009)
      if ((s % 3 === 0 || bar === 0) && (!dusk || s === 0))
        note('glass', pitch + 12, 0.053, 0.43, 4.18, 0.016, dusk ? -22 : 0)
      if ((lush || repeat) && bar >= 4 && s % 3 === 0)
        note('flute', pitch + 12, 0.047, -0.45, 2.68, 0.064)
      if (dusk) note('felt', pitch, 0.051, -0.4, 4.5, 0.073, -23)
    }
    if ((lush || bar >= 8) && !dusk) {
      if (s === 3) note('wood', 66, 0.066, 0.36, 0.9)
      if (s === 2 || s === 5)
        brush(5400, 2200, 0.17, 0.022, t - ac.currentTime, 0.31, 1, 0.021, bus.music)
    }
  }
  function schedule() {
    if (!initialized || muted || document.hidden || ac.state !== 'running') return
    let now = ac.currentTime
    let sceneName =
      ending === 'inside'
        ? 'trapped'
        : ending === 'dawn'
          ? 'morning'
          : dark()
            ? 'night'
            : stage === 2
              ? 'dusk'
              : stage === 1
                ? 'harvest'
                : 'morningStar'
    if (mode !== sceneName) {
      mode = sceneName
      next = now + 0.085
      tick = 0
      nextBird = now + 3
    }
    const step = {
      morningStar: 0.307,
      harvest: 0.276,
      dusk: 0.395,
      night: 0.59,
      trapped: 0.648,
      morning: 0.322,
    }[mode]
    if (next < now) next = now + 0.025
    while (next < now + 0.32) {
      compose(tick++, next, step)
      next += step
    }
    environment(now)
  }

  function bird(pan, delay = 0, volume = 0.018) {
    const f = 1750 + random() * 520
    sweep(f * 0.74, f * 1.34, 0.165, volume, delay, 'sine', pan, bus.ambience, 0.059)
    sweep(f * 1.17, f * 0.85, 0.172, volume * 0.86, delay + 0.131, 'sine', pan, bus.ambience, 0.047)
    if (random() > 0.37)
      sweep(f * 0.9, f * 1.56, 0.195, volume * 0.8, delay + 0.32, 'sine', pan, bus.ambience, 0.077)
  }
  let lastHidden = false
  function environment(now) {
    let night = mode === 'night',
      dim = night || mode === 'trapped' || mode === 'dusk'
    let paused = !$('shade').hidden,
      quiet = night && hiding
    let dt = Math.min(0.3, now - lastTime)
    lastTime = now
    if (quiet !== lastHidden) {
      if (quiet) {
        brush(1800, 90, 0.57, 0.128, 0, -0.2, 0.8, 0.063)
        sweep(114, 43, 0.42, 0.18)
      } else if (night) brush(240, 1600, 0.63, 0.12, 0, 0.27, 1, 0.15)
      lastHidden = quiet
    }
    const change = (name, amount, pan = 0, pitch = 0) => {
      const { p, out, src } = loops[name]
      volume(
        out,
        amount * (quiet ? 0.048 : paused ? 0.25 : 1),
        quiet || name === 'signal' ? 0.037 : 0.21,
      )
      p.pan.setTargetAtTime(clamp(pan, -1, 1), now, 0.093)
      if (pitch) src.frequency.setTargetAtTime(pitch, now, 0.08)
    }
    // Leave space for the story cues. The heartbeat is the foreground sound when hiding.
    const duck = quiet ? 0.31 : page ? 0.44 : 1
    if (duck !== previousDuck) {
      volume(bus.music, (levels.music / 100) ** 1.5 * duck, duck < previousDuck ? 0.16 : 0.55)
      previousDuck = duck
    }
    let movement = clamp(directionSpeed / 580)
    directionSpeed *= Math.exp(-dt * 6)
    let planeNear = !dim ? clamp((plane.position.z + 2) / 6.5) ** 2 : 0
    change(
      'engine',
      0.024 * planeNear,
      plane.position.x * 0.18,
      88 + plane.position.x * 1.27 + sin(now * 18) * 1.8,
    )
    change('wing', 0.21 * movement + 0.096 * planeNear, plane.position.x * 0.12)
    change('surf', (0.1 + 0.043 * sin(now * 0.74)) * (dim ? 1.6 : 1), -0.27)
    change('breeze', 0.023 + 0.01 * sin(now * 0.49), 0.39)
    change('rain', night ? 0.032 + 0.016 * menace : mode === 'trapped' ? 0.025 : 0)
    change(
      'hiss',
      night && !paused ? 0.086 * (1 - strength * 0.77) : page.startsWith('t') ? 0.072 : 0,
      panSignal * 0.74,
    )
    // Pulses shorten as the receiver aligns. The stereo position follows the signal.
    pulsePhase = (pulsePhase + dt * (0.66 + strength * 2.6)) % 1
    const ping = clamp(1 - pulsePhase * 2.75) ** 2
    change(
      'signal',
      night && !paused ? (0.025 + 0.055 * strength) * ping : 0,
      panSignal,
      293.66 + strength * 293.66 + sin(now * 6) * 2,
    )
    if (now > nextBird && !paused && !dim) {
      let side = (random() - 0.5) * 1.6
      bird(side)
      if (random() > 0.55) bird(-side, 0.66, 0.012)
      nextBird = now + 6 + random() * 10
    }
  }
  function follow(x, z) {
    panSignal = x
    strength = clamp((z + 0.4) / 1.4) ** 2
  }
  function spinBy(speed) {
    directionSpeed = Math.max(directionSpeed, speed)
  }
  function jingle(
    notes,
    duration = 0.38,
    pan = 0,
    volume = 0.137,
    stride = 0.09,
    out = bus.effects,
    delay = 0,
  ) {
    if (!initialized || muted) return
    let now = ac.currentTime + delay
    notes.forEach((n, i) => {
      let t = now + i * stride
      play('glass', n, t, volume * 0.68, pan, duration, out)
      play('harp', n - 12, t + 0.008, volume, pan * 0.58, duration, out)
    })
  }
  function place(type, x, linked) {
    if (!initialized || muted) return
    const side = clamp((x - cx) / (scale * zoom * R), -0.82, 0.82)
    const now = ac.currentTime
    const hit = (n, d, v = 0.15) =>
      play('wood', n, now + d, v, side, 0.47, bus.effects, random() * 28 - 14)
    const leaf = (offset) => brush(1400, 4800, 0.34, 0.139, offset, side, 1.5, 0.045)
    sweep(141, 53, 0.33, 0.12, 0, 'sine', side)
    switch (type) {
      case 0:
        for (let i = 0; i < 3; i++) {
          leaf(i * 0.081)
          hit(50 + 5 * i, i * 0.081, 0.152)
        }
        jingle([74, 78], 0.53, side, 0.1, 0.087, bus.effects, 0.155)
        break
      case 1:
        hit(41, 0, 0.28)
        hit(48, 0.119, 0.23)
        brush(732, 289, 0.245, 0.186, 0.108, side, 0.67, 0.002)
        jingle([69, 74, 78], 0.75, side, 0.123, 0.057, bus.effects, 0.174)
        break
      case 2:
        for (let i = 0; i < 4; i++) {
          hit([49, 57, 61, 66][i], i * 0.145, 0.15)
          brush(620, 198, 0.49, 0.25, i * 0.145, side, 0.84, 0.075)
        }
        jingle([69, 76, 81], 1.15, side, 0.121, 0.122, bus.effects, 0.055)
        break
      case 3:
        leaf(0)
        leaf(0.14)
        for (let i = 0; i < 3; i++)
          sweep(381 + i * 90, 742 + i * 121, 0.108, 0.086, i * 0.092, 'sine', side)
        jingle([78, 81, 86], 0.8, side, 0.109, 0.086, bus.effects, 0.076)
        break
      case 4:
        hit(39, 0, 0.24)
        sweep(219, 220, 2.44, 0.19, 0.095, 'triangle', side, bus.effects, 0.12)
        sweep(328, 330, 2.62, 0.11, 0.14, 'sine', side, bus.effects, 0.19)
        jingle([69, 81], 1.4, side, 0.132, 0.21, bus.effects, 0.065)
    }
    if (linked) jingle([81, 85, 86], 0.81, side, 0.088, 0.072, bus.effects, 0.47)
  }
  function knock(count, delay = 0, out = bus.effects) {
    if (!initialized || muted) return
    const side = count === 2 ? -0.26 : 0.29
    for (let j = 0; j < count; j++) {
      const d = delay + [0, 0.42, 0.944][j],
        v = j === 2 ? 0.41 : 1,
        t = ac.currentTime + d
      play('wood', count === 3 ? 47 : 44, t, 0.37 * v, side, 0.48, out)
      play('wood', 58, t + 0.005, 0.134 * v, side, 0.3, out)
      sweep(136, 78, 0.32, 0.24 * v, d, 'sine', side, out)
      brush(1190, 420, 0.16, 0.22 * v, d, side, 0.88, 0.001, out)
    }
  }
  function rumble(power) {
    sweep(91, 37, 2.1, power * 0.72, 0, 'triangle')
    sweep(118, 45, 2.4, power * 0.34)
    brush(340, 83, 2.7, power * 1.2, 0, 0.08, 0.82, 0.055)
  }
  function stopPage() {
    if (tapeBus) {
      volume(tapeBus, 0, 0.02)
      tapeBus = null
    }
  }
  function pageSound(id) {
    stopPage()
    if (!initialized || muted) return
    const out = (tapeBus = gain(bus.effects))
    if (id === 'l0' || id === 'l1') {
      brush(1100, 4000, 0.52, 0.091, 0.31, -0.32, 0.95, 0.092, out)
      jingle(id === 'l0' ? [69, 74, 78, 81, 86] : [74, 72, 69, 65], 1.5, 0.1, 0.132, 0.145, out, 0.34)
      return
    }
    if (id === 'l2') {
      rumble(0.19)
      knock(2, 0.84, out)
      return
    }
    if (id === 'choice') {
      knock(2, 0.24, out)
      brush(151, 660, 3.8, 0.26, 1.12, 0.67, 1.72, 1.22, out)
      return
    }
    if (id === 'inside') {
      knock(3, 0, out)
      rumble(0.32)
      return
    }
    if (id === 'dawn') {
      brush(1860, 173, 0.37, 0.42, 0, 0.12, 0.52, 0.008, out)
      play('wood', 64, ac.currentTime + 0.013, 0.25, 0.12, 0.41, out)
      jingle([62, 69, 74, 78, 81, 88], 2.22, 0, 0.127, 0.171, out, 0.42)
      return
    }
    // Cassette latch, tape spool and scene-specific sounds under the transcript.
    play('wood', 67, ac.currentTime, 0.26, -0.3, 0.25, out)
    play('wood', 57, ac.currentTime + 0.095, 0.22, -0.27, 0.25, out)
    brush(4700, 810, 1.52, 0.14, 0.05, -0.18, 0.65, 0.053, out)
    sweep(164, 374, 0.66, 0.064, 0.096, 'triangle', 0.17, out)
    if (id === 't0' || id === 't1') {
      knock(2, 1.18, out)
      knock(3, 2.54, out)
    }
    if (id === 't1') {
      brush(680, 148, 8, 0.49, 0.32, -0.66, 0.64, 2.88, out)
      brush(1740, 410, 6, 0.21, 0.3, 0.66, 0.66, 2.37, out)
      brush(1780, 113, 1.43, 0.359, 4.27, 0, 0.46, 0.032, out)
      sweep(124, 37, 3, 0.23, 4.29, 'triangle', -0.4, out)
    } else if (id === 't2') {
      for (let i = 0; i < 7; i++)
        play('wood', i % 2 ? 76 : 73, ac.currentTime + 0.76 + i, 0.06, 0.38, 0.19, out)
      sweep(182, 122, 4.5, 0.069, 1, 'triangle', -0.39, out, 1.02)
    }
  }
  function event(name, index = 0) {
    if (!initialized || muted) return
    switch (name) {
      case 'select':
        play('wood', [69, 74, 76, 78, 81][index], ac.currentTime, 0.181, 0, 0.18, bus.effects)
        break
      case 'sun':
        jingle([81, 86, 90], 0.82, clamp((index - cx) / cx, -0.7, 0.7), 0.124, 0.062)
        break
      case 'undo':
        brush(2010, 240, 0.49, 0.117)
        jingle([74, 69], 0.31, 0, 0.094)
        break
      case 'invalid':
        play('wood', 42, ac.currentTime, 0.221, 0, 0.24, bus.effects)
        break
      case 'camera':
        brush(2450, 960, 0.11, 0.24, 0, 0, 0.6, 0.002)
        play('wood', 72, ac.currentTime + 0.06, 0.12, 0, 0.16, bus.effects)
        break
      case 'lock':
        sweep(512, 512, 0.154, 0.069)
        sweep(768, 768, 0.32, 0.075, 0.1)
        break
      case 'pulse':
        sweep(106, 44, 0.4, 0.195)
        sweep(86, 40, 0.34, 0.132, 0.17)
        break
      case 'lost':
        rumble(0.32)
        brush(2390, 121, 0.81, 0.195)
        break
      case 'on':
        jingle([74, 81], 0.52, 0, 0.104)
        break
    }
  }
  return { mix, unlock, event, place, knock, follow, spinBy, pageSound, stopPage }
})()

// Mixer settings share the world save. Older saves inherit the default mix.
function mixer() {
  const labels = { music: 'Music', effects: 'Sound effects', ambience: 'Ambience' }
  const rows = Object.keys(levels)
    .map(
      (k) =>
        '<label class="channel" for="level-' +
        k +
        '">' +
        labels[k] +
        '<output id="read-' +
        k +
        '">' +
        levels[k] +
        '%</output><input id="level-' +
        k +
        '" type="range" min="0" max="100" step="1" value="' +
        levels[k] +
        '"></label>',
    )
    .join('')
  modal(
    '<div class="emblem">' +
      icon(
        path('M6 16V5l14-3v12M6 5l14-3M6 9l14-3') +
          '<ellipse cx="3.9" cy="17.5" rx="2.7" ry="2.2"/><ellipse cx="17.8" cy="15.5" rx="2.7" ry="2.2"/>',
      ) +
      '</div><h2>Sound settings</h2><div id="channels">' +
      rows +
      '</div><button id="muteAll"></button><button class="go" id="doneMix">Done</button>',
  )
  const sync = () => {
    $('muteAll').textContent = muted ? 'Unmute all' : 'Mute all'
    $('channels').style.opacity = muted ? 0.55 : 1
  }
  sync()
  $('muteAll').onclick = () => {
    toggleSound()
    sync()
  }
  $('doneMix').onclick = dismiss
  for (let k in levels) {
    let slider = $('level-' + k)
    slider.oninput = () => {
      levels[k] = +slider.value
      $('read-' + k).textContent = levels[k] + '%'
      if (muted) {
        toggleSound()
        sync()
      }
      soundscape.mix()
      save()
    }
    if (k === 'effects') slider.onchange = () => soundscape.event('on')
  }
}
