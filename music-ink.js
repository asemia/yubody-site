/* 梅影白瓷與水墨煙花 */
;(() => {
  const button = document.getElementById('musicBtn')
  const audio = document.getElementById('bgm')
  if (!button || !audio) return
  const root = document.documentElement
  const tau = Math.PI * 2
  const clamp = (x) => Math.max(0, Math.min(1, x))
  function seeded(n) {
    return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
  }
  function paint() {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 384
    const c = cv.getContext('2d')
    c.scale(3, 3)
    const rnd = seeded(217)
    const rand = (a, b) => a + (b - a) * rnd()
    function oval(x, y, w, h, color, a = 0) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, w, h, a, 0, tau)
      c.fill()
    }
    function line(d, col, size) {
      c.strokeStyle = col
      c.lineWidth = size
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.stroke(new Path2D(d))
    }
    function fill(d, col) {
      c.fillStyle = col
      c.fill(new Path2D(d))
    }
    function ring(x, y, r, w, color, a = 0, b = tau) {
      c.beginPath()
      c.strokeStyle = color
      c.lineWidth = w
      c.arc(x, y, r, a, b)
      c.stroke()
    }
    function wash(x, y, r, a, b) {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, a)
      g.addColorStop(1, b)
      return g
    }
    c.save()
    c.beginPath()
    c.arc(64, 64, 48, 0, tau)
    c.clip()
    c.fillStyle = wash(48, 34, 82, '#fffdf4', '#ded8c8')
    c.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 190; i++) {
      oval(
        rand(12, 115),
        rand(14, 115),
        rand(2, 15),
        rand(0.6, 6),
        rnd() < 0.55 ? '#81725b09' : '#fff8e909',
        rand(-1, 1),
      )
    }
    ring(64, 64, 46, 1.5, '#9e8966')
    ring(64, 64, 43, 0.65, '#958569', 0.05, 2.9)
    ring(64, 64, 44, 0.65, '#fff9e3')
    line('M80 94Q96 87 99 75M86 95L93 90', '#a59164', 1)
    oval(87, 88, 3.3, 1.6, '#ac4d3b', -0.36)
    oval(91, 83, 2.4, 1.1, '#c05b47', 0.95)
    for (let i = 0; i < 14000; i++) {
      const x = rand(10, 120),
        y = rand(10, 120),
        l = rand(0.1, 0.58)
      oval(x, y, l, l * 0.62, rnd() < 0.5 ? '#170f0524' : '#fff9e423', rand(-2, 2))
    }
    c.restore()
    const ink = '#423d32'
    fill(
      'M17 63Q15 52 22 39L28 31L30 25L42 22L50 16L63 14L70 10L80 11L69 12L64 16L51 19L46 25L36 27L28 37L23 47Z',
      ink,
    )
    line(
      'M20 48Q22 28 12 22M28 33L36 17L36 10M39 24L48 25L60 22M49 17L55 7M58 22L68 26L75 25M27 37Q33 37 39 33M52 18L60 14L67 5M62 15Q69 12 84 20L90 19',
      ink,
      1.55,
    )
    line('M25 41L30 31L43 23M49 19L60 16', '#ba9a66', 0.75)
    function plum(x, y, r) {
      c.save()
      c.translate(x, y)
      c.rotate(rand(-1, 1))
      for (let j = 0; j < 5; j++) {
        c.rotate(tau / 5 + rand(-0.1, 0.1))
        const color = ['#963726', '#b64131', '#bd5041', '#9e3023', '#bc4331'][j]
        oval(0, -r * 0.56, r * rand(0.33, 0.49), r * rand(0.45, 0.58), color, rand(-0.1, 0.1))
        oval(-0.8, -r * 0.74, r * 0.25, r * 0.3, '#f28f602d')
      }
      for (let j = 0; j < 8; j++) {
        c.rotate(tau / 8)
        const l = r * rand(0.22, 0.53)
        line('M0 0L0 ' + l, '#f6c98a', 0.44)
        oval(0, l, 0.67, 0.67, '#ffdf91')
      }
      c.restore()
    }
    plum(26, 33, 10.1)
    plum(43, 21, 8.2)
    plum(63, 19, 6.4)
    plum(21, 47, 5.7)
    for (const [x, y] of [
      [13, 22],
      [38, 11],
      [55, 8],
      [80, 12],
      [72, 26],
      [38, 33],
      [88, 19],
    ]) {
      oval(x, y, 2.3, 3.1, '#973425', 0.34)
      oval(x - 0.6, y - 1.1, 1.24, 1.4, '#d8724d')
    }
    return cv.toDataURL()
  }
  const icon = document.createElement('span')
  icon.className = 'yu-music-art'
  button.prepend(icon)
  icon.style.backgroundImage = 'url(' + paint() + ')'
  button.dataset.model = 'A'
  // 換曲先清除火花，只有小企鵝的 playing 事件能重新點亮。
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)')
  const paper = document.createElement('canvas')
  paper.id = 'yuEmbers'
  paper.setAttribute('aria-hidden', 'true')
  document.querySelector('.site-bg').after(paper)
  const c = paper.getContext('2d')
  if (!c) return
  let playing = !audio.paused && audio.readyState >= 3,
    id = 0,
    when = 0,
    age = 0,
    next = 0,
    index = 0,
    w = 0,
    h = 0,
    sky = true
  const blooms = []
  const rnd = (a, b) => a + (b - a) * Math.random()
  const fade = (t, a, b) => {
    const x = clamp((t - a) / (b - a))
    return x * x * (3 - 2 * x)
  }
  function size() {
    w = paper.clientWidth
    h = paper.clientHeight
    const d = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2150000 / Math.max(1, w * h)))
    paper.width = Math.round(w * d)
    paper.height = Math.round(h * d)
    c.setTransform(d, 0, 0, d, 0, 0)
    blooms.length = 0
    next = age + 0.08
    index = 0
  }
  function shoot() {
    const small = w < 700
    const n = index++ % 5
    const off = n === 1 || n === 3
    const rows = small
      ? [
          [0.169, 0.247, 0.98],
          [0.9, 0.455, 0.51],
          [0.125, 0.303, 0.67],
          [0.885, 0.43, 0.6],
          [0.14, 0.215, 0.65],
        ]
      : [
          [0.239, 0.315, 1],
          [0.844, 0.468, 0.7],
          [0.282, 0.22, 0.68],
          [0.82, 0.524, 0.65],
          [0.13, 0.376, 0.82],
        ]
    const [u, v, scale] = rows[n]
    const radius =
      scale * Math.min(w * (small ? 0.142 : 0.105), h * (small ? 0.106 : 0.159), 150) * rnd(0.94, 1.03)
    const x = w * (u + rnd(-0.012, 0.012))
    const edge = document.querySelector('.brand-en')?.getBoundingClientRect().top || h * 0.47
    const y = small && off ? Math.min(edge - 18, Math.max(h * v, 219)) : h * (v + rnd(-0.012, 0.012))
    const rise = rnd(1.05, 1.4),
      b = {
        x,
        y,
        r: radius,
        rise,
        start: age,
        drift: rnd(-0.065, 0.026),
        height: Math.min(h * 0.38, radius * 1.85),
        slant: (off ? 1 : -1) * rnd(0.06, 0.23),
        rays: [],
      }
    const willow = n === 1 || n === 4
    const layers = [small ? 31 : 53, small ? 15 : 25, small ? 8 : 13]
    for (let j = 0; j < layers.length; j++) {
      const len = layers[j]
      const phase = rnd(0, tau)
      for (let i = 0; i < len; i++) {
        const a = phase + (tau * (i + rnd(-0.27, 0.27))) / len
        const speed = [1, 0.72, 0.43][j] * rnd(0.79, 1.11)
        const blue = Math.random() < 0.37
        b.rays.push({
          dx: Math.cos(a) * speed,
          dy: Math.sin(a) * speed * (willow ? 0.78 : 0.95),
          width: rnd(0.5, 1.23) * (small ? 0.8 : 1),
          lag: rnd(0.01, 0.16) + 0.1 * j,
          pull: rnd(0.06, 0.115) * (willow ? 1.5 : 1),
          life: rnd(1.82, 2.87) - j * 0.17,
          curl: rnd(-0.066, 0.066),
          phase: rnd(0, tau),
          shine: rnd(0.48, 0.92),
          col: blue ? '#4d5653' : i % 6 === 0 ? '#8c6033' : '#79684c',
          tip: blue ? '#f8f6eb' : i % 4 === 0 ? '#e5c081' : '#fff5d7',
        })
      }
    }
    blooms.push(b)
    next = age + (n === 0 ? 2.55 : rnd(3.35, 5.8))
  }
  function dot(x, y, r, col, a) {
    if (a <= 0) return
    c.globalAlpha = clamp(a)
    c.fillStyle = col
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  function halo(x, y, r, alpha) {
    if (alpha <= 0.001) return
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, '#fff5cd')
    light.addColorStop(0.24, '#f3d59988')
    light.addColorStop(1, '#dfc6a200')
    c.globalAlpha = alpha
    c.fillStyle = light
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  function bloom(b) {
    const { x, y, r } = b,
      t = age - b.start - b.rise
    const u = Math.min(1, 1 + t / b.rise)
    if (t < 0.38) {
      const a = fade(u, 0, 0.23) * (1 - fade(t, 0, 0.37))
      for (let i = 27; i >= 0; i--) {
        const q = u - i * 0.016
        if (q < 0) continue
        const xx = x + b.slant * r * (1 - q) + Math.sin(q * 5) * r * 0.029
        const yy = y + b.height * (1 - q) ** 1.64
        const f = 1 - i / 28
        dot(xx, yy, 1.19 * f + 0.27, '#8a6943', f * a * 0.61)
        dot(xx + 0.35, yy, Math.max(0.22, 1.05 * f), '#fff6dc', a * f * 0.94)
        if (i === 0) halo(xx, yy, 8, a * 0.45)
      }
    }
    if (t <= 0) return
    halo(x, y, r * 0.55, fade(t, 0, 0.37) * (1 - fade(t, 0.4, 1.6)) * 0.37)
    for (const s of b.rays) {
      const j = t - s.lag
      if (j <= 0 || j >= s.life) continue
      const a = fade(j, 0, 0.28) * (1 - fade(j, s.life * 0.38, s.life)) * s.shine
      const k = 1 - Math.exp(-j * 1.94)
      const xx = x + r * (s.dx * k + b.drift * j + s.curl * k * k)
      const yy = y + r * (s.dy * k + s.pull * j * j)
      // 空阻讓亮點逐漸減速。只保留短短一截斷續筆鋒，餘燼隨重力下墜。
      const tail = Math.min(j * 0.88, 0.38 + 0.54 * (1 - Math.exp(-j * 2.1)))
      let px = xx,
        py = yy
      for (let i = 1; i <= 7; i++) {
        const v = i / 7,
          l = j - tail * v,
          f = 1 - Math.exp(-l * 1.94)
        const x1 = x + r * (s.dx * f + b.drift * l + s.curl * f * f)
        const y1 = y + r * (s.dy * f + s.pull * l * l)
        const dry = Math.sin(i * 8 + s.phase)
        const alpha = a * (1 - v * 0.92) * (0.71 + 0.25 * dry)
        c.globalAlpha = alpha * 0.68
        c.strokeStyle = s.col
        c.lineWidth = s.width * (1.36 - v * 0.65)
        c.beginPath()
        c.moveTo(px, py)
        c.lineTo(x1, y1)
        c.stroke()
        if (dry > 0.03) {
          c.globalAlpha = alpha * 0.94
          c.lineWidth = s.width * 0.79
          c.strokeStyle = s.tip
          c.beginPath()
          c.moveTo(px + 0.53, py - 0.49)
          c.lineTo(x1 + 0.53, y1 - 0.49)
          c.stroke()
          if (i === 3 || i === 6) dot(x1 + dry * 0.74, y1 + 0.78, s.width * 0.85, s.col, a * 0.44)
        }
        px = x1
        py = y1
      }
      const glint = 0.83 + 0.17 * Math.sin(j * 6 + s.phase)
      if (s.shine > 0.57) {
        const dry = 1.9 + Math.sin(j * 3 + s.phase)
        dot(xx + s.dx * dry, yy + s.dy * dry, s.width * 1.91, s.col, a * 0.094)
        dot(xx - s.dx, yy - s.dy, s.width * 2.4, s.col, a * 0.055)
      }
      dot(xx, yy, 1.43 * s.width, s.col, a * 0.62)
      dot(xx + 0.39, yy - 0.35, 1.03 * s.width, s.tip, a * glint * 1.19)
      if (s.shine > 0.78) dot(xx - 0.6, yy + 0.84, s.width * 2.37, s.tip, a * 0.17)
    }
  }
  // 每 31 毫秒畫一張。畫完先等一下再排下一格，中間那一格不讓頁面白跑一趟。
  let pause = 0
  function again() {
    pause = 0
    if (id) id = requestAnimationFrame(loop)
  }
  function loop(ms) {
    if (ms - when < 31) {
      id = requestAnimationFrame(loop)
      return
    }
    try {
      age += when ? Math.min(0.08, (ms - when) / 1000) : 0
      when = ms
      if (age >= next) shoot()
      c.clearRect(0, 0, w, h)
      while (blooms.length && age - blooms[0].start > 4.9) blooms.shift()
      for (const b of blooms) bloom(b)
      c.globalAlpha = 1
    } finally {
      pause = setTimeout(again, 18)
    }
  }
  function sync() {
    const on =
      root.dataset.musicScene === 'kuro' &&
      playing &&
      !quiet.matches &&
      !document.hidden &&
      sky &&
      !root.classList.contains('yu-flying')
    root.classList.toggle('yu-embers-on', on)
    if (on && !id) {
      when = age = 0
      size()
      id = requestAnimationFrame(loop)
    } else if (!on && id) {
      cancelAnimationFrame(id)
      clearTimeout(pause)
      id = pause = 0
      blooms.length = 0
      c.clearRect(0, 0, w, h)
    }
  }
  audio.addEventListener('playing', () => {
    playing = true
    sync()
  })
  for (const type of ['yu-trackchange', 'pause', 'ended', 'error'])
    audio.addEventListener(type, () => {
      playing = false
      sync()
    })
  window.addEventListener('resize', () => {
    if (id) size()
  })
  document.addEventListener('visibilitychange', sync)
  if (quiet.addEventListener) quiet.addEventListener('change', sync)
  else quiet.addListener(sync)
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] })
  const hero = document.querySelector('.hero')
  sync()
  if (hero)
    new IntersectionObserver(
      ([entry]) => {
        sky = entry.intersectionRatio > 0.38
        sync()
      },
      { threshold: [0, 0.38] },
    ).observe(hero)
})()
