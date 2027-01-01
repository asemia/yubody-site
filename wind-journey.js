;(() => {
  const root = document.getElementById('yuWing'),
    q = (s) => root.querySelector(s)
  const cv = q('canvas'),
    c = cv.getContext('2d'),
    btn = q('.wind-entry'),
    group = q('[role=group]')
  cv.style.webkitTapHighlightColor = 'transparent'
  const html = document.documentElement,
    reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let pageW = 0,
    pageH = 0,
    scrollStart = 0,
    hiddenNodes = [],
    returningFocus = false
  // A 600-unit vertical field keeps the falling paper and tilted camera in the same space.
  function gateSize() {
    return min(806, W * 1.91, max(W * 0.89, 600))
  }
  function bs() {
    return min(0.54, max(0.405, pageW * 0.000475)) * min(1, (600 / pageH) * 1.19)
  }
  function bx() {
    return (
      W -
      min(
        0.208 * W,
        max(
          (35 * 600) / pageH,
          W * (0.108 + 0.043 * ease((pageW - 330) / 70) + 0.057 * ease((pageW - 570) / 448)),
        ),
      )
    )
  }
  function by() {
    return (
      max(8, min(117, (mountHeight() * 600) / pageH)) -
      (stage === 1 ? scrollStart * (1 - ease((clock - launch) / 1200)) : 0)
    )
  }
  // Full paper length from the top edge, including the space above the eyelet.
  const tailLength = (130 * 2) / 3
  function buttonBox() {
    if (!pageH) return
    let u = (bs() * pageH) / 600
    Object.assign(btn.style, {
      left: (100 * bx()) / W + '%',
      top: (by() * pageH) / 600 + 143 * u + 'px',
      width: 109 * u + 'px',
      height: (130 + tailLength) * u + 'px',
    })
  }
  // The flight values are written on the few elements that use them, where
  // wind-journey.css registers them as not inherited. Written on <html>, every
  // frame of the takeoff restyled each element of the page.
  const wingUse = {
    '--wing-ink': 'main, .site-nav, .member-btn, .member-tip, .music-btn, .sched-fab',
    '--wing-zoom': '.site-bg',
    '--wing-trail': '.forest-view, .valley-trail img, .valley-far > picture > .scene-photo',
    '--wing-base': '.valley-far > picture > .scene-photo',
  }
  const wingVars = {}
  function wingVar(name, value) {
    value = String(value)
    const nodes = document.querySelectorAll(wingUse[name]),
      last = wingVars[name]
    // A message added to the page in mid-flight takes the current value too.
    if (last && last[0] === value && last[1] === nodes.length) return
    wingVars[name] = [value, nodes.length]
    nodes.forEach((n) => n.style.setProperty(name, value))
  }
  function dropWingVar(name) {
    delete wingVars[name]
    document.querySelectorAll(wingUse[name]).forEach((n) => n.style.removeProperty(name))
  }
  function site(a, z = 1, alpha = 1) {
    if (!stage) return
    wingVar('--wing-ink', a * alpha)
    wingVar('--wing-zoom', z)
    if (stage === 4) {
      c.save()
      c.globalCompositeOperation = 'destination-out'
      c.globalAlpha = alpha
      c.fillStyle = '#fff'
      c.fillRect(0, 0, W, 600)
      c.restore()
    }
  }
  function tone(k) {
    const v = Math.round(k * 100) / 100
    cv.style.filter = 'grayscale(1) contrast(' + (1 - 0.06 * v) + ') brightness(' + (1 + 0.07 * v) + ')'
  }
  function resize() {
    pageW = root.clientWidth
    pageH = root.clientHeight
    if (!pageW || !pageH) return
    W = Math.round((pageW * 600) / pageH)
    D = (min(devicePixelRatio || 1, 2, Math.sqrt(2350000 / pageW / pageH)) * pageH) / 600
    if (stage === 2 && pageW < 700) D = min(D, (1.55 * pageH) / 600)
    cv.width = Math.round(W * D)
    cv.height = Math.round(600 * D)
    c.setTransform(cv.width / W, 0, 0, cv.height / 600, 0, 0)
    if (skyMirror.canvas.width < W + 48) {
      skyMirror.canvas.width = W + 48
      liquid.canvas.width = W + 48
    }
    layout()
    buttonBox()
  }
  function layout() {
    const span = gateSize()
    choices.forEach((el, i) => {
      const h = span * (0.166 + 0.004 * S(i)),
        y = 300 - span * 0.081 + 2 * S(i * 3) - 5 + h / 2
      Object.assign(el.style, {
        left: 50 + (tagOffset(i) * span * 9.9) / W + '%',
        top: y / 6 + '%',
        width: (span * 8.7) / W + '%',
        height: h / 6 + '%',
      })
    })
  }
  function enterWing() {
    scrollStart = (window.scrollY * 600) / pageH
    returningFocus = btn.matches(':focus-visible')
    hiddenNodes = Array.from(
      document.querySelectorAll('body>main, .site-nav,.member-btn,.member-tip,.music-btn,.sched-fab'),
    ).filter((n) => !n.inert)
    hiddenNodes.forEach((n) => (n.inert = true))
    root.classList.add('is-open')
    root.setAttribute('role', 'dialog')
    root.setAttribute('aria-modal', 'true')
    html.classList.add('yu-flying')
    btn.hidden = true
    cv.tabIndex = -1
    cv.focus({ preventScroll: true })
  }
  function closeWing() {
    restoreHands()
    root.classList.remove('is-open')
    root.removeAttribute('role')
    root.removeAttribute('aria-modal')
    html.classList.remove('yu-flying', 'yu-in-valley')
    dropWingVar('--wing-ink')
    dropWingVar('--wing-zoom')
    dropWingVar('--wing-trail')
    hiddenNodes.forEach((n) => (n.inert = false))
    hiddenNodes = []
    if (scrollStart) window.scrollTo({ top: 0, behavior: 'instant' })
    scrollStart = 0
    btn.hidden = false
    buttonBox()
    if (returningFocus) btn.focus({ preventScroll: true })
    cv.removeAttribute('role')
    cv.removeAttribute('tabindex')
    cv.setAttribute('aria-hidden', 'true')
  }

  // Start the small, self-hosted subset before drawing the bell. System
  // calligraphy fonts remain usable if the network is unavailable.
  const brushReady = document.fonts?.load('22px "YU Pond Brush"', '平安').catch(() => {})
  const poems = [
    '花信 大吉 春風先到小庭東 一樹繁花映日紅 久盼佳期今已至 喜隨雙燕入簾中 時來花發 喜事將臨',
    '知音 上吉 隔岸誰家一曲琴 扁舟載月過溪尋 相逢未及通名姓 已有清音契兩心 心意相通 所言有應',
    '乘風 大吉 紙鳶昨日未過橋 今日東風動柳梢 才把手中絲線放 已隨雲影上青霄 東風正好 借勢而行',
    '秋實 上吉 一犁春雨潤平疇 幾點炊煙繞小樓 記得掌中三五粒 而今已是滿田秋 點滴之功 終有收成',
    '分燈 大吉 夜靜忽聞叩戶聲 鄰人攜燭過前庭 分他一點燈花去 兩處窗紗一樣明 善意相傳 彼此添暖',
    '歸帆 上吉 江頭白鷺趁潮飛 遠浦斜陽映客衣 莫問歸舟還幾里 隔江已見舊柴扉 彼岸已近 所盼將成',
    '解結 上吉 千絲萬縷結成團 愈是牽時愈覺難 試將兩手輕輕放 頭緒原來在指間 手鬆一寸 事有轉圜',
    '泉湧 上吉 石罅清泉初一線 轉山忽作滿溪聲 但循流水尋源去 自有桃花夾岸迎 循流而上 別有洞天',
    '逢春 大吉 昨夜東風過短牆 今晨新綠滿回廊 多年手植庭前樹 一枝先放滿庭香 舊願可續 正當其時',
    '閒福 上吉 茶煙輕繞竹間亭 午夢初回一鳥鳴 難得浮生無事日 坐看山色入杯青 靜中有福 身心安泰',
    '錦書 上吉 雲邊雁字落沙洲 一紙佳音到小樓 讀到心中牽掛處 春風已上兩眉頭 所問有答 心事可安',
    '松風 大吉 萬壑風來萬木鳴 松梢一夜作潮聲 天明且看階前樹 帶雨新添一色青 根深自穩 風過天青',
    '明珠 上上 雨歇滄溟萬里晴 潮平沙白海波清 何須更向天涯覓 一顆明珠掌上明 所求之寶 已在掌中',
    '得渡 上吉 隔水青山一望遙 春風吹綠柳千條 忽聞岸上漁翁喚 願載行人渡晚潮 貴人相助 難事可成',
    '新篁 大吉 一叢修竹倚東牆 朝看暮看似尋常 誰道此間無寸進 隔籬新筍已成行 不知不覺 已行甚遠',
    '和合 上吉 東鄰送酒過西家 西舍烹泉煮早茶 一席清談春意暖 隔籬同看一枝花 和氣相商 事可兩全',
    '兩宜 大吉 山前小徑分東西 一路松陰一路溪 若問何方春色好 兩邊都有畫眉啼 兩途皆吉 任君自擇',
    '良工 上吉 山中良木待工師 斧鑿從容各有時 今日瑤琴初試曲 滿堂賓客聽如癡 適得其所 自有清音',
    '留白 大吉 遠岫疏林一卷秋 筆鋒行到岸邊收 當時紙上留空處 恰好容人泛小舟 留有餘地 進退自如',
    '結伴 上吉 兩岸桃花映碧流 有緣千里共蘭舟 齊心攜手隨潮上 一路春風到渡頭 同舟有伴 事半功倍',
    '登高 上上 山徑回環接曉霞 松間石磴落晴花 轉過峰頭天地闊 滿城煙火萬人家 更進一步 豁然開朗',
    '別徑 上吉 水漲溪橋路未通 繞行誤入杏花叢 若非溪水留人步 怎見山中十里紅 偶然繞道 意外逢春',
    '月圓 大吉 新月初生細似弦 幾回明滅小窗前 今宵試向池邊看 水底天心一樣圓 所盼之事 漸得圓滿',
    '福田 上上 昔年栽柳小橋邊 今日垂陰覆客船 君今解擔濃陰下 一枕清風伴午眠 善因結果 福澤綿延',
  ]
  const { sin: S, cos: C, PI: P, min, max, abs } = Math,
    rand = Math.random,
    cl = (x) => min(1, max(0, x)),
    ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x)),
    mix = (a, b, t) => a + (b - a) * t
  // Chromium takes a canvas off the GPU when getImageData reads it, puts it back when a GPU canvas
  // is drawn into it, and counts every such fall. After a hundred of them it starts every later
  // canvas of the page on the CPU, the main one included the next time it is resized, and each
  // frame then reads all the cached prints back from the GPU. The sheets that are read back say
  // so up front, which keeps them out of that count.
  const readBack = 'userAgentData' in navigator ? { willReadFrequently: true } : undefined
  function sheet(w, h, read) {
    let a = document.createElement('canvas')
    a.width = w
    a.height = h
    return a.getContext('2d', read ? readBack : undefined)
  }
  let slip = sheet(540, 990, true),
    letters = sheet(540, 990),
    wet = sheet(540, 990, true)
  function gradient(g, x, y, X, Y, colors) {
    let f = g.createLinearGradient(x, y, X, Y)
    colors.forEach((s, i) => f.addColorStop(i / (colors.length - 1), s))
    return f
  }
  let g = slip
  g.fillStyle = gradient(g, 0, 0, 510, 990, ['#fcf8e9', '#f1dfba', '#fff9ea'])
  g.fillRect(0, 0, 540, 990)
  for (let i = 0; i < 43000; i++) {
    g.fillStyle = rand() < 0.5 ? '#91632615' : '#ffffff44'
    g.fillRect(rand() * 540, rand() * 990, rand() * 6, 1.6)
  }
  g.strokeStyle = '#b38a4d'
  g.lineWidth = 2
  g.strokeRect(20, 20, 500, 950)
  g.strokeRect(27, 27, 486, 936)
  g.fillStyle = '#aa834d'
  g.textAlign = 'center'
  g.save()
  g.font = '32px Georgia, "Times New Roman", serif'
  g.fillStyle = '#836743'
  if ('letterSpacing' in g) g.letterSpacing = '5px'
  g.fillText('YU 2027', 270, 930)
  g.restore()
  for (let j = 0; j < 6; j++) {
    g.beginPath()
    for (let i = 30; i <= 510; i++) g.lineTo(i, 842 + j * 6 + 12 * S(i * 0.029 + j * 0.22))
    g.globalAlpha = 0.46
    g.stroke()
  }
  g.globalAlpha = 1
  // One local draw per Taiwan civil day. No device ID or login needed.
  const fortuneKey = 'yu.wing.daily.v1'
  const taipeiDay = () => Math.floor((Date.now() + 8 * 3600000) / 86400000)
  let last = -1,
    remembered = null,
    boardDay = -1,
    single = -1,
    drawing = false
  const validPoem = (n) => Number.isInteger(n) && n >= 0 && n < poems.length
  function readFortune() {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const r = JSON.parse(window[name].getItem(fortuneKey))
        if (
          !r ||
          !Number.isInteger(r.day) ||
          !validPoem(r.poem) ||
          !Number.isInteger(r.card) ||
          r.card < 0 ||
          r.card >= choices.length
        )
          continue
        if (!remembered || r.day >= remembered.day) remembered = r
        if (remembered.day === taipeiDay()) break
      } catch {}
    }
    return remembered
  }
  function saveFortune(r) {
    remembered = r
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        window[name].setItem(fortuneKey, JSON.stringify(r))
        break
      } catch {}
    }
  }
  function dailyDraw(card, day) {
    const prev = readFortune()
    if (prev?.day === day) return prev
    let bag =
      prev?.count === poems.length && Array.isArray(prev?.bag)
        ? [...new Set(prev.bag.filter((n) => validPoem(n) && n !== prev.poem))]
        : []
    if (!bag.length) bag = poems.map((_, i) => i)
    const pool = bag.filter((n) => n !== prev?.poem)
    const poem = pool[Math.floor(rand() * pool.length)]
    const r = { day, card, poem, count: poems.length, bag: bag.filter((n) => n !== poem) }
    saveFortune(r)
    return r
  }
  function tagOffset(i) {
    return single < 0 ? i - 2 : 0
  }
  function refreshBoard() {
    boardDay = taipeiDay()
    const r = readFortune()
    const focused = choices.includes(document.activeElement)
    single = r?.day === boardDay ? r.card : -1
    choices.forEach((el, i) => {
      el.hidden = single >= 0 && single !== i
    })
    group.setAttribute('aria-label', single >= 0 ? '重讀今日水映心籤' : '水籤')
    layout()
    if (focused) choices[max(0, single)].focus({ preventScroll: true })
  }
  window.addEventListener('storage', (e) => {
    if (e.key === fortuneKey && (stage === 1 || stage === 2)) refreshBoard()
  })
  function slipNumber(index) {
    const digits = '一二三四五六七八九'
    const n = index + 1
    if (n < 10) return digits[n - 1]
    return (n >= 20 ? digits[Math.floor(n / 10) - 1] : '') + '十' + (n % 10 ? digits[(n % 10) - 1] : '')
  }
  function description(index) {
    const [title, rank, a, b, d, e, sign, reading] = poems[index].split(' ')
    return (
      '第' +
      slipNumber(index) +
      '籤，' +
      title +
      '，' +
      rank +
      '。' +
      a +
      '，' +
      b +
      '。' +
      d +
      '，' +
      e +
      '。解曰，' +
      sign +
      '，' +
      reading +
      '。'
    )
  }
  function pick() {
    const [title, rank, ...copy] = poems[last].split(' ')
    const a = letters
    a.clearRect(0, 0, 540, 990)
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    const ink = '#19241e',
      seal = '#733721'
    function print(text, x, y, px, dx, dy, color = ink) {
      a.fillStyle = color
      a.font = px + 'px "YU Pond Brush", DFKai-SB, "Kaiti TC", "Songti TC",serif'
      ;[...text].forEach((ch, i) => {
        // Slight variation of the brush axis in the four vertical verses.
        const flow = dy && text.length === 7
        if (!flow) {
          a.fillText(ch, x + i * dx, y + i * dy)
          return
        }
        const phase = ch.codePointAt(0) * 0.371 + i * 2.75 + x
        a.save()
        a.translate(x + 1.25 * S(phase), y + i * dy + 0.92 * C(phase * 0.6))
        a.rotate(0.027 * S(phase * 0.89))
        a.globalAlpha = 0.95 + 0.05 * C(phase)
        a.fillText(ch, 0, 0)
        a.restore()
      })
    }
    a.strokeStyle = '#71573a9a'
    a.lineWidth = 2
    a.beginPath()
    for (const [x, y, w, h] of [
      [62, 100, 112, 0],
      [366, 100, 112, 0],
      [411, 167, 0, 460],
      [62, 669, 416, 0],
    ]) {
      a.moveTo(x, y)
      a.lineTo(x + w, y + h)
    }
    a.stroke()
    print(title, 233, 100, 63, 74, 0)
    print('第' + slipNumber(last) + '籤', 459, 204, 44, 0, 53, seal)
    a.fillStyle = seal
    a.fillRect(429, 488, 60, 132)
    a.strokeStyle = '#fff7e9aa'
    a.strokeRect(434, 493, 50, 122)
    print(rank, 459, 529, 41, 0, 53, '#fff9eb')
    for (let i = 0; i < 4; i++) print(copy[i], 350 - i * 89, 201, 55, 0, 66)
    print('解曰', 456, 741, 42, 0, 55, seal)
    for (let i = 0; i < 2; i++) print(copy[4 + i], 197, 742 + i * 60, 46, 54, 0)
    a.fillStyle = seal
    a.fillRect(63, 726, 86, 86)
    emblem(a, choice, 106, 769, 76, '#fffaf0')
  }
  let W,
    D,
    angle,
    focus,
    dist,
    focal,
    now = 0,
    start = null,
    done = false,
    drag = null,
    tilt = 0,
    velocity = 0,
    goal = 0

  let look = 0
  function proj(x, y, z) {
    y -= focus
    let k = focal / (dist - y * S(angle) - z * C(angle))
    return [W / 2 + x * k, 300 + look + (z * S(angle) - y * C(angle)) * k]
  }
  function shape(pts, col) {
    c.beginPath()
    for (let v of pts) c.lineTo(...v)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  const pond = new Image()
  pond.src = 'wind-pond.webp'
  function surface(seconds, cam, t) {
    let span = gateSize(),
      track = ease((t - 0.16) / 1.53),
      k = 1 + 0.16 * track + cam * 0.67
    let line = mix(300 + 0.285 * span, 135, track) - cam * 680
    let offset = line - 0.285 * span * k
    c.fillStyle = '#676761'
    c.fillRect(0, 0, W, 600)
    if (line < 600) {
      c.save()
      c.beginPath()
      c.rect(0, line - 10, W, 620 - line)
      c.clip()
      let fade = ease((t - 0.12) / 1.65),
        z = 1 + 0.12 * track + 0.22 * cam,
        ww = W * z + 12
      let yy = mix(line - 8, -6, ease((t - 0.25) / 1.4)) - 130 * cam
      c.drawImage(pond, (W - ww) / 2, yy, ww, 610 + 142 * cam)
      c.globalAlpha = 0.34
      for (let j = max(0, Math.floor(line)); j < 600; j += 4) {
        let stripe = pond.height / (610 + 142 * cam)
        c.drawImage(
          pond,
          0,
          (j - yy) * stripe,
          pond.width,
          4.3 * stripe,
          (W - ww) / 2 + 2 * S(j * 0.14 + now * 1.8) + 2 * S(j * 0.071 - now),
          j,
          ww,
          4.25,
        )
      }
      c.globalAlpha = 1
      c.fillStyle = gradient(c, 0, line, 0, line + 165, ['#eeeeee50', '#d6d7d408', '#eee0'])
      c.fillRect(0, line, W, 165)
      reflections(seconds, cam, fade)
      c.restore()
    }
    if (line > -170) {
      let blur = ease((t - 0.09) / 0.55)
      c.save()
      c.translate(W / 2, offset)
      c.scale(k, k)
      c.translate(-W / 2, -300)
      let w = span
      let ww = 1.48 * w,
        xx = W / 2 - 0.74 * w,
        yy = 300 - 0.74 * w
      if (xx > 0) {
        let wash = gradient(c, 0, 300 + 0.28 * span, 0, 300 + 0.4 * span, ['#ededea', '#ededea00'])
        c.fillStyle = wash
        c.fillRect(-W, -600, W * 3, 900 + 0.4 * span)
      }
      if (blur < 1) {
        c.drawImage(bankArt, xx, yy, ww, ww)
        c.save()
        c.globalAlpha = 1 - blur
        c.beginPath()
        c.rect(xx, 300 + 0.26 * w, ww, 0.48 * w)
        c.clip()
        c.drawImage(courtFlat, xx, yy, ww, ww)
        current(W / 2, 300 - 0.5 * w, w)
        c.restore()
        breezeTrees(W / 2, 300 - 0.5 * w, w)
        lanterns(W / 2, 300 - 0.5 * w, w)
        drizzle(300 - 0.5 * w, w, 1 - blur)
        residents(W / 2, 300 - 0.5 * w, w)
        vapor(W / 2, 300 - 0.5 * w, w, 1 - blur)
      }
      if (blur) {
        c.globalAlpha = blur
        c.drawImage(bankMist, xx, yy, ww, ww)
        c.globalAlpha = 1
      }
      if (blur < 1) {
        c.globalAlpha = 1 - blur
        tags(choice)
        if (blur > 0) {
          c.globalAlpha = blur
          c.filter = 'blur(4px)'
          tags(choice)
          c.filter = 'none'
        }
      } else if (offset + k * span * 0.1 > 0) {
        c.filter = 'blur(5px)'
        tags(choice)
      }
      c.restore()
    }
    let shoreline = max(0, line + 4)
    c.save()
    c.beginPath()
    c.rect(0, shoreline, W, 600 - shoreline)
    c.clip()
    if (cam > 0.82)
      for (let i = 0; i < 2; i++) {
        let u = (now * 0.29 + 0.5 * i) % 1
        ring(i ? 0.43 : -0.42, i ? 0.88 : -0.84, u, 0.19 * ease((cam - 0.82) / 0.18), 0.52)
      }
    for (let [at, x, z, power] of hits) {
      let age = seconds - at
      if (age < 0 || age > 4.3) continue
      for (let k = 0; k < (power > 0.5 ? 3 : 1); k++)
        ring(x, z, (age - k * 0.18) / 3.85, power * (1 - 0.32 * k), 2.36)
      if (age < 0.45)
        for (let i = 0; i < 8; i++) {
          let u = age / (0.21 + 0.19 * (0.5 + 0.5 * C(i * 7.8))),
            a = i * 2.4,
            r = 0.06 + 0.25 * u
          if (u >= 1) continue
          let [px, py] = proj(x + r * S(a), (0.13 + 0.09 * C(i * 9)) * 4 * u * (1 - u), z + r * C(a))
          c.globalAlpha = 0.75 * (1 - u)
          oval(px, py, 0.86, 1.2, '#fff')
          oval(px + 0.4, py + 1, 0.67, 0.59, '#222')
        }
      c.globalAlpha = 1
    }
    c.restore()
  }
  const skyMirror = sheet(900, 644),
    liquid = sheet(900, 644)
  function reflections(t, cam, intensity) {
    let m = skyMirror,
      w = W + 48,
      wind = now * 12
    m.clearRect(0, 0, m.canvas.width, 644)
    m.save()
    m.translate(w * 0.5, 322)
    m.scale(1, -0.72 - 0.28 * cam)
    m.translate(-w * 0.5, -322)
    for (let i = 0; i < 8; i++) {
      let size = (0.85 + 0.38 * C(i * 3)) * max(500, W),
        y = 55 + (i % 4) * 179 + 29 * S(i * 3 + now * 0.35)
      let q = (i * 0.647 + wind / (w + size) + 0.72) % 1
      let x = q * (w + size) - size * 0.5
      m.globalAlpha = 0.61 + 0.29 * S(i * 3.61)
      m.drawImage(clouds[i % 4], x - size * 0.5, y - size * 0.22, size, size * 0.46)
      m.globalAlpha = 0.32
      m.drawImage(clouds[(i + 1) % 4], x - size * 0.6, y - size * 0.09, size * 1.22, size * 0.18)
    }
    m.restore()
    // A reflected canopy quiets the surface at the outer edges. Refract both leaves
    // and clouds through the same displacement field before drawing the paper.
    let breadth = min(425, 105 + W * 0.36) * (0.75 + 0.25 * cam)
    m.save()
    m.fillStyle = '#727777'
    m.globalCompositeOperation = 'destination-over'
    m.fillRect(0, 0, w, 644)
    m.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 2; i++) {
      m.save()
      m.translate(i ? w + 12 : -15, i ? 657 : 0)
      m.scale(i ? -1 : 1, i ? -1 : 1)
      m.rotate((i ? -0.12 : 0.04) + 0.018 * S(0.86 * now + 2 * i))
      m.globalAlpha = 0.55
      m.drawImage(maple[i], 0, 0, breadth, breadth * 1.19)
      m.globalAlpha = 0.24
      m.translate(0, breadth * 0.71)
      m.rotate(0.36)
      m.drawImage(maple[1 - i], 0, 0, breadth * 0.63, breadth * 0.65)
      m.restore()
    }
    m.restore()

    let p = liquid
    p.clearRect(0, 0, p.canvas.width, 644)
    for (let y = 0; y < 600; y += 2) {
      let drift =
        1.9 * S(0.069 * y - 1.24 * now) + 1.15 * S(0.17 * y + 2.51 * now) + 2.14 * C(0.048 * y + 0.77 * now)
      let wobble =
        1.35 * C(0.22 * y - 1.9 * now) + 0.64 * S(0.31 * y + now * 1.6) + 0.6 * C(0.45 * y - 2.35 * now)
      p.drawImage(m.canvas, 24 + drift, y + 21 + wobble, W, 2.7, 0, y, W, 2.2)
    }
    c.save()
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = intensity * (0.27 + 0.28 * cam)
    c.drawImage(p.canvas, 0, 0)
    c.restore()
  }
  function paperGlints(edges) {
    c.save()
    c.lineJoin = 'round'
    c.lineCap = 'round'
    for (let i = 0; i < edges.length; i++) {
      let e = edges[i],
        f = edges[(i + 1) % edges.length]
      let x = e[6],
        y = e[7],
        a = f[6],
        b = f[7],
        dx = a - x,
        dy = b - y,
        L = Math.hypot(dx, dy) || 1
      let lift = cl((e[8] - 0.008) / 0.09)
      let pulse = S(y * 0.118 + x * 0.046 + now * 1.92) + 0.44 * C(y * 0.21 + x * 0.17 - now * 2.64)
      for (let j = 0; j < 3; j++) {
        let dis = 1.12 + j * 1.08 + lift * (j * 0.78 + 0.9) + pulse * 0.46
        c.beginPath()
        c.moveTo(x + (dis * dy) / L, y - (dis * dx) / L)
        c.lineTo(a + (dis * dy) / L, b - (dis * dx) / L)
        c.strokeStyle = j === 0 ? '#131a19' : '#fffcf2'
        c.lineWidth = j === 0 ? 2 : 1.45
        c.globalAlpha = j === 0 ? 0.33 : (0.065 + 0.12 * lift) * cl(0.62 + pulse * 0.4) * (j === 1 ? 1 : 0.52)
        c.stroke()
      }
    }
    c.restore()
  }

  let hits = [],
    variation = 0
  // A crest is a set of glints. Break up the reflection and attenuate its
  // contrast in projected space, before the descending camera magnifies it.
  function glints(cx, cy, rx, ry, phase, energy) {
    if (energy < 0.005 || rx < 1 || ry < 0.72) return
    // Modulate a continuous band instead of drawing equally spaced strokes.
    // Bright and dark slopes are paired, as in the moving cloud reflections.
    const bands = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]
    const count = 88
    const point = (i) => {
      const a = (2 * P * i) / count
      const r = 1 + 0.012 * S(a * 5 + phase * 0.76) + 0.009 * C(a * 8 - phase * 0.86)
      const v =
        0.48 +
        0.25 * S(3 * a + phase * 0.51) +
        0.19 * C(7 * a - phase * 0.84) +
        0.095 * S(13 * a + phase * 0.92)
      return [cx + rx * r * C(a), cy + ry * r * S(a), cl(v)]
    }
    let prev = point(0)
    for (let i = 1; i <= count; i++) {
      const next = point(i),
        L = (prev[2] + next[2]) * 0.5
      const path = bands[min(3, Math.floor(4 * L))]
      path.moveTo(prev[0], prev[1])
      path.lineTo(next[0], next[1])
      prev = next
    }
    c.save()
    c.lineJoin = 'round'
    c.lineCap = 'butt'
    for (let i = 0; i < 4; i++) {
      const v = [0.1, 0.33, 0.67, 1][i] * energy
      c.globalAlpha = 0.38 * v
      c.strokeStyle = '#252829'
      c.lineWidth = 3.25
      c.stroke(bands[i])
      c.save()
      c.translate(-0.21, -1.29)
      c.globalAlpha = 0.35 * v
      c.strokeStyle = '#e1e1e1'
      c.lineWidth = 2.65
      c.stroke(bands[i])
      c.translate(0, -0.29)
      c.globalAlpha = 0.39 * v
      c.strokeStyle = '#fff'
      c.lineWidth = 1.01
      c.stroke(bands[i])
      c.restore()
    }
    c.restore()
  }
  function ring(x, z, u, power, span) {
    if (u < 0 || u > 1) return
    const r = 0.016 + span * (1.42 * u - 0.42 * u * u)
    const [a, b] = proj(x, 0, z),
      [right] = proj(x + r, 0, z),
      [, low] = proj(x, 0, z + r)
    const rx = abs(right - a),
      ry = min(abs(low - b), rx * 1.05)
    const limit = min(W * 0.32, 128)
    const dissolve = 1 - ease((rx / limit - 0.38) / 0.62)
    const energy = power * (1 - u) ** 2.4 * ease(u / 0.042) * dissolve
    glints(a, b, rx, ry, u * 11 + x * 3 + z * 7 + power * 4, energy)
  }
  const mask = sheet(180, 330),
    bloom = sheet(540, 990),
    pixels = mask.createImageData(180, 330),
    field = new Float32Array(180 * 330)
  function seedInk() {
    variation = rand() * P * 2
    hits = []
    let seeds = Array.from({ length: 65 }, () => [rand() * 180, rand() * 240, rand() * 0.61])
    for (let y = 0, k = 0; y < 330; y++)
      for (let x = 0; x < 180; x++, k++) {
        let best = 1
        for (let [a, b, d] of seeds) best = min(best, d + Math.sqrt((x - a) ** 2 + (y - b) ** 2) * 0.011)
        field[k] = min(
          0.81,
          best + 0.023 * S(x * 0.5 + y * 0.21) + 0.02 * S(y * 0.8 - x * 0.13) + rand() * 0.041,
        )
      }
  }
  function diffuse(f) {
    for (let i = 0; i < field.length; i++) pixels.data[i * 4 + 3] = 255 * ease((f - field[i]) / 0.16)
    mask.putImageData(pixels, 0, 0)
    bloom.clearRect(0, 0, 540, 990)
    bloom.drawImage(letters.canvas, 0, 0, 540, 705, 0, 0, 540, 705)
    bloom.globalCompositeOperation = 'destination-in'
    bloom.drawImage(mask.canvas, 0, 0, 540, 990)
    bloom.globalCompositeOperation = 'source-over'
    wet.save()
    wet.filter = 'blur(4px)'
    wet.globalAlpha = 0.48 * (1 - f)
    wet.drawImage(bloom.canvas, 0, 0)
    wet.restore()
    wet.drawImage(bloom.canvas, 0, 0)
    wet.globalAlpha = ease((f - 0.87) / 0.13)
    wet.drawImage(letters.canvas, 0, 705, 540, 285, 0, 705, 540, 285)
    wet.globalAlpha = 1
  }
  let tex = null
  const cloth = sheet(680, 1040),
    buf = cloth.createImageData(680, 1040),
    out = buf.data
  // Preserve the lens and pond motion. Only the floating sheet takes on
  // the shorter, wider proportions of a paper slip as we pull away.
  const distantSheet = { field: 130, width: 32, length: 100 }
  function retreat() {
    return stage === 4 ? ease(((clock - back) / 1000 - 0.035) / 1.46) : 0
  }
  function floatPaper(age, cam, cx, cz, rot) {
    const k = retreat()
    if (!k) {
      paperMesh(age, cam, cx, cz, rot)
      return
    }
    const pixel = min(706, W * 2.29) / 3.1
    const s = bs(),
      z = ((s * distantSheet.field) / (pixel * 1.86)) ** k
    const shape = ease((k - 0.22) / 0.78)
    const width = mix(1, distantSheet.width / distantSheet.field / (0.882 / 1.86), shape)
    const length = mix(1, distantSheet.length / distantSheet.field, shape)
    const move = waterDrift()
    c.save()
    c.translate(W * 0.5 + move.x, 300 + move.y)
    c.rotate(k * (-0.081 + 0.032 * S(now * 0.84)))
    c.scale(z * width, z * length)
    c.translate(-W * 0.5, -300)
    paperMesh(age, cam, cx, cz, rot)
    c.restore()
  }
  function waterDrift() {
    const k = retreat()
    return { x: k * (4.9 * S(now * 0.72) - 0.026 * W), y: k * (18 + 2.4 * C(now * 0.93)) }
  }
  const innerWater = sheet(1, 1)
  function distantWater(seconds, fade) {
    const k = retreat(),
      s = bs(),
      move = waterDrift()
    // Render through progressively wider fields of view. Distant sky, pond
    // bottom, leaves on the surface and paper move at different rates.
    const d = min(706, W * 2.29) / 3.1
    const range = ((s * distantSheet.field) / (d * 1.86)) ** k
    const a = max(W, 600) * (1.12 + 1.5 * range)
    c.fillStyle = '#797a73'
    c.fillRect(0, 0, W, 600)
    c.drawImage(pond, (W - a) / 2 + move.x, (600 - a) / 2 + move.y, a, a)
    reflections(seconds, 1, 0.91 * fade)
    c.save()
    c.translate(W / 2 + move.x, 300 + move.y)
    const size = min(W, 530)
    const fr = 1 / (0.36 + 0.64 * k)
    for (let i = 0; i < 7; i++) {
      const x = (0.14 + 0.29 * S(i * 3.71) - 0.137) * size * fr + 6 * S(0.43 * now + i)
      const y = (i % 2 ? 1 : -1) * (59 + 17 * i + 34 * S(i * 1.04)) * fr + 4 * C(now * 0.4 + i)
      const w = (i % 2 ? 18 : 14) * fr
      c.save()
      c.translate(x, y)
      c.rotate(i * 2.95 + 0.2 * C(now * 0.5 + i))
      c.globalAlpha = fade * 0.58 * ease((k - 0.18) / 0.69)
      c.drawImage(fallenLeaf.canvas, -w / 2, -w / 2, w, w)
      c.restore()
    }
    c.restore()
    // The soft water ring is emitted at the paper's edge at touchdown.
    for (let j = 0; j < 4; j++) {
      const dt = (clock - back) / 1000 - pullTime
      const age = dt - (j === 3 ? pushAt : touchAt + 0.07 + 0.155 * j)
      const u = age / 1.74
      if (u <= 0 || u >= 1) continue
      const r = s * distantSheet.width * 0.31 + 39 * (1 - (1 - u) ** 1.78)
      const energy = 0.41 * (1 - u) ** 2 * ease(u / 0.15) * fade * (j === 3 ? 0.65 : 1 - j * 0.25)
      glints(W / 2 + move.x + 4, 300 + move.y - 11 * s, r, r * 0.94, now * 1.6 + j, energy)
    }
  }
  function revealWater(seconds) {
    const k = retreat()
    if (!k) return
    if (k < 0.92) {
      if (innerWater.canvas.width !== cv.width || innerWater.canvas.height !== cv.height) {
        innerWater.canvas.width = cv.width
        innerWater.canvas.height = cv.height
      }
      innerWater.globalCompositeOperation = 'copy'
      innerWater.drawImage(cv, 0, 0)
      innerWater.save()
      innerWater.globalCompositeOperation = 'destination-in'
      for (let d of [0, 1]) {
        const g = innerWater.createLinearGradient(0, 0, d * cv.width, (1 - d) * cv.height)
        for (let [v, col] of [
          [0, '#fff0'],
          [0.16, '#fff'],
          [0.84, '#fff'],
          [1, '#fff0'],
        ])
          g.addColorStop(v, col)
        innerWater.fillStyle = g
        innerWater.fillRect(0, 0, cv.width, cv.height)
      }
      innerWater.restore()
    }
    c.save()
    c.globalAlpha = ease(k / 0.22)
    distantWater(seconds, 1)
    if (k < 0.92) {
      const z = 1.58 ** -k,
        move = waterDrift()
      c.globalAlpha = 1 - ease(k / 0.92)
      c.drawImage(innerWater.canvas, (W * (1 - z)) / 2 + move.x, 300 * (1 - z) + move.y, W * z, 600 * z)
    }
    c.restore()
  }
  const fallenLeaf = sheet(56, 56)
  function prepareLeaf() {
    fallenLeaf.drawImage(pond, 442, 408, 56, 56, 0, 0, 56, 56)
    const img = fallenLeaf.getImageData(0, 0, 56, 56)
    for (let i = 0; i < img.data.length; i += 4) {
      const d = img.data
      d[i + 3] = 255 * ease((d[i] - d[i + 1] + 4) / 55)
      d[i] = d[i + 1] = d[i + 2] = 24 + d[i] * 0.32
    }
    fallenLeaf.putImageData(img, 0, 0)
  }

  function paperMesh(age, cam, cx, cz, rot) {
    if (!done || !tex) tex = wet.getImageData(0, 0, 540, 990).data
    const nx = 32,
      ny = 60,
      stride = nx + 1,
      grid = [],
      edges = [],
      T = now * 0.94 + variation,
      K = ease((age - 1.5) / 0.89),
      amp = K * (0.78 + 0.23 * Math.exp(-1.8 * (age - 1.5))),
      zoom = 1.8
    let ox = W / 2 - 340 / zoom,
      oy = 300 - 520 / zoom
    let a = S(rot),
      b = C(rot)
    const elapsed = (clock - back) / 1000 - pullTime
    const pressure =
      stage !== 4 ? 0 : ease((elapsed - touchAt + 0.047) / 0.14) * (1 - ease((elapsed - 4.04) / 0.24))
    function height(x, y) {
      let l = (1 - x) ** 5,
        r = x ** 5,
        t = (1 - y) ** 7,
        d = y ** 7
      let wave =
        0.012 * S(T + 7 * y + 2 * x) +
        0.009 * S(9 * x - 5 * y - T * 0.81) +
        0.006 * S(15 * y + 4 * x + T * 0.85)
      let curl = 0.12 * l * t + 0.135 * r * d + 0.035 * r * t + 0.018 * l * d
      let rim =
        0.024 * l * (1 + S(12 * y + T * 0.67)) +
        0.021 * r * (1 + C(13 * y - T * 0.78)) +
        0.018 * t * (1 + S(x * 8 + T)) +
        0.022 * d * (1 + S(8 * x - T))
      let swell = 0.015 * S(12 * y + 3 * x + T * 0.57) * S(P * x) + 0.006 * S(18 * x + 6 * y - T * 0.29)
      let dip = 0
      if (pressure > 0) {
        const u = (x - 0.5) * 0.882,
          v = (y - 23 / 60) * 1.86
        dip = 0.007 * pressure * Math.exp(-24 * (u * u + v * v))
      }
      return 0.011 + amp * (wave + rim + curl + swell) - dip
    }
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        let u = i / nx,
          v = j / ny,
          h = height(u, v),
          gx = (height(u + 0.006, v) - height(u - 0.006, v)) / 0.012,
          gz = (height(u, v + 0.006) - height(u, v - 0.006)) / 0.02232
        let x =
          (u - 0.5) * 0.882 +
          K *
            (0.009 * S(11 * v + T * 0.72) +
              (0.045 * (1 - u) ** 6 * (1 - v) ** 5 - 0.05 * u ** 6 * v ** 5) +
              0.007 * S(16 * v + u * 4 - T) * (2 * u - 1) ** 4)
        let z =
          1.86 * (v - 0.5) +
          K *
            (0.009 * S(u * 8 + v * 4 + T * 0.6) +
              0.044 * (1 - u) ** 4 * (1 - v) ** 6 -
              0.055 * u ** 4 * v ** 6)
        let X = cx + x * b + z * a,
          Z = cz + z * b - x * a
        let [px, py] = proj(X, max(0, h), Z)
        let norm = (0.72 * gx + 0.54 * gz + 0.97) / Math.sqrt(1 + gx * gx + gz * gz)
        let light = min(1.12, max(0.63, 0.4 + 0.62 * norm)) - 0.075 * K * cl((0.015 - h) / 0.026)
        let sheen =
          K * cl((0.012 - h) / 0.022) * (0.045 + 0.13 * (0.5 + 0.5 * S(35 * v + 4 * u + T * 1.1)) ** 8)
        grid.push([(px - ox) * zoom, (py - oy) * zoom, u * 539, v * 989, light, 255 * (1 - sheen), px, py, h])
      }
    for (let i = 0; i < nx; i++) edges.push(grid[i])
    for (let i = 0; i < ny; i++) edges.push(grid[i * stride + nx])
    for (let i = nx; i > 0; i--) edges.push(grid[ny * stride + i])
    for (let i = ny; i > 0; i--) edges.push(grid[i * stride])
    c.save()
    c.beginPath()
    for (let e of edges) c.lineTo(e[6] + e[8] * 34, e[7] + e[8] * 48)
    c.closePath()
    c.shadowBlur = 13
    c.shadowColor = '#071e1ac9'
    c.fillStyle = '#102f2978'
    c.fill()
    c.restore()
    if (stage === 4 && elapsed < 4.17) samplePerch(grid, stride)
    if (stage === 4 && elapsed >= 0 && elapsed <= pushAt) landingShadow(elapsed)
    paperGlints(edges)
    paintMesh(grid, stride, nx, ny, zoom, ox, oy, false)
    c.save()
    c.lineCap = 'round'
    for (let i = 0; i < edges.length; i++) {
      let e = edges[i],
        f = edges[(i + 1) % edges.length],
        k = cl((0.035 - e[8]) / 0.04)
      let dx = f[6] - e[6],
        dy = f[7] - e[7],
        l = Math.hypot(dx, dy) || 1
      for (let d of [1.4, 3.1]) {
        c.beginPath()
        c.moveTo(e[6] + (dy * d) / l, e[7] - (dx * d) / l)
        c.lineTo(f[6] + (dy * d) / l, f[7] - (dx * d) / l)
        c.strokeStyle = d < 2 ? '#fff7cd' : '#092b2a'
        c.lineWidth = d < 2 ? 1.3 : 1
        c.globalAlpha = k * (0.56 + 0.31 * S(i * 0.46 + T))
        c.stroke()
      }
    }
    c.restore()
  }

  function paintMesh(grid, stride, nx, ny, zoom, ox, oy, inflight) {
    out.fill(0)
    function tri(A, B, E) {
      let ax = A[0],
        ay = A[1],
        bx = B[0] - ax,
        by = B[1] - ay,
        ex = E[0] - ax,
        ey = E[1] - ay,
        det = bx * ey - by * ex
      if (abs(det) < 0.0001) return
      let image = inflight ? (det > 0 ? facePixels : backPixels) : tex
      let x0 = max(0, Math.ceil(min(ax, B[0], E[0]))),
        x1 = min(679, Math.floor(max(ax, B[0], E[0]))),
        y0 = max(0, Math.ceil(min(ay, B[1], E[1]))),
        y1 = min(1039, Math.floor(max(ay, B[1], E[1])))
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          let p = ((x - ax) * ey - (y - ay) * ex) / det,
            q = ((y - ay) * bx - (x - ax) * by) / det,
            r = 1 - p - q
          if (p < -0.0001 || q < -0.0001 || r < -0.0001) continue
          const u = A[2] * r + B[2] * p + E[2] * q,
            v = A[3] * r + B[3] * p + E[3] * q,
            k = (y * 680 + x) * 4,
            L = A[4] * r + B[4] * p + E[4] * q
          if (inflight) {
            const row = Math.round(v)
            const idx = ((det < 0 ? 989 - row : row) * 540 + Math.round(u)) * 4
            out[k] = image[idx] * L
            out[k + 1] = image[idx + 1] * L
            out[k + 2] = image[idx + 2] * L
          } else {
            // Interpolate the ink as the paper flexes, preserving fine brush tips.
            const ix = min(538, u | 0),
              iy = min(988, v | 0)
            const dx = u - ix,
              dy = v - iy,
              src = (iy * 540 + ix) * 4
            const tl = L * (1 - dx) * (1 - dy),
              tr = L * dx * (1 - dy),
              bl = L * (1 - dx) * dy,
              br = L * dx * dy
            for (let channel = 0; channel < 3; channel++) {
              const j = src + channel
              out[k + channel] =
                image[j] * tl + image[j + 4] * tr + image[j + 2160] * bl + image[j + 2164] * br
            }
          }
          out[k + 3] = A[5] * r + B[5] * p + E[5] * q
        }
    }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        let n = j * stride + i
        tri(grid[n], grid[n + 1], grid[n + stride])
        tri(grid[n + stride], grid[n + 1], grid[n + stride + 1])
      }
    cloth.putImageData(buf, 0, 0)
    c.drawImage(cloth.canvas, ox, oy, 680 / zoom, 1040 / zoom)
  }
  const face = sheet(540, 990, true)
  let facePixels, backPixels
  let breeze
  function draft() {
    let d = {
      dir: rand() < 0.5 ? -1 : 1,
      phase: rand() * 2 * P,
      amp: 0.65 + 0.6 * rand(),
      turn: 0.47 + 0.28 * rand(),
      curl: 0.42 + 0.56 * rand(),
      delay: 0.14 + 0.19 * rand(),
      flutter: 1.8 + 1.8 * rand(),
      touch: 0.14 + 0.16 * rand(),
      samples: [],
    }
    let x = 0,
      v = 0,
      bank = 0,
      omega = 0,
      y = 0,
      speed = 0,
      f = 120
    for (let n = 0; n <= 270; n++) {
      let age = n / f,
        wind =
          d.dir *
          d.amp *
          (1.5 * C(3.3 * age + d.phase) + 0.67 * S(6.1 * age + d.phase * 0.38) + 0.24 * S(age * 11.3))
      let drag = wind - v
      omega += ((0.38 * drag - bank) * 24 - 6 * omega) / f
      bank += omega / f
      v += (drag * 2.15 + bank * 2.3) / f
      x += v / f
      let coeff = 1.55 + 3.1 * abs(S(bank * 1.6 + age * 2.4)) + 0.64 * C(4 * age + d.phase)
      speed += (6.8 - coeff * speed * speed) / f
      y += speed / f
      d.samples.push({ x, v, y, bank })
    }
    d.duration = 1.87 + rand() * 0.47
    d.rate = d.duration / 1.89
    return d
  }
  function render(seconds) {
    let d = breeze,
      t = seconds < d.delay ? (seconds * 0.26) / d.delay : 0.26 + (seconds - d.delay) / d.rate
    const span = gateSize(),
      release = ease(t / 0.39),
      fall = cl((t - 0.26) / 1.89),
      settle = ease((t - 1.69) / 0.46)
    let clockFall = fall * 270,
      j0 = min(269, Math.floor(clockFall)),
      F = between(d.samples[j0], d.samples[j0 + 1], clockFall - j0)
    let drop = F.y / d.samples[270].y
    let impact = d.delay + d.duration - d.touch
    let cam = ease((seconds - impact - 0.24) / 2.3),
      zoomIn = cam * cam * (3 - 2 * cam)
    angle = 0.4 + (P / 2 - 0.4) * cam
    focus = 0
    dist = mix(14, 3.1, cam)
    let anchor = 300 - 0.081 * span + 2 * S(choice * 3) - 5 + span * (0.083 + 0.002 * S(choice))
    let dy = tagOffset(choice) * span * 0.099,
      phase = d.phase
    let float = S(P * fall),
      turn = ease((t - d.turn) / (2.11 - d.turn))
    let roll =
      -(P / 2 + 0.4) * turn +
      (0.31 * S(P * fall * d.flutter + phase) + 0.21 * F.bank) * float +
      0.18 * release * (1 - fall)
    let slide = ease((drop - 0.035) / 0.93)
    let wander = (F.x - drop * d.samples[270].x) * 0.92 + F.v * 0.23
    let slack = max(0, W * 0.5 - 47 - abs(dy * (1 - slide))),
      x = dy * (1 - slide) + min(86, W * 0.19, slack) * float * Math.tanh(wander * 1.5)
    let py =
      mix(anchor, 409, ease(drop * 1.04)) -
      9 * release * (1 - fall) +
      float * (7 * S(P * fall * d.flutter + phase) + F.bank * 10)
    let cy = 3.62 * (1 - ease(drop * 1.035)) + 0.06 * (1 - settle)
    let pxScale = mix(
      span * 0.084 * (0.92 + 0.31 * ease((t - 0.15) / 1.72)),
      min(706, W * 2.29) / 3.1,
      zoomIn,
    )
    let cx = x / pxScale + 0.022 * S(now) * settle,
      cz = 0
    let rot =
      (0.037 * S(choice * 9) + 0.019 * S(now * 1.8 + choice)) * (1 - release) +
      (0.46 * F.bank + 0.12 * S(fall * P * 3.6 + d.phase)) * float +
      0.032 * S(now * 0.74) * settle
    focal = pxScale * (dist - cy * S(angle))
    look = mix(py - 300, 0, cam) + cy * C(angle) * pxScale
    let corner = d.dir
    if (seconds >= impact && !hits.length) {
      hits.push([impact, cx + corner * 0.365, -0.86, 0.91])
      if (!reduced.matches) slipSound(true)
    }
    if (seconds > impact + d.touch * 0.95 && hits.length === 1)
      hits.push([impact + d.touch * 0.95, cx - corner * 0.24, 0.79, 0.41 + 0.18 * d.curl])
    if (retreat() < 0.92) surface(seconds, cam, t)
    if (stage === 4) revealWater(seconds)
    if (t >= 2.15) {
      let reveal = cl((seconds - impact - 0.58) / 3.65)
      if (!done) {
        wet.drawImage(slip.canvas, 0, 0)
        let edge = 1030 - 1330 * cl((seconds - impact) / 1.65)
        wet.fillStyle = gradient(wet, 0, edge - 50, 0, edge + 150, ['#496f5900', '#42695a28'])
        wet.fillRect(0, 0, 540, 990)
        if (reveal > 0) diffuse(reveal)
      }
      floatPaper(seconds - impact - d.touch + 1.5, cam, cx, cz, rot)
      return
    }
    if (!facePixels) {
      face.fillStyle = '#eeeae2'
      face.fillRect(0, 0, 540, 990)
      face.drawImage(cards[choice], 9, 10, 143, 380, 0, 0, 540, 990)
      facePixels = face.getImageData(0, 0, 540, 990).data
      backPixels = slip.getImageData(0, 0, 540, 990).data
    }
    const nx = 18,
      ny = 52,
      stride = nx + 1,
      grid = [],
      edges = [],
      zoom = 2.1
    let ox = W / 2 + x - 340 / zoom,
      oy = py - 520 / zoom
    let upper = 0.24 * S(P * fall) * S(fall * 7 + phase) + 0.28 * release * (1 - fall),
      air = S(P * fall)
    let depth = ease(t / 0.45),
      H = mix((span * (0.166 + 0.004 * S(choice)) * 0.94) / pxScale, 1.86, release)
    let B = mix((span * 0.086 * 0.876) / pxScale, 0.882, release)
    let ca = C(rot),
      sa = S(rot)
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        let u = i / nx,
          v = j / ny,
          U = u - 0.5,
          V = v - 0.5
        let fold =
          d.curl * 0.124 * air * S(5 * v - 9 * fall + phase) + 0.195 * release * (1 - fall) * S(P * v)
        let twist = upper * (v * 1.5 - 0.2) + 0.18 * air * C(8 * fall + v * 3)
        let along = V * H * mix(1, 0.972, air),
          wide = U * B
        let lift = fold + 0.11 * air * S(3.6 * v + 8 * fall) * S(P * u) + wide * S(twist)
        let sy = along * C(roll) - lift * S(roll),
          sz = along * S(roll) + lift * C(roll)
        let dx = wide * C(twist) * ca - sy * sa,
          vertical = wide * C(twist) * sa + sy * ca
        let h = cy - vertical * C(0.4) + sz * S(0.4),
          z = vertical * S(0.4) + sz * C(0.4)
        let k = ease((t - 1.66) / 0.49)
        let finalz = -V * 1.86 * ca - wide * sa
        let X = cx + mix(dx, wide * ca - V * 1.86 * sa, k)
        z = mix(z, finalz, k)
        let touch = cl((seconds - impact) / d.touch)
        let drape = (1 - v) * 0.22 + 0.052 * (0.5 - U * corner) + 0.07 * S(P * v)
        let near = ease((seconds - impact + 0.32) / 0.32)
        h = mix(
          max(h, 0.011 + 0.42 * max(0, impact - seconds)),
          0.011 + 0.82 * max(0, impact - seconds) + drape * (1 - ease(touch)),
          near,
        )
        h = mix(h, 0.011, ease(touch))
        let height = max(0.011, h)
        let [a, b] = proj(X, height, z)
        let xx = mix(W / 2 + x + dx * pxScale, a, depth),
          yy = mix(py + vertical * pxScale, b, depth)
        let light =
          0.998 +
          air *
            (0.09 * C(6 * v - 9 * fall + phase) - 0.1 * S(u * 4 + v * 3 + fall * 5) - 0.1 * abs(S(roll))) -
          0.055 * settle
        grid.push([(xx - ox) * zoom, (yy - oy) * zoom, u * 539, v * 989, light, 255, xx, yy, height])
      }
    for (let i = 0; i < nx; i++) edges.push(grid[i])
    for (let i = 0; i < ny; i++) edges.push(grid[i * stride + nx])
    for (let i = nx; i > 0; i--) edges.push(grid[ny * stride + i])
    for (let i = ny; i > 0; i--) edges.push(grid[i * stride])
    let border = new Path2D()
    for (let pt of edges) border.lineTo(pt[6], pt[7])
    border.closePath()
    c.save()
    c.globalAlpha = 0.46 * (1 - ease((t - 0.22) / 0.41)) + 0.55 * ease((t - 1.27) / 0.78)
    c.translate(3 + 7 * air, 4 + 18 * air)
    c.filter = 'blur(' + (2 + 8 * air) + 'px)'
    c.fillStyle = '#161714'
    c.fill(border)
    c.restore()
    c.save()
    c.strokeStyle = '#423e35a6'
    c.lineWidth = 1.2
    c.stroke(border)
    c.restore()
    paintMesh(grid, stride, nx, ny, zoom, ox, oy, true)
    if (t < 0.46) {
      c.save()
      c.globalAlpha = 1 - ease((t - 0.09) / 0.37)
      oval(
        W / 2 + dy,
        300 - span * 0.081 + 2 * S(choice * 3) - ease((t - 0.16) / 0.46) * 115,
        3,
        3,
        '#232323',
      )
      c.restore()
    }
  }

  const atlas = new Image(),
    valley = new Image()
  atlas.src = 'wind-atlas.webp'
  const rock = new Image()
  rock.src = 'wind-rock.webp'
  valley.src = 'wind-valley.webp'
  let stage = 0,
    launch = 0,
    choice = 0,
    ac
  const choices = [...group.querySelectorAll('button')]
  // One dry paper flutter followed by a separate water touch in the same file.
  // Share the bell's context, but leave all of the music player's controls alone.
  let slipBuffer, slipLoading
  const playingSlip = new Set()
  function prepareSlipAudio() {
    if (!ac) return
    if (ac.state !== 'running') ac.resume().catch(() => {})
    if (slipBuffer || slipLoading) return
    slipLoading = fetch('wind-slip.mp3?v=20261231')
      .then((r) => {
        if (!r.ok) throw Error('水籤音效未載入')
        return r.arrayBuffer()
      })
      .then((data) => ac.decodeAudioData(data))
      .then((data) => {
        slipBuffer = data
      })
      .catch(() => {
        slipLoading = null
      })
  }
  function stopSlipAudio() {
    for (const source of playingSlip) source.stop()
    playingSlip.clear()
  }
  function slipSound(water = false) {
    if (!ac || !slipBuffer || stage !== 3 || document.hidden) return
    const at = ac.currentTime
    const node = ac.createBufferSource()
    const gain = ac.createGain()
    node.buffer = slipBuffer
    // Roll off the paper's high rustle separately from the water transient.
    const soften = water ? null : ac.createBiquadFilter()
    if (soften) {
      soften.type = 'highshelf'
      soften.frequency.value = 3800
      soften.gain.value = -3
      node.connect(soften)
      soften.connect(gain)
    } else node.connect(gain)
    gain.connect(ac.destination)
    node.onended = () => {
      playingSlip.delete(node)
      node.disconnect()
      soften?.disconnect()
      gain.disconnect()
    }
    playingSlip.add(node)
    if (water) {
      node.start(at, 2.1)
    } else {
      const short = reduced.matches
      // Keep the natural pitch. Let the rustle die out well before touchdown.
      const fall = breeze.duration + breeze.delay - breeze.touch
      const span = short ? 0.29 : min(0.94, max(0.78, 0.43 * fall))
      node.playbackRate.value = short ? 1 : 0.99
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(0.67, at + 0.032)
      gain.gain.linearRampToValueAtTime(0.55, at + span * 0.34)
      gain.gain.linearRampToValueAtTime(0.19, at + span * 0.71)
      gain.gain.linearRampToValueAtTime(0, at + span)
      node.start(at)
      node.stop(at + span)
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSlipAudio()
  })

  function bellSound() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)()
      prepareSlipAudio()
      for (let hit of [0, 0.61, 1.52])
        for (let n of [1, 2.73, 4.13]) {
          let o = ac.createOscillator(),
            g = ac.createGain(),
            t = ac.currentTime + hit
          o.frequency.value = (1234 + hit * 4) * n
          g.gain.setValueAtTime(0.0001, t)
          g.gain.exponentialRampToValueAtTime(0.048 / (1 + hit * 2) / n, t + 0.009)
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8 / n)
          o.connect(g)
          g.connect(ac.destination)
          o.start(t)
          o.stop(t + 3)
        }
    } catch {}
  }
  function oval(x, y, w, h, f) {
    c.fillStyle = f
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 7)
    c.fill()
  }
  let birth = null,
    ringAge = 0
  // Keep the whole pendant inside the right edge on narrow screens.
  // Leave clearance for the pendulum and the tail on narrow screens.
  function gustRoom() {
    return cl(((W - bx()) / bs() - 39) / 157)
  }
  function sway(t) {
    return (
      0.018 * S(now * 1.6) - gustRoom() * ease(t / 0.21) * (0.33 * S(t * 5.4) * Math.exp(-t * 0.59) + 0.064)
    )
  }
  function restPose(t) {
    let r = sway(t),
      s = bs(),
      k = s * 0.558
    return {
      x: bx() + s * (-12 * C(r) - 156 * S(r)),
      y: by() + s * (156 * C(r) - 12 * S(r)) - k * 17,
      scale: k,
      alt: 0.49,
      heading: 1.04 + 0.032 * S(now * 1.36),
      bank: -r * 0.55,
      pitch: -0.17 + 0.016 * S(now * 1.8),
      feet: 1,
      fly: 0,
    }
  }
  function between(a, b, u) {
    let o = {}
    for (let key in a) o[key] = mix(a[key], b[key], u)
    return o
  }
  function firstPose(age, t) {
    let dest = restPose(t)
    if (age > 2.85) return dest
    let u = ease(age / 2.12),
      v = ease((age - 1.85) / 0.81),
      hover = 1 - v
    let b = {
      x: bx() - min(0.41 * W, 295) * (1 - u) - 53 + 29 * S(3.25 * age),
      y:
        mix(-56, dest.y - 27, ease(age / 1.65)) +
        10 * S(age * 5.4) +
        20 * Math.exp(-(((age - 1.32) / 0.48) ** 2)),
      heading: 0.92 + 0.52 * S(age * 2.1),
      alt: 0.65 + 0.2 * S(age * 2.76),
      pitch: -0.18 + 0.2 * C(age * 3.2),
      bank: 0.34 * S(age * 3.4),
      feet: 0,
      fly: 1,
      scale: dest.scale * (1.31 - 0.27 * u),
    }
    let p = between(b, dest, v)
    p.feet = ease((age - 2.04) / 0.52)
    p.fly = 1 - ease((age - 2.47) / 0.38)
    return p
  }
  function perched(t) {
    let age = stage === 0 ? now - birth : ringAge + min(t, 0.32)
    let p = firstPose(age, t)
    if (stage === 1) {
      let u = cl((t - 0.29) / 1.02),
        push = ease(u)
      p.fly = mix(p.fly, 1, ease((t - 0.08) / 0.24))
      p.feet *= 1 - ease((t - 0.26) / 0.24)
      p.pitch = mix(p.pitch, 0.43, ease(t / 0.44))
      p.heading = mix(p.heading, 1.22 - 0.8 * push, ease(t / 0.53))
      p.bank += 0.32 * S(P * push)
      p.x += push * (W - bx() + 144) + 11 * S(2 * P * push)
      p.y -= push * 189 + 38 * S(P * push)
      p.scale *= 1 + 0.27 * S(P * push) - 0.43 * push
    }
    let k = p.scale / 2.35
    // Twice the printed size keeps the same softened hairlines as the full film.
    const res = min(1, Math.ceil((2 * k * cv.width * 16) / W) / 16)
    let src = wf
    if (res < 1) {
      if (!perchFilm) perchFilm = sheet(1, 1)
      src = perchFilm.canvas
      if (src.width !== Math.ceil(960 * res)) {
        src.width = Math.ceil(960 * res)
        src.height = Math.ceil(860 * res)
      }
      film = perchFilm
      filmRes = res
    }
    dragonfly(now, p.alt, p.feet, p.fly, p.bank, p.heading, p.pitch)
    film = wingFilm
    filmRes = 1
    c.save()
    c.translate(p.x, p.y)
    c.imageSmoothingQuality = 'high'
    c.drawImage(src, 0, 0, 960 * res, 860 * res, -480 * k, -360 * k, 960 * k, 860 * k)
    c.restore()
  }
  function gust(t) {
    if (t <= 0 || t > 1.85) return
    c.save()
    for (let i = 0; i < 9; i++) {
      let u = cl((t - 0.053 * (i % 5)) / 1.32),
        x = (u * 1.54 - 0.32) * W,
        y = 95 + i * 31 + 22 * S(6 * u + i)
      let l = 66 + 12 * i
      let g = c.createLinearGradient(x - l, y, x + l, y)
      g.addColorStop(0, '#fff0')
      g.addColorStop(0.62, '#fff')
      g.addColorStop(1, '#fff0')
      c.globalAlpha = 0.43 * S(P * u)
      c.strokeStyle = g
      c.lineWidth = 0.6 + i * 0.09
      c.beginPath()
      c.moveTo(x - l, y + 15)
      c.bezierCurveTo(x - l * 0.35, y + 3, x, y - 18, x + l, y - 7)
      c.stroke()
    }
    c.restore()
  }

  const bellBody = new Image()
  bellBody.src = 'wind-bell.webp'

  // Keep the paper fibres and frayed edge fixed as the pendant swings.
  function windTail() {
    const g = sheet(144, 536)
    g.scale(4, 4)
    g.translate(18, 2)
    const shape = new Path2D(
      'M-15.6 .3 L-3 .55 L5 0 L15.7 .25 Q14.8 32 15.83 54 L15.45 96 Q15.38 120 16 127 L13 129.12 L6 128.5 L-8 130 L-15 129.45 Q-16 115 -15.33 83 Q-15.1 61 -16 44 Z',
    )
    g.fillStyle = gradient(g, -16, 0, 16, 0, ['#bdb7a9', '#edeadf', '#faf8ed', '#eeebdd', '#d4cfc4'])
    g.fill(shape)
    g.strokeStyle = '#55473569'
    g.lineWidth = 0.58
    g.stroke(shape)
    g.clip(shape)
    const shade = g.createLinearGradient(-4, 0, 7, 130)
    shade.addColorStop(0, '#54361b40')
    shade.addColorStop(0.13, '#faedda18')
    shade.addColorStop(0.8, '#ffffff16')
    shade.addColorStop(0.985, '#8b6a3f24')
    shade.addColorStop(1, '#82511f60')
    g.fillStyle = shade
    g.fillRect(-16, 0, 32, 130)
    for (let i = 0; i < 2400; i++) {
      const x = 16 * S(i * 15.84 + S(i * 32)),
        y = 65 + 65 * C(i * 24.547 + S(i * 53))
      g.fillStyle = i % 3 ? '#fffefa6b' : '#64441c2c'
      g.fillRect(x, y, 0.2 + 0.5 * C(i * 13), 0.6 + 1.42 * S(i * 8))
    }
    return g.canvas
  }
  const tailPaper = windTail()
  function cord(x, y, a, b, w) {
    c.strokeStyle = '#34322d'
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(a, b)
    c.stroke()
    c.save()
    c.setLineDash([1.25, 2.4])
    c.strokeStyle = '#eee5c474'
    c.lineWidth = w * 0.46
    c.translate(-w * 0.24, 0)
    c.stroke()
    c.restore()
  }
  function strikerAngle(t) {
    const breeze = gustRoom() * ease(t / 0.24)
    return 0.055 * S(now * 2) + breeze * (0.36 * S(5.4 * t - 0.72) * Math.exp(-0.64 * t) - 0.22)
  }

  // Tangents travel from the eyelet down the paper. Integrating a fixed arc
  // length keeps a bend or a twist from stretching the lettering.
  let tailOutline
  function flutter(t, rod) {
    const spans = 32,
      step = (tailLength - 6.4) / spans,
      room = gustRoom()
    const clearance = max(5, (W - bx()) / bs() + 216 * S(sway(t)) + 57.4 * S(rod) - 18)
    const rows = []
    let x = 0,
      y = 0,
      z = 0,
      reach = 0
    for (let j = 0; j <= spans; j++) {
      const v = j / spans,
        lag = t - 0.24 * v
      const free = 0.22 + 0.78 * v,
        pulse = ease((t - 0.012) / 0.22),
        load = ease((lag + 0.035) / 0.38)
      const idle =
        0.063 * S(now * 1.72 - 0.2 - 2.15 * v) + 0.028 * S(now * 2.52 - 4.1 * v) + 0.044 * S(4.2 * v - 0.81)
      const catchWind = load * (0.62 + 0.43 * S(5.49 * lag - 1.25) + 0.097 * S(10.1 * lag - 0.74))
      const recoil = -0.53 * pulse * Math.exp(-(((t - 0.215 - 0.13 * v) / 0.184) ** 2))
      const flick = pulse * (0.37 * S(9.6 * lag - 1.85 * v - 2.43) + 0.153 * S(15.4 * lag - 2.1 * v + 0.8))
      const bend = idle + (catchWind * (0.24 + 0.76 * room) + recoil) * (0.77 + 0.38 * v) + flick * free
      const tip =
        0.059 * S(now * 1.17 - v * 3.3) +
        pulse * (0.29 * S(lag * 6.48 - v * 2.35) + 0.16 * S(11 * lag - 1.77 * v)) * free
      const twist =
        0.126 * S(now * 1.38 - 2.71 * v) +
        pulse * (0.59 * S(lag * 6.31 - 2.3 * v) + 0.32 * S(lag * 10.2 - 0.85 * v)) * free
      const dx = S(bend) * C(tip),
        dy = C(bend) * C(tip)
      if (j) {
        const prev = rows[j - 1]
        x += step * (dx + prev.dx) * 0.5
        y += step * (dy + prev.dy) * 0.5
        z += step * (S(tip) + S(prev.tip)) * 0.5
      }
      rows.push({ x, y, dx, dy, tip, twist, z })
      reach = max(reach, x)
    }
    const limit = reach > clearance ? clearance / reach : 1
    let Y = 0
    for (let j = 0; j <= spans; j++) {
      const r = rows[j]
      r.x *= limit
      r.dx *= limit
      r.dy = Math.sqrt(max(0.04, C(r.tip) ** 2 - r.dx * r.dx))
      if (j) Y += step * (rows[j - 1].dy + r.dy) * 0.5
      r.y = Y
      const q = 1 / (1 - r.z / 920),
        ca = r.dy / C(r.tip),
        sa = r.dx / C(r.tip)
      // Project the two edges after rolling the ribbon about its own spine.
      r.a = q * (ca * C(r.twist) - sa * S(r.tip) * S(r.twist))
      r.b = q * (-sa * C(r.twist) - ca * S(r.tip) * S(r.twist))
    }
    const shape = new Path2D()
    function edge(j, w, off = 0) {
      const r = rows[j]
      shape.lineTo(r.x + w * r.a + r.dx * off, r.y + w * r.b + r.dy * off)
    }
    edge(0, -15.65, -6.3)
    edge(0, 15.8, -6.1)
    for (let j = 0; j <= spans; j++) edge(j, 15.6 + 0.19 * S(j * 1.3), j === spans ? -1.6 : 0)
    edge(spans, 12.5, -0.55)
    edge(spans, 4, -1.0)
    edge(spans, -7, 0)
    for (let j = spans; j >= 0; j--) edge(j, -15.59 + 0.23 * S(j * 0.38), j === spans ? -0.84 : 0)
    shape.closePath()
    tailOutline = shape
    c.save()
    c.translate(0, 6.4)
    c.rotate(-rod)
    c.shadowBlur = 3.4
    c.shadowOffsetX = 0.72
    c.shadowOffsetY = 1
    c.shadowColor = '#231f1d4b'
    c.fillStyle = '#efece4'
    c.fill(shape)
    c.shadowColor = 'transparent'
    c.strokeStyle = '#615c5088'
    c.lineWidth = 0.58
    c.stroke(shape)
    c.clip(shape)
    for (let j = 0; j < spans; j++) {
      const r = rows[j],
        n = rows[j + 1],
        pad = j === 0 ? 6.4 : 0.68
      c.save()
      c.transform((r.a + n.a) / 2, (r.b + n.b) / 2, (n.x - r.x) / step, (n.y - r.y) / step, r.x, r.y)
      const height = step + pad + 0.66
      const grain = 130 / tailLength
      c.drawImage(
        tailPaper,
        0,
        4 * (2 + (j * step + 6.4 - pad) * grain),
        144,
        4 * height * grain,
        -18,
        -pad,
        36,
        height,
      )
      c.restore()
    }
    const shade = c.createLinearGradient(0, 0, 0, max(1, Y))
    for (let j = 0; j <= spans; j += 2) {
      const r = rows[j]
      const darkness = cl(0.045 + 0.17 * r.twist + 0.24 * r.tip + 0.13 * r.twist * r.twist)
      shade.addColorStop(cl(r.y / Y), 'rgba(54,49,42,' + darkness + ')')
    }
    c.fillStyle = shade
    c.fill(shape)
    c.font = '22.5px "YU Pond Brush", DFKai-SB, "Noto Serif TC",serif'
    c.textAlign = 'center'
    c.fillStyle = '#252521'
    ;[...'平安'].forEach((ch, i) => {
      const v = (tailLength * 0.5 + 2.2 + (i - 0.5) * 28 - 6.4) / step,
        j = Math.floor(v),
        r = rows[j],
        n = rows[j + 1]
      c.save()
      c.transform(r.a, r.b, r.dx, r.dy, mix(r.x, n.x, v - j), mix(r.y, n.y, v - j))
      c.fillText(ch, 0.41 * S(i * 4), 8.5)
      c.restore()
    })
    oval(0.27, 0, 2.5, 2.24, '#463e34')
    c.restore()
    cord(-0.29, -3, -0.23, 6.02, 1.44)
    cord(0.6, -3, 1.92, -0.6, 1.42)
  }

  const cliffFace = new Image()
  cliffFace.src = 'wind-cliff.webp'
  let summitFace
  function precipice() {
    if (summitFace) return summitFace
    const ctx = sheet(720, 1080)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(cliffFace, 0, 0, 720, 1080)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.fillStyle = gradient(ctx, 457, 0, 719, 0, ['white', '#ffffffc5', '#ffffff48', '#fff0'])
    ctx.fillRect(0, 0, 720, 1080)
    ctx.fillStyle = gradient(ctx, 1, 0, 58, 0, ['#fff0', '#ffffffb4', 'white'])
    ctx.fillRect(0, 0, 720, 1080)
    ctx.fillStyle = gradient(ctx, 0, 480, 0, 1076, ['white', '#ffffffd8', '#ffffff55', '#fff0'])
    ctx.fillRect(0, 0, 720, 1080)
    summitFace = ctx.canvas
    return summitFace
  }
  // All coordinates for the rope, pine and dragonfly share the same pivot.
  // The low bough crosses (417,463) in the 1536 × 1024 wash.
  const summitPine = new Image()
  summitPine.src = 'wind-pine.webp'
  let pineLayer
  function crown() {
    if (pineLayer) return pineLayer
    const ctx = sheet(1536, 1024)
    ctx.drawImage(summitPine, 0, 0)
    ctx.globalCompositeOperation = 'destination-in'
    // Blend the exposed roots into the lip of the summit.
    ctx.fillStyle = gradient(ctx, 1350, 0, 1534, 0, ['white', '#ffffffc5', '#fff0'])
    ctx.fillRect(0, 0, 1536, 1024)
    ctx.fillStyle = gradient(ctx, 0, 702, 0, 999, ['white', '#ffffff98', '#fff0'])
    ctx.fillRect(0, 0, 1536, 1024)
    pineLayer = ctx.canvas
    return pineLayer
  }
  // The wash is about twice the size it is shown. Reduce it once per canvas size
  // and print that copy each frame. At 1.5 × the printed size a plain bilinear
  // print keeps the needles as crisp as the mip-mapped original.
  let pinePrint,
    pineRes = 0
  function crownPrint(res) {
    res = min(1, res)
    if (pinePrint && abs(res - pineRes) < 1e-4) return pinePrint
    if (!pinePrint) pinePrint = sheet(1, 1)
    const a = pinePrint.canvas
    a.width = Math.ceil(1536 * res)
    a.height = Math.ceil(1024 * res)
    pinePrint.imageSmoothingQuality = 'high'
    pinePrint.drawImage(crown(), 0, 0, 1536 * res, 1024 * res)
    pineRes = res
    return pinePrint
  }
  function mountHeight() {
    return min(114, max(85, pageH * 0.115, pageW * 0.061))
  }
  function pineUnit() {
    return max((600 / pageH) * min(0.216, pageW * 0.00055), (W - bx()) / 724, bs() * 0.415)
  }
  function pineKnot() {
    const u = pineUnit() / bs()
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (let j = 0; j < 3; j++) {
      let x = j * 3 - 3
      cord(x - 1, -27 * u, x + 0.65, -3.5, 2.78)
      cord(x + 0.65, -3.5, 0, 1.8, 1.86)
    }
    for (let i = 0; i < 3; i++) cord(-3.3, -0.5 + i * 1.73, 3.1, -1.4 + i * 1.73, 2.34)
    cord(-1.8, 2.97, -4.6, 10, 1.39)
    c.restore()
  }
  // Approach by distance along the valley. Slow down before the feet reach the eye.
  function pineApproach(time) {
    const x = cl((time - 7.42) / 4.65)
    return 1 / (1 + 5.9 * (1 - x) ** 2.36)
  }
  function summitTrack(scale) {
    const d = (scale - 1 / 6.9) / (1 - 1 / 6.9)
    const narrow = ease((565 - W) / 293)
    const slide = d * (1.45 - 0.45 * d)
    const roll = S(P * d)
    return {
      x: mix(W * (0.537 - 0.116 * narrow), bx(), slide) - min(33, 0.06 * W) * roll,
      y: mix(225 + 22 * narrow, by(), slide) + 11 * roll,
      scale,
    }
  }
  function summit(scale, windTime, time = 13.42) {
    const { x, y } = summitTrack(scale)
    const show = ease((time - 7.42) / 1.36)
    const grain = pineUnit()
    const width = 1536 * grain * scale
    const base = y + 143 * grain * scale
    const rootX = x + 816 * grain * scale
    const stageAlpha = c.globalAlpha
    // Ridge behind the roots. It moves at a different depth than the outer bough.
    if (scale < 1) {
      const distance = 1 - ease((scale - 0.54) / 0.46)
      const ledge = width * (1.37 - 0.4 * scale)
      const drop = ledge * (1.77 + 0.28 * (1 - scale))
      c.save()
      c.globalAlpha = stageAlpha * show * distance * (0.67 + 0.27 * scale)
      c.imageSmoothingQuality = 'high'
      c.drawImage(precipice(), rootX - ledge * 0.483, base - drop * 0.088, ledge, drop)
      c.restore()
    }
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    c.translate(-bx(), -by())
    c.globalAlpha *= show
    c.imageSmoothingQuality = 'high'
    c.save()
    c.globalAlpha *= 0.79 + 0.12 * scale
    c.translate(bx(), by())
    c.scale(grain, grain)
    const gust = windTime > 0 ? ease(windTime / 0.19) * Math.exp(-windTime * 1.33) * S(windTime * 6.7) : 0
    c.rotate(reduced.matches ? 0 : 0.0021 * S(now * 1.37) + 0.009 * gust)
    const print = crownPrint((1.5 * grain * cv.width) / W).canvas
    if (scale === 1) c.imageSmoothingQuality = 'low'
    c.drawImage(print, -417, -479, print.width / pineRes, print.height / pineRes)
    c.restore()
    bell(windTime)
    c.restore()
    if (scale < 1) {
      const fog = show * (1 - ease((scale - 0.35) / 0.65))
      const w = max(231, width * 1.42)
      c.save()
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = stageAlpha * fog * (0.42 - i * 0.079)
        c.drawImage(
          clouds[(i + 1) % 4],
          rootX - w * (0.62 - 0.24 * i + 0.16 * S(time * 0.83 + i)),
          base + width * 0.34 + i * 57,
          w * 1.32,
          w * (0.29 + 0.1 * i),
        )
      }
      c.restore()
      mist(rootX, base + 0.83 * width, max(134, width), 0.48 * fog)
    }
  }

  function bell(t) {
    const strike = strikerAngle(t)
    c.save()
    c.translate(bx(), by())
    c.scale(bs(), bs())
    c.globalAlpha *= 0.92
    pineKnot()
    c.rotate(sway(t))
    c.imageSmoothingQuality = 'high'
    c.lineCap = 'round'
    // Bound linen cord passes through a cast eye above the shoulders.
    cord(0, 0, -0.48, 136, 2.32)
    cord(-0.48, 136, -3.1, 145.8, 1.82)
    cord(0.72, 136, 2.8, 146.2, 1.9)
    for (let i = 0; i < 4; i++) cord(-2.6, 131 + i * 1.75, 2.15, 130.14 + i * 1.75, 2.06)
    c.translate(0, 190)
    c.lineWidth = 3.72
    c.strokeStyle = gradient(c, -7, -43, 6, -37, ['#35352e', '#9f9a83', '#504f48', '#272926', '#635e51'])
    c.stroke(new Path2D('M-4 -35 C-6.9 -39 -6.2 -46 .1 -46.5 C5.7 -46.8 6.7 -39.5 4.2 -35'))
    cord(-0.5, -54, 0.1, -45.1, 2.15)
    c.drawImage(bellBody, -50, -40, 100, 80)
    c.translate(0, 26)
    c.rotate(strike)
    cord(0.2, 0, 0.6, 51, 1.68)
    const metal = gradient(c, -6, 6, 6, 10, ['#181918', '#6a685f', '#433d30', '#191b19', '#45443e'])
    c.fillStyle = metal
    c.fill(new Path2D('M-3.8 -1 Q-3.2 3 -5.5 6 C-7.8 12 -2.1 16 .2 16 C5.1 15 7.5 10 5.6 6 L3.7 -1 Z'))
    oval(-2.52, 7.9, 1.27, 2.2, '#eee8cb43')
    cord(-1.73, 17, 1.8, 16.61, 1.81)
    cord(-1.41, 19, 1.58, 18.34, 1.65)
    c.translate(0, 51)
    flutter(t, sway(t) + strike)
    c.restore()
  }
  const pappus = Array.from({ length: 128 }, (_, i) => {
    let az = 2.399963 * i,
      ring = (i + 0.5) / 128
    return {
      az,
      len: 44 + 4.4 * S(i * 31) + 4 * ring,
      base: 0.17 + 0.64 * ring + 0.09 * S(i * 12.5),
      phase: 6.28 * S(7 * i),
      weight: 0.74 + 0.24 * C(i * 18.1),
    }
  })
  function seed(x, y, size, a, t, id) {
    let main = id === 0,
      theta = t + id * 9.21,
      wind = 0.54 * S(theta * 2.33) + 0.35 * S(theta * 4.62 - 0.81) + 0.24 * C(theta * 1.15)
    let roll = a + 0.17 * wind,
      tilt = 0.25 + 0.35 * S(theta * 1.89 + 0.6) + 0.12 * S(theta * 3.13),
      cr = C(roll),
      sr = S(roll),
      ct = C(tilt),
      st = S(tilt)
    function view(X, Y, Z) {
      let h = Y * ct - Z * st,
        d = Z * ct + Y * st,
        k = 288 / (288 - d)
      return [k * (X * cr - h * sr), k * (X * sr + h * cr), d]
    }
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    let strands = [],
      spin = theta * 1.28 + 0.44 * S(theta * 1.41)
    for (let i = 0; i < 128; i += main ? 1 : 5) {
      let h = pappus[i],
        phi = h.az + spin,
        co = C(phi),
        sn = S(phi)
      let X = 0,
        Y = 0,
        Z = 0,
        parts = main ? 7 : 3,
        dl = h.len / parts,
        v = [[0, 0, 0]]
      let whiff =
        0.4 * S(theta * 5.7 - phi * 2) + 0.26 * S(3 * phi + theta * 3.2) + 0.18 * S(h.phase + theta * 8)
      for (let j = 1; j <= parts; j++) {
        let u = (j - 0.5) / parts,
          w =
            0.55 * S((theta - u * 0.15) * 2.33) +
            0.35 * S((theta - u * 0.15) * 4.62 - 0.81) +
            0.24 * C((theta - u * 0.15) * 1.15)
        let bend =
          h.base * (0.47 + 1.01 * u) +
          0.08 * C(u * 4 + theta + phi) +
          u * (0.36 * w * co + 0.23 * whiff) +
          0.052 * u * u * S(h.phase + 13 * theta - 5 * u)
        let dir = phi - 0.29 * u * w * sn + 0.081 * u * S(theta * 4 - 3 * u + h.phase)
        X += dl * C(bend) * C(dir)
        Y -= dl * S(bend)
        Z += dl * C(bend) * S(dir)
        v.push(view(X, Y, Z))
      }
      strands.push({ v, z: v[parts][2], h, i })
    }
    strands.sort((a, b) => a.z - b.z)
    let stem = false
    function fruit() {
      let lag = theta - 0.18,
        bow = 6 * S(lag * 3.13) + 3 * C(lag * 4.6),
        back = 8 * C(lag * 1.94),
        trail = 0.24 * S(lag * 1.95) + 0.08 * S(lag * 5)
      let A = view(bow * 0.06, 17, back * 0.3),
        B = view(bow * 0.66, 43, back),
        E = view(bow + 44 * trail, 64, back + 6 * S(theta * 2))
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(A[0], A[1], B[0], B[1], E[0], E[1])
      c.lineWidth = main ? 1.8 : 3.4
      c.strokeStyle = '#352d25a0'
      c.stroke()
      c.lineWidth = main ? 0.94 : 1.92
      c.strokeStyle = '#fffdf4'
      c.stroke()
      c.save()
      c.translate(E[0], E[1])
      c.rotate(Math.atan2(E[1] - B[1], E[0] - B[0]) - P / 2)
      c.fillStyle = gradient(c, -3, 0, 3, 0, ['#24221e', '#776b55', '#b7a587', '#5b5042', '#322f28'])
      c.fill(new Path2D('M0 -2 C-3 1 -4 11 -2 16 Q0 21 1.6 16 C4 10 2 1 0 -2'))
      if (main) {
        c.strokeStyle = '#221e1988'
        c.lineWidth = 0.51
        for (let j = -1; j < 2; j++) {
          c.beginPath()
          c.moveTo(0.42 * j, 0)
          c.quadraticCurveTo(3 * j, 10, j * 0.5, 17)
          c.stroke()
        }
      }
      c.restore()
      oval(0, 0, 2.1, 1.65, '#786f61')
    }
    for (let { v, z, h, i } of strands) {
      if (!stem && z > 0) {
        fruit()
        stem = true
      }
      let end = v.length - 1,
        p = v[end],
        q = v[end - 1],
        edge = cl((z + 36) / 75)
      c.beginPath()
      c.moveTo(0, 0)
      for (let j = 1; j <= end; j++) c.lineTo(v[j][0], v[j][1])
      if (main) {
        c.strokeStyle = 'rgba(47,45,41,' + (0.14 + 0.19 * edge) + ')'
        c.lineWidth = (0.66 + edge * 0.48) * h.weight
        c.stroke()
        c.strokeStyle = i % 6 === 0 ? '#5d554c92' : 'rgba(255,255,251,' + (0.51 + 0.45 * edge) + ')'
        c.lineWidth = (0.37 + 0.36 * edge) * h.weight
        c.stroke()
        if (i % 2 === 0) {
          c.strokeStyle = '#fffdf5bd'
          c.lineWidth = 0.41
          c.beginPath()
          for (let j = 3; j < end; j++) {
            let b = v[j],
              d = v[j - 1],
              dx = b[0] - d[0],
              dy = b[1] - d[1],
              L = Math.hypot(dx, dy) || 1
            let f = j % 2 ? 0.92 : -0.92
            c.moveTo(b[0], b[1])
            c.lineTo(b[0] + dx * 0.31 - (f * dy) / L, b[1] + dy * 0.31 + (f * dx) / L)
          }
          c.stroke()
        }
        c.beginPath()
        c.moveTo(q[0], q[1])
        c.lineTo(p[0], p[1])
        c.strokeStyle = i % 5 ? '#fffef1df' : '#46413999'
        c.lineWidth = 0.58
        c.stroke()
      } else {
        c.strokeStyle = i % 3 ? '#fffffff0' : '#514f4577'
        c.lineWidth = 1.92
        c.stroke()
      }
    }
    if (!stem) fruit()
    c.restore()
  }

  // Frame only the ridgeline and high valley, above the trail in the source.
  function vista(im, zoom, opacity, x = 0.5, y = 0.5) {
    const w = im.width - 2,
      h = Math.floor(im.height * 0.731) - 1
    const k = max(W / w, 600 / h) * zoom,
      dw = w * k,
      dh = h * k
    const left = min(0, max(W - dw, W / 2 - x * dw))
    const top = min(0, max(600 - dh, 300 - min(0.94, y * 1.22) * dh))
    c.save()
    c.globalAlpha = opacity
    c.drawImage(im, 1, 1, w, h, left, top, dw, dh)
    c.restore()
  }
  function mist(x, y, r, opacity) {
    c.save()
    c.translate(x, y)
    c.scale(r, r * 0.39)
    let m = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    m.addColorStop(0, '#f5f5f3')
    m.addColorStop(1, '#f5f5f300')
    c.globalAlpha = opacity
    c.fillStyle = m
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  // Sample only the reflecting water in the courtyard painting. The mast bases,
  // stairway and bank stay stationary, even during the last camera movement.
  const stream = sheet(980, 440)
  let river
  function prepareStream() {
    veilMask()
    const pixels = courtFlat.getContext('2d').getImageData(235, 1004, 980, 440).data
    const base = new Uint8Array(980 * 440),
      mask = new Uint8Array(base.length)
    const frame = stream.createImageData(980, 440)
    for (let y = 0, k = 0; y < 440; y++) {
      const shore = ease((y - 7) / 10),
        foot = 51 + 23 * Math.sqrt(cl(y / 69))
      for (let x = 0; x < 980; x++, k++) {
        const a = pixels[4 * k + 3] / 255
        base[k] = mix(237, pixels[4 * k] * 0.26 + pixels[4 * k + 1] * 0.64 + pixels[4 * k + 2] * 0.1, a)
        const edge = ease(min(x, 979 - x) / 75) * ease((438 - y) / 49)
        const dist = min(abs(x - 205), abs(x - 772)) - foot
        const open = shore * max(ease((y - 77) / 7), ease((dist - 1) / 8))
        frame.data[k * 4 + 3] = Math.round(255 * edge * open)
        mask[k] = Math.round(255 * open)
      }
    }
    river = { base, mask, frame, last: -1, rows: 0 }
  }
  function current(cx, top, size, alpha = 1) {
    if (reduced.matches || alpha <= 0 || !river) return
    const startY = top + size * (769 / 980)
    const width = (size * 1.48 * 980) / 1450
    // Crop in the current camera's coordinates, including the zoom at takeoff.
    const view = c.getTransform()
    const unit = 980 / width,
      origin = cx - width / 2
    const left = max(0, 16 * Math.floor(((-view.e / view.a - origin) * unit - 3) / 16))
    const right = min(992, 16 * Math.ceil((((cv.width - view.e) / view.a - origin) * unit + 3) / 16))
    const bottom = (cv.height - view.f) / view.d
    const height = min(438, 2 * Math.ceil(((bottom - startY) * unit) / 2) + 4)
    if (height < 1 || left >= right) return
    const { base, mask, frame } = river,
      out = frame.data
    // Keep the wave phases running when a fortune is chosen. Evaluate the
    // waves on a coarse horizontal grid, then interpolate to full resolution.
    if (now - river.last > 1 / 36 || height > river.rows || left < river.left || right > river.right) {
      river.left = left
      river.right = right
      river.last = now
      river.rows = height
      const t = now,
        lift = stage === 2 ? 9 : 0
      for (let y = 8; y < height; y++) {
        const depth = 1 + 0.003 * y,
          scale = 1 - 1 / depth
        const range = 335 * scale,
          amt = 0.53 + 0.62 * scale
        const swell = range * 0.36 - 2.24 * t,
          cross = range * 0.62 + 2.91 * t
        let px = 0,
          py = 0,
          light = 0
        for (let j = left; j <= right; j += 16) {
          const flow = 1.75 * S(0.024 * j + 0.019 * y - 0.65 * t) + 0.72 * S(0.047 * j + 0.1 * y - 1.19 * t)
          const a = swell + 0.018 * j + flow,
            b = cross - 0.036 * j - 0.62 * flow
          const r = range * 1.23 - 0.014 * j - 4.12 * t + 1.7 * flow
          const line = S(a),
            other = S(b),
            ripple = S(r)
          const crest = cl(0.56 * line + 0.27 * other + 0.22 * ripple)
          const shimmer = 0.59 + 0.41 * C(0.051 * j + range * 0.074 - t * 0.63)
          const illumination =
            (12 * line - 8 * other + 7 * ripple + 63 * crest ** 4 * shimmer) * amt +
            7 * S(0.009 * j + 0.016 * y - 0.52 * t)
          let dx = amt * (3.98 * C(a) + 2.46 * other + 0.95 * ripple + 1.62 * flow)
          let dy = amt * (1.52 * line + 1.19 * C(b) + 0.52 * ripple + 0.61 * flow)
          // Let the two floating maple leaves drift with the long wave.
          if (y > 92 && y < 201 && j > 399 && j < 665) {
            const d = min(
              ((j - 585) / 59) ** 2 + ((y - 127) / 31) ** 2,
              ((j - 478) / 61) ** 2 + ((y - 160) / 33) ** 2,
            )
            const leaf = 1 - ease((d - 0.19) / 0.8)
            dx = mix(dx, 8.3 * S(t * 0.65 + 0.012 * j) + 2 * C(0.81 * t), leaf)
            dy = mix(dy, 2.6 * C(t * 1.1 + 0.017 * j), leaf)
          }
          if (j > left) {
            for (let x = j - 16, k = y * 980 + x; x < min(j, 980); x++, k++) {
              if (!mask[k]) continue
              const u = (x - j + 16) * 0.0625,
                falloff = mask[k] / 255
              const sx = max(0, min(978.99, x + falloff * mix(px, dx, u)))
              const sy = max(7, min(438.99, y + falloff * mix(py, dy, u)))
              const ix = sx | 0,
                iy = sy | 0,
                m = iy * 980 + ix
              const l = mix(
                mix(base[m], base[m + 1], sx - ix),
                mix(base[m + 980], base[m + 981], sx - ix),
                sy - iy,
              )
              const v = lift + l + mix(light, illumination, u) * falloff
              out[4 * k] = out[4 * k + 1] = out[4 * k + 2] = v
            }
          }
          px = dx
          py = dy
          light = illumination
        }
      }
      stream.putImageData(frame, 0, 0, left, 0, min(980, right) - left, height)
    }
    c.save()
    c.globalAlpha *= alpha
    c.translate(cx - width / 2, startY)
    c.scale(width / 980, width / 980)
    const drawn = min(980, right) - left
    c.drawImage(stream.canvas, left, 0, drawn, height, left, 0, drawn, height)
    // Small rings spread into the current below the steps, in perspective.
    const opacity = c.globalAlpha
    for (let i = 0; i < 3; i++) {
      const cycle = now / (4.9 + i * 0.88) + i * 0.41
      const u = cycle - Math.floor(cycle)
      const x = 490 + 151 * S(4.71 * i + 1.94 * Math.floor(cycle) + 0.96) + 13 * u
      const y = 32 + 15 * i + 7 * C(2.47 * Math.floor(cycle) + i)
      if (y > height + 10) continue
      for (let n = 0; n < 2; n++) {
        const v = u - 0.073 * n
        if (v <= 0 || v >= 0.82) continue
        const rx = 4 + 101 * (1 - (1 - v) ** 2)
        c.globalAlpha = opacity * (0.32 - 0.09 * n) * ease(v / 0.09) * (1 - ease((v - 0.14) / 0.68))
        c.lineWidth = 1.26 - 0.54 * v
        c.beginPath()
        c.ellipse(x, y, rx, rx * 0.139, -0.015, 0.08, 2 * P - 0.16)
        c.strokeStyle = '#fdfdfb'
        c.stroke()
        c.beginPath()
        c.ellipse(x, y + 1.8, rx, rx * 0.139, -0.015, 0.27, 2.94)
        c.strokeStyle = '#4f5452'
        c.stroke()
      }
    }
    c.restore()
  }

  // Mist beyond the timber frame drifts across the stairs. A nearer layer
  // catches the reflected light at the waterline, in front of the stone feet.
  const lowMist = sheet(735, 256)
  const mistDepth = sheet(735, 256)
  function veilMask() {
    const m = mistDepth
    m.save()
    m.scale(0.5, 0.5)
    m.translate(245, -382)
    m.filter = 'blur(5px)'
    m.fillStyle = '#fff'
    m.fillRect(-266, 408, 443, 448)
    m.fillRect(244, 618, 491, 168)
    m.fillRect(800, 408, 442, 448)
    m.restore()
  }
  function vapor(cx, top, size, visibility = 1) {
    if (visibility <= 0.001 || !clouds.length) return
    const t = reduced.matches ? 0 : now
    // Separate the slow drift over the steps from the fine rising wisps.
    // These clocks do not affect the current or the incoming camera.
    const driftTime = t * 0.16,
      poolTime = t * 0.2,
      liftTime = t * 0.38
    c.save()
    const alpha = c.globalAlpha * visibility
    c.translate(cx - size / 2, top)
    c.scale(size / 980, size / 980)
    function wisp(i, x, y, width, height, a, m = c) {
      m.globalAlpha = (m === c ? alpha : 1) * a
      m.drawImage(clouds[i % 4], x - width * 0.5, y - height * 0.5, width, height)
    }
    // Keep the lintel and the two posts solid through the haze.
    const m = lowMist
    m.clearRect(0, 0, 735, 256)
    m.save()
    m.scale(0.5, 0.5)
    m.translate(245, -382)
    for (let i = 0; i < 10; i++) {
      const phase = (driftTime / (12 + 3.6 * S(i * 31)) + i * 0.618) % 1
      const drift = i % 2 === 0 ? 1 : -1
      const x = 490 + drift * (phase - 0.5) * 1520
      const y = 751 - 105 * phase + 32 * S(i * 4.23 + driftTime * 0.35)
      wisp(
        i,
        x,
        y,
        635 + 145 * C(i * 3.6),
        144 + 53 * S(i * 8),
        (0.37 + 0.15 * C(i * 1.63)) * S(phase * P) ** 2,
        m,
      )
    }
    m.restore()
    m.save()
    m.globalCompositeOperation = 'destination-in'
    m.drawImage(mistDepth.canvas, 0, 0)
    m.restore()
    c.globalAlpha = alpha
    c.drawImage(m.canvas, -245, 382, 1470, 512)
    for (let side = 0; side < 2; side++) {
      const sign = side ? -1 : 1
      const bank = side * 980
      wisp(
        1 + side,
        bank + sign * (56 + 78 * S(t * 0.19 + side)),
        565 + 35 * C(t * 0.29 + side),
        437,
        269,
        0.53,
      )
      wisp(
        2 + side,
        bank + sign * (147 + 64 * C(liftTime * 0.27 + side)),
        729 + 31 * S(liftTime * 0.44 + side),
        582,
        126,
        0.49,
      )
      wisp(side, bank + sign * (135 + 100 * S(t * 0.26)), 219 + 32 * S(t * 0.17 + side), 680, 156, 0.33)
    }
    for (let i = 0; i < 7; i++) {
      const u = (poolTime / (10.9 + 1.34 * i) + i * 0.411) % 1
      const x = -269 + 1540 * u
      const y = 795 + 27 * S(i * 73 + poolTime * 0.58) - 39 * u
      wisp(i + 1, x, y, 519 + 145 * S(i * 42), 88 + 39 * C(i * 4.69), (0.37 + 0.19 * S(i * 8.7)) * S(P * u))
    }
    // Lighter, short-lived wisps rise independently above the water.
    for (let i = 0; i < 9; i++) {
      const v = (liftTime / (5.3 + 0.27 * i) + i * 0.78) % 1
      const x = 82 + ((i * 277) % 764) + 112 * v + 24 * S(3.6 * v + i)
      wisp(i + 1, x, 808 - 119 * v + 12 * S(i * 6.7), 211 + 170 * v, 48 + 108 * v, 0.34 * S(v * P) ** 2)
    }
    c.restore()
  }

  // Adapt the site's 留白帖 paper figure (stretch/index.html)
  // to the small, noninteractive figure standing on the temple landing.
  const gateDoll = (() => {
    var LEN = { torso: 43, head: 24, ua: 25, fa: 23, th: 33.5, sh: 33.5, ft: 11 }
    function P(p, a, l) {
      a = (a * Math.PI) / 180
      return [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l]
    }
    var NECK = 5
    function solve(q) {
      var j = {},
        r = (q.t * Math.PI) / 180,
        d = [Math.sin(r), Math.cos(r)],
        n = [-d[1], d[0]]
      j.hip = q.hip
      j.sh = P(q.hip, q.t, LEN.torso)
      j.shL = [j.sh[0] - n[0] * q.w, j.sh[1] - n[1] * q.w]
      j.shR = [j.sh[0] + n[0] * q.w, j.sh[1] + n[1] * q.w]
      j.hipL = [q.hip[0] - q.hw, q.hip[1]]
      j.hipR = [q.hip[0] + q.hw, q.hip[1]]
      j.neck = P(j.sh, q.h, 9)
      j.head = P(j.sh, q.h, 14.5 + NECK + Math.max(15.5, 2 * q.w + 8) / 2) // always a neck's length clear of the shoulders
      j.mid = [(j.hip[0] + j.sh[0]) / 2 + n[0] * q.bend, (j.hip[1] + j.sh[1]) / 2 + n[1] * q.bend]
      j.elL = P(j.shL, q.aL[0], LEN.ua)
      j.haL = P(j.elL, q.aL[1], LEN.fa)
      j.elR = P(j.shR, q.aR[0], LEN.ua)
      j.haR = P(j.elR, q.aR[1], LEN.fa)
      j.knL = P(j.hipL, q.lL[0], LEN.th)
      j.anL = P(j.knL, q.lL[1], LEN.sh)
      j.toL = P(j.anL, q.lL[2], LEN.ft)
      j.knR = P(j.hipR, q.lR[0], LEN.th)
      j.anR = P(j.knR, q.lR[1], LEN.sh)
      j.toR = P(j.anR, q.lR[2], LEN.ft)
      return j
    }
    const body = sheet(432, 420)
    // Keep the opening move independent from the one-a-day fortune.
    const moves = ['side', 'sky', 'lunge', 'quad', 'hinge', 'open']
    const memoryKey = 'yu.wing.stretches.v1'
    let memory = { recent: [], last: '' },
      visit = -1,
      index = -1,
      previous = -1,
      side = 1
    let move,
      queue = []
    function remember() {
      memory.last = move
      try {
        localStorage.setItem(memoryKey, JSON.stringify(memory))
      } catch {}
    }
    function startVisit() {
      try {
        const saved = JSON.parse(localStorage.getItem(memoryKey))
        if (Array.isArray(saved?.recent))
          memory = { recent: saved.recent.filter((m) => moves.includes(m)).slice(-6), last: saved.last }
      } catch {}
      const opening = memory.recent[memory.recent.length - 1]
      if (memory.recent.length === moves.length) memory.recent = []
      const options = moves.filter((m) => m !== memory.last && m !== opening)
      // Shuffle the opening poses in groups and avoid the last visible stretch.
      let pool = options.filter((m) => !memory.recent.includes(m))
      if (!pool.length) pool = options
      move = pool[Math.floor(rand() * pool.length)]
      memory.recent = memory.recent
        .filter((m) => m !== move)
        .concat(move)
        .slice(-6)
      queue = moves.filter((m) => m !== move)
      side = rand() < 0.5 ? -1 : 1
      previous = -1
      index = 0
      visit = launch
      remember()
    }
    function nextMove() {
      if (!queue.length) queue = moves.slice()
      const pool = queue.filter((m) => m !== move)
      move = pool[Math.floor(rand() * pool.length)]
      queue.splice(queue.indexOf(move), 1)
      side = -side
      remember()
    }
    // Solve both knee angles from the ankle so the planted foot stays on the step.
    function leg(dx, dy, turn, toe) {
      const aim = (Math.atan2(dx, dy) * 180) / Math.PI
      const arc = (Math.acos(cl(Math.hypot(dx, dy) / (LEN.th + LEN.sh))) * turn * 180) / Math.PI
      return [aim + arc, aim - arc, toe]
    }
    const cycle = 6.8
    function draw(age) {
      const beat = age % cycle
      function sweep(start, full, release, end) {
        return ease((beat - start) / (full - start)) * (1 - ease((beat - release) / (end - release)))
      }
      const lift = sweep(0.16, 2.28, 4.58, 6.58)
      const reach = sweep(1.21, 2.96, 4.18, 5.78)
      const breathe = S((beat * 2 * Math.PI) / cycle)
      const bend = reach * (1 + 0.025 * breathe)
      const q = {
        hip: [100, 119],
        w: 15,
        hw: 8,
        t: 180,
        h: 180 - 1.2 * breathe,
        bend: 0,
        aL: [-18, -10],
        aR: [18, 10],
        lL: [-7, -7, -75],
        lR: [7, 7, 75],
      }
      switch (move) {
        case 'side': {
          q.t -= 27 * bend
          q.h -= 33 * bend
          q.bend = -6 * reach
          const upper = -18 - 137 * lift - 38 * reach
          q.aL = [upper, upper + 8 - 17 * reach + 12 * S(lift * Math.PI)]
          q.aR = [18 - 15 * reach, 10 - 4 * reach]
          break
        }
        case 'sky': {
          const upper = 18 + 125 * lift + 13 * bend
          const hand = 10 + 126 * lift + 32 * bend - 13 * S(Math.PI * lift)
          q.aL = [-upper, -hand]
          q.aR = [upper, hand]
          q.h += 6 * reach
          break
        }
        case 'lunge': {
          const step = sweep(0.16, 1.76, 5.07, 6.59)
          const shift = 33 * reach
          const height = Math.sqrt(67 ** 2 - (8.16 + shift) ** 2)
          q.hip = [100 + shift, 185.5 - height]
          q.lL = leg(-8.16 - shift, height, 0, -75)
          q.lR = leg(8.16 + 44 * step - shift, height - 8 * S(Math.PI * step), 1, 75)
          q.aL = [-18 - 71 * lift, -10 - 81 * lift]
          q.aR = [18 + 71 * lift, 10 + 81 * lift]
          q.h -= 10 * reach
          break
        }
        case 'quad': {
          const balance = sweep(0.05, 1.48, 5.22, 6.74)
          const heel = sweep(0.94, 2.84, 4.32, 5.91)
          const d = 8.16 * (1 - balance)
          q.hip = [100 + 8.16 * balance, 185.5 - Math.sqrt(67 ** 2 - d * d)]
          q.lR = leg(d, 185.5 - q.hip[1], 0, 75)
          q.lL = [-7 - 7 * heel, -7 - 148 * heel, -75 - 85 * heel]
          q.aL = [-18 - 18 * heel, -10 - 15 * heel]
          q.aR = [18 + 78 * lift, 10 + 96 * lift]
          q.w -= 5 * balance
          q.t -= 9 * bend
          q.h -= 6 * bend
          break
        }
        case 'hinge': {
          const step = sweep(0.12, 1.53, 5.22, 6.58)
          const dx = 8.16 + 19 * step + 5 * reach
          const dy = Math.sqrt(67 ** 2 - dx * dx)
          q.hip = [100 - 5 * reach, 185.5 - dy]
          q.w -= 6 * step
          q.t -= 57 * bend
          q.h -= 60 * bend
          q.lL = leg(-8.16 + 5 * reach, dy, 1, -75)
          q.lR = leg(dx, dy - 5 * S(step * Math.PI), 1, 75 + 52 * step)
          q.aL = [-18 + 6 * reach, -10 - 21 * reach]
          q.aR = [18 - 22 * reach, 10 - 28 * reach]
          break
        }
        case 'open': {
          const upper = 18 + 68 * lift + 3 * breathe * lift
          const hand = 10 + 79 * lift + 85 * reach
          q.aL = [-upper, -hand]
          q.aR = [upper, hand]
          q.h += 11 * bend
          break
        }
      }
      const j = solve(q)
      // Use the same facets at the distant doorway, keeping the six stretches.
      body.clearRect(0, 0, 432, 420)
      body.save()
      body.translate(216, 246)
      body.scale(5.46 * side, 5.46)
      for (const [key, [x, y]] of Object.entries(j)) {
        const z = (key.endsWith('L') ? 1 : key.endsWith('R') ? -1 : 0) * (1.7 + 0.48 * breathe)
        j[key] = [(x - 100) / 2.73, (y - 119) / 2.73, z]
      }
      foldedDoll(body, j, 0.18 + 0.1 * breathe, 0.17)
      body.restore()
    }
    return function pilgrim(cx, top, size, visibility = 1) {
      if (visibility <= 0.001 || size < 100) return
      if (launch !== visit) startVisit()
      const age = reduced.matches ? 3.43 : max(0, (clock - launch) / 1000 - 13.24)
      if (Math.floor(age / cycle) !== index) {
        index = Math.floor(age / cycle)
        nextMove()
      }
      if (age !== previous) {
        draw(age)
        previous = age
      }
      c.save()
      c.globalAlpha *= visibility
      c.translate(cx + 0.082 * size, top + 0.246 * size)
      c.scale(size / 980, size / 980)
      c.imageSmoothingQuality = 'high'
      const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      shade.addColorStop(0, '#181b19a6')
      shade.addColorStop(1, '#1d211d00')
      oval(0.9, 0.25, 7.8, 1.05, '#2224')
      c.save()
      c.scale(8.9, 1.7)
      c.fillStyle = shade
      c.fillRect(-1, -1, 2, 2)
      c.restore()
      c.globalAlpha *= 0.93
      const f = 0.155
      c.drawImage(body.canvas, -108 * f, -196 * f, 216 * f, 210 * f)
      c.restore()
    }
  })()

  // Wind reaches the distant cedars first. Work in the original courtyard
  // painting's coordinates so roots stay fixed as the camera comes to rest.
  const cedars = [],
    sprays = [],
    mapleTwigs = [],
    mapleLeaves = []
  let treeLine
  // Build needle clusters once, then flex the crowns as two connected sections.
  // Reuse a single atlas so mobile browsers never need a canvas per tree.
  let groveAtlas
  function cacheCrowns() {
    const cellW = 110,
      cellH = 178
    const m = sheet(cellW * 10, cellH * Math.ceil(cedars.length / 10))
    groveAtlas = m.canvas
    cedars.forEach((tree, i) => {
      const { h, tilt, ink, arms } = tree
      const sx = (i % 10) * cellW,
        sy = Math.floor(i / 10) * cellH
      tree.sx = sx
      tree.sy = sy
      m.save()
      m.beginPath()
      m.rect(sx + 1, sy + 1, cellW - 2, cellH - 2)
      m.clip()
      m.translate(sx + 55, sy + 173)
      m.scale(164 / h, 164 / h)
      m.globalAlpha = ink * 0.62
      m.lineCap = 'round'
      m.strokeStyle = '#393f36'
      m.lineWidth = max(0.55, h * 0.012)
      m.beginPath()
      m.moveTo(0, -h * 0.28)
      m.lineTo(0, -h)
      m.stroke()
      for (const { u, spread, side, dy, shadow, tuft } of arms) {
        const a = spread * h
        m.save()
        m.globalAlpha = ink * shadow
        m.translate(0, -h * u)
        m.scale(side, 1)
        m.rotate(dy - 0.71 * u)
        m.drawImage(sprays[tuft], -a * 0.055, -a * 0.47, a * 1.12, a * 1.27)
        m.restore()
      }
      m.restore()
      tree.arms = null
    })
    sprays.length = 0
  }

  function initGrove() {
    if (cedars.length) return
    let n = 9287
    const r = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
    // Whorls of uneven dry-brush needles, in a few densities for atmospheric depth.
    for (let j = 0; j < 10; j++) {
      const m = sheet(120, 86)
      m.translate(6, 47)
      m.lineCap = 'round'
      m.lineWidth = 3
      m.strokeStyle = '#343733c4'
      m.beginPath()
      m.moveTo(0, 0)
      m.quadraticCurveTo(40, 13, 103, -4)
      m.stroke()
      for (let k = 0; k < 18; k++) {
        const x = 7 + 92 * r(),
          y = 9 * S(x * 0.035) - 3
        const h = (7 + 18 * r()) * (1 - x * 0.005)
        const v = y - h * 0.85 + r() * 7
        m.fillStyle = '#50554b36'
        m.beginPath()
        m.ellipse(x, v + 8, 9 + r() * 7, h * 0.65, -0.28, 0, 2 * P)
        m.fill()
        for (let a = 0; a < 21; a++) {
          const xx = x + 17 * r() - 8,
            yy = v + h * (r() - 0.3)
          m.lineWidth = 1.2 + 2.9 * r()
          m.strokeStyle = 'rgba(38,46,37,' + (0.2 + 0.5 * r()) + ')'
          m.beginPath()
          m.moveTo(xx, yy + 4)
          m.lineTo(xx + 10 * r() - 4, yy - 11 * r())
          m.stroke()
        }
      }
      sprays.push(m.canvas)
    }
    for (let k = 0; k < 5; k++) {
      const m = sheet(80, 82)
      m.translate(40, 15)
      m.strokeStyle = '#302e2377'
      m.lineWidth = 1.8
      m.beginPath()
      m.moveTo(0, -14)
      m.lineTo(0, 5)
      m.stroke()
      for (let j = -3; j <= 3; j++) {
        m.save()
        m.rotate(j * 0.51 + (r() - 0.5) * 0.2)
        const l = (55 - Math.abs(j) * 10) * (0.89 + r() * 0.2)
        m.fillStyle = gradient(m, -4, 0, 6, 0, ['#414539d2', '#171b17ef', '#5e6356be'])
        m.beginPath()
        m.moveTo(0, 0)
        m.quadraticCurveTo(-9, l * 0.42, -4.1, l * 0.58)
        m.lineTo(-5.2, l * 0.53)
        m.quadraticCurveTo(-2.2, l * 0.79, 1.5, l)
        m.quadraticCurveTo(2.4, l * 0.72, 5.7, l * 0.46)
        m.lineTo(4.6, l * 0.5)
        m.quadraticCurveTo(7.4, l * 0.35, 0, 0)
        m.fill()
        m.restore()
      }
      mapleLeaves.push(m.canvas)
    }
    // Negative space along the tiled roofs. No strokes may bleed onto the hall.
    treeLine = new Path2D(
      'M-15 -38 H625 L621 111 L579 103 L577 86 Q513 103 444 8 Q387 95 294 71 L287 114 L313 151 L318 194 L295 206 L259 188 L255 168 L204 141 L157 111 L119 131 L106 173 L109 214 L5 182 Z M562 192 L566 139 L615 122 L669 114 L721 118 L719 166 L670 187 L668 157 L615 142 L584 184 Z',
    )
    function copse(x, y, count, step, h, ink) {
      for (let j = 0; j < count; j++) {
        const x0 = x + j * step + (r() - 0.5) * step * 0.94
        const height = h * (0.54 + 0.55 * r()),
          base = y + 5 * r()
        const arms = []
        for (let u = 0.24; u < 1; u += 0.018 + r() * 0.032) {
          const side = arms.length % 2 ? -1 : 1
          arms.push({
            u,
            side,
            spread: (0.046 + 0.18 * (1 - u)) * (0.65 + r() * 0.83),
            dy: 0.21 + r() * 0.44,
            shadow: (0.54 + r() * 0.45) * ease((u - 0.23) * 3),
            tuft: Math.floor(r() * 10),
          })
        }
        cedars.push({
          x: x0,
          y: base,
          h: height,
          tilt: (r() - 0.5) * 0.105,
          phase: r() * 6,
          ink: ink * (0.65 + 0.42 * r()),
          arms,
        })
      }
    }
    copse(274, 91, 9, 12, 76, 0.2)
    copse(480, 104, 11, 12, 62, 0.21)
    copse(129, 124, 8, 17, 107, 0.19)
    copse(575, 175, 8, 15, 70, 0.18)
    copse(98, 169, 7, 15, 101, 0.3)
    copse(214, 180, 8, 13, 94, 0.3)
    copse(316, 91, 5, 13, 59, 0.33)
    copse(516, 113, 6, 14, 64, 0.29)
    copse(572, 192, 5, 16, 52, 0.28)
    copse(251, 212, 5, 12, 57, 0.26)
    cacheCrowns()
    // Small flexible extensions anchored inside the painted branches. Every
    // leaf has its own pitch and drag, but adjacent twigs share the same gust.
    function twig(x, y, dx, dy, width, ink) {
      const leaves = []
      for (let i = 0; i < 8; i++) {
        const u = 0.16 + 0.114 * i + 0.078 * r()
        leaves.push({
          u,
          size: width * (0.51 + 0.71 * r()),
          turn: (i % 2 ? 1 : -1) * (0.2 + r() * 0.98),
          phase: r() * 6,
          pitch: (r() - 0.5) * 1.45,
          leaf: Math.floor(r() * 5),
        })
      }
      mapleTwigs.push({ x, y, dx, dy, ink, phase: r() * 6, leaves })
    }
    twig(160, 67, 77, 54, 17, 0.69)
    twig(201, 78, 48, 7, 14, 0.61)
    twig(248, 105, 39, 22, 12, 0.5)
    twig(29, 217, 56, 56, 15, 0.77)
    twig(63, 283, 43, 52, 16, 0.6)
    twig(81, 315, 53, 30, 13, 0.52)
    twig(738, 146, -47, 57, 17, 0.65)
    twig(704, 158, -65, 26, 14, 0.69)
    twig(773, 333, -43, 48, 15, 0.72)
    twig(721, 383, -51, 42, 13, 0.76)
  }
  function breezeTrees(cx, top, span, opacity = 1) {
    if (opacity <= 0 || !cedars.length) return
    const t = reduced.matches ? 0 : now
    const scale = (span * 1.48) / 1450
    c.save()
    c.translate(cx - (725 - 235 - 1) * scale, top + span * 0.5 - (725 - 235 - 1) * scale)
    c.scale((scale * 980) / 786, (scale * 980) / 786)
    const strength = opacity * c.globalAlpha
    // Skip entire crowns that fall outside the current crop on tall or wide screens.
    const bounds = c.getTransform()
    const left = -bounds.e / bounds.a,
      right = left + cv.width / bounds.a,
      high = -bounds.f / bounds.d

    const gust = (x, z) => {
      const time = t - x * 0.0023 + z
      const pulse = 0.75 + 0.25 * S(0.89 * time + 0.51 * S(0.58 * time))
      return pulse * (0.75 * S(time * 1.31) + 0.29 * S(2.16 * time + 0.82) + 0.12 * S(3.6 * time + 0.26))
    }
    c.save()
    c.clip(treeLine)
    c.lineCap = 'round'
    c.strokeStyle = '#393f36'
    for (const tree of cedars) {
      const { x, y, h, tilt, phase, ink } = tree
      if (y + 12 < high || x + h * 0.5 < left || x - h * 0.5 > right) continue
      const wind = gust(x, 0.008 * h) * 0.101 + 0.019 * S(2.1 * t + phase)
      const bend = wind * h
      const join = 0.5
      // Both segments meet at the same point. The tip moves farther than the trunk.
      const offset = bend * join * join
      const { sx, sy } = tree
      c.globalAlpha = strength
      c.save()
      c.translate(x, y)
      c.transform(1, 0, -tilt - wind * join, 1, 0, 0)
      const pixel = h / 164
      c.drawImage(groveAtlas, sx, sy + 91, 110, 82, -55 * pixel, -82 * pixel, 110 * pixel, 82 * pixel)
      c.restore()
      c.save()
      c.translate(x + tilt * h * join + offset, y - h * join)
      c.transform(1, 0, -tilt - 1.5 * wind - 0.012 * S(2.14 * t + phase), 1, 0, 0)
      c.drawImage(groveAtlas, sx, sy, 110, 91, -55 * pixel, -91 * pixel, 110 * pixel, 91 * pixel + 0.25)
      c.restore()
    }
    c.restore()
    c.lineCap = 'round'
    for (const twig of mapleTwigs) {
      const { x, y, dx, dy, ink, phase } = twig
      if (y + dy + 36 < high || Math.max(x, x + dx) + 24 < left || Math.min(x, x + dx) - 24 > right) continue
      const side = Math.sign(dx)
      const wind = gust(x, -0.31)
      const swing = 0.145 * wind + 0.023 * S(t * 2.3 + phase)
      const endX = dx * C(swing) - dy * S(swing)
      const endY = dy * C(swing) + dx * S(swing)
      c.save()
      c.translate(x, y)
      c.globalAlpha = strength * ink * 0.79
      c.lineWidth = 1.05
      c.strokeStyle = '#37352c'
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(0.56 * dx, 0.29 * dy, endX, endY)
      c.stroke()
      for (const leaf of twig.leaves) {
        const { u, turn, size } = leaf
        const lag = t * 2.77 - u * 1.53 + leaf.phase
        const a = u * (1 - u)
        c.save()
        c.translate(a * 1.12 * dx + u * u * endX, a * 0.58 * dy + u * u * endY)
        const reach = turn * size * 0.44
        c.lineWidth = 0.62
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(-side * reach, reach * 0.72)
        c.stroke()
        c.translate(-side * reach, reach * 0.72)
        const tilt = 0.24 * S(lag) + 0.34 * wind + 0.09 * S(t * 4.28 + phase)
        c.rotate(side * (turn - 0.43) + tilt)
        const w = size * C(leaf.pitch + 0.45 * S(lag * 0.84) + 0.19 * wind)
        c.globalAlpha = strength * ink * (0.84 + 0.12 * C(lag))
        c.drawImage(mapleLeaves[leaf.leaf], -0.5 * w, 0, w, size * 1.12)
        c.restore()
      }
      c.restore()
    }
    c.restore()
  }

  // Count actual courtyard arrivals independently of the once-a-day draw.
  const visitsKey = 'yu.wing.temple.v1'
  let visits = null,
    roofStart = null
  // Count completed arrivals. The approach can preview the light of a return
  // visit, but backing out of the valley never consumes the third visit.
  function todayVisits(day) {
    let value = visits?.day === day ? visits.count : 0
    for (const key of ['localStorage', 'sessionStorage']) {
      try {
        const old = JSON.parse(window[key].getItem(visitsKey))
        if (old?.day === day && Number.isSafeInteger(old.count)) value = max(value, old.count)
      } catch {}
    }
    return value
  }
  // Keep storage monotone across tabs. Only the scene number wraps.
  const sceneFor = (count) => 1 + (count % 5)
  let scene = 1,
    sceneDay = -1,
    lightFrom = 0,
    lampWash,
    lampShade
  function selectScene(day, next) {
    sceneDay = day
    scene = next
    roofStart = null
    bathStart = null
  }
  function templeArrival() {
    // Start the warm light only when the valley's monochrome filter lifts.
    lightFrom = clock
    const day = taipeiDay(),
      trip = launch
    const count = () => {
      const value = todayVisits(day)
      visits = { day, count: value + 1 }
      for (const key of ['localStorage', 'sessionStorage']) {
        try {
          window[key].setItem(visitsKey, JSON.stringify(visits))
          break
        } catch {}
      }
      if (stage !== 2 || launch !== trip) return
      // A different tab may have arrived while this one was flying.
      selectScene(day, sceneFor(value))
      if (scene === 3) roofStart = clock
      if (scene === 4) bathStart = clock
      if (scene === 5) loadMemory()
    }
    if (navigator.locks?.request) navigator.locks.request(visitsKey, count).catch(count)
    else count()
  }
  function lanterns(cx, top, size) {
    if (scene === 1 || sceneDay !== taipeiDay()) return
    const rise = reduced.matches ? 1 : ease((clock - lightFrom) / 1420)
    if (!rise) return
    if (!lampWash) {
      const m = sheet(192, 192)
      // Diffuse amber on the timber, then a small ribbed paper shade.
      const glow = m.createRadialGradient(96, 96, 0, 96, 96, 96)
      for (const [r, color] of [
        [0, '#fff39cfa'],
        [0.19, '#ffcb61ee'],
        [0.27, '#ffac4176'],
        [0.43, '#ffae4731'],
        [0.65, '#ffb45410'],
        [1, '#ffbd6600'],
      ])
        glow.addColorStop(r, color)
      m.fillStyle = glow
      m.fillRect(0, 0, 192, 192)
      m.beginPath()
      m.moveTo(78, 85)
      m.bezierCurveTo(79, 70, 113, 70, 114, 85)
      m.quadraticCurveTo(117, 98, 113, 110)
      m.bezierCurveTo(111, 117, 81, 117, 79, 110)
      m.quadraticCurveTo(75, 98, 78, 85)
      m.clip()
      m.fillStyle = gradient(m, 76, 94, 116, 94, [
        '#f38b20',
        '#ffb437',
        '#ffdd65',
        '#fff7af',
        '#ffdf74',
        '#ffaf2e',
        '#e98216',
      ])
      m.fillRect(74, 73, 44, 45)
      m.lineWidth = 1.2
      m.strokeStyle = '#d77b244d'
      for (let i = -2; i <= 2; i++) {
        m.beginPath()
        m.moveTo(96 + i * 6, 73)
        m.quadraticCurveTo(96 + i * 9, 94, 96 + i * 6, 117)
        m.stroke()
      }
      lampWash = m.canvas
      const shade = sheet(64, 64)
      shade.translate(32, 32)
      shade.scale(0.89, 1)
      const shadow = shade.createRadialGradient(0, 0, 0, 0, 0, 31)
      shadow.addColorStop(0, '#723708')
      shadow.addColorStop(0.55, '#863c09db')
      shadow.addColorStop(1, '#93490600')
      shade.fillStyle = shadow
      shade.fillRect(-37, -32, 74, 64)
      lampShade = shade.canvas
    }
    // Use the two actual lantern centres on the painting, including the
    // difference in height between their lintels, through the camera move.
    c.save()
    c.translate(cx, top)
    c.scale(size / 980, size / 980)
    const amount = c.globalAlpha * rise * 0.49
    // A passing breeze reaches the second lantern slightly later. Each
    // flame also has its own irregular pulse. The paper shade stays fixed.
    const t = (clock - lightFrom) / 1000
    function illuminate(x, y, r, phase) {
      let dip = 0
      if (!reduced.matches) {
        const gust = (0.5 + 0.5 * S(1.56 * t - 0.27 * phase + 0.64 * S(0.94 * t))) ** 7
        const slow = 0.5 + 0.5 * S(4.1 * t + phase + 0.92 * S(2.7 * t - 2 * phase))
        const fine = 0.5 + 0.5 * S(8.56 * t - 1.25 * phase + 0.64 * C(3.66 * t + phase))
        dip = 0.46 * gust + 0.38 * slow ** 2 + 0.16 * fine
      }
      c.globalAlpha = amount * (reduced.matches ? 0.92 : 1 - 0.36 * dip)
      c.drawImage(lampWash, x - r, y - r * 1.06, 2 * r, 2.12 * r)
      // The unlit painting is white. Darken only the wick area on the
      // downbeat or the lantern would turn whiter as the glow faded.
      if (dip > 0) {
        c.globalAlpha = amount * 0.79 * dip
        c.drawImage(lampShade, x - r * 0.32, y - r * 0.32, r * 0.64, r * 0.64)
      }
    }
    illuminate(-6.85, 193.6, 55, 0)
    illuminate(180.55, 204.72, 52, 1.96)
    c.restore()
  }

  // The eaves share the courtyard's perspective, even during the first
  // moments of a draw. All coordinates below are on the 980-unit painting.
  // Every piece is a single cut sheet. Project the turning paper, then paint
  // far limbs, body, carried object and near limbs in their camera-depth order.
  function foldedDoll(g, j, yaw, nod, prop, frontLight = 0) {
    const layers = []
    const screen = ([x, y, z]) => [x, y + 0.14 * z]
    const depth = (v) => v[2] - 0.14 * v[1]
    const midpoint = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5]
    function strip(a, b, d, w, end, z, near, leg) {
      const A = screen(a),
        B = screen(b),
        E = screen(d)
      const X = B[0] - A[0],
        Y = B[1] - A[1],
        L = Math.hypot(X, Y) || 1
      const s = [Y / L, -X / L],
        v = [E[0] - B[0], E[1] - B[1]],
        r = Math.hypot(...v) || 1
      const q = [v[1] / r, -v[0] / r]
      const around = (p, n, k) => [p[0] + k * n[0], p[1] + k * n[1]]
      const A1 = around(A, s, w),
        A2 = around(A, s, -w)
      const B1 = around(B, s, w * 0.91),
        B2 = around(B, s, -w * 0.91)
      const C1 = around(B, q, w * 0.87),
        C2 = around(B, q, -w * 0.87)
      const E1 = around(E, q, end),
        E2 = around(E, q, -end)
      layers.push([
        z,
        () => {
          const fill = gradient(
            g,
            ...A,
            ...E,
            near
              ? ['#f4f3ef', '#eeeee9', '#cfcec8', '#e6e6e0', '#fffefa']
              : ['#b7b6b2', '#9e9d9a', '#d3d2ce'],
          )
          g.fillStyle = fill
          g.beginPath()
          g.moveTo(...A1)
          g.lineTo(...midpoint(A1, B1))
          g.quadraticCurveTo(...B1, ...midpoint(B1, C1))
          g.quadraticCurveTo(...C1, ...midpoint(C1, E1))
          g.lineTo(...E1)
          g.quadraticCurveTo(E[0] + (v[0] * end * 1.57) / r, E[1] + (v[1] * end * 1.57) / r, ...E2)
          g.lineTo(...midpoint(E2, C2))
          g.quadraticCurveTo(...C2, ...midpoint(C2, B2))
          g.quadraticCurveTo(...B2, ...midpoint(B2, A2))
          g.lineTo(...A2)
          g.quadraticCurveTo(A[0] - (1.64 * w * X) / L, A[1] - (1.64 * w * Y) / L, ...A1)
          // Depth sorts the cutouts. The paper facing the sky stays lit even
          // when both shoulders lean behind the hips in the seated pose.
          if (frontLight) {
            g.lineWidth = 1.52
            g.strokeStyle = 'rgba(47,46,42,' + 0.28 * frontLight + ')'
            g.stroke()
          }
          g.fill()
          if (frontLight) {
            g.save()
            g.globalAlpha *= frontLight
            g.fillStyle = gradient(g, ...A, ...E, [
              '#ecebe6',
              '#fffefa',
              '#fbfaf6',
              '#dddcd6',
              '#fffefa',
              '#f5f4ee',
            ])
            g.fill()
            g.restore()
          }
          if (leg) {
            const to = screen(leg)
            g.lineCap = 'round'
            g.beginPath()
            g.moveTo(...E)
            g.lineTo(...to)
            g.lineWidth = 3.55 + 0.38 * frontLight
            g.strokeStyle = near ? '#e3e2de' : '#a6a5a1'
            g.stroke()
            if (frontLight) {
              g.strokeStyle = 'rgba(253,252,248,' + frontLight + ')'
              g.stroke()
            }
          }
        },
      ])
    }
    for (const s of ['L', 'R']) {
      const foot = j['an' + s],
        shoulder = j['sh' + s],
        hand = j['ha' + s]
      const z = 0.68 * depth(shoulder) + 0.32 * depth(hand)
      const near = shoulder[2] > 0
      strip(j['hip' + s], j['kn' + s], foot, 2.89, 1.99, depth(foot) - 5, near, j['to' + s])
      if (j.holdsLeaf) {
        // A rounded outside bend avoids folding the paper back through
        // itself when the forearm is raised beside the shoulder.
        const elbow = j['el' + s]
        const A = screen(shoulder),
          B = screen(elbow),
          D = screen(hand)
        const carrying = s === 'L'
        layers.push([
          carrying ? depth(j.sh) + 0.28 : z,
          () => {
            g.save()
            g.lineJoin = g.lineCap = 'round'
            g.beginPath()
            g.moveTo(...A)
            g.lineTo(...midpoint(A, B))
            g.quadraticCurveTo(...B, ...midpoint(B, D))
            g.lineTo(...D)
            g.strokeStyle = '#433f3838'
            g.lineWidth = 5.62
            g.stroke()
            g.strokeStyle = gradient(g, ...A, ...D, ['#f0efea', '#fffefa', '#ebeae5', '#fdfcf9'])
            g.lineWidth = 4.6
            g.stroke()
            g.restore()
          },
        ])
      } else strip(shoulder, j['el' + s], hand, 2.65, 1.96, z + (near ? 2.1 : -2), near)
    }
    const [x, y] = screen(j.hip),
      [sx, sy] = screen(j.sh),
      [hx, hy] = screen(j.head)
    const w = 7.8 * C(0.764 * yaw)
    layers.push([
      depth(j.sh),
      () => {
        g.fillStyle = '#d2d1cd'
        g.beginPath()
        g.moveTo(sx - 2.5, sy + 2)
        g.lineTo(hx - 1.9, hy)
        g.lineTo(hx + 1.9, hy)
        g.lineTo(sx + 2.5, sy + 2)
        g.fill()
        g.save()
        g.translate(x, y)
        g.rotate(Math.atan2(sx - x, y - sy))
        const height = Math.hypot(sx - x, y - sy)
        g.beginPath()
        if (j.holdsLeaf) {
          // One continuous cutout from the neck through a soft waist
          // to the rounded pelvis. No hem or diagonal costume fold.
          const r = 6.42 - 0.86 * S(yaw) ** 2
          g.moveTo(0, -height - 1.72)
          g.bezierCurveTo(-r * 0.9, -height - 1.72, -r * 1.13, -height + 0.52, -r, -height + 3.45)
          g.bezierCurveTo(-r * 0.72, -height * 0.46, -r * 0.95, -4.53, -r * 0.93, -1.74)
          g.bezierCurveTo(-r * 0.9, 1.99, -r * 0.6, 2.26, 0, 2.34)
          g.bezierCurveTo(r * 0.6, 2.26, r * 0.9, 1.99, r * 0.93, -1.74)
          g.bezierCurveTo(r * 0.95, -4.53, r * 0.72, -height * 0.46, r, -height + 3.45)
          g.bezierCurveTo(r * 1.13, -height + 0.52, r * 0.9, -height - 1.72, 0, -height - 1.72)
          g.fillStyle = gradient(g, -r, -height * 0.72, r, 0, ['#fdfcf8', '#f2f1ed', '#e5e4df'])
          g.fill()
          g.restore()
          return
        }
        g.moveTo(-w * 0.97, -height + 0.29)
        g.quadraticCurveTo(-w * 0.69, -0.54 * height, -w * 1.22, 2.87)
        g.quadraticCurveTo(0, 4.08, w * 1.26, 2.2)
        g.quadraticCurveTo(w * 0.67, -height * 0.58, w, -height + 0.29)
        g.quadraticCurveTo(0, -height - 3.6, -w * 0.97, -height + 0.29)
        g.fillStyle = gradient(g, -w, -height * 0.38, w, -height * 0.52, [
          '#faf9f6',
          '#f0efeb',
          '#dadad5',
          '#d6d5d1',
        ])
        g.fill()
        g.clip()
        g.beginPath()
        g.moveTo(-w, -height)
        g.quadraticCurveTo(0, -height * 0.4, w, 1)
        g.strokeStyle = '#94948f38'
        g.lineWidth = 0.63
        g.stroke()
        g.restore()
      },
    ])
    layers.push([
      depth(j.head) + 0.5,
      () => {
        g.save()
        g.translate(hx, hy)
        g.rotate(nod * S(yaw) * 0.71)
        // A second, slightly delayed turn of the neck makes the silhouette narrow.
        g.transform(C(yaw * 0.79), -0.14 * S(yaw * 0.65), 0.08 * S(yaw) * nod, C(nod * 0.68), 0, 0)
        g.beginPath()
        g.moveTo(-9.55, -0.25)
        g.bezierCurveTo(-9.8, -12.6, 9.36, -12.87, 9.51, -0.22)
        g.bezierCurveTo(9.62, 11.61, -9.29, 12.67, -9.55, -0.25)
        g.fillStyle = gradient(g, -4, -9, 3, 9, ['#fffefb', '#f6f6f3', '#edede9', '#d7d7d3'])
        g.fill()
        g.restore()
      },
    ])
    if (prop) layers.push([prop.depth, prop.draw])
    g.save()
    for (const [, draw] of layers.sort((a, b) => a[0] - b[0])) draw()
    g.restore()
  }
  const roofScene = (() => {
    const ramp = (s, a, b) => ease((s - a) / (b - a))
    const tile = (x) => 311 - 9 * (abs(x) / 392) ** 6
    function shadow(x, y, r, a = 1, h = 2.7) {
      c.save()
      c.translate(x, y)
      c.scale(r, h)
      c.globalAlpha *= cl(a)
      const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      shade.addColorStop(0, '#161616db')
      shade.addColorStop(0.53, '#22222272')
      shade.addColorStop(1, '#22222200')
      c.fillStyle = shade
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    function cone(x, y, scale = 1, tilt = 0) {
      if (scale <= 0.025) return
      c.save()
      c.translate(x, y)
      c.rotate(tilt)
      c.scale(scale, scale)
      c.strokeStyle = '#373737'
      c.lineWidth = 1.8
      c.beginPath()
      c.moveTo(0, -17)
      c.quadraticCurveTo(-1, -20, 2, -22)
      c.stroke()
      oval(
        0,
        -9.45,
        6.82,
        9.6,
        gradient(c, -6.8, -10, 6.8, -10, ['#6d6d6d', '#8e8e8e', '#3d3d3d', '#282828']),
      )
      // Staggered scales catch light on their upturned edges.
      for (let j = 0; j < 6; j++) {
        const y = -1.1 - 3 * j,
          w = 6.8 * Math.sqrt(1 - ((y + 9) / 10.5) ** 2)
        for (let i = -2; i <= 2; i++) {
          const x = (i + 0.5 * (j % 2)) * 0.55 * w
          if (abs(x) > w) continue
          const k = 1 - 0.32 * abs(x / w)
          c.save()
          c.translate(x, y - 1.35 * (x / w) ** 2)
          c.rotate(x * 0.055)
          c.scale(k, 1)
          c.fillStyle = gradient(c, -0.7, -3, 0.8, 1, [x > 1 ? '#858585' : '#c2c2c2', '#585858', '#222'])
          c.beginPath()
          c.moveTo(0, 1)
          c.quadraticCurveTo(-2.6, -1, -1.86, -2.78)
          c.lineTo(0.1, -3.4)
          c.lineTo(2.1, -2.51)
          c.quadraticCurveTo(2, -0.66, 0, 1)
          c.fill()
          c.restore()
        }
      }
      c.restore()
    }
    function messenger(t, edge) {
      const walk = cl(t / 2.82),
        put = ramp(t, 2.84, 3.59),
        rise = ramp(t, 3.81, 4.37)
      const crouch = put - rise,
        turn = ramp(t, 4.26, 4.84),
        run = cl((t - 4.79) / 1.33)
      const x = 24 + (edge - 24) * ((1 - walk) ** 1.16 + run ** 1.21)
      const sprint = t >= 4.79
      const stride = sprint ? 14 : 10
      const speed = sprint ? ramp(run, 0, 0.13) : 1 - ramp(walk, 0.91, 1)
      const phase = (((x - 24) * P) / (2 * stride)) * (sprint ? 1 : -1)
      const bounce = speed * (sprint ? 3.4 : 1.35) * S(phase) ** 2
      const yaw = mix(-1.21, -P * 0.5, put) + turn * 2.91 + 0.054 * speed * S(phase)
      const pitch = 0.12 + 0.59 * crouch + speed * (sprint ? 0.28 : 0.015) + 0.034 * S(t * 3)
      const grip = 1 - ramp(t, 3.69, 4.19)
      const y = tile(x)
      const fade = ramp(t, 0, 0.18) * (1 - ramp(run, 0.87, 1))
      const at = (f, h, side = 0) => [S(yaw) * f + C(yaw) * side, h, C(yaw) * f - S(yaw) * side]
      const hipY = -19.2 - bounce + 7.6 * crouch
      const lean = 16 * S(pitch),
        shoulder = hipY - 16 * C(pitch)
      const nod = 0.19 + 0.49 * crouch + 0.1 * S(2 * t) + 0.32 * ramp(t, 2.16, 2.84) * (1 - put)
      const j = {
        hip: at(0, hipY),
        sh: at(lean, shoulder),
        head: at(lean + 10 * S(nod), shoulder - 11.42 * C(nod)),
      }
      const dist = 15.1 + 8.9 * put
      const carry = mix(hipY - 10, -10, put)
      const nut = at(dist, carry)
      c.save()
      c.globalAlpha *= fade
      shadow(x + 3, y, 22, 0.66, 4.3)
      c.translate(x, y)
      for (const dir of [-1, 1]) {
        const w = dir < 0 ? 'L' : 'R'
        const reach = stride * speed * dir * S(phase)
        const lift = max(0, C(phase) * dir) * speed * (sprint ? 9 : 5.8)
        const ankle = dir * 2 + reach
        const ay = -1.68 - lift
        const bend = Math.sqrt(max(0.25, 10.55 ** 2 - ((ay - hipY) ** 2 + ankle ** 2) / 4))
        j['hip' + w] = at(0, hipY, 3.6 * dir)
        j['kn' + w] = at(ankle * 0.5 + bend, (ay + hipY) * 0.5 - 0.27 * ankle, 4.1 * dir)
        j['an' + w] = at(ankle, ay, 3.9 * dir)
        j['to' + w] = at(ankle + 5.7, ay + 0.61 + lift * 0.25, 3.9 * dir)
        const foot = j['an' + w]
        shadow(foot[0] + 2 * S(yaw), 0.14 * foot[2], 7.4, 1 - lift * 0.15, 1.46)
        j['sh' + w] = at(lean, shoulder, 6 * dir)
        j['el' + w] = at(mix(lean - 3 - 0.66 * reach, lean + 1.8, grip), shoulder + 9.6, dir * 8)
        j['ha' + w] = at(
          mix(lean + 3.8 - reach, dist + 1, grip),
          mix(hipY - 1 - 0.49 * abs(reach), carry + 1, grip),
          dir * 6.2,
        )
      }
      const held =
        t < 3.59
          ? {
              depth: nut[2] - 0.14 * carry,
              draw: () => cone(nut[0], carry + 10 + 0.14 * nut[2], 1, -0.16 * (1 - put)),
            }
          : null
      foldedDoll(c, j, yaw, nod, held)
      c.restore()
    }
    // Hand-painted pelage on a small reusable atlas. The grain follows the limbs;
    // it never re-randomises as the animal moves. Created on the third visit only.
    let pelage
    function paintCoat() {
      const m = sheet(480, 148)
      m.scale(4, 4)
      let seed = 37291
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      function patch(x, y, outline, col, n, reach, angle) {
        m.save()
        m.translate(x, y)
        const path = new Path2D(outline)
        m.fillStyle = col
        m.fill(path)
        m.clip(path)
        for (let i = 0; i < n; i++) {
          const a = rand() * 47 - 13,
            b = rand() * 25 - 13
          const dir = angle + 0.47 * (rand() - 0.5) + b * 0.023
          const length = reach * (0.4 + rand())
          m.strokeStyle = rand() > 0.52 ? '#ffffff2d' : '#0808082a'
          m.lineWidth = 0.15 + rand() * 0.48
          m.beginPath()
          m.moveTo(a, b)
          m.quadraticCurveTo(
            a + length * C(dir) * 0.6,
            b + length * S(dir) * 0.7,
            a + length * C(dir + 0.14),
            b + length * S(dir + 0.14),
          )
          m.stroke()
        }
        m.restore()
      }
      patch(
        13,
        18,
        'M-9 2 Q-11 -7 -3 -10 C6 -14 14 -9 20 -8 Q31 -7 27 2 C23 10 13 11 4 10 Q-8 9 -9 2',
        gradient(m, 0, -12, 0, 11, [
          '#9d9d9d',
          '#565656',
          '#2e2e2e',
          '#353535',
          '#787878',
          '#dfdfdf',
          '#a3a3a3',
        ]),
        1100,
        3.6,
        2.84,
      )
      const haunch = m.createRadialGradient(-2, -5, 0.1, 0, 0, 12)
      ;['#878787', '#484848', '#2c2c2c', '#1c1c1c'].forEach((s, i) => haunch.addColorStop(i / 3, s))
      patch(58, 18, 'M-5 9Q-11 5 -9 -3C-6 -14 8 -10 10 -1Q12 5 5 6L2 3Z', haunch, 850, 2.8, 2.45)
      patch(
        84,
        18,
        'M-8 2 Q-11 -7 -1 -8.4Q6 -9 8 -3 Q10 5 4 7 Q-6 10 -8 2',
        gradient(m, -1, -9, 4, 8, ['#949494', '#414141', '#373737', '#666', '#ccc']),
        650,
        2,
        2.95,
      )
      patch(
        106,
        18,
        'M-5 4 Q-6 -2 -1 -7 Q4 -8 6 0 L4 6 Q-2 8 -5 4',
        gradient(m, -5, -2, 6, 2, ['#6a6a6a', '#dedede', '#f6f6f6', '#bbb']),
        400,
        1.9,
        1.82,
      )
      return m.canvas
    }
    function wool(x, w, dx, dy, sx = 1, sy = 1) {
      c.drawImage(pelage, 4 * x, 0, w * 4, 148, dx, dy, w * sx, 37 * sy)
    }
    // Cross sections of the brush in profile. Each row follows the outside
    // and inside of the curl at rest, then the same section while bounding.
    // Interpolate girth separately so a quick flick never pinches the fur.
    const brushProfile = [
      [2, 4, 2, -7, 2, 4, 2, -7],
      [-11, 5, -4, -10, -10, 4, -4, -12],
      [-23, 2, -6, -13, -19, 3, -6, -18],
      [-33, -7, -7, -17, -26, 3, -12, -24],
      [-40, -20, -7, -23, -32, 4, -19, -29],
      [-41, -36, -6, -28, -39, 4, -28, -32],
      [-34, -49, -5, -32, -46, 3, -38, -32],
      [-25, -55, -4, -35, -55, -1, -48, -29],
      [-13, -56, -1, -37, -63, -5, -55, -26],
      [-4, -53, 1, -38, -69, -11, -62, -25],
      [2, -48, 3, -39, -71, -17, -66, -23],
      [4, -42, 4, -42, -70, -21, -70, -21],
    ].map((row) =>
      [0, 4].map((i) => {
        const [a, b, x, y] = row.slice(i, i + 4)
        return [(a + x) / 2, (b + y) / 2, Math.hypot(x - a, y - b) / 2, Math.atan2(y - b, x - a)]
      }),
    )
    function plume(u, x, y, yaw, trail, pulse) {
      const turn = 1 - yaw * yaw
      const axis = brushProfile.map(([rest, bound], i) => {
        const f = i / (brushProfile.length - 1)
        // The tip follows the hips with a short delay, and curls back in
        // when the forefeet meet the tiles. Foreshorten only the spine.
        const t = cl(trail * (1 - turn * 0.96) + 0.038 * f * S(5 * u - 3 * f))
        const wag = (2.75 * S(3 * u - 2 * f) + 1.6 * S(5.6 * u - 1.4 * f) + 6.4 * pulse) * f * f
        const a = mix(rest[3], bound[3], t)
        const r = mix(rest[2], bound[2], t) * (1 + 0.034 * S(u * 4 - 3 * f))
        const px = mix(rest[0], bound[0], t) + wag
        const py = mix(rest[1], bound[1], t) - 54 * f * f * t * (1 - t) + wag * (0.45 - t)
        return [
          yaw * px + turn * 4.4 * S(f * 4),
          py + turn * f * 12,
          r * C(a * yaw) * (1 - 0.19 * turn),
          r * S(a * yaw),
        ]
      })
      const n = axis.length - 1
      function point(i, k, extra = 0) {
        const p = axis[i]
        return [p[0] + k * p[2], p[1] + k * p[3] + extra]
      }
      function smooth(points) {
        for (let i = 1; i < points.length - 1; i++) {
          const [a, b] = points[i],
            [x, y] = points[i + 1]
          c.quadraticCurveTo(a, b, (a + x) / 2, (b + y) / 2)
        }
        c.lineTo(...points[points.length - 1])
      }
      c.save()
      c.translate(x, y)
      // Soft silver guard hairs frame a deep ink undercoat.
      for (const [lo, hi, col] of [
        [-1.04, 1.04, '#e8e8e855'],
        [-0.99, 1, '#8e8e8e'],
        [-0.92, 0.94, '#707070'],
        [-0.8, 0.85, '#555'],
        [-0.62, 0.67, '#404040'],
        [-0.33, 0.46, '#313131'],
      ]) {
        c.beginPath()
        c.moveTo(...point(0, lo))
        smooth(axis.map((_, i) => point(i, lo)))
        smooth(axis.map((_, i) => point(n - i, hi)))
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
      // Keep individual locks attached to the same sections as the spine flexes.
      c.lineCap = 'round'
      for (const [layer, col, width] of [
        [0, '#24242469', 1.13],
        [1, '#c5c5c530', 0.87],
        [2, '#22222291', 0.67],
        [3, '#f4f4f440', 0.47],
        [4, '#eee7', 0.56],
      ]) {
        c.strokeStyle = col
        c.lineWidth = width
        c.beginPath()
        for (let j = 0; j < 52; j++) {
          const i = (7 * j + 3 * layer) % 10
          const side = (j + Math.floor(j / 10)) % 2 ? 1 : -1
          const f = 0.5 + 0.5 * C(j * 4.92 + layer * 7.9)
          const k = side * (layer === 4 ? 0.84 + 0.19 * f : 0.13 + 0.85 * f)
          const start = point(i, k * (0.61 + 0.22 * f))
          const middle = point(i + 1, k * 0.95)
          const end = point(i + 2, k * 1.12)
          const next = point(min(n, i + 3), k * 1.09)
          const drift = 0.27 + 0.59 * (0.5 + 0.5 * S(j * 78.2 + layer))
          c.moveTo(...start)
          c.quadraticCurveTo(
            ...middle,
            mix(end[0], next[0], drift) + 1.45 * S(j + layer),
            mix(end[1], next[1], drift) + 1.91 * C(j * 7 + layer),
          )
        }
        c.stroke()
      }
      c.restore()
    }
    function limb(a, b, w, d, col) {
      const x = b[0] - a[0],
        y = b[1] - a[1],
        k = Math.hypot(x, y) || 1
      c.beginPath()
      for (const [v, r] of [
        [a, w],
        [b, d],
        [b, -d],
        [a, -w],
      ])
        c.lineTo(v[0] - (y * r) / k, v[1] + (x * r) / k)
      c.fillStyle = col
      c.fill()
      oval(b[0], b[1], d, d, col)
    }
    function squirrelHead(u, x, y, look, pitch, chew) {
      c.save()
      c.translate(x, y)
      const front = Math.sqrt(max(0, 1 - look * look))
      c.rotate(look * pitch + 0.143 * front * S(3.83 * u + 0.5))
      const shut = [1.57, 3.24, 7.03, 9.33, 13.36, 15.7, 16.96].reduce(
        (v, t) => max(v, ease(1 - abs(u - t) / 0.105)),
        0,
      )
      const side = look < 0 ? -1 : 1
      function ear(k) {
        const far = k !== side
        const base = (far ? -1.55 : -5.33) * look + 6.02 * k * front
        c.save()
        c.translate(base, -6.83 + 0.69 * k * look)
        const flick =
          0.42 * Math.exp(-(((u - 1.29) / 0.11) ** 2)) +
          0.43 * Math.exp(-(((u - 6.93) / 0.089) ** 2)) +
          0.33 * Math.exp(-(((u - 16.81) / 0.09) ** 2))
        c.rotate(-0.31 * look + k * (0.21 + flick) + 0.06 * S(5 * u))
        c.beginPath()
        c.moveTo(-3.07, 0.69)
        c.bezierCurveTo(-4.6, -3.24, -3.4, -8.61, -1.06, -8.84)
        c.bezierCurveTo(1.49, -9.09, 5, -4.75, 3.28, 0.41)
        c.quadraticCurveTo(0.11, 2.18, -3.07, 0.69)
        c.fillStyle = gradient(c, -3, -7, 2, 1, ['#949494', '#393939', '#404040', '#676767'])
        c.fill()
        oval(0.19, -3.56, 2.17, 3.26, gradient(c, 0.1, -6, 1, -0.54, ['#262626', '#7e7e7e', '#bfbfbf']))
        for (let j = 0; j < 8; j++) {
          const a = -2.64 + j * 0.63
          stroke(
            a,
            -5.9,
            a - 0.16,
            -8,
            a - 1.35 * look + 0.61 * k,
            -12.54 + 0.95 * S(2 * j + 1) + 0.47 * abs(j - 2),
            0.71,
            '#383838c3',
          )
        }
        c.restore()
      }
      ear(-side)
      ear(side)
      wool(72, 24, -14.4, -21.24, 1.2, 1.18)
      // Round the cheeks into the pale bib. The nose stays close to the eyes
      // in profile, and the two muzzle pads come into view as the head turns.
      const nose = 9.56 * look,
        ny = 2.43 + 0.48 * chew + 0.17 * S(25 * u)
      const chin = 3.67 * look
      oval(
        chin,
        5.19 + 0.32 * chew,
        6.26,
        4.35,
        gradient(c, 0, 1.63, 0.45, 9.73, ['#8e8e8e', '#dadada', '#f5f5f5', '#c6c6c6']),
      )
      for (const k of [-1, 1]) {
        const vis = cl((0.88 + look * k) * 3.18)
        if (vis <= 0) continue
        c.save()
        c.globalAlpha *= vis
        const cheek = look * 0.31 + k * 5.16 * front
        oval(
          cheek,
          3.18,
          5.71,
          5.21,
          gradient(c, cheek, -1.82, cheek + 0.75, 8.27, ['#515151', '#878787', '#d1d1d1', '#eaeaea']),
        )
        const ex = 3.27 * look + k * 4.85 * front,
          ey = -1.39 + 0.36 * front
        for (let i = 0; i < 6; i++) {
          const v = i * 0.47
          stroke(
            cheek + 0.9 * k,
            3.6 + v,
            cheek + 3.5 * k,
            5 + v,
            cheek + (5.58 + 0.49 * S(i * 4)) * k,
            4.43 + v,
            0.36,
            '#eee9',
          )
        }
        const h = 1 - 0.92 * shut
        oval(ex, ey, 2.88, 2.85 * h, '#cacacabc')
        oval(ex, ey - 0.11, 2.44, 2.6 * h, '#101010')
        if (shut < 0.64) {
          oval(ex - 0.7, ey - 1.03 * h, 0.79, 0.78 * h, '#fff')
          oval(ex + 0.99, ey + 0.94 * h, 0.32, 0.39 * h, '#aaa')
        }
        stroke(ex - 2.75, ey - 2.55, ex - 0.98, ey - 4.02, ex + 1.69, ey - 3.18, 0.59, '#ccc9')
        c.restore()
      }
      for (const k of [-1, 1]) {
        const mx = nose * 0.77 + 1.82 * k * front
        oval(
          mx,
          ny + 1.31,
          3.25,
          2.63,
          gradient(c, 0, ny - 0.91, 0, ny + 3.79, ['#989898', '#dedede', '#f0f0f0']),
        )
        for (let j = -1; j <= 1; j++) {
          const dir = front * k - look
          stroke(
            mx - 0.88 * dir,
            ny + 1.23,
            mx + 4.63 * dir,
            ny + 1.09 + 1.3 * j,
            mx + dir * (8.3 + 0.56 * j),
            ny + 1.98 + 2.69 * j,
            0.33,
            '#3e3e3ea8',
          )
        }
      }
      oval(nose, ny, 1.71, 0.99, '#252525')
      oval(nose - 0.44, ny - 0.38, 0.54, 0.19, '#a9a9a9')
      c.restore()
    }
    function stroke(x, y, bx, by, ex, ey, width, colour) {
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(bx, by, ex, ey)
      c.lineWidth = width
      c.strokeStyle = colour
      c.stroke()
    }
    // Time here starts only once the courier is completely off the roof.
    function squirrel(u, span) {
      if (u < 0 || u >= 18.54) return
      if (!pelage) pelage = paintCoat()
      const R = (a, b) => ramp(u, a, b),
        hold = (a, b, d, e) => R(a, b) * (1 - R(d, e))
      const pulse = (t, w) => Math.exp(-(((u - t) / w) ** 2))
      const edge = min(352, span),
        start = -edge * 0.77,
        ridge = 271 - 5 * (edge / 352) ** 4
      const watch = hold(0, 0.81, 1.74, 2.23)
      const climb = R(2.53, 3.41)
      const onTop = R(3.91, 4.45),
        drop = R(4.53, 5.12)
      const lookAside =
        hold(0.72, 0.97, 1.29, 1.54) +
        hold(3.32, 3.6, 3.87, 4.14) +
        hold(6.43, 6.78, 7.12, 7.51) +
        hold(16.54, 16.79, 16.92, 17.12)
      const raise = hold(6.28, 6.77, 7.42, 7.86) + hold(9.31, 9.67, 10.08, 10.44)
      const gather = R(13.24, 13.94) * (1 - R(16.94, 17.35))
      const lift = R(13.28, 13.88)
      const eat = cl((u - 13.86) / 2.49)
      const bite = S(eat * P * 13) ** 2 * hold(13.86, 14, 16.27, 16.38)
      const gnaw = hold(13.7, 13.98, 16.37, 16.65)
      const handover = R(10.48, 11.02)
      const pivot = R(11.92, 12.42)
      const yaw = C(P * pivot)
      const perch = handover * (1 - pivot)
      const listen = hold(16.38, 16.73, 16.91, 17.22)
      const sit = cl(raise + 0.82 * gather + 0.45 * listen + 0.23 * perch)
      const pause = -0.46 * edge
      const peek = watch + climb
      const late = cl((u - 17.14) / 1.4) ** 1.21
      const step = (a, b) => {
        const p = cl((u - a) / (b - a))
        return p - 0.1 * S(2 * P * p)
      }
      const bound1 = step(5.39, 6.31),
        bound2 = step(7.81, 8.83)
      const travel = 3 * bound1 + 3 * bound2 + 7 * late
      const gait = travel * P * 2
      const run = cl(hold(5.28, 5.6, 6.09, 6.4) + hold(7.69, 7.97, 8.61, 8.92) + R(17.08, 17.38))
      const flight = run * (0.5 - 0.5 * C(gait))
      const stretch = run * S(gait - 0.64)
      const leap =
        4 * handover * (1 - handover) * 17 +
        4 * pivot * (1 - pivot) * 21 +
        3.8 * (pulse(11.23, 0.091) + pulse(11.61, 0.097))
      const x =
        start -
        12 +
        10 * peek +
        14 * onTop +
        11 * drop +
        (pause - start - 23) * bound1 +
        (-39 - pause) * bound2 +
        19 * handover +
        57 * pivot -
        10 * gather -
        (min(span, 391) + 151) * late
      const ground = mix(ridge, tile(x), drop)
      const hide = (42 - 31 * watch - 33.2 * climb) * (1 - onTop)
      const y = ground + hide - 9 * S(P * onTop) - 8 * S(P * drop) - flight * 6.5 - leap - perch * 8.2
      const sniff = hold(8.77, 8.96, 9.28, 9.55) + hold(12.53, 12.94, 13.34, 13.74)
      const low = 1 - onTop + sniff * 0.49
      const hipY = -10.6 + 8.56 * (1 - onTop) + 2 * low + 0.6 * S(u * 5.3) - 1.6 * stretch
      const dx = 20.55 - 11.24 * sit + 2.5 * stretch - 5.7 * (1 - abs(yaw))
      const dy = -2 - 16.3 * sit + 2.48 * low + run * 1.45 * C(gait) + 3.3 * gnaw + 4.5 * S(drop * P)
      const sx = dx * yaw,
        sy = hipY + dy
      const headX = sx + (6.76 - 1.97 * sit + sniff * 2.32) * yaw
      const headY =
        sy -
        5.19 -
        9.6 * (1 - onTop) +
        sniff * 1.86 +
        1.2 * bite -
        0.78 * raise -
        0.94 * climb +
        1.02 * S(4.4 * u)
      const look = C(P * R(11.82, 12.35)) * (1 - 1.19 * lookAside)
      const tilt =
        0.045 -
        0.4 * lookAside +
        0.35 * sniff +
        0.18 * gnaw +
        0.14 * bite -
        0.19 * raise +
        0.09 * S(5 * u) +
        0.13 * S(drop * P)
      const flick =
        pulse(1.36, 0.16) -
        pulse(3.42, 0.19) +
        pulse(6.7, 0.17) -
        pulse(7.36, 0.13) +
        pulse(9.74, 0.16) +
        pulse(16.71, 0.22)
      const holdCone = u >= 13.27 && eat < 1
      const shrinking = (1 - (Math.floor(13 * eat) + ease((eat * 13) % 1)) / 13) ** 0.68
      const cx = mix(-x, headX - 9.68, lift)
      const cy = mix(tile(0) - y, headY + 6.46 + 14.4 * shrinking - 0.66 * bite, lift)
      c.save()
      c.globalAlpha *= 1 - ramp(late, 0.84, 1)
      // First reveal only the ears and crown. Forefeet wrap around the ridge
      // before the hindquarters follow onto the near slope.
      if (u < 4.46) {
        c.beginPath()
        c.rect(-520, 70, 1040, ridge - 70 + 15 * onTop ** 3)
        c.clip()
      }
      if (onTop > 0)
        shadow(x + 4, ground + 1, 31, (0.91 - 0.49 * flight - 0.56 * cl(leap / 18)) * onTop, 4.23)
      c.translate(x, y)
      if (onTop > 0) {
        c.save()
        c.globalAlpha *= ramp(onTop, 0, 0.75)
        plume(
          u,
          -4 * yaw,
          hipY + 2 + 34 * (1 - onTop),
          C(P * R(11.98, 12.49)),
          cl(0.14 + 0.76 * run - 0.14 * sit + 0.065 * stretch + (0.32 * leap) / 21 + 0.48 * (1 - drop)),
          flick,
        )
        c.restore()
      }
      function hind(near) {
        const phase = gait + (near ? 0 : 0.51)
        const heel = -2.4 + 6 * run * C(phase + 0.4) - 3 * stretch
        const pad = [yaw * heel, -1.58 - 5.61 * run * max(0, S(phase + 0.73)) - perch * 0.3]
        const toe = [pad[0] + yaw * (9 + 2 * run), pad[1] + 0.42]
        limb([4 * yaw, hipY + 1], pad, 3.45, 1.87, near ? '#3c3c3c' : '#212121')
        limb(pad, toe, 1.84, 1.2, near ? '#454545' : '#282828')
        if (near) {
          c.save()
          c.translate(0.3 * yaw, hipY)
          c.rotate(0.29 * stretch * yaw)
          c.scale(yaw < 0 ? -1 : 1, 1)
          wool(45, 26, -14.3, -20.16, 1.1, 1.12)
          c.restore()
          for (let k = -1; k <= 1; k++)
            stroke(
              toe[0] - 2 * yaw,
              toe[1],
              toe[0] + 1.3 * yaw,
              toe[1] + k * 0.55,
              toe[0] + (2.2 - k * k) * yaw,
              toe[1] + 1 + k * 0.53,
              0.61,
              '#262626',
            )
        }
      }
      function fore(near) {
        const phase = gait + (near ? 0.45 : -0.3)
        const reach = hold(4.18, 4.57, 4.75, 5.02)
        const groundX = sx + yaw * (5.5 + 9 * run * S(phase) + reach * 3)
        const arch = cl(raise + gather + listen + cl(leap / 9) * 0.46)
        let paw = [
          mix(groundX, sx + yaw * (7.15 + (near ? 1 : 3.12)), arch),
          mix(
            -1.48 - 4.4 * run * max(0, C(phase)) + reach * 5,
            -10 - 5.62 * arch + (near ? 1.6 : -0.45),
            arch,
          ),
        ]
        if (u >= 13.07 && u < 16.53) {
          const grab = hold(13.07, 13.38, 16.24, 16.53)
          paw = [
            mix(paw[0], cx + (near ? 3.2 : -2.8) * shrinking, grab),
            mix(paw[1], cy - 7.1 * shrinking + 1.1 * bite, grab),
          ]
        }
        const elbow = [sx - yaw * (2.7 + 0.91 * sit), sy + 6.74]
        const arm = near
          ? gradient(c, sx - 3 * yaw, sy, sx + 3 * yaw, sy + 2, ['#393939', '#5b5b5b', '#737373'])
          : '#252525'
        oval(sx, sy, 3.56, 3.56, arm)
        limb([sx, sy], elbow, 3.55, 2.28, arm)
        limb(
          elbow,
          paw,
          2.24,
          1.48,
          near ? gradient(c, ...elbow, ...paw, ['#525252', '#676767', '#424242']) : '#292929',
        )
        for (let k = -1; k <= 1; k++)
          stroke(
            ...paw,
            paw[0] + 2.05 * yaw,
            paw[1] + k * 0.58,
            paw[0] + yaw * (3.4 - k * k * 0.61),
            paw[1] + 0.99 + k * 0.53,
            0.71,
            '#252525',
          )
      }
      hind(false)
      fore(false)
      c.save()
      c.translate(0, hipY)
      c.scale(yaw < 0 ? -1 : 1, 1)
      c.rotate(Math.atan2(dy, abs(sx)))
      const length = Math.hypot(sx, dy) / 21
      c.scale(max(0.63, length), 1)
      wool(0, 44, -13, -20.7, 1, 1.15)
      c.restore()
      c.save()
      c.translate(sx, sy)
      c.scale(yaw < 0 ? -1 : 1, 1)
      c.rotate(-0.59)
      wool(96, 23, -10.35, -18.5, 1.18, 1.17)
      c.restore()
      hind(true)
      if (onTop < 1) {
        limb(
          [sx, sy],
          [headX - 2, headY + 3.1],
          6.6,
          5.42,
          gradient(c, sx - 4, sy, sx + 6, sy - 4, ['#3c3c3c', '#505050', '#8f8f8f', '#ddd']),
        )
      }
      squirrelHead(u, headX, headY, look, tilt, bite)
      if (holdCone) cone(cx, cy, shrinking, 0.16 * lift + 0.05 * bite)
      fore(true)
      if (eat > 0)
        for (let j = 0; j < 13; j++) {
          const a = (u - 13.93 - 0.19 * j) / 0.38
          if (a <= 0 || a >= 1) continue
          oval(
            cx - 3 + (7 * S(j * 8) - 5) * a,
            headY + 7 + (abs(headY) - 7) * a * a - 7 * a * (1 - a),
            1.31 * (1 - a),
            0.88,
            '#303030',
          )
        }
      c.restore()
    }
    return function roof(cx, top, size) {
      if (roofStart === null) return
      const t = reduced.matches ? 15.83 : (clock - roofStart) / 1000 - 0.32
      if (t < 0 || t > 25.1) return
      const span = (490 * W) / size
      const u = t - 6.14
      c.save()
      c.translate(cx, top)
      c.scale(size / 980, size / 980)
      c.lineJoin = c.lineCap = 'round'
      if (t < 6.12) messenger(t, min(383, span + 35))
      if (t >= 3.59 && u < 13.27) {
        shadow(0, tile(0), 10)
        cone(0, tile(0))
      }
      squirrel(u, span)
      c.restore()
    }
  })()
  // Cache the down once, not on every bob of the bird. Each patch has a
  // different feather tract. Let only the fine tips escape its silhouette.
  let down
  function chickCoat() {
    const m = sheet(480, 616)
    m.scale(4, 4)
    m.lineCap = 'round'
    let seed = 45841
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    function fade(x, y, x2, y2, ...colors) {
      return gradient(m, x, y, x2, y2, colors)
    }
    function soft(x, y, r, ...colors) {
      const g = m.createRadialGradient(x, y, 0, x, y, r)
      colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
      return g
    }
    function ink(path, col) {
      const p = new Path2D(path)
      m.fillStyle = col
      m.fill(p)
      return p
    }
    function mark(path, width, col) {
      m.strokeStyle = col
      m.lineWidth = width
      m.stroke(new Path2D(path))
    }
    function coat(path, col, box, n, len, flow, alpha) {
      const p = ink(path, col)
      const [x0, y0, w, h] = box
      m.save()
      m.clip(p)
      for (let pass = 0; pass < 3; pass++) {
        m.beginPath()
        for (let i = 0; i < n; i++) {
          const x = x0 + rand() * w,
            y = y0 + rand() * h
          const a = flow(x, y) + 0.69 * (rand() - 0.5),
            v = len * (0.3 + rand() * 0.7)
          const dx = C(a) * v,
            dy = S(a) * v
          m.moveTo(x, y)
          m.quadraticCurveTo(x + 0.6 * dx - 0.14 * dy, y + 0.6 * dy + 0.14 * dx, x + dx, y + dy)
        }
        m.globalAlpha = alpha * (pass === 2 ? 0.82 : 1)
        m.strokeStyle = pass === 1 ? '#fbfbfb' : '#191919'
        m.lineWidth = pass === 0 ? 0.48 : 0.29
        m.stroke()
      }
      m.restore()
    }
    // Free filaments along the cheek, bib and nape, on either side of
    // their boundary. This keeps the outer contour as soft as the belly.
    function nap(x, y, angle, d, col) {
      const a = angle + 0.93 * (rand() - 0.5),
        v = d * (0.4 + 0.86 * rand())
      m.lineWidth = 0.21 + 0.42 * rand()
      m.strokeStyle = col
      m.beginPath()
      m.moveTo(x, y)
      m.lineTo(x + v * C(a), y + v * S(a))
      m.stroke()
    }
    // Torso: silver down on the breast melts into the darker shoulder.
    m.save()
    m.translate(60, 41)
    coat(
      'M-34 6 C-38 -10 -25 -24 -15 -31 Q-5 -39 12 -33 C25 -27 35 -23 37 1 C37 23 13 43 -4 40 C-25 36 -32 22 -34 6Z',
      fade(-32, -21, 36, -4, '#8c8c8c', '#dedede', '#bababa', '#878787', '#535353'),
      [-36, -36, 74, 75],
      1190,
      3.4,
      (x) => 1.45 - x * 0.017,
      0.17,
    )
    coat(
      'M-33 7 C-36 -15 -22 -29 -11 -29 Q2 -27 11 -18 C27 3 10 37 -5 38 Q-30 29 -33 7',
      soft(-17, 2, 36, '#eee', '#dcdcdc', '#bdbdbd', '#8b8b8b00'),
      [-34, -29, 54, 67],
      610,
      2.1,
      (x) => 1.52 - x * 0.018,
      0.105,
    )
    ink(
      'M-25 -21 Q-15 -30 -1 -30 L15 -24 L23 -7 L-11 1 L-26 -8',
      soft(-4, -27, 22, '#171717d2', '#22222273', '#28282800'),
    )
    for (let j = 0; j < 152; j++) {
      const f = rand(),
        x = -32 + 15 * f * f
      nap(x, -18 * f - 7, -2.12, 1.93, '#aaa7')
      nap(18 + 19 * f, -25 + 21 * f * f, -0.81, 1.95, '#76767681')
    }
    m.restore()
    // Separate the near flipper and webbed foot from the down so their
    // angles can change as the bird sculls. Both fit beside the head.
    m.save()
    m.translate(104, 102)
    coat(
      'M-8 1 Q-6 -7 2 -6 C12 -4 11 12 9 18 C8 25 4 38 0 40 Q-3 41 -4 35 C-6 27 -12 11 -8 1Z',
      fade(-9, 6, 10, 8, '#adadad', '#6e6e6e', '#424242', '#3a3a3a', '#737373', '#aaa'),
      [-10, -6, 20, 46],
      158,
      4.3,
      (x) => 1.55 + x * 0.013,
      0.19,
    )
    ink('M-8 2 Q-7 -8 3 -6 Q11 -5 10 12 Q1 3 -8 14', soft(-1, -5, 15, '#acacacdc', '#9990'))
    mark('M-6 7 Q-4 24 0 37', 0.68, '#ddd5')
    m.restore()
    m.save()
    m.translate(13, 108)
    ink(
      'M-4 5 Q-4 2 -8 -5 Q-9 -9 -7 -10 Q-5 -9 -4 -8 Q-2 -7 0 -14 Q2 -15 3 -9 Q5 -6 7 -10 Q9 -11 8 -6 Q5 3 3 5Z',
      fade(-7, -9, 5, 5, '#595959', '#272727', '#383838', '#212121'),
    )
    mark('M-1 4 Q-2 -3 -7 -9 M.4 4 Q1 -5 .4 -13 M2.4 4 Q4 -2 7.6 -9', 1.16, '#797979')
    mark('M-7 -9 L-7.7 -11 M.4 -13 L.1 -14.6 M7.4 -9 L8 -10.6', 0.86, '#bebebe')
    m.restore()
    // Three-quarter view. Off-centre crown, dark throat and a broken
    // pale cheek merge with the feathers covering the base of the bill.
    m.save()
    m.translate(60, 122)
    coat(
      'M-22 2 C-22 -11 -14 -19 -3 -20 C12 -21 21 -11 22 3 Q23 12 27 20 Q23 17 18 16 Q9 15 3 21 Q-7 27 -16 20 Q-18 15 -22 2',
      soft(-10, -16, 38, '#6c6c6c', '#454545', '#2c2c2c', '#232323', '#3c3c3c'),
      [-23, -22, 49, 45],
      670,
      2.22,
      (x, y) => 0.74 + 0.024 * y + 0.018 * x,
      0.125,
    )
    for (let i = 0; i < 200; i++) {
      const a = P * rand()
      nap(21.2 * C(a) - 0.68 * S(a), 1.2 - 20.83 * S(a), -0.64 * a, 1.82, '#30303095')
      const u = rand()
      nap(-15 + 30 * u, 19 + 3.4 * S(u * P * 1.42), 1.36, 1.68, '#39393978')
    }
    for (let i = 0; i < 120; i++) {
      const a = 0.36 + 2.27 * rand()
      nap(
        21 * C(a) - 1.32 * S(a),
        0.1 - 19.65 * S(a),
        -0.28 * a,
        0.68 + rand() * 1.71,
        i % 3 ? '#4a4a4aa1' : '#c4c4c47b',
      )
    }
    coat(
      'M-22 0 Q-18 -10 -11 -9 Q-6 -9 0 -8 C10 -7 15 -3.2 14 3 C13 9 6 11 -1 13.6 Q-9 15 -15 12 Q-20 10 -22 0',
      soft(-12, -4, 26, '#f3f3f3', '#eeeeee', '#dbdbdb', '#c3c3c3', '#929292'),
      [-22, -10, 35, 25],
      297,
      1.94,
      (x, y) => 0.11 + 0.048 * y,
      0.095,
    )
    for (let i = 0; i < 108; i++) {
      const u = rand()
      nap(-18 + 26 * u, -7.7 - 1.65 * S(u * P) + 3.3 * u * u, -0.35, 2.1, '#e7e7e79c')
      nap(-17 + 26 * u, 10.6 + 3.57 * S(u * P), 0.4, 1.9, '#c9c9c99c')
    }
    ink('M-22 0 Q-19 -10 -7 -7 L0 2 Q-17 8 -22 0', soft(-12, -2, 7, '#262626ad', '#83838365', '#9990'))
    // Slender, slightly hooked keratin bill in two planes.
    m.save()
    m.translate(-14, 0)
    m.scale(0.81, 0.91)
    m.translate(14, 0)
    ink(
      'M-14 1 Q-18 -2 -22 -1 Q-30 1 -38 7 Q-39 8 -36 8.6 L-22 8 Q-17 7 -14 1',
      fade(-26, 0, -24, 8, '#545454', '#383838', '#181818', '#303030'),
    )
    ink('M-37 8.3 Q-28 7 -17 4 Q-20 9 -28 9.5 Q-35 9.6 -37 8.3', '#242424')
    mark('M-37 8.1 Q-31 6.8 -22 5.5 L-16 3.7', 0.66, '#0e0e0e')
    mark('M-36 6.2 Q-26 -.2 -22 .53', 0.86, '#a5a5a5a3')
    mark('M-34 9 Q-28 9.7 -23 8.1', 0.59, '#99999996')
    mark('M-26 2.4 L-24 1.82', 0.83, '#131313')
    m.restore()
    for (let i = 0; i < 32; i++) nap(-16, 2 + rand() * 3, -0.57, 2.5, '#3d3d3d79')
    m.restore()
    return m.canvas
  }
  // A small grey penguin chick at the far side of the pool. Only allocate
  // this little film on visit four. The water sample uses the very same pose.
  let bathStart = null,
    bathFilm
  function hotSpring(cx, top, size) {
    if (bathStart === null || sceneDay !== taipeiDay()) return
    const t = reduced.matches ? 8.3 : (clock - bathStart) / 1000
    const rise = ease((t - 0.31) / 1.84)
    if (rise <= 0) return
    const view = 980 / size
    const depth = (600 - 300) * view - 279
    const scale = min(0.98, depth / 109)
    const water = 769 + min(132, depth * 0.46 + 23)
    // He leans into the water, floats for a few breaths, then tucks his
    // feet to right himself. The head leads the turn in both directions.
    const phase = t % 16
    const lean = ease((phase - 3.75) / 2.65) - ease((phase - 10.86) / 2.24)
    const chin = ease((phase - 3.29) / 2.1) - ease((phase - 10.35) / 1.99)
    const float = lean * lean
    const paddle = lean * (1 - lean) * 4
    const pitch = lean * (1.52 + 0.034 * S(1.7 * t)) + 0.028 * S(1.55 * t)
    const drift = 3.16 * S(0.81 * t) + 1.64 * S(1.41 * t) - lean * (16 - 7 * C((phase - 5.4) * 0.57))
    const px = cx + min(W * 0.152, 0.141 * size) + drift / view
    const py = top + (water + 1.28 * S(t * 1.62)) / view
    const bob = 80 * (1 - rise) + 1.39 * S(1.52 * t) + 0.68 * S(2.19 * t) + 2.06 * S(1.08 * t) ** 6
    if (!bathFilm) bathFilm = sheet(480, 312)
    if (!down) down = chickCoat()
    const m = bathFilm
    const easeBack = ease((0.5 + 0.5 * S(0.86 * t - 0.85) - 0.51) / 0.41)
    const blink = 1 - ease((abs(((t + 0.39) % 4.34) - 2.17) - 0.021) / 0.076)
    const closed = max(easeBack, blink, ease((phase - 6.48) / 0.5) - ease((phase - 9.24) / 0.35))
    const open = 1 - closed
    const listen = 0.5 + 0.5 * S(0.72 * t + 0.32)
    m.clearRect(0, 0, 480, 312)
    m.save()
    m.translate(240, 300)
    m.scale(3, 3)
    m.translate(0, bob - 1.6 * lean + 2.7 * paddle)
    m.rotate(pitch)
    // Far flipper folds behind the breast as the near one sweeps the water.
    m.save()
    m.translate(-24 + lean * 12, -16)
    m.rotate(0.82 + 0.19 * S(1.29 * t) - 0.2 * easeBack - 0.78 * lean + 0.19 * paddle)
    m.drawImage(down, 364, 376, 104, 204, -10, -6, 20, 39)
    m.restore()
    if (lean > 0.22) {
      for (const side of [-1, 1]) {
        const kick = S(t * 3.25 + side * 1.94)
        m.save()
        m.translate(-4 - 3.6 * float + side * 3, 41 + 4.6 * side + float * 1.32 * kick)
        m.rotate(-1.18 + 0.23 * side + 0.25 * kick + 0.35 * paddle)
        m.scale(side > 0 ? 1 : 0.86, 1)
        m.drawImage(down, 8, 364, 88, 96, -11, -17, 22, 24)
        m.restore()
      }
    }
    m.drawImage(down, 0, 0, 480, 352, -60, -41, 120, 88)
    m.save()
    m.translate(18 - 30 * lean, -17 + 3 * lean)
    m.rotate(-0.59 + 0.39 * lean + (0.06 + 0.25 * paddle + 0.21 * float) * S(t * 2.18))
    m.drawImage(down, 364, 376, 104, 204, -13, -8, 26, 51)
    m.restore()
    const head = -3.16 - 1.84 * listen - 11.5 * float
    m.translate(head, -43.64 - 1.3 * S(t * 1.4) + 2 * easeBack + 1.5 * float)
    m.rotate(
      0.01 + 0.08 * S(t * 0.81) + 0.13 * easeBack - 0.15 * S(t * 0.97) ** 8 + chin * 0.48 - lean * 0.94,
    )
    m.scale(0.948 + 0.052 * listen, 1)
    m.drawImage(down, 92, 368, 256, 236, -37, -30, 64, 59)
    // The near eyelid lowers over the corneal highlight as the head tips up.
    m.translate(-11.83, -2.1)
    m.rotate(0.1)
    m.lineCap = 'round'
    m.strokeStyle = '#393939'
    m.lineWidth = 0.78
    m.beginPath()
    m.moveTo(-2.69, 0.02)
    m.quadraticCurveTo(0.26, 1.89 - 5.46 * open, 3.03, -0.66)
    m.stroke()
    if (open > 0.06) {
      m.scale(1, open)
      m.beginPath()
      m.ellipse(0, 0, 2.16, 2.07, 0, 0, P * 2)
      m.fillStyle = gradient(m, 0.1, -2, 0, 2, ['#313131', '#111', '#080808', '#393939'])
      m.fill()
      m.beginPath()
      m.arc(-0.69, -0.82, 0.62, 0, P * 2)
      m.fillStyle = '#eee'
      m.fill()
    }
    m.restore()
    c.save()
    c.translate(px, py)
    c.scale(scale / view, scale / view)
    const alpha = c.globalAlpha
    const wet = alpha * ease(rise / 0.72)
    // Separate reflected strips pick up the surface current and fade with depth.
    for (let i = 0; i < 15; i++) {
      const wave = 1.5 * S(1.5 * i - t * 2.42) + 0.91 * S(i * 0.39 + t * 1.2)
      c.save()
      c.globalAlpha = wet * 0.35 * (1 - i / 15) ** 1.5
      c.translate(wave, 2 + 2.15 * i)
      c.scale(1, -1)
      c.drawImage(m.canvas, 0, 283 - 15 * i + 2 * wave, 480, 15, -80, 0, 160, 2.44)
      c.restore()
    }
    c.globalAlpha = wet
    const under = c.createRadialGradient(0, 0, 1, 0, 0, 53)
    under.addColorStop(0, '#14141494')
    under.addColorStop(1, '#14141400')
    c.save()
    c.scale(1 + 0.48 * lean, 0.16)
    oval(0, 0, 53, 53, under)
    c.restore()
    c.save()
    c.beginPath()
    c.moveTo(-80, -102)
    c.lineTo(80, -102)
    for (let x = 80; x >= -80; x -= 2)
      c.lineTo(
        x,
        0.84 * S(0.23 * x + 2.66 * t) + 0.62 * C(0.52 * x - 1.64 * t) - (0.0023 - 0.00154 * lean) * x * x,
      )
    c.closePath()
    c.clip()
    c.drawImage(m.canvas, -80, -100, 160, 104)
    c.restore()
    // Broken, low-contrast horizontal ripples wrap the partly submerged chest.
    for (let j = 0; j < 4; j++) {
      const p = (0.29 * t + j * 0.25) % 1
      const r = 17 + 61 * p + 26 * lean + 4 * paddle
      c.globalAlpha = wet * (0.39 + 0.12 * paddle) * S(P * p) ** 1.6
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        c.beginPath()
        c.ellipse(0, -2, r, 1.2 + 8 * p, 0, -0.59 + 0.14 * S(t + j), 1.41 + 0.26 * S(1.6 * t + j + side))
        c.strokeStyle = '#232323'
        c.lineWidth = 1.28
        c.stroke()
        c.translate(0, -0.99)
        c.beginPath()
        c.ellipse(0, -2, r, 1.2 + 8 * p, 0, -0.23, 1.48 + 0.44 * C(1.3 * t + j + side))
        c.strokeStyle = '#fff'
        c.lineWidth = 1.23
        c.stroke()
        c.restore()
      }
    }
    c.restore()
  }
  // A shallow, curled lotus leaf. The uneven rim, radial ribs and tiny
  // pools of ink are drawn once, then carried in the same frame as the hand.
  let rainLeaf
  function makeRainLeaf() {
    const m = sheet(384, 144)
    m.scale(6, 6)
    m.translate(32, 12)
    m.lineJoin = m.lineCap = 'round'
    const rim = new Path2D(
      'M-30 3 Q-28 -1 -24 -1 Q-22 -4 -16 -4 Q-13 -8 -7 -7 C-4 -9 1 -8 4 -7 Q10 -9 14 -5 Q21 -6 23 -3 Q27 -3 30 2 Q26 1 22 5 Q17 4 14 6 L6 3 L10 7 Q4 9 -1 7 C-7 10 -8 6 -14 7 Q-19 8 -21 5 Q-27 6 -30 3Z',
    )
    m.strokeStyle = '#e8ebe5b3'
    m.lineWidth = 1.25
    m.stroke(rim)
    m.fillStyle = gradient(m, -3, -9, 1, 8, ['#b5b9b1', '#838981', '#646a63', '#404640', '#242b27'])
    m.fill(rim)
    m.save()
    m.clip(rim)
    for (let j = 0; j < 26; j++) {
      const a = (j * 2 * P) / 26
      const x = 32 * C(a),
        y = 11 * S(a)
      const v = 1.5 * S(j * 8.6)
      m.beginPath()
      m.moveTo(-1, -3.3)
      m.quadraticCurveTo(0.43 * x + v, -3 + 0.45 * y, x, y)
      m.quadraticCurveTo(0.41 * x + v + 4, -2 + 0.45 * y, -1, -3.3)
      m.fillStyle = j % 2 ? '#111b1752' : '#e1e5d827'
      m.fill()
      m.beginPath()
      m.moveTo(-1, -3.3)
      m.quadraticCurveTo(0.44 * x + v, -3.3 + 0.45 * y, x, y)
      m.strokeStyle = j % 3 ? '#e5ead983' : '#d2d9c761'
      m.lineWidth = 0.36 + 0.12 * C(j)
      m.stroke()
    }
    for (let i = 0; i < 270; i++) {
      m.fillStyle = i % 3 ? '#14231b26' : '#eff3ec36'
      m.fillRect(S(i * 52.9) * 30, C(i * 3.7) * 8, 0.22 + 0.44 * S(i) ** 2, 0.25)
    }
    m.restore()
    m.lineWidth = 0.64
    m.strokeStyle = '#2c352dd9'
    m.stroke(rim)
    for (const [x, y, r] of [
      [-16, -1.4, 1.09],
      [-13, -0.96, 0.44],
      [9, -3.8, 0.84],
      [21, 0.46, 0.54],
    ]) {
      m.beginPath()
      m.ellipse(x, y, r * 1.28, r, 0, 0, 2 * P)
      m.fillStyle = gradient(m, x, y - r, x, y + r, ['#fbfffa', '#cad6ce', '#62716a'])
      m.fill()
    }
    return m.canvas
  }
  function shelter(j, t, speed, lowerLeaf, release) {
    if (!rainLeaf) rainLeaf = makeRainLeaf()
    const [x, h, z] = lowerLeaf === 1 ? [-14.5, -2.5, 1.6] : j.haL,
      y = h + 0.14 * z
    const flutter = 0.042 * S(1.37 * t) + 0.018 * S(t * 3.9) + speed * 0.044 * S(t * 8.1)
    const clear = ease((rainAge() - 6.5) / 3.6)
    const a = mix(-0.135 + flutter + 0.19 * clear + 0.38 * j.tip, -0.067, lowerLeaf) - 0.28 * S(P * lowerLeaf)
    const initialX = j.head[0] - 2.1 + 2.11 * S(1.37 * t) - 5.2 * clear + 10.8 * j.tip
    const initialY = j.head[1] - 22.6 + 0.68 * S(t * 2.4)
    const angle = mix(Math.atan2(initialX - x, y - initialY), -1.43, lowerLeaf)
    const length = mix(Math.hypot(initialX - x, initialY - y), 39.6, lowerLeaf)
    const u = x + S(angle) * length,
      v = y - C(angle) * length
    c.save()
    c.beginPath()
    const tilt = 0.026 + flutter * 0.72 - 0.12 * speed
    c.moveTo(x - mix(tilt, S(angle), lowerLeaf) * 4.2, y + C(1.43 * lowerLeaf) * 4.2)
    c.lineTo(x, y)
    c.quadraticCurveTo(mix(x + tilt * 22, (x + u) * 0.5, lowerLeaf), mix(y - 22, y - 1, lowerLeaf), u, v - 1)
    c.lineCap = 'round'
    c.strokeStyle = '#2b302c'
    c.lineWidth = 2.08
    c.stroke()
    c.strokeStyle = '#a8afa2'
    c.lineWidth = 0.67
    c.stroke()
    c.save()
    c.translate(x, y)
    c.globalAlpha *= 1 - release
    c.rotate(Math.atan2(j.elL[1] + 0.14 * j.elL[2] - y, j.elL[0] - x))
    oval(0.32, 0, 2.89, 2.2, '#fffefa')
    oval(-0.12, -1.41, 1.47, 0.84, '#f3f2ec')
    c.restore()
    c.translate(u, v)
    c.rotate(a)
    c.scale(1, 1 - 0.25 * j.tip)
    c.drawImage(rainLeaf, -32, -12, 64, 24)
    if (!reduced.matches) {
      const fall = (t * 0.61) % 1
      if (fall < 0.38 && rainAge() < 7.4) {
        const q = cl((fall - 0.225) / 0.155) ** 2
        const r = 0.3 + 1.02 * ease(fall / 0.19)
        c.globalAlpha *= 1 - q
        oval(-28.9 + 4 * q, 4.3 + q * 36, r, r * (1.48 + q), '#f9fffbde')
      }
    }
    c.restore()
  }

  // The clock starts on arrival and never wraps within this visit.
  const rainAge = () => (stage === 1 ? 0 : reduced.matches ? 22 : max(0, (clock - lightFrom) / 1000))

  // A single feathered shaft, fanned out by the changing breaks between
  // branches. The middle band reaches the sleeper on every aspect ratio.
  let sunRay, tileLight
  const beams = [
    [-0.47, 0.19, 0.91, 0.38],
    [-0.31, 0.074, 1.07, 0.69],
    [-0.226, 0.031, 0.78, 0.41],
    [-0.065, 0.109, 1.26, 0.88],
    [0.033, 0.24, 1.31, 0.61],
    [0.105, 0.04, 1.24, 0.7],
    [0.26, 0.099, 0.99, 0.47],
    [0.44, 0.171, 0.82, 0.37],
  ]
  function sunlightThroughMist(t, dx, dy, light) {
    if (!sunRay) {
      const g = sheet(384, 92)
      // Build the taper and penumbra in the cached print, never use blur
      // on the full-resolution courtyard while the visitor is drawing.
      const tint = g.createLinearGradient(0, 0, 0, 92)
      for (const [p, color] of [
        [0, '#fff6d200'],
        [0.24, '#fff4c940'],
        [0.46, '#fff4cdb3'],
        [0.54, '#fffbdeb6'],
        [0.78, '#ffefbc42'],
        [1, '#fff4bd00'],
      ])
        tint.addColorStop(p, color)
      g.fillStyle = tint
      for (let i = 0; i < 384; i++) {
        const f = i / 384
        g.setTransform(1, 0, 0, 0.046 + 0.954 * f, i, 46 * 0.954 * (1 - f))
        g.globalAlpha = (1 - ease((f - 0.31) / 0.69)) * (0.98 - f * 0.19)
        g.fillRect(0, 0, 1, 92)
      }
      sunRay = g.canvas
      const tile = sheet(192, 48)
      tile.scale(96, 24)
      const wash = tile.createRadialGradient(1, 1, 0, 1, 1, 1)
      wash.addColorStop(0, '#fff1b8')
      wash.addColorStop(0.54, '#ffeeb16b')
      wash.addColorStop(1, '#ffefaa00')
      tile.fillStyle = wash
      tile.fillRect(0, 0, 2, 2)
      tileLight = tile.canvas
    }
    const angle = Math.atan2(dy, dx)
    const distance = Math.hypot(dx, dy)
    const wind = 0.057 * S(t * 0.63) + 0.021 * S(t * 1.19)
    c.save()
    c.rotate(angle)
    for (let i = 0; i < beams.length; i++) {
      const [tilt, width, length, opacity] = beams[i]
      const r = distance * length * 1.19
      const w = distance * width
      c.save()
      c.rotate(tilt + wind + 0.029 * S(t * 0.86 + i * 1.92))
      c.globalAlpha = light * opacity * (0.79 + 0.21 * C(t * 1.06 + i * 1.17))
      c.drawImage(sunRay, 0, -w / 2, r, w)
      c.restore()
    }
    // Very fine motes are visible only as they drift through a shaft.
    if (!reduced.matches)
      for (let i = 0; i < 21; i++) {
        const f = (i * 0.618 + t * (0.019 + 0.006 * C(i))) % 1
        const x = distance * (0.24 + 0.78 * f)
        const y = x * (0.23 * C(i * 9.7) + 0.05 * S(i + 0.71 * t))
        const r = 0.49 + 0.59 * S(i * 0.93) ** 2
        c.globalAlpha = light * S(P * f) * (0.2 + 0.76 * S(i + t * 1.28) ** 4)
        oval(x, y, r, r, '#fffce2')
      }
    c.translate(distance, 0)
    c.rotate(-angle)
    c.translate(15 * S(0.86 * t) + 4 * C(1.41 * t), -1.4)
    const w = min(78, distance * 0.226)
    c.globalAlpha = light * (0.38 + 0.19 * S(0.99 * t))
    c.drawImage(tileLight, -w, -0.23 * w, 2 * w, 0.46 * w)
    c.restore()
  }

  let mistSpectrum
  const sunCenterX = () => W * mix(0.247, 0.123, ease((W - 275) / 670))
  const sunCenterY = (top) => max(35, top + 13)
  function breakInClouds(age, top, size, opacity) {
    const sunlight = ease((age - 6.6) / 3.55)
    if (!sunlight) return
    const bow = ease((age - 8.85) / 3.74)
    const t = reduced.matches ? 0 : now
    const value = c.globalAlpha * opacity
    const sunX = sunCenterX()
    const sunY = sunCenterY(top) + 5 * (1 - sunlight)
    const radius = min(17, max(10.3, W * 0.031))
    c.save()
    c.translate(sunX, sunY)
    c.globalAlpha = value * sunlight
    function glow(r, colors) {
      const wash = c.createRadialGradient(0, 0, 0, 0, 0, r)
      for (const [a, col] of colors) wash.addColorStop(a, col)
      c.fillStyle = wash
      c.fillRect(-r, -r, 2 * r, 2 * r)
    }
    sunlightThroughMist(t, W / 2 - sunX, top + (size * 320) / 980 - sunY, value * sunlight)
    glow(radius * (9 + 0.62 * S(0.82 * t)), [
      [0, '#fffdeced'],
      [0.16, '#ffefbfbe'],
      [0.37, '#ffeab569'],
      [0.65, '#fff2cc35'],
      [1, '#fff7df00'],
    ])
    glow(radius * 1.32, [
      [0, '#fffef6'],
      [0.62, '#fffef4'],
      [0.74, '#fffbdfee'],
      [0.83, '#ffefb854'],
      [1, '#fffdd500'],
    ])
    // A few soft-edged rays slide almost imperceptibly through the mist.
    c.save()
    c.rotate(-0.49 + 0.02 * S(t * 0.37))
    c.scale(1, 4.3)
    glow(42, [
      [0, '#fffcea64'],
      [0.42, '#fff9e42c'],
      [1, '#fff6db00'],
    ])
    c.restore()
    c.restore()
    if (bow) {
      if (!mistSpectrum) {
        // Only part of the bow catches the light. Fade both ends into mist.
        const m = sheet(620, 246)
        const g = m.createRadialGradient(175, 631, 516, 175, 631, 579)
        for (const [stop, col] of [
          [0, '#bbabed00'],
          [0.17, '#ac92db72'],
          [0.32, '#84b5f2b6'],
          [0.47, '#81dbb5ac'],
          [0.6, '#ffeb89cc'],
          [0.75, '#ffb878bf'],
          [0.85, '#fb928780'],
          [1, '#ff928400'],
        ])
          g.addColorStop(stop, col)
        m.fillStyle = g
        m.fillRect(0, 0, 620, 246)
        m.globalCompositeOperation = 'destination-in'
        m.fillStyle = gradient(m, 0, 0, 615, 0, [
          '#0000',
          '#0001',
          '#000a',
          '#000',
          '#0008',
          '#0003',
          '#0000',
        ])
        m.fillRect(0, 0, 620, 246)
        mistSpectrum = m.canvas
      }
      c.save()
      const width = min(W * mix(0.72, 0.47, ease((W - 275) / 138)), 412)
      c.globalAlpha = value * bow * (0.228 + 0.018 * S(0.58 * t))
      c.drawImage(mistSpectrum, W - width * 0.89, max(-6, top * 0.38) - 0.045 * width, width, width * 0.34)
      c.restore()
    }
    const pool = top + (size * 769) / 980
    c.save()
    c.translate(sunX, pool)
    c.globalAlpha = value * sunlight
    c.scale(radius * 4, 600 - pool)
    glow(1, [
      [0, '#fff2c86e'],
      [0.62, '#fff6d831'],
      [1, '#fff5d000'],
    ])
    c.restore()
    c.save()
    c.lineCap = 'round'
    c.strokeStyle = '#fff9df'
    for (let i = 0; i < 25; i++) {
      const y = pool + (0.04 + 0.92 * ((i * 0.618) % 1)) * (600 - pool)
      const x = sunX + radius * S(32 * i + 0.87 * t) * (1 + 0.68 * C(4.6 * i))
      const w = radius * (0.2 + 0.63 * S(i * 17 + t * 0.89) ** 2)
      c.globalAlpha = value * sunlight * (0.08 + 0.52 * S(i * 3.1 + t * 1.32) ** 4)
      c.lineWidth = 0.75 + 0.59 * C(11 * i) ** 2
      c.beginPath()
      c.moveTo(x - w, y)
      c.lineTo(x + w, y)
      c.stroke()
    }
    c.restore()
  }
  // Batch rain strokes by distance and confine the rings to the pool.
  let drops
  function drizzle(top, size, strength = 1) {
    if (scene !== 5 || strength <= 0.001) return
    const age = rainAge()
    breakInClouds(age, top, size, strength)
    const rain = 1 - ease((age - 3.4) / 3.31)
    const rings = 1 - ease((age - 5.35) / 2.18)
    if (rings <= 0) return
    const t = (clock - launch) / 1000
    if (!drops) {
      let seed = 72391
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      drops = Array.from({ length: 1110 }, () => [rnd(), rnd() * 621, rnd()])
    }
    const tilt = 0.123 + 0.038 * S(0.77 * t)
    const roof = top + (size * 325) / 980,
      steps = top + (size * 615) / 980
    const water = top + (size * 769) / 980
    const alpha = c.globalAlpha * strength
    c.save()
    if (rain > 0)
      for (let j = 0; j < 3; j++) {
        const n = min(370, Math.ceil(W * (0.67 - j * 0.16)))
        c.beginPath()
        for (let i = 1; i <= n; i++) {
          const [u, start, v] = drops[i - 1 + j * 370]
          if (start > 621 * Math.sqrt(rain)) continue
          const y = ((start + t * (132 + 54 * j + v * 60)) % 621) - 18
          if (j < 2 && y > roof && y < steps) continue
          const x = u * (W + 106) - tilt * y + 3 * S(t * 0.63 + i)
          const len = 2.66 + j * 1.76 + v * 2.68
          c.moveTo(x, y)
          c.lineTo(x - tilt * len, y + len)
        }
        c.lineWidth = 0.49 + 0.115 * j
        c.strokeStyle = j === 0 ? '#454a47' : '#fff'
        c.globalAlpha = alpha * Math.sqrt(rain) * (j === 0 ? 0.17 : j === 1 ? 0.39 : 0.44)
        c.stroke()
      }
    if (water < 589) {
      const n = min(37, Math.ceil(W / 14))
      for (let i = 0; i < n; i++) {
        const f = t * (0.78 + 0.43 * ((i * 7.219) % 1)) + i * 0.437
        const point = drops[(i * 31 + Math.floor(f) * 53) % drops.length]
        const u = f % 1
        if (u > 0.72) continue
        const x = point[0] * W
        const y = water + 4 + point[2] * (592 - water)
        const r = 1.23 + u * 13
        c.globalAlpha = alpha * rings * (1 - u / 0.72) * 0.66
        c.strokeStyle = '#515653'
        c.lineWidth = 0.87
        c.beginPath()
        c.ellipse(x, y, r, 0.32 + 0.19 * r, 0, -0.2, 5.5)
        c.stroke()
        c.strokeStyle = '#fff'
        c.beginPath()
        c.ellipse(x, y - 0.7, r, 0.32 + 0.19 * r, 0, 0.26, 3.45)
        c.stroke()
      }
    }
    c.restore()
  }

  // Only the fifth arrival needs the silent 6 × 6 strip from the studio's
  // New Year film. It must never hold up the bell or the draw.
  let memoryStrip,
    dreamInk,
    paperPass,
    dreamFrame,
    dreamSample = -1,
    usePoster = false
  function loadMemory() {
    if (memoryStrip) return
    memoryStrip = new Image()
    memoryStrip.decoding = 'async'
    // The already published poster also serves reduced motion and a
    // failed strip request. Neither path starts a second clock.
    const poster = () => {
      memoryStrip.onerror = null
      usePoster = true
      memoryStrip.src = 'yu-new-year-2027.webp'
    }
    if (reduced.matches) poster()
    else {
      memoryStrip.onerror = poster
      memoryStrip.src = 'wind-dream.webp'
    }
  }

  // The paper takes the ink at different speeds along its fibres. Bake
  // the grain once at half resolution, without reading the courtyard back.
  function* dreamPaper() {
    let seed = 27667
    const noise = Float32Array.from({ length: 4096 }, () => {
      seed = (seed * 16807) % 2147483647
      return seed / 1073741824 - 1
    })
    function grain(x, y) {
      const a = Math.floor(x),
        b = Math.floor(y)
      const u = x - a,
        v = y - b
      const i = (a + 64 * b) & 4095
      return mix(
        mix(noise[i], noise[(i + 1) & 4095], u),
        mix(noise[(i + 64) & 4095], noise[(i + 65) & 4095], u),
        v,
      )
    }
    function fibre(x, y) {
      const curl = grain(x * 0.76, y * 0.64)
      x += 0.62 * grain(y + 18, x)
      y += 0.78 * curl
      return (
        0.46 * grain(x, y) +
        0.28 * grain(x * 2.1 + 33, y * 2.45) +
        0.17 * grain(x * 4.4, y * 5.5) +
        0.12 * grain(x * 9.1, y * 11.3)
      )
    }
    const wisp = sheet(180, 84)
    const vapor = wisp.createImageData(180, 84)
    for (let y = 0, i = 0; y < 84; y++) {
      if (y && y % 12 === 0) yield
      for (let x = 0; x < 180; x++, i += 4) {
        const n = fibre(x * 0.032, y * 0.081)
        const cross = (y - 43) / 39 + 0.27 * grain(x * 0.017, 17)
        const w = ease(1 - ((x - 90) / 90) ** 2 - cross ** 2)
        vapor.data[i] = 255
        vapor.data[i + 1] = 253
        vapor.data[i + 2] = 246
        vapor.data[i + 3] = 255 * w * cl(0.52 + n * 1.06)
      }
    }
    wisp.putImageData(vapor, 0, 0)
    const mask = sheet(108, 128)
    const pixels = mask.createImageData(108, 128)
    const spread = new Float32Array(108 * 128)
    const dry = new Float32Array(spread.length)
    const density = new Uint8ClampedArray(spread.length)
    for (let y = 0, i = 0; y < 128; y++) {
      if (y % 10 === 0) yield
      for (let x = 0; x < 108; x++, i++) {
        const u = (x - 53) / 54,
          v = (y - 65) / 64
        const n = fibre(x * 0.094 + 4, y * 0.147 + 7)
        const wash = fibre(x * 0.037, y * 0.052)
        // Separate pools for the canopy and the two faces. A dry corner
        // on either side keeps the outline open to the temple behind it.
        const faces = Math.hypot(u * 0.91, (v - 0.12) * 1.09)
        const canopy = Math.hypot((u + 0.34) * 0.85, (v + 0.58) * 1.37) + 0.18
        const edge = min(faces, canopy) + 0.39 * n + 0.23 * wash
        const bounds = ease(min(x, 107 - x, y * 1.4, (127 - y) * 0.46) / 12)
        density[i] = 255 * bounds * ease((1.08 - edge) / 0.54)
        const cheek = Math.hypot((Math.abs(u + 0.03) - 0.26) * 1.25, v - 0.08)
        const visible = ease((0.48 - cheek) / 0.29)
        spread[i] = mix(0.75 * edge + 0.16 * (0.5 - v) + 0.15 * wash, 0.105, visible)
        dry[i] = mix(0.72 * faces + 0.21 * u - 0.38 * n + 0.28 * wash, 0.1, visible)
      }
    }
    let last = -1
    function bloom(enter, leave, sample) {
      if (sample !== last) {
        const front = enter * 1.48 - 0.23
        const retreat = 1.62 - leave * 1.62
        for (let i = 0; i < density.length; i++) {
          const wet = min(front - spread[i], retreat - dry[i])
          pixels.data[4 * i + 3] = density[i] * ease(wet * 2.73)
        }
        mask.putImageData(pixels, 0, 0)
        last = sample
      }
      return mask.canvas
    }
    return { bloom, wisp: wisp.canvas }
  }

  function roofDream(age, x, y) {
    if (!age || !memoryStrip?.complete || !memoryStrip.naturalWidth) return
    const time = age - 15.35
    // Use short batches on the normal fifth-visit frames while it rains.
    // Finish synchronously if the clock jumped or reduced motion is on.
    if (!dreamInk) {
      if (!paperPass) paperPass = dreamPaper()
      let pass = paperPass.next()
      if (!pass.done && time <= 0) return
      while (!pass.done) pass = paperPass.next()
      dreamInk = pass.value
      paperPass = null
      dreamFrame = sheet(216, 256)
    }
    if (time <= 0) return
    const still = reduced.matches
    const phase = still ? 8 : time % 17.8
    const enter = cl((phase - 0.9) / 4.92)
    const leave = cl((phase - 10.2) / 5.6)
    const mist = ease(phase / 2.7) * (1 - ease((phase - 13.1) / 4.38))
    if (!mist) return
    const drift = still ? 0 : S(time * 0.57)
    const alpha = c.globalAlpha
    const wide = ease((gateSize() - 650) / 146)
    const tint = ease(enter * 1.4) * (1 - ease(leave * 1.06))
    c.save()
    c.translate(x, y)
    // A strand of mist rises from the sleeper, then thins out along the eaves.
    function wisp(dx, dy, w, h, opacity, angle) {
      c.save()
      c.translate(dx, dy)
      c.rotate(angle)
      c.globalAlpha = alpha * mist * opacity
      c.drawImage(dreamInk.wisp, -w / 2, -h / 2, w, h)
      c.restore()
    }
    wisp(21 + 4 * drift, -30 - 7 * enter, 89, 21, 0.69, -0.79 + 0.14 * drift)
    wisp(37 - 6 * drift, -44 - 6 * enter, 113, 33, 0.6, -0.48)
    c.translate(69 + 2.15 * drift + 5 * leave, -94 - 11 * enter + 10 * wide - 6 * leave)
    const scale = 0.68 - 0.06 * wide
    c.scale(scale, scale)
    const spread = 20 * drift + 52 * leave
    wisp(6 + spread, -41, 380, 162, 0.66, -0.21)
    wisp(-18 - spread * 0.49, 27, 339, 186, 0.75, 0.18)
    if (tint > 0) {
      const frame = usePoster ? 0 : min(35, max(0, (phase - 3.63) * 7.42))
      const a = Math.floor(frame)
      const m = dreamFrame
      function expose(i, opacity) {
        m.globalAlpha = opacity
        m.drawImage(memoryStrip, (i % 6) * 216, Math.floor(i / 6) * 256, 216, 256, 0, 0, 216, 256)
      }
      const edge = Math.round((enter + leave) * 128)
      const sample = frame + 64 * edge
      if (sample !== dreamSample) {
        if (usePoster) m.drawImage(memoryStrip, 0, 218, 720, 854, 0, 0, 216, 256)
        else expose(a, 1)
        if (frame > a) expose(a + 1, frame - a)
        m.globalAlpha = 1
        m.globalCompositeOperation = 'destination-in'
        m.drawImage(dreamInk.bloom(enter, leave, edge), 0, 0, 216, 256)
        m.globalCompositeOperation = 'source-over'
        dreamSample = sample
      }
      c.globalAlpha = alpha * tint * 0.96
      c.drawImage(m.canvas, -108, -128)
    }
    // A different front passes across the memory on the way out.
    wisp(-68 + 76 * enter + spread, 78 - 50 * leave, 323, 87, 0.86, -0.16)
    wisp(69 - 48 * enter - spread, -102 + 90 * leave, 289, 74, 0.68 - 0.52 * tint, 0.07)
    c.restore()
  }

  // Face the visitor. The right hand is on screen left and holds the
  // stem, while the other palm takes the weight on the wet tiles.
  function seatedDoll(cx, top, size, opacity = 1) {
    if (opacity < 0.001) return
    const t = reduced.matches ? 2 : (clock - launch) / 1000
    // Eyes catch the light first, then the chin follows. Hold the gaze
    // through the pause before the hand starts to lower the lotus.
    const age = rainAge()
    const glance = ease((age - 7.24) / 0.85) * (1 - ease((age - 10.02) / 0.93))
    const lift = ease((age - 7.45) / 1.18) * (1 - ease((age - 10.12) / 1.17))
    const tip = ease((age - 7.26) / 1.32) * (1 - ease((age - 9.83) / 1.04))
    const dx = cx - sunCenterX()
    const dy = top + (size * 295) / 980 - sunCenterY(top)
    const elevation = Math.atan2(dy, dx)
    const lookUp = S(elevation)
    const lookLeft = C(elevation)
    const breathe = S(t * 1.61),
      sway = (0.86 * S(t * 0.87) + 0.33 * S(1.62 * t)) * (1 - 0.82 * lift) - 0.88 * lift
    const nod = 0.18 + 0.076 * breathe + 0.16 * S(t * 0.7) ** 8
    const j = {
      hip: [0, -3, 0],
      sh: [sway, -18.88 - 0.47 * breathe, -1.1],
      head: [
        sway * 1.72 - 1.42 * lift * lookLeft,
        -30.46 - 0.57 * breathe - lift * (1.1 + 1.24 * lookUp),
        1.83 - 2.1 * lift,
      ],
    }
    // Footfalls follow the distance along the tiles. The hands take the
    // weight just before the hips settle and the feet drop over the eave.
    const step = reduced.matches ? 1 : cl((t - 13.72) / 1.63)
    const travel = 1 - (1 - step) ** 1.29
    const sit = reduced.matches ? 1 : ease((t - 15.31) / 0.72)
    const speed = 1 - ease((step - 0.75) / 0.25)
    const yaw = mix(-0.86 * (1 - ease((step - 0.73) / 0.27)), -0.04 * sway, sit)
    const phase = travel * 6 * P,
      hop = speed * 2.1 * S(phase) ** 2
    const at = (f, h, side = 0) => [S(yaw) * f + C(yaw) * side, h, C(yaw) * f - S(yaw) * side]
    const foot = -19.5 - hop
    const lean = 2.7 * speed + 4.2 * S(P * sit)
    function place(key, pose, weight = sit) {
      if (weight < 1) j[key] = pose.map((v, i) => mix(v, j[key][i], weight))
    }
    if (sit < 1) {
      place('hip', at(0, foot))
      place('sh', at(lean, foot - 15.8))
      place('head', at(lean + 1.4, foot - 27.3))
    }
    c.save()
    c.translate(cx + (size * 58 * (1 - travel)) / 980, top + (size * (293 + 32 * travel)) / 980)
    c.scale(size / 980, size / 980)
    const perspective = 0.86 + 0.14 * travel
    c.scale(perspective, perspective)
    c.globalAlpha *= opacity * (reduced.matches ? 1 : ease((t - 13.51) / 0.36))
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    shade.addColorStop(0, '#111111c9')
    shade.addColorStop(1, '#11111100')
    function contact(x, y, w, h) {
      c.save()
      c.translate(x, y)
      c.scale(w, h)
      c.fillStyle = shade
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    const rest = ease((age - 12.34) / 2.62)
    contact(1, 0, 18, 3.13)
    for (const dir of [-1, 1]) {
      const k = dir < 0 ? 'L' : 'R'
      const kick = S(t * 2.17 + dir * 1.85)
      j['sh' + k] = [sway + 6 * dir, j.sh[1], -0.6]
      j['el' + k] = [dir * 11.04 + 0.4 * sway, -10.1, -1.47]
      j['ha' + k] = [dir * 14.48, -1.09, 1.52]
      j['hip' + k] = [dir * 3.6, -3.11, 1]
      j['kn' + k] = [dir * 4.77, 0.28, 10.24]
      j['an' + k] = [dir * 5.01 + 1.18 * kick, 10.01 - 0.71 * kick, 11.1 + 3 * kick]
      j['to' + k] = [dir * 6.33 + 1.17 * kick, 10.27 - 0.84 * kick, 16.7 + 3 * kick]
      if (sit < 1) {
        const stride = dir * 10.9 * S(phase) * speed
        const lift = max(0, dir * C(phase)) * speed
        const heel = -1.8 - 7.2 * lift
        const knees = 4 + 3.1 * lift + stride * 0.5
        place('hip' + k, at(0, foot, 3.6 * dir))
        place('kn' + k, at(knees, (heel + foot) * 0.5 - 2 * lift, 4.1 * dir))
        place('an' + k, at(stride, heel, 4.4 * dir), ease((sit - 0.21) / 0.78))
        place('to' + k, at(stride + 5.2, heel + 0.45, 4.7 * dir), ease((sit - 0.19) / 0.8))
        place('sh' + k, at(lean, foot - 15.8, dir * 6))
        place('el' + k, at(lean - 2 - 0.51 * stride, foot - 7.5, dir * 8))
        place(
          'ha' + k,
          at(lean + 4 - 0.84 * stride, foot - 1 - abs(stride) * 0.34, dir * 9.4),
          ease(sit / 0.87),
        )
      }
      if (sit > 0 && rest < 1) {
        const seated = sit * (1 - rest)
        if (dir > 0) contact(14.87 * dir, 1.17, 5.1 * seated, 1.69)
        contact(dir * 4.52, 6, 4.07 * seated, 7.94 * seated)
      }
    }
    // Pose the grip before drawing the arm. Both segments keep their
    // lengths while the elbow bends down and slightly away from the ribs.
    const shoulder = j.shL
    const swing = S(phase + 0.35) * speed
    const hand = [
      shoulder[0] - 10.4 + 0.52 * S(1.37 * t) + 0.72 * swing - 2.15 * tip,
      shoulder[1] + 1.26 - 0.52 * S(t * 1.37) - 0.64 * speed * C(phase) + 0.58 * S(sit * P) - 2.4 * tip,
      shoulder[2] + 9.46 + 0.52 * swing,
    ]
    const upper = 9.76,
      lower = 10.14
    const vec = hand.map((n, i) => n - shoulder[i])
    const distance = Math.hypot(...vec)
    const axis = vec.map((v) => v / distance)
    const along = (distance ** 2 + upper ** 2 - lower ** 2) / (2 * distance)
    const pole = [0.08 + 0.13 * speed, 1, -0.29]
    const dot = pole.reduce((sum, v, i) => sum + v * axis[i], 0)
    const bend = pole.map((v, i) => v - axis[i] * dot)
    const radius = Math.sqrt(max(0, upper ** 2 - along ** 2)) / Math.hypot(...bend)
    j.elL = shoulder.map((v, i) => v + along * axis[i] + radius * bend[i])
    j.haL = hand
    j.holdsLeaf = true
    j.tip = tip
    // Set the stalk on the tiles before shifting weight onto the other
    // palm. Keep the leaf anchored while the hips and shoulders roll back.
    const lowerLeaf = ease((age - 10.18) / 1.92)
    const letGo = ease((age - 12.03) / 0.66)
    const settle = ease((age - 14.18) / 1.21)
    const shut = ease((age - 14.55) / 0.74)
    const move = (key, target, p) => {
      j[key] = j[key].map((v, i) => mix(v, target[i], p))
    }
    if (lowerLeaf > 0) {
      move('haL', [-14.5, -2.5, 1.6], lowerLeaf)
      move('elL', [-15.3, -10.88, 1], lowerLeaf)
      contact(-45, -0.46, 32 * lowerLeaf, 3.2 * lowerLeaf)
      if (letGo > 0) {
        // The planted left hand takes the weight first. The spine pivots
        // over the pelvis, then the cheek settles into the folded arm.
        const arc = 1.535 * rest - 0.085 * S(P * rest)
        const rise = S(arc)
        const hx = 0.55 * rest
        const hy = -3 - 2.55 * rise
        const sx = hx + 15.75 * rise
        const sy = hy - (15.8 + 0.33 * breathe) * C(arc) - 0.24 * rest * breathe
        const tilt = arc - 0.23 * S(P * rest)
        const headY = sy - 11.65 * C(tilt)
        move('hip', [hx, hy, 0], rest)
        move('sh', [sx, sy, -1.1], letGo)
        move('head', [sx + 11.7 * S(tilt), mix(headY, -10.12, settle), 0.8], letGo)
        for (const dir of [-1, 1]) {
          const side = dir < 0 ? 'L' : 'R'
          move(
            'sh' + side,
            [sx + dir * (5.7 * C(arc) + 0.56 * rise), sy + 3.47 * dir * rise, -4.3 * dir * rise],
            letGo,
          )
          move('hip' + side, [hx + 3.6 * dir * C(arc), hy + 2.3 * dir * rise, dir * rise], letGo)
        }
        // The upper leg finds a tile. The left knee remains over the lip;
        // gravity carries the shin and then the tip of the foot past it.
        const stretch = ease((age - 12.38) / 2.36)
        const drape = ease((age - 13.17) / 2.27)
        const relax = ease((age - 14.36) / 1.68)
        const ankleSwing = 1.12 * S(P * relax) - 0.29 * S(1.46 * t) * relax
        move('knL', [-9.61, -7.5 - 4 * S(P * stretch), -2.1], stretch)
        move('anL', [-18.2, -2.71 - 7.1 * S(P * stretch), -1.9], stretch)
        move('toL', [-22.62, -2.02 - 7.3 * S(P * stretch), -1.3], stretch)
        move('knR', [-8.33, -0.96, 5.6], drape)
        move('anR', [-16.64 + 5.94 * relax + ankleSwing, 7.22 - 3.8 * S(P * drape), 7.9], drape)
        move(
          'toR',
          [-20.97 + 6.41 * relax + 1.36 * ankleSwing, 7.75 + 1.65 * relax - 3.3 * S(P * drape), 8.1],
          drape,
        )
        const fold = ease((age - 12.51) / 2.35)
        move('elL', [sx - 8.1, sy - 0.2 + 6.48 * C(arc), 6], letGo)
        move('haL', [-11 + 14.17 * fold, -3.4 - 11.7 * S(P * fold) - 4.4 * fold - 0.28 * breathe, 7], letGo)
        const forearm = ease((age - 13.03) / 1.98)
        move('elR', [12.8 + 10.67 * rise, -10.02 + 8.3 * rise, -2], letGo)
        move('haR', [14.6 + 17.02 * forearm, -1.27 - 0.89 * forearm, -2.7], letGo)
        contact(2.1, 0.4, 35 * rise, 3.26 * rise)
        contact(27.4, -0.3, 13.7 * rise, 2.5 * rise)
        contact(-19, -0.16, 7.33 * stretch, 1.91 * stretch)
        contact(-10.6, 6.3, 4.4 * drape, 9 * drape)
      }
    }
    if (letGo > 0) shelter(j, t, speed, lowerLeaf, letGo)
    const turn = yaw * (1 - rest) - lift * (0.33 + 0.34 * lookLeft)
    const pitch = nod * (1 - rest) - 0.38 * rest - lift * (0.38 + 0.53 * lookUp)
    foldedDoll(c, j, turn, pitch, null, ease((travel - 0.61) / 0.36))
    if (!letGo) shelter(j, t, speed, lowerLeaf, letGo)
    if (sit > 0.9 && rest < 1) {
      c.save()
      c.globalAlpha *= 1 - rest
      c.beginPath()
      c.moveTo(j.haR[0], j.haR[1])
      c.quadraticCurveTo(j.haR[0] + 1, j.haR[1] + 1.32, j.haR[0] + 3.5, j.haR[1] + 1.4)
      c.lineCap = 'round'
      c.strokeStyle = '#f9f8f2'
      c.lineWidth = 2.71
      c.stroke()
      c.restore()
    }
    c.save()
    c.translate(
      j.head[0] + 5.4 * S(yaw) * (1 - rest) - (1.4 + 2.6 * lookLeft) * glance,
      j.head[1] + 0.44 + 0.14 * j.head[2] - 1.21 * rest - (1.46 + 2.65 * lookUp) * glance,
    )
    c.rotate(0.068 * sway * (1 - rest) + 1.15 * rest - 0.23 * lift)
    const blink = 1 - 0.94 * ease(1 - abs(((t + 0.6) % 5.19) - 2.6) / 0.127)
    for (const d of [-1, 1]) {
      const x = d * 3.34 * C(0.86 * turn)
      if (shut < 0.82)
        oval(x, 0.29, 1.01, max(0.23, 1.38 * blink * (1 - shut) * (1 - 0.14 * lift)), '#424242')
      if (shut > 0.48) {
        c.beginPath()
        c.moveTo(x - 1.2, 0.14)
        c.quadraticCurveTo(x, 0.99, x + 1.2, 0.14)
        c.lineCap = 'round'
        c.lineWidth = 1.05
        c.strokeStyle = '#55534e'
        c.stroke()
      }
    }
    c.restore()
    roofDream(age, j.head[0], j.head[1])
    c.restore()
  }
  // The messenger replaces the gate figure only on the third visit.
  // The fourth visit keeps both the stretching figure and the chick.
  function residents(cx, top, size) {
    if (scene === 5) seatedDoll(cx, top, size)
    else if (scene === 3) roofScene(cx, top, size)
    else {
      gateDoll(cx, top, size)
      if (scene === 4) hotSpring(cx, top, size)
    }
  }

  function temple() {
    if (!ready) prepareScenery(true)
    let k = gateSize()
    c.fillStyle = '#f6f6f6'
    c.fillRect(0, 0, W, 600)
    c.drawImage(courtInk, W / 2 - 0.74 * k, 300 - 0.74 * k, 1.48 * k, 1.48 * k)
    breezeTrees(W / 2, 300 - 0.5 * k, k)
    current(W / 2, 300 - 0.5 * k, k)
    lanterns(W / 2, 300 - 0.5 * k, k)
    drizzle(300 - 0.5 * k, k)
    residents(W / 2, 300 - 0.5 * k, k)
    vapor(W / 2, 300 - 0.5 * k, k)
  }
  let guide = 0
  const rocks = [],
    fog = sheet(460, 175),
    cards = []
  function emblem(m, id, x, y, size, ink = '#242620') {
    m.save()
    m.translate(x, y)
    m.scale(size / 100, size / 100)
    m.translate(-50, -50)
    m.fillStyle = ink
    m.strokeStyle = ink
    m.lineCap = 'round'
    m.lineJoin = 'round'
    function trace(d, w = 0) {
      let p = new Path2D(d)
      if (w) {
        m.lineWidth = w
        m.stroke(p)
      } else m.fill(p)
    }
    function dot(x, y, r) {
      m.beginPath()
      m.arc(x, y, r, 0, P * 2)
      m.fill()
    }
    if (id === 0) {
      trace(
        'M5 72 Q20 59 29 36 Q31 32 37 44 L49 13 Q52 6 55 17 L69 49 L77 39 L96 72 L87 70 L76 48 L61 68 L64 54 L51 25 L35 63 L30 52 L15 73Z',
      )
      trace('M22 78 Q49 69 81 76 Q53 76 32 83 Z')
      trace('M47 64 L53 38 L55 58 Z')
      dot(75, 21, 6)
    } else if (id === 1) {
      trace('M9 53 C23 54 19 35 37 37 C39 7 85 14 79 41 C75 56 52 54 54 40 C55 32 66 31 67 39', 6.2)
      trace('M14 62 C31 67 35 47 44 56 C57 69 84 60 92 52 C83 74 61 72 43 62 Q26 76 14 62')
      trace('M32 80 Q40 71 55 77 Q69 81 82 74 Q71 87 54 82Z')
    } else if (id === 2) {
      trace('M61 6 C9 22 8 79 59 92 Q74 94 84 81 C42 75 33 36 61 6 M41 31 Q28 52 51 78 Q19 60 41 31', '')
      dot(70, 39, 6.4)
      trace('M61 19L65 27L73 28L65 31L61 38L59 31L52 29L59 26Z')
      trace('M48 57 Q63 53 86 57 M61 65 L74 65', 2.6)
    } else if (id === 3) {
      trace(
        'M50 6L54 28Q69 19 76 16Q69 30 54 36L55 51L87 36Q76 52 54 60L51 82L66 91L48 86L31 92L44 81L47 65Q22 58 12 43Q32 54 46 57L46 41L27 24L46 32Z',
      )
      trace('M14 35Q24 27 37 34M63 30Q77 23 85 31M4 56Q15 48 32 60M67 54Q83 45 94 51M37 17Q54 2 64 15', 4.8)
    } else {
      trace('M49 6C41 17 31 25 31 37Q31 51 48 51 C75 50 65 25 49 6M49 18 C76 57 21 51 49 18', '')
      trace('M3 66 Q21 49 42 60 Q56 66 70 58 Q84 51 97 61 Q86 57 72 65 Q54 74 36 65 Q23 60 3 66')
      trace('M14 78 Q24 69 42 76 T86 71 M32 88 Q47 83 60 88', 4)
    }
    m.restore()
  }
  function adorn(m, i) {
    m.save()
    m.strokeStyle = '#59595985'
    m.lineWidth = 1.45
    m.strokeRect(18, 21, 128, 357)
    m.fillStyle = '#4e4e4e'
    m.beginPath()
    m.arc(82, 70, 4.5, 0, 2 * P)
    m.fill()
    m.strokeStyle = '#4e4e4e80'
    m.beginPath()
    m.moveTo(82, 81)
    m.lineTo(82, 111)
    m.stroke()
    m.beginPath()
    m.arc(82, 192, 55, -1.24, 4.31)
    m.stroke()
    emblem(m, i, 82, 193, 104)
    m.strokeStyle = '#3d3d3d99'
    m.lineWidth = 1.8
    for (let j = 0; j < 4; j++) {
      m.beginPath()
      for (let x = 20; x < 145; x++) m.lineTo(x, 320 + j * 6 + 6 * S(0.065 * x - 0.27 * j + i))
      m.stroke()
    }
    m.restore()
  }

  function* prepare() {
    yield* initHaze()

    let state = 75391,
      R = () => (state = (state * 16807) % 2147483647) / 2147483647
    for (let j = 0; j < 10; j++) {
      let m = sheet(448, 640),
        rim = [],
        off = 0
      for (let i = 0; i < 448; i++) {
        off = 0.9 * off + R() * 6 - 3
        let u = i / 448,
          y = 125 + 420 * u ** (1.6 + 0.7 * S(j * 51)) + 24 * S(i * 0.038 + j) + 9 * S(i * 0.12) + off
        rim.push(y)
        m.fillRect(i, y, 1, 640 - y)
        if (R() < 0.21) {
          let h = 12 + R() * 48
          m.fillRect(i, y - h, 1.6, h + 3)
          for (let k = 0; k < 70; k++) {
            let z = R(),
              x = i + (R() - 0.5) * z * h * 0.48
            m.fillRect(x, y - h + z * h, 1 + R() * 3, 1 + R() * 2)
          }
        }
      }
      m.globalCompositeOperation = 'source-in'
      let sx = j % 2 ? 0 : 465
      let ratio = rock.width / 700
      m.drawImage(
        rock,
        sx * ratio,
        (60 + j * 11) * ratio,
        226 * ratio,
        (520 - j * 10) * ratio,
        0,
        0,
        448,
        640,
      )
      m.globalCompositeOperation = 'source-atop'
      m.fillStyle = gradient(m, 0, 0, 410, 540, ['#1114', '#08080899', '#1114', '#efefef88'])
      m.fillRect(0, 0, 448, 640)
      m.globalCompositeOperation = 'destination-in'
      m.fillStyle = gradient(m, 0, 405, 0, 636, ['white', '#ffff', '#fff6', '#fff0'])
      m.fillRect(0, 0, 448, 640)
      let fade = m.createLinearGradient(0, 0, 448, 0)
      for (let [p, col] of [
        [0, '#fff0'],
        [0.23, 'white'],
        [0.78, 'white'],
        [1, '#fff0'],
      ])
        fade.addColorStop(p, col)
      m.fillStyle = fade
      m.fillRect(0, 0, 448, 640)
      let dst = sheet(448, 640)
      dst.filter = 'blur(0.78px)'
      dst.drawImage(m.canvas, 0, 0)
      rocks.push(dst.canvas)
      yield
    }
    for (let j = 0; j < 130; j++) {
      let x = 100 + 260 * R(),
        y = 70 + R() * 40,
        r = 14 + R() * 49
      let f = fog.createRadialGradient(x, y, 0, x, y, r)
      f.addColorStop(0, '#ffffff38')
      f.addColorStop(1, '#ffffff00')
      fog.fillStyle = f
      fog.fillRect(x - r, y - r, r * 2, r * 2)
    }
    for (let i = 0; i < 5; i++) {
      let m = sheet(164, 405)
      m.beginPath()
      for (let k = 0; k < 150; k++) m.lineTo(9 + 2 * S(k * 0.08 + i) + 1.6 * R(), 9 + k * 2.55)
      for (let k = 0; k < 144; k++) m.lineTo(10 + k, 390 + 3 * S(k * 0.041 + i) + 5 * R())
      for (let k = 149; k >= 0; k--) m.lineTo(152 + 3 * S(k * 0.076 + i) + 3 * R(), 9 + k * 2.55)
      for (let k = 144; k >= 0; k--) m.lineTo(10 + k, 8 + 4 * R())
      m.closePath()
      m.clip()
      m.fillStyle = gradient(m, 0, 0, 145, 390, [
        '#b1b1b1',
        '#f0f0f0',
        '#dedede',
        '#fafafa',
        '#e7e7e7',
        '#fafafa',
        '#bdbdbd',
      ])
      m.fillRect(0, 0, 164, 405)
      for (let k = 0; k < 6600; k++) {
        m.fillStyle = R() < 0.48 ? '#2929291a' : '#fff5'
        m.fillRect(R() * 164, R() * 405, R() * 7, 1)
      }
      adorn(m, i)
      cards.push(m.canvas)
      yield
    }
    yield* buildTemple()
  }
  function tags(skip = -1) {
    let span = gateSize()
    for (let i = 0; i < 5; i++) {
      if (i === skip || (single >= 0 && i !== single)) continue
      let x = W / 2 + tagOffset(i) * span * 0.099,
        y = 300 - span * 0.081 + 2 * S(i * 3),
        w = 0.086 * span,
        h = span * (0.166 + 0.004 * S(i))
      c.save()
      c.translate(x, y)
      c.rotate(0.037 * S(i * 9) + 0.019 * S(now * 1.8 + i))
      c.shadowColor = '#090909c9'
      c.shadowOffsetY = 4
      c.shadowOffsetX = 4
      c.shadowBlur = 6
      c.drawImage(cards[i], -w / 2, -5, w, h)
      c.shadowBlur = 0
      c.shadowOffsetY = 1
      c.shadowOffsetX = 0
      oval(0, 1, 3.2, 3.1, '#252526')
      oval(-0.7, 0, 1.3, 1, '#ccc')
      c.restore()
    }
  }
  const clouds = []
  function* initHaze() {
    if (clouds.length) return
    let state = 11937,
      random = () => (state = (state * 16807) % 2147483647) / 2147483647
    let M = Array.from({ length: 65536 }, random)
    function noise(x, y) {
      let a = x | 0,
        b = y | 0,
        dx = ease(x - a),
        dy = ease(y - b),
        i = a + 256 * b
      return mix(
        mix(M[i & 65535], M[(i + 1) & 65535], dx),
        mix(M[(i + 256) & 65535], M[(i + 257) & 65535], dx),
        dy,
      )
    }
    for (let j = 0; j < 4; j++) {
      let m = sheet(420, 176),
        pix = m.createImageData(420, 176),
        data = pix.data
      for (let y = 0, k = 0; y < 176; y++) {
        if (y && y % 22 === 0) yield
        for (let x = 0; x < 420; x++, k += 4) {
          let u = x / 210 - 1,
            v = y / 88 - 1,
            X = 9 + x / 56 + j * 19,
            Y = 2 + y / 40 + j * 7
          let n = 0,
            q = 0.55
          for (let l = 0; l < 6; l++) {
            n += q * (noise(X, Y) - 0.5)
            let z = X
            X = 1.95 * X + 0.73 * Y
            Y = 600 - 0.73 * z + 1.95 * Y
            q *= 0.54
          }
          let border = ease((1 - u * u) * 2) * ease((1 - v * v) * 1.8)
          let lum = cl(0.45 + 1.12 * n + 0.36 * v),
            a = ease(0.84 - 1.28 * (u * u + 0.65 * v * v) + 1.48 * n)
          let value = 221 + 34 * lum
          data[k] = data[k + 1] = data[k + 2] = value
          data[k + 3] = 255 * border * a
        }
      }
      m.putImageData(pix, 0, 0)
      clouds.push(m.canvas)
    }
  }
  function cloudRun(t, returning) {
    let strength =
      ease((t - 1.87) / 1.74) * (1 - ease((t - (returning ? 8.18 : 9.7)) / (returning ? 2.56 : 2.75)))
    if (!strength) return
    let u = cl((t - 1.65) / 9.65),
      z = 68 * (u - S(2 * P * u) * 0.107),
      F = min(470, W * 0.72)
    let center = W / 2 + W * 0.042 * S(z * 0.17),
      horizon = 284 + 15 * S(z * 0.26)
    for (let i = 43; i >= 0; i--) {
      let side = i % 2 ? 1 : -1,
        D = 1.92 * i + 2.7 - z + (returning ? 1.41 : 0)
      if (D < 0.66 || D > 24) continue
      let p = F / D,
        near = cl((11 - D) / 9),
        g = i * 1.573 + (returning ? 5 : 0)
      let x = center + side * (1.09 + 0.44 * S(i * 3.97) + 0.33 * S(t * 0.88 + g)) * p
      let y = horizon + (0.31 + 0.99 * S(i * 4.41) + 0.28 * C(g + t * 0.91)) * p
      let w = p * (3.3 + 0.8 * C(i * 6.9)),
        h = p * (0.6 + 0.36 * (0.5 + 0.5 * C(i * 3.5)))
      if (x + w * 0.5 < 0 || x - w * 0.5 > W || y + h < 0 || y - h > 600) continue
      let opacity = strength * ease((D - 0.66) / 1.72) * ease((24 - D) / 17) * (0.37 + 0.24 * near)
      if (t > 6.25 && y < horizon - 12 && !returning) opacity *= 0.5
      c.save()
      c.translate(x, y)
      c.rotate(side * (0.08 * S(i * 5) + 0.11 * near * S(t * 0.76 + i)))
      c.globalAlpha = opacity
      c.drawImage(clouds[i % 4], -w * 0.5, -h * 0.5, w, h)
      c.globalAlpha = opacity * 0.46
      c.drawImage(clouds[(i + 1) % 4], -0.63 * w, -h * 0.14, w * 1.28, h * 0.41)
      c.restore()
    }
    for (let i = 0; i < 2; i++) {
      let f = (t - (returning ? 4.36 : 4.86) - i * 2.75) / 1.09
      if (f < 0 || f > 1) continue
      let w = W * (1.41 + f * 1.72)
      c.save()
      c.globalAlpha = strength * S(f * P) ** 2 * 0.61
      c.translate(W * (0.38 + f * 0.21), 235 + f * 220)
      c.rotate(i ? 0.15 : -0.18)
      c.drawImage(clouds[2 + i], -w / 2, -95 - 105 * f, w, 195 + 210 * f)
      c.restore()
    }
  }

  function canyon(t) {
    let u = cl((t - 1.65) / 9.65),
      z = 68 * (u - S(2 * P * u) * 0.107),
      air = ease((t - 1.65) / 1.7) * (1 - ease((t - 8.45) / 3.22))
    let returning = stage === 4,
      path = (v) =>
        returning
          ? 1.55 * S(v * 0.201 + 2) + 1.1 * S(v * 0.123)
          : 1.92 * S(v * 0.179) + 0.93 * S(v * 0.288 + 0.7),
      x = path(z),
      yaw = Math.atan((path(z + 6) - x) / 6),
      F = min(470, W * 0.71),
      bank = 0.068 * S(z * 0.195 + 0.6)
    c.save()
    c.translate(W / 2, 290 + 23 * S(z * 0.28))
    c.rotate(bank * air)
    let h = returning ? 3.2 + 0.98 * S(z * 0.19) : 2.08 + 0.36 * S(z * 0.33)
    function point(worldX, worldY, worldZ) {
      let dx = worldX - x,
        dz = worldZ - z,
        d = dz * C(yaw) + dx * S(yaw)
      if (d < 0.65) return null
      return [(F * (dx * C(yaw) - dz * S(yaw))) / d, (F * (h - worldY)) / d, F / d, d]
    }
    let lead = point(path(z + 8), 1.9, z + 8)
    guide = air * max(-0.21, min(0.21, lead ? lead[0] / W : 0))

    for (let i = 58; i >= 0; i--) {
      let v = 2 + i * 1.25
      if (v <= z - 4 || v > z + 32) continue
      let side = i % 2 ? 1 : -1,
        width = 2.92 + S(i * 7) * 0.53
      let p = point(path(v) + side * width, 0, v)
      if (p) {
        let [X, Y, k, d] = p,
          amt = air * ease((26 - d) / 17) * ease((d - 0.7) / 2)
        let H = 8.7 + 2.5 * S(7 * i) + 1.6 * C(i * 9),
          L = 7.8 + S(i * 47) * 2
        if (abs(X) < W + L * k) {
          c.save()
          c.translate(X, Y)
          c.scale(-side, 1)
          c.globalAlpha = amt
          c.drawImage(
            rocks[(i * 3 + Math.floor(i / 7) + (returning ? 3 : 0)) % 10],
            -L * k,
            -H * k * 0.81,
            L * k,
            H * k,
          )
          c.restore()
        }
      }
      for (let n = 0; n < 2; n++) {
        let p = point(path(v) + side * (1.36 + n * 0.97), 1.9 + 1.55 * S(i * 8 + n * 2.5), v + 0.8)
        if (!p) continue
        let [X, Y, k, d] = p
        c.globalAlpha = air * ease((d - 0.6) / 1.8) * ease((26 - d) / 13) * (0.215 + 0.13 * S(i * 13))
        c.drawImage(fog.canvas, X - 2.3 * k, Y - 0.43 * k, 4.6 * k, 0.84 * k)
      }
    }
    c.restore()
  }

  // Use the same overhanging leaves for the temple and their distorted reflection.
  const maple = []
  function canopy() {
    if (maple.length) return
    for (let [x, y, w, h] of [
      [0, 178, 152, 143],
      [624, 0, 164, 174],
    ]) {
      let leaf = sheet(w, h)
      if (x) {
        leaf.translate(w, 0)
        leaf.scale(-1, 1)
      }
      leaf.drawImage(atlas, x, y, w, h, 0, 0, w, h)
      let pixels = leaf.getImageData(0, 0, w, h),
        d = pixels.data
      for (let i = 0; i < d.length; i += 4) {
        let u = ((i / 4) % w) / w,
          v = Math.floor(i / 4 / w) / h
        let mask = ease((153 - d[i + 1]) / 87) * ease((1 - u) / 0.21) * ease((1 - v) / 0.17)
        if (!x) mask *= ease((0.45 + 0.31 * ease((v - 0.61) / 0.21) - u) / 0.091)
        else mask *= ease((0.65 - 0.31 * ease((v - 0.2) / 0.22) - u) / 0.09)
        d[i] = d[i + 1] = d[i + 2] = 24
        d[i + 3] = mask * 255
      }
      leaf.putImageData(pixels, 0, 0)
      maple.push(leaf.canvas)
    }
  }

  const skyline = sheet(980, 980),
    courtyard = sheet(980, 980),
    ridgeTop = sheet(980, 980)
  let ready = false
  function* buildTemple() {
    canopy()
    prepareLeaf()
    initGrove()
    for (let [m, mode] of [
      [skyline, 0],
      [courtyard, 1],
      [ridgeTop, 2],
    ]) {
      m.imageSmoothingQuality = 'high'
      m.drawImage(atlas, 1, 1, atlas.width - 2, atlas.height - 2, 0, 0, 980, 980)
      m.fillStyle = '#fafafa29'
      m.fillRect(0, 0, 980, 980)
      if (mode === 2) {
        // Extend the valley in paint and mist. Keep architecture out of the extra margins.
        let temp = sheet(1450, 1450)
        temp.fillStyle = '#ededea'
        temp.fillRect(0, 0, 1450, 1450)
        for (let i = 0; i < 7; i++) {
          let wide = i < 2,
            side = i % 2 ? -1 : 1
          temp.save()
          temp.translate(725 + side * (wide ? 40 : 415 + 28 * i), wide ? -45 : 39 * i)
          temp.scale(-side, 1)
          temp.globalAlpha = wide ? 0.23 : 0.33
          temp.drawImage(rocks[i], wide ? -890 : -505, -135, wide ? 1020 : 780, wide ? 780 : 1020)
          temp.restore()
        }
        temp.globalAlpha = 0.65
        for (let i = 0; i < 5; i++)
          temp.drawImage(clouds[i % 4], i % 2 ? 615 : -180, 130 + i * 181, 1100, 345)
        temp.globalAlpha = 1
        const fringe = sheet(980, 980)
        fringe.drawImage(m.canvas, 0, 0)
        fringe.globalCompositeOperation = 'destination-in'
        for (let d of [0, 1]) {
          let grad = fringe.createLinearGradient(0, 0, 980 * d, 980 * (1 - d))
          for (let [stop, val] of [
            [0, 0],
            [0.038, 0.65],
            [0.084, 1],
            [0.955, 1],
            [1, 0],
          ])
            grad.addColorStop(stop, 'rgba(0,0,0,' + val + ')')
          fringe.fillStyle = grad
          fringe.fillRect(0, 0, 980, 980)
        }
        temp.drawImage(fringe.canvas, 235, 235)
        // The pool continues below the frame on a tall phone.
        let extension = sheet(980, 282)
        extension.drawImage(m.canvas, 0, 819, 980, 161, 0, 0, 980, 282)
        extension.globalCompositeOperation = 'destination-in'
        let wash = extension.createLinearGradient(0, 0, 0, 282)
        wash.addColorStop(0, '#fff0')
        wash.addColorStop(0.16, '#fffd')
        wash.addColorStop(1, '#fff2')
        extension.fillStyle = wash
        extension.fillRect(0, 0, 980, 282)
        temp.drawImage(extension.canvas, 235, 1170)
        temp.save()
        for (let j = 0; j < 2; j++) {
          temp.save()
          temp.translate(j ? 1348 : 105, j ? 419 : 353)
          temp.scale(j ? -1 : 1, 1)
          temp.globalAlpha = 0.63
          temp.drawImage(maple[j], -16, -35, 225, 240)
          temp.restore()
        }
        temp.restore()
        temp.globalCompositeOperation = 'destination-in'

        for (let d of [0, 1]) {
          let a = temp.createLinearGradient(0, 0, 1450 * d, 1450 * (1 - d))
          for (let [u, v] of [
            [0, 0],
            [0.045, 0.12],
            [0.16, 1],
            [0.84, 1],
            [0.955, 0.12],
            [1, 0],
          ])
            a.addColorStop(u, 'rgba(0,0,0,' + v + ')')
          temp.fillStyle = a
          temp.fillRect(0, 0, 1450, 1450)
        }
        courtFlat = temp.canvas
        prepareStream()
        let shore = sheet(1450, 1450)
        shore.fillStyle = '#ededea'
        shore.fillRect(0, 0, 1450, 1450)
        shore.drawImage(courtFlat, 0, 0)
        let cut = shore.createLinearGradient(0, 978, 0, 1108)
        cut.addColorStop(0, '#fff')
        cut.addColorStop(0.34, '#ffff')
        cut.addColorStop(0.61, '#ffffff80')
        cut.addColorStop(1, '#fff0')
        shore.globalCompositeOperation = 'destination-in'
        shore.fillStyle = cut
        shore.fillRect(0, 0, 1450, 1450)
        bankArt = shore.canvas
        let soft = sheet(1000, 1000)
        soft.filter = 'blur(8px)'
        soft.drawImage(bankArt, 0, 0, 1000, 1000)
        bankMist = soft.canvas
      }
      let N = 356,
        mask = sheet(N, N),
        img = mask.createImageData(N, N),
        data = img.data
      for (let j = 0, k = 0; j < N; j++)
        for (let i = 0; i < N; i++, k += 4) {
          let x = ((i + 0.5) * 600) / N,
            y = ((j + 0.5) * 600) / N,
            edge = min(x, 600 - x),
            dx = x - 338
          let roof = dx < 0 ? 7 + 51 * (1 - Math.exp(dx / 38)) : 7 + 57 * (1 - Math.exp(-dx / 42))
          let line = roof - 6 - 1.7 * S(x * 0.09)
          let crest = ease((y - line + 4) / 10) * ease((x - 209) / 20) * ease((486 - x) / 23)
          let other = ease((y - 12 - 22 * C(0.031 * x) - 14 * S(x * 0.078)) / 69)
          let span = cl(edge / 156)
          let upper = max(crest, other) * ease((edge - 12) / 125) * ease(y / 10)
          let foot = 1 - ease((y - 136 - 17 * S(x * 0.039) - 13 * C(x * 0.009)) / 57)
          let side = 1 - ease((134 - edge + 9 * S(y * 0.055)) / 135)
          let boardTop = 153 + 16 * ease(abs(x - 306) / 178) + 6 * S(x * 0.042)
          let clear = ease((y - boardTop + 5) / 14)
          let fade = 1 - ease((y - 389 + 19 * C(x * 0.033)) / 189)
          let alpha =
            mode === 0
              ? upper * foot
              : mode === 1
                ? clear * fade * side
                : ease(edge / 71) * ease(y / 74) * ease((600 - y) / 80)
          data[k + 3] = 255 * alpha
        }
      mask.putImageData(img, 0, 0)
      m.globalCompositeOperation = 'destination-in'
      m.drawImage(mask.canvas, 0, 0, 980, 980)
      m.globalCompositeOperation = 'source-over'
      yield
    }
    yield* tintCourt()
    ready = true
  }
  function approachGate(t) {
    if (t < 5.25) return
    if (!ready) prepareScenery(true)
    let span = gateSize(),
      r = cl((t - 5.25) / 8.55)
    let show = ease((t - 5.25) / 2.46),
      near = ease((t - 8.47) / 4.22),
      dock = ease((t - 10.42) / 3.38)
    let travel = 0.064 + 0.936 * (0.135 * r + 0.865 * r ** 2.76)
    let size = span * mix(travel, 1, dock * dock)
    let cx = W * 0.5 + (0.014 * S((t - 7.86) * 1.17) - 0.055) * (1 - dock) * W
    let top = mix(265 - 0.268 * size - 9 * S((t - 6) * 1.36), 300 - span / 2, dock)
    let far = size * (1 + 0.11 * S(P * near)),
      sx = cx - 0.016 * W * S(near * P),
      sy = top - (far - size) * 0.23
    let close = size * (0.47 + 0.53 * near),
      frontX = cx + W * 0.012 * S(P * near),
      frontY = top + 0.25 * size - 0.25 * close + 32 * (1 - near)
    let clear = ease((t - 11.02) / 2.44),
      gate = ease((t - 9.39) / 2.65)
    function paint(im, x, y, k, a) {
      if (a <= 0) return
      c.save()
      c.globalAlpha = cl(a)
      c.drawImage(im, x - k * 0.5, y, k, k)
      c.restore()
    }
    // Scale with the projected size of the hall. Ridges farther behind it have
    // more depth in the denominator and less sideways motion in a turn.
    const magnification = far / span
    const vanishing = W * 0.5 + (cx - W * 0.5) * 0.57
    const base = sy + far * 0.225
    const haze = ease((t - 6.44) / 2.85) * (1 - ease((t - 11.8) / 1.9))
    const layers = [
      [1.58, 3.98, 0.39, 6.99, 7, 3],
      [0.84, 2.87, 0.59, 7.52, 4, 1],
      [0.31, 1.96, 0.81, 8.14, 5, 8],
    ]
    for (let j = 0; j < layers.length; j++) {
      const [depth, spread, power, showAt, left, right] = layers[j]
      const reveal = ease((t - showAt) / 2.14) * (1 - ease((t - 11.61 - 0.14 * j) / 1.7))
      if (!reveal) continue
      const parallax = 1 / (1 + depth * magnification)
      const width = far * spread * parallax
      const center = mix(vanishing, cx, parallax)
      for (let side of [-1, 1]) {
        const widthJ = width * (1 + side * 0.089 * C(j * 2.1))
        const height = widthJ * (0.84 + 0.12 * S(j * 4 + side))
        const offset = (0.45 + j * 0.095 + 0.086 * side * S(j + 0.8)) * widthJ
        const foot = base + (0.08 + 0.058 * j) * height
        c.save()
        c.globalAlpha = reveal * power
        c.translate(center + side * offset, foot)
        c.scale(-side, 1)
        c.drawImage(
          rocks[side > 0 ? right : left],
          -0.41 * widthJ,
          -height * (0.83 + 0.044 * S(j + side)),
          widthJ,
          height,
        )
        c.restore()
      }
      if (j < 2) {
        c.save()
        c.globalAlpha = haze * 0.51
        c.drawImage(
          clouds[2 - j],
          center - width * (0.67 + 0.13 * S(t * 0.92 + j * 4)),
          base - width * 0.37,
          width * 1.52,
          width * 0.43,
        )
        c.restore()
      }
    }
    c.save()
    c.globalAlpha = haze * 0.56
    c.drawImage(clouds[0], cx - far * 0.97, base - far * 0.31, far * 1.96, far * 0.54)
    c.restore()

    paint(skyline.canvas, sx, sy, far, show)
    if (gate) paint(courtyard.canvas, frontX, frontY, close, gate)
    if (clear) paint(ridgeTop.canvas, cx, top, size, clear)
    let align = ease((t - 11.44) / 2.36)
    if (align) {
      c.save()
      c.globalAlpha = align
      let mx = cx - 0.5 * size
      c.fillStyle = '#ededea'
      c.globalAlpha = align ** 4
      if (size < max(W, 600)) {
        let l = c.createRadialGradient(cx, top + 0.5 * size, size * 0.4, cx, top + 0.5 * size, size * 0.85)
        l.addColorStop(0, '#ededea00')
        l.addColorStop(1, '#ededea')
        c.fillStyle = l
        c.fillRect(0, 0, W, 600)
      }
      c.globalAlpha = align
      c.drawImage(courtFlat, mx - size * 0.24, top - size * 0.24, size * 1.48, size * 1.48)
      c.restore()
    }
    if (align) breezeTrees(cx, top, size, align)
    drizzle(top, size, gate * ease((t - 11.83) / 2.21))
    // Follow the same projection as the far temple, then the assembled courtyard.
    if (scene === 5) seatedDoll(cx, top, size, gate * ease((t - 11.57) / 2.18))
    else if (scene !== 3)
      gateDoll(mix(sx, cx, clear), mix(sy, top, clear), mix(far, size, clear), ease((t - 9.32) / 1.96))
    current(cx, top, size, clear)
    vapor(cx, top, size, clear)
    if (gate) {
      c.save()
      c.translate(frontX, frontY + close * 0.5)
      c.scale(close / span, close / span)
      c.translate(-W * 0.5, -300)
      c.globalAlpha = gate * ease((t - 9.41) / 2.26)
      tags()
      c.restore()
    }
    for (let side of [-1, 1]) {
      let pass = ease((t - 8.11) / 5.52),
        w = span * (0.52 + 0.79 * pass)
      c.save()
      c.globalAlpha = 0.69 * S(P * pass)
      c.translate(cx + side * size * (0.39 + 0.29 * pass), top + 0.41 * size)
      c.scale(-side, 1)
      c.drawImage(rocks[side < 0 ? 2 : 6], -0.91 * w, -0.6 * w, w, w)
      c.restore()
    }
    let bank = show * (1 - dock)
    if (bank > 0) {
      let ground = sy + 0.23 * far,
        spread = max(194, far * 1.27)
      for (let s of [-1, 1]) {
        let w = spread * (1 + 0.23 * S(s * 3 + t * 0.7))
        c.save()
        c.globalAlpha = 0.74 * bank
        c.translate(cx + s * (0.13 + 0.53 * near) * spread, ground + 20 + 18 * S(t * 0.62 + s))
        c.scale(s, 1)
        c.drawImage(clouds[s > 0 ? 0 : 1], -0.51 * w, -0.17 * w, w, 0.44 * w)
        c.restore()
      }
      c.save()
      c.globalAlpha = 0.64 * bank * (1 - gate)
      c.drawImage(clouds[3], cx - spread * 0.86, ground - 24, spread * 1.85, 134)
      c.restore()
    }
  }
  let courtFlat, bankArt, bankMist, courtInk
  function* tintCourt() {
    const m = sheet(1450, 1450)
    if ('filter' in m) {
      m.filter = 'grayscale(1) contrast(.94) brightness(1.07)'
      m.drawImage(courtFlat, 0, 0)
    } else {
      // The same luminance curve on platforms without canvas filters.
      const ctx = courtFlat.getContext('2d')
      for (let y = 0; y < 1450; y += 48) {
        const pixels = ctx.getImageData(0, y, 1450, min(48, 1450 - y))
        const d = pixels.data
        for (let i = 0; i < d.length; i += 4) {
          d[i] = d[i + 1] = d[i + 2] = 8.19 + 0.214 * d[i] + 0.719 * d[i + 1] + 0.073 * d[i + 2]
        }
        m.putImageData(pixels, 0, y)
        yield
      }
    }
    courtInk = m.canvas
  }

  // Temporarily move the same clipped hands the home page uses on scroll.
  // Restore the scroll controller's original inline style before the return.
  const hands = ['.open-valley', '.hand-above', '.hand-below'].map((sel) =>
    document.querySelector('.hand-frame ' + sel),
  )
  let savedHands = null
  function openHands(t) {
    if (t > 5.3 || reduced.matches || hands.some((el) => !el)) return
    if (!savedHands) {
      savedHands = hands.map((el, i) => {
        const { opacity, visibility, transform } = el.style
        // The page may already be part-way through its own scroll animation.
        const m =
          i &&
          Number(opacity) > 0 &&
          transform &&
          window.DOMMatrixReadOnly &&
          el.offsetWidth &&
          el.offsetHeight
            ? new DOMMatrixReadOnly(getComputedStyle(el).transform)
            : null
        return [
          opacity,
          visibility,
          transform,
          m ? (100 * m.e) / el.offsetWidth : 0,
          m ? (100 * m.f) / el.offsetHeight : 0,
        ]
      })
    }
    // Finish the background change before either cutout separates from the
    // other. The hand-free layer is the only landscape behind them in flight.
    const partial = savedHands.slice(1).some((s) => Math.abs(s[3]) > 0.01)
    const reveal = partial ? 1 : ease((t - 0.43) / 0.76)
    wingVar('--wing-base', 1 - reveal)
    const remove = ease((t - 2.35) / 1.65)
    for (let i = 0; i < 3; i++) {
      const el = hands[i],
        start = savedHands[i]
      const opening = ease((t - (i === 1 ? 1.24 : 1.35)) / 2.58)
      el.style.visibility = 'visible'
      el.style.opacity = mix(Number(start[0]) || 0, i ? 1 - remove : 1, reveal)
      if (i) {
        const x = mix(start[3], i === 1 ? 39 : -36, opening)
        const y = mix(start[4], i === 1 ? -3.5 : 2, opening)
        el.style.transform = 'translate3d(' + x + '%,' + y + '%,0)'
      }
    }
  }
  function restoreHands() {
    dropWingVar('--wing-base')
    if (!savedHands) return
    hands.forEach((el, i) => {
      const [opacity, visibility, transform] = savedHands[i]
      Object.assign(el.style, { opacity, visibility, transform })
    })
    savedHands = null
  }
  function fly(windTime) {
    openHands(windTime)
    if (windTime < 1.6) wingVar('--wing-trail', 1 - ease((windTime - 0.32) / 0.98))
    let t = max(0, windTime - 1.15)
    let enter = ease((t - 1.44) / 2.46),
      drift = cl((t - 1.44) / 12.36)
    tone(ease(t / 1.8))
    site(1 - ease(t / 0.95), 1 + 0.49 * ease((t - 0.45) / 3.65))
    if (t > 4.05 && !html.classList.contains('yu-in-valley')) html.classList.add('yu-in-valley')
    if (enter) {
      const advance = 1 / (1 - 0.782 * drift)
      vista(valley, advance, enter, 0.5 + 0.042 * S(t * 0.87) * (1 - drift), 0.55 + 0.19 * drift)
      c.save()
      c.globalAlpha = enter * (0.12 + 0.27 * ease((t - 5.15) / 3.04))
      c.fillStyle = '#fafaf8'
      c.fillRect(0, 0, W, 600)
      c.restore()
    }
    c.fillStyle = 'rgba(255,255,255,' + 0.16 * ease(t / 1.6) + ')'
    c.fillRect(0, 0, W, 600)
    // Clear the foreground as the first seeds reach the edge of the frame.
    gust(windTime)
    const bellOpacity = 1 - ease((windTime - 1.12) / 0.72)
    if (bellOpacity > 0) {
      c.save()
      c.globalAlpha *= bellOpacity
      summit(1, windTime)
      c.restore()
    }
    if (windTime < 1.32) perched(windTime)
    approachGate(t)

    guide = 0
    if (t > 1.65 && t < 11.68) {
      if (rocks.length < 10) prepareScenery(true)
      canyon(t)
    }
    if (t > 7.1 && t < 13) {
      let q = ease((t - 7.1) / 5.9)
      for (let n of [-1, 1]) {
        c.save()
        c.globalAlpha = S(q * P) * 0.84
        c.translate(W / 2 + n * W * (0.14 + 0.52 * q), 310 + 196 * q)
        c.scale(-n, 1)
        let size = 330 + 350 * q
        c.drawImage(rocks[n > 0 ? 2 : 5], -size, -size * 0.65, size, size * 0.97)
        c.restore()
      }
    }
    cloudRun(t, false)
    for (let i = 1; i < 34 && t < 5.2; i++) {
      let v = (t - 0.32 - ((i * 0.697) % 1) * 2.1) / 2.36
      if (v > 0 && v < 1)
        seed(
          (v * 1.35 - 0.16) * W,
          318 + 146 * S(i * 7) + 62 * S(v * 5 + i),
          0.1 + 0.23 * ((i * 0.87) % 1),
          -0.7 + 0.67 * S(i + v * 5),
          t,
          i,
        )
    }
    if (t > 0.75 && t < 13.37) {
      let p = ease((t - 0.75) / 2.37),
        end = ease((t - 10.87) / 2.5)
      let x = W * (-0.16 + 0.66 * p + (0.069 * S(t * 1.64) + guide * 0.5) * p + 0.72 * end)
      c.save()
      c.globalAlpha = 1 - end
      seed(
        x,
        321 +
          51 * ease((t - 5.7) / 1.4) * (1 - ease((t - 10.2) / 2)) +
          32 * S(t * 1.55) +
          11 * C(t * 2.75) -
          end * 180,
        0.14 + 1.72 * ease((t - 1.25) / 1.67) - 0.86 * ease((t - 3.15) / 1.72),
        0.24 + 0.4 * S(t * 1.71) + 0.12 * S(3.8 * t),
        t,
        0,
      )
      c.restore()
    }
  }
  function hit(e) {
    let r = cv.getBoundingClientRect(),
      x = (((e.clientX - r.left) * W) / r.width - bx()) / bs(),
      y = (((e.clientY - r.top) * 600) / r.height - by()) / bs()
    function undo(a) {
      let z = x * C(a) + y * S(a)
      y = y * C(a) - x * S(a)
      x = z
    }
    undo(0.018 * S(now * 1.6))
    y -= 190
    if (
      y >= -45 &&
      y <= 35 &&
      abs(x) < (y < 0 ? max(6, 41 * Math.sqrt(max(0, 1 - (y / 37) ** 2))) : 40 + y * 0.19)
    )
      return true
    y -= 26
    undo(strikerAngle(0))
    y -= 57.4
    undo(-sway(0) - strikerAngle(0))
    c.save()
    c.resetTransform()
    const inside = tailOutline && c.isPointInPath(tailOutline, x, y)
    c.restore()
    return inside
  }
  let boardResolution = false,
    needsTone = false
  function board() {
    restoreHands()
    html.classList.add('yu-in-valley')
    stage = 2
    templeArrival()
    cv.style.filter = 'none'
    if (pageW < 700) {
      resize()
      boardResolution = true
    }
    refreshBoard()
    group.hidden = false
    cv.style.cursor = 'default'
    if (returningFocus) choices[max(0, single)].focus({ preventScroll: true })
  }
  // Serialize simultaneous clicks from two tabs where Web Locks is available.
  async function take(i) {
    if (stage !== 2 || drawing || choices[i].hidden) return
    drawing = true
    prepareSlipAudio()
    const draw = () => {
      if (stage !== 2) return
      const day = taipeiDay()
      if (day !== boardDay) {
        refreshBoard()
        return
      }
      const r = dailyDraw(i, day)
      if (r.card !== i) refreshBoard()
      choice = r.card
      last = r.poem
      stage = 3
      needsTone = true
      tex = null
      facePixels = null
      breeze = draft()
      pick()
      seedInk()
      start = clock
      // A fast tap with reduced motion can precede the very first decode.
      if (slipBuffer) slipSound()
      else if (slipLoading) {
        const sheet = breeze
        const tapped = performance.now()
        slipLoading.then(() => {
          if (sheet === breeze && performance.now() - tapped < 180) slipSound()
        })
      }
      group.hidden = true
      cv.focus({ preventScroll: true })
    }
    try {
      if (brushReady) await Promise.race([brushReady, new Promise((resolve) => setTimeout(resolve, 240))])
      if (navigator.locks?.request) await navigator.locks.request(fortuneKey, draw)
      else draw()
    } catch (e) {
      if (stage === 2) draw()
      else throw e
    } finally {
      drawing = false
    }
  }

  function reset() {
    stopSlipAudio()
    hits = []
    done = false
    start = null
    stage = 0
    group.hidden = true
    cv.style.cursor = 'default'
    closeWing()
    tone(0)
    restartClock()
  }
  function ringBell() {
    if (stage !== 0 || birth === null) return
    refreshBoard()
    ringAge = now - birth
    launch = clock
    selectScene(boardDay, sceneFor(todayVisits(boardDay)))
    stage = 1
    bellSound()
    enterWing()
    restartClock()
    cv.removeAttribute('aria-hidden')
    cv.setAttribute('aria-label', '隨蒲公英入山')
  }
  btn.addEventListener('click', (e) => {
    if (!e.detail || hit(e)) ringBell()
  })
  cv.addEventListener('click', () => {
    if (done) depart()
  })
  choices.forEach((el, i) => (el.onclick = () => take(i)))
  root.addEventListener('keydown', (e) => {
    if (!stage) return
    if (e.key === 'Escape') {
      e.preventDefault()
      reset()
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      if (stage !== 2) {
        cv.focus({ preventScroll: true })
        return
      }
      if (single >= 0) {
        choices[single].focus({ preventScroll: true })
        return
      }
      const i = choices.indexOf(document.activeElement)
      choices[i < 0 ? 0 : (i + choices.length + (e.shiftKey ? -1 : 1)) % choices.length].focus({
        preventScroll: true,
      })
    }
  })
  let back = 0

  const wingFilm = sheet(960, 860),
    wf = wingFilm.canvas
  // On the bell she is printed at a fraction of the film. Paint her there at the
  // size she is shown (film, filmRes) instead of reducing 960 × 860 every frame.
  let film = wingFilm,
    filmRes = 1,
    perchFilm
  function dragonfly(t, alt, seat, lift, bank, heading, pitch, landingTime = -1) {
    const closeUp = landingTime >= 0 && landingTime < 5.58
    const brake = closeUp ? Math.exp(-(((landingTime - 1.58) / 0.36) ** 2)) : 0
    const flex = closeUp ? Math.exp(-(((landingTime - 2.435) / 0.082) ** 2)) : 0
    let jobs = [],
      sa = S(alt),
      ca = C(alt),
      sb = S(bank),
      cb = C(bank),
      sp = S(pitch),
      cp = C(pitch),
      sy = S(heading),
      cy = C(heading)
    function view(x, y, z) {
      let X = x * cb - y * sb,
        Y = x * sb + y * cb,
        H = Y * cp - z * sp,
        L = Y * sp + z * cp
      let Z = X * sy + L * cy,
        R = X * cy - L * sy,
        depth = Z * ca + H * sa,
        k = 720 / (720 - depth)
      return [R * k, (Z * sa - H * ca) * k, depth, k]
    }
    function path(pts, closed = false) {
      let l = new Path2D()
      for (let a of pts) l.lineTo(a[0], a[1])
      if (closed) l.closePath()
      return l
    }
    let m = film
    function stroke3(coords, w, col) {
      let pts = coords.map((v) => view(...v)),
        z = pts.reduce((a, p) => a + p[2], 0) / pts.length
      jobs.push([
        z,
        () => {
          m.strokeStyle = col
          m.lineWidth = w
          m.stroke(path(pts))
        },
      ])
    }
    function shell(x, y, z, rx, ry, rz, tones, detail = 0) {
      let o = view(x, y, z),
        uv = [
          [rx, 0, 0],
          [0, ry, 0],
          [0, 0, rz],
        ].map(([a, b, d]) => view(x + a, y + b, z + d))
      let A = 0,
        B = 0,
        E = 0
      for (let p of uv) {
        let u = p[0] - o[0],
          v = p[1] - o[1]
        A += u * u
        B += u * v
        E += v * v
      }
      let rad = Math.hypot(A - E, 2 * B),
        a = Math.sqrt((A + E + rad) / 2),
        b = Math.sqrt(max(0.1, (A + E - rad) / 2)),
        r = 0.5 * Math.atan2(2 * B, A - E)
      jobs.push([
        o[2],
        () => {
          m.save()
          m.translate(o[0], o[1])
          m.rotate(r)
          m.scale(a, b)
          let hx = -0.31 * C(r) - 0.44 * S(r),
            hy = 0.31 * S(r) - 0.44 * C(r)
          let g = m.createRadialGradient(hx, hy, 0.03, 0, 0, 1.08)
          tones.forEach((col, i) => g.addColorStop(i / (tones.length - 1), col))
          m.fillStyle = g
          m.beginPath()
          m.arc(0, 0, 1, 0, 7)
          m.fill()
          if (detail === 1) {
            m.fillStyle = '#fafafae5'
            m.beginPath()
            m.ellipse(hx, hy, 0.22, 0.125, -0.24 - r, 0, 7)
            m.fill()
            for (let i = 0; i < 78; i++) {
              m.fillStyle = i % 2 ? '#ffffff46' : '#1717174d'
              m.fillRect(
                0.87 * S(i * 2.4) * Math.sqrt(i / 78),
                0.87 * C(i * 2.4) * Math.sqrt(i / 78),
                0.055,
                0.05,
              )
            }
          }
          if (detail === 2) {
            m.strokeStyle = '#f4f4f4aa'
            m.lineWidth = 0.084
            m.beginPath()
            m.moveTo(-0.66, -0.72)
            m.quadraticCurveTo(-0.36, 0, -0.66, 0.72)
            m.stroke()
          }
          m.restore()
        },
      ])
    }
    let black = ['#989898', '#444', '#242424', '#101010'],
      silver = ['#e9e9e9', '#969696', '#3a3a3a', '#161616']
    let spine = [[0, 0, 10]],
      bend = 0.12 - 0.065 * seat + 0.025 * S(t * 3) - 0.11 * brake + 0.05 * flex
    for (let j = 0; j < 10; j++) {
      let a = spine[j],
        len = 12.4 - j * 0.15,
        dy = bend + 0.083 * S(t * 3.1 - j * 0.34) * lift
      let b = [a[0] + 1.55 * S(t * 3 - j * 0.28) * lift, a[1] - len * S(dy), a[2] + len * C(dy)]
      spine.push(b)
      let r = 4.75 - j * 0.265 + 0.4 * S(j)
      shell(
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        (a[2] + b[2]) / 2,
        r,
        r,
        len * 0.68,
        j % 3 ? silver : black,
        2,
      )
      shell(...b, r * 0.83, r * 0.83, 1.9, black)
    }
    for (let i of [-1, 1]) {
      let tail = spine[10]
      stroke3(
        [tail, [tail[0] + i * 1.8, tail[1], tail[2] + 6], [tail[0] + i * 1.3, tail[1] - 1, tail[2] + 9]],
        1.55,
        '#242424',
      )
      for (let j = 0; j < 3; j++) {
        let q = closeUp
            ? ease((landingTime - 1.94 - 0.064 * j - 0.016 * i) / 0.292) *
              (1 - ease((landingTime - 4.08 - 0.046 * j) / 0.19))
            : seat * (1 - 0.08 * j),
          z = -11 + j * 9,
          ankle = [i * (7 + q * 15), -12 - q * 5, z + (j - 1) * 8 - 8 * (1 - q)]
        let knee = [i * (12 + q * 6 + flex * 2.8), -6 + flex * 1.5, z - 5 + j * 2]
        stroke3([[i * 5, -4, z], knee], 2.6, '#222')
        stroke3([knee, ankle, [ankle[0] + i * 4, -15 - q * 4, ankle[2] - 4]], 1.38, '#2c2c2c')
        shell(...knee, 1.5, 1.5, 1.6, silver)
      }
      stroke3(
        [
          [i * 4, 3, -25],
          [i * 7, 7, -31],
          [i * 8, 7, -35],
        ],
        0.85,
        '#171717',
      )
    }
    shell(0, 0, -1, 10.6, 11, 17, black)
    shell(0, 0, -20, 11, 8.4, 8.2, silver)
    for (let i of [-1, 1]) {
      shell(i * 6.3, 3.3, -21.5, 7.3, 7.6, 7.4, black, 1)
      shell(i * 4.6, 7, -3, 4.9, 4.8, 10.5, silver)
      for (let n = 0; n < 2; n++) {
        let z0 = n ? 6 : -6
        shell(i * 8, 6, z0, 3.5, 3.5, 3.7, silver)
        function wing(phase, opacity) {
          let afterBeat = closeUp ? Math.exp(-(((landingTime - 2.62 - 0.04 * n) / 0.11) ** 2)) : 0
          let flap =
              0.055 +
              0.028 * S(t * 4 + i + n) +
              lift * (0.17 + 0.56 * S(phase)) +
              0.105 * afterBeat +
              0.083 * brake,
            twist = lift * 0.38 * C(phase + 0.37)
          function point(u, v) {
            let len = (n ? 132 : 147) * u,
              chord = (n ? 30 : 22) * Math.pow(max(0, S(u * P)), 0.54) * (1 + 0.18 * S(6 * u))
            let a = flap + lift * 0.108 * S(phase - 2.4 * u) * u + i * 0.07 * bank
            let sweep =
              (n ? 19 : -34) * u +
              u * (0.58 * flex + lift * (8 * S(phase + 0.63) + 7 * brake)) +
              v * chord +
              4 * S(P * u) +
              lift * 6 * u * C(phase)
            let h = 6 + len * S(a) + v * chord * S(twist) + 2.8 * (1 - 4 * v * v) * S(P * u)
            return view(i * (8 + len * C(a)), h, z0 + sweep)
          }
          let rim = []
          for (let j = 0; j <= 34; j++) rim.push(point(j / 34, -0.5))
          for (let j = 33; j >= 0; j--) rim.push(point(j / 34, 0.5))
          let depth = point(0.53, 0)[2]
          jobs.push([
            depth,
            () => {
              m.save()
              m.globalAlpha = opacity
              let outline = path(rim, true),
                base = point(0, 0),
                tip = point(1, 0)
              let fill = m.createLinearGradient(base[0], base[1], tip[0], tip[1])
              fill.addColorStop(0, '#444444af')
              fill.addColorStop(0.37, '#b6b6b663')
              fill.addColorStop(0.72, '#eeeeee79')
              fill.addColorStop(1, '#7070705c')
              m.fillStyle = fill
              m.fill(outline)
              m.lineWidth = 0.95
              m.strokeStyle = '#191919d9'
              m.stroke(outline)
              if (opacity > 0.38) {
                m.clip(outline)
                for (let j = 0; j < 6; j++) {
                  let q = []
                  for (let k = 0; k <= 25; k++)
                    q.push(point(k / 25, -0.47 + j * 0.16 + 0.07 * S(k * 0.14 + j)))
                  m.strokeStyle = j < 2 ? '#202020c0' : '#39393992'
                  m.lineWidth = j < 2 ? 0.9 : 0.54
                  m.stroke(path(q))
                }
                let veins = new Path2D()
                for (let j = 2; j < 38; j++)
                  for (let k = 0; k < 6; k++) {
                    let u = j / 39,
                      v = k / 6 - 0.5,
                      d = 0.01 * S(j * 47 + k * 9)
                    let A = point(u + d, v),
                      B = point(u + 0.018 + d, v + 0.09),
                      E = point(u + 0.013, v + 0.16)
                    veins.moveTo(A[0], A[1])
                    veins.lineTo(B[0], B[1])
                    veins.lineTo(E[0], E[1])
                  }
                m.strokeStyle = '#35353599'
                m.lineWidth = 0.48
                m.stroke(veins)
                m.strokeStyle = '#202020'
                m.lineWidth = 3.1
                m.stroke(path([point(0.76, -0.46), point(0.876, -0.45)]))
              }
              m.restore()
            },
          ])
        }
        let phase = t * 2 * P * 18.7 + n * 1.35
        if (closeUp && lift > 0.001) {
          // Integrate several short exposures of the fore- and hindwings.
          // The translucent membrane blurs, then the veins resolve as she settles.
          phase = 2 * P * (28.6 * landingTime + 0.112 * S(landingTime * 8)) + n * 1.42
          const amount = ease(lift / 0.85)
          for (let step = -2; step <= 2; step++) {
            if (step === 0) continue
            wing(phase + step * 0.9, 0.165 * amount)
          }
          wing(phase, 1 - 0.71 * amount)
        } else {
          if (lift > 0.16) {
            wing(phase - 0.65, 0.16 * lift)
            wing(phase + 0.65, 0.16 * lift)
          }
          wing(phase, 1 - 0.23 * lift)
        }
      }
    }
    m.setTransform(1, 0, 0, 1, 0, 0)
    m.clearRect(0, 0, m.canvas.width, m.canvas.height)
    m.scale(filmRes, filmRes)
    m.translate(480, 360)
    m.scale(2.35, 2.35)
    m.lineCap = 'round'
    jobs.sort((a, b) => a[0] - b[0])
    for (let job of jobs) job[1]()
  }
  // Local coordinates follow the moving sheet, including its curl and rotation.
  const perch = { x: 0, y: 0, angle: 0, slope: 0 },
    touchAt = 2.36,
    pushAt = 4.14,
    pullTime = 1.24
  function samplePerch(grid, stride) {
    const i = 23 * stride + 16,
      pt = grid[i],
      L = grid[i - 1],
      R = grid[i + 1],
      F = grid[i - stride],
      B = grid[i + stride]
    const dx = grid[i + stride * 5][6] - grid[i - stride * 5][6],
      dy = grid[i + stride * 5][7] - grid[i - stride * 5][7]
    const M = c.getTransform(),
      x = pt[6],
      y = pt[7]
    perch.x = ((M.a * x + M.c * y + M.e) * W) / cv.width
    perch.y = ((M.b * x + M.d * y + M.f) * 600) / cv.height
    perch.angle = Math.atan2(-(M.a * dx + M.c * dy), M.b * dx + M.d * dy)
    perch.slope = Math.atan2(B[8] - F[8], 0.062)
  }
  // A cubic flight path uses velocities in paper units / second. The last
  // inbound segment has zero horizontal speed at contact, not while turning.
  function approach(t, r) {
    const arc = [
      [0, r + 78, -202, -r * 0.72 - 116, 113],
      [0.56, r * 0.66 + 27, -117, -r * 0.57 - 50, 218],
      [0.98, r * 0.42 + 25, -14, -r * 0.67 - 15, 187],
      [1.32, r * 0.14 + 27, 29, -r * 0.78 - 23, 43],
      [1.59, 23, 32, -17, -9],
      [1.78, 19, 26, -32, -49],
      [2.12, 3.5, 5.3, -29, -46],
      [touchAt, 0, 0, 0, 0],
    ]
    let j = 0
    while (j < arc.length - 2 && t > arc[j + 1][0]) j++
    const a = arc[j],
      b = arc[j + 1],
      dt = b[0] - a[0],
      u = cl((t - a[0]) / dt)
    const f = (k) => mix(a[k], b[k], ease(u)) + dt * u * (1 - u) * ((1 - u) * a[k + 2] - u * b[k + 2])
    return [f(1), f(2)]
  }
  function landing(t, alt) {
    const near = min(1, W / 318),
      r = W * 0.5
    const [dx, dy] = approach(t, r)
    const [ax, ay] = approach(t - 0.075, r),
      [bx, by] = approach(t + 0.12, r)
    const steer = Math.atan2(bx - ax, ay - by)
    const aligned = ease((t - 1.35) / 0.66)
    const secured = ease((t - 1.75) / 0.62),
      take = ease((t - pushAt) / 0.75)
    const hover = Math.exp(-(((t - 1.64) / 0.27) ** 2))
    const damp = cl((t - touchAt) / 0.34),
      impact = S(P * damp) * Math.exp(-damp * 2.4)
    const lift = 1 - ease((t - 2.235) / 0.286) + ease((t - 3.92) / 0.26)
    const feet = ease((t - 1.91) / 0.408) * (1 - ease((t - pushAt) / 0.23))
    // Body altitude, footprint and shadow are tied together throughout the flare.
    const height =
      108 * (1 - ease(t / 1.59)) +
      27 * (1 - ease((t - 1.68) / 0.68)) +
      3.6 * hover +
      88 * take +
      2.1 * S(9 * t) * (1 - secured)
    const gain = cl((t - pushAt) / 1.1),
      advance = 1 - Math.cos((gain * P) / 2)
    const pin = ease(t / 1.66)
    const x = mix(W / 2, perch.x, pin) + dx - 35 * near * S(advance * P * 0.91)
    const y = mix(300 - 16 * bs(), perch.y, pin) + near * dy - 65 * near * advance
    const pitch =
      0.054 +
      0.24 * hover -
      0.1 * S(P * secured) +
      0.25 * take -
      0.082 * impact -
      0.01 * feet +
      feet * (0.012 * S(now * 3.4) - 0.29 * perch.slope)
    const bank =
      (0.18 * S(t * 4.6 - 0.9) + 0.26 * Math.exp(-(((t - 1.14) / 0.26) ** 2))) * (1 - secured) -
      0.049 * impact +
      0.031 * feet * S(now * 1.65) +
      0.22 * take
    const heading =
      mix(steer, -0.37 + perch.angle, aligned) +
      0.038 * hover * S(t * 14) +
      0.012 * impact +
      0.49 * ease((t - pushAt) / 0.81)
    const scale = restPose(0).scale * (1 + height / 415 - 0.014 * impact)
    return { x, y, heading, bank, pitch, scale, alt, feet, fly: lift, height }
  }
  // Project the exact four moving wings onto the water. In the overhead view the
  // shadow points away from the light and narrows as its caster rises. Do this
  // under the paper mesh, retaining a much shorter contact shade on the fibre.
  let shadeFilm,
    wingStamp = -1
  function pondShadow(pos, elapsed) {
    const fade = 1 - ease((elapsed - pushAt - 0.1) / 0.68)
    const h = max(0, pos.height)
    if (fade <= 0 || pos.x > W + 110) return
    if (!shadeFilm) shadeFilm = sheet(270, 242)
    const m = shadeFilm
    m.clearRect(0, 0, 270, 242)
    m.drawImage(wf, 0, 0, 270, 242)
    m.globalAlpha = 0.62
    m.drawImage(wf, 0, 0, 270, 242)
    m.globalAlpha = 1
    m.globalCompositeOperation = 'source-in'
    m.fillStyle = '#131616'
    m.fillRect(0, 0, 270, 242)
    m.globalCompositeOperation = 'source-over'
    const size = pos.scale / (2.35 * (1 + h / 415))
    const w = size * 960,
      length = size * 860
    const drift = 7.1 * cl(pos.scale / 0.24)
    const x = pos.x + drift * 0.74 + h * 0.26,
      y = pos.y + drift + h * 0.48
    const blur = 1.14 + 0.041 * h
    c.save()
    c.translate(x, y)
    const strength = fade * (0.205 + 0.31 * Math.exp(-h / 49))
    // Small jitter on the water, never on the insect itself.
    const pixels = cv.height / 600
    const top = y - (length * 360) / 860
    const rows = Math.ceil(length * pixels)
    const stride = max(2, Math.round(1.36 * pixels))
    c.translate(0, Math.round(top * pixels) / pixels - y)
    for (let i = 0; i < rows; i += stride) {
      const z = i / pixels,
        v = top + z
      const a = 0.74 * S(0.28 * v - 2.2 * now) + 0.43 * C(0.54 * v + now * 2.57)
      const b = 0.48 * C(v * 0.49 + now * 3.7) + 0.31 * S(v * 0.82 - now * 0.5)
      c.globalAlpha = strength * (0.59 + 0.038 * b)
      c.drawImage(
        m.canvas,
        0,
        ((z + b) * 242) / length,
        270,
        (stride * 242) / rows,
        -w * 0.5 + a,
        z,
        w,
        stride / pixels,
      )
    }
    c.restore()
    c.save()
    c.translate(x, y)
    // A soft penumbra also works where the canvas filter property is absent.
    c.globalAlpha = 0.112 * strength
    for (let j = 0; j < 6; j++) {
      const a = (j * P) / 3
      c.drawImage(m.canvas, -w / 2 + blur * C(a), (-length * 360) / 860 + blur * S(a), w, length)
    }
    c.restore()
  }
  function landingShadow(elapsed) {
    const pos = landing(elapsed, P / 2)
    if (pos.x > W + 110) return
    dragonfly(now, pos.alt, pos.feet, pos.fly, pos.bank, pos.heading, pos.pitch, elapsed)
    wingStamp = clock
    c.save()
    c.setTransform(cv.width / W, 0, 0, cv.height / 600, 0, 0)
    pondShadow(pos, elapsed)
    c.restore()
  }

  function insect(t, alt, elapsed) {
    const a = t - 5.7,
      near = min(1, W / 331),
      turn = ease((t - 4.1) / 2.16)
    const steer = 0.55 * C(a * 1.72 + 0.17) + 0.25 * C(a * 2.8 + 0.15)
    const trail = {
      x: W * (0.5 + 0.116 * S(a * 1.72) + 0.052 * S(a * 2.8)),
      y: 334 + 21 * S(a * 2.8) - 47 * Math.exp(-((t - 5.46) ** 2) * 3),
      heading: (0.09 + steer * 0.91) * turn,
      bank: 0.42 * S(a * 1.72) * turn,
      pitch: 0.065 + 0.26 * S(P * ease((t - 3.8) / 1.72)) + 0.095 * S(a * 2.77) * turn,
      scale: near * (0.445 + 0.156 * S(turn * P) - 0.048 * turn),
      alt,
      feet: 0,
      fly: 1,
      height: 110,
    }
    let pos = skimmingPose(elapsed, alt, trail)
    const visit = ease((t - 8.08) / 3.1)
    if (visit) {
      const pose = restPose(0)
      const { x, y, scale } = summitTrack(pineApproach(t))
      const hover = ease((t - 9.42) / 2.07)
      const span = min(1, W / 405)
      const brake = ease((t - 11.52) / 1.48)
      const targetX = x + scale * (pose.x - bx())
      const targetY = y + scale * (pose.y - by())
      // Fly beneath the pine tip, flare to brake, then settle onto the metal loop.
      const next = {
        ...pose,
        x: targetX - span * mix(88, 54, hover) + span * 11 * S(3.93 * t - 0.62),
        y: targetY + mix(67, -19, hover) + 5.1 * S(t * 5.26),
        bank: -0.13 + 0.19 * S(t * 3.74),
        heading: 0.69 + 0.23 * S(t * 2.5),
        pitch: 0.12 + 0.075 * C(t * 5),
        feet: 0,
        fly: 1,
        scale: mix(near * 0.385, pose.scale * 1.1, hover),
        height: 0,
      }
      pos = between(pos, next, visit)
      pos = between(pos, { ...pose, height: 0 }, brake)
      if (t > 11.56) {
        pos.feet = ease((t - 12.21) / 0.64)
        pos.fly = 1 - ease((t - 12.86) / 0.43)
        pos.pitch += 0.093 * S(brake * P) - 0.042 * Math.exp(-(((t - 13.005) / 0.09) ** 2))
        pos.y += 1.45 * Math.exp(-(((t - 13.005) / 0.076) ** 2))
      }
    }

    const { x, y, scale, height } = pos
    if (wingStamp !== clock)
      dragonfly(now, pos.alt, pos.feet, pos.fly, pos.bank, pos.heading, pos.pitch, elapsed)
    if (elapsed > pushAt && elapsed < pushAt + 0.78) pondShadow(pos, elapsed)
    function print(k) {
      c.drawImage(wf, -480 * k, -360 * k, 960 * k, 860 * k)
    }
    if (elapsed < 5.12) {
      const h = max(0, height),
        fade = 1 - ease((elapsed - 4.41) / 0.71)
      c.save()
      c.translate(x + 1.6 + 0.18 * h, y + 2.2 + 0.34 * h)
      c.globalAlpha = 0.26 * Math.exp(-h / 9) * fade
      c.filter = 'brightness(0) blur(' + max(0.6, (1.23 + 0.062 * h) * D) + 'px)'
      print(scale / 2.35 / (1 + h / 415))
      c.restore()
      if (pos.feet > 0) {
        c.save()
        c.translate(x + 0.6, y + 1.6)
        c.rotate(pos.heading)
        c.scale(scale, scale)
        let s = c.createRadialGradient(0, 0, 0, 0, 0, 23)
        s.addColorStop(0, '#24242277')
        s.addColorStop(1, '#24242200')
        c.globalAlpha = pos.feet * fade
        c.scale(0.93, 1.42)
        oval(0, 0, 23, 23, s)
        c.restore()
      }
    }
    c.save()
    const airTime = elapsed - pushAt
    if (airTime > 0.1 && airTime < 3.85) {
      const lower = ease((airTime - 0.1) / 0.87),
        shadow = lower * (1 - ease((airTime - 2.63) / 1.22))
      c.save()
      c.translate(
        x + 3.6 * S(now * 2.8) + 3,
        y + 9 + lower * (28 + 8 * S(airTime * 3.6) + 12 * (1 - C(airTime * 1.2))),
      )
      c.scale(0.97, 1 - 1.71 * ease((airTime - 0.49) / 1.4))
      c.globalAlpha = 0.2 * shadow * ease((airTime - 0.25) / 0.49)
      c.filter = 'brightness(.55) blur(' + max(1, 1.42 * D) + 'px)'
      print(scale / 2.35)
      c.restore()
    }
    c.translate(x, y)
    c.imageSmoothingQuality = 'high'
    print(scale / 2.35)
    c.restore()
  }

  const glideTime = 3.14
  const closeWater = sheet(1, 1),
    shoreView = sheet(1, 1),
    poolField = sheet(1200, 1450)
  let fieldReady = false
  function buildSurface() {
    if (fieldReady) return
    const m = poolField
    m.drawImage(pond, 0, 0, 1200, 1450)
    m.globalAlpha = 0.32
    m.fillStyle = '#a8a9a6'
    m.fillRect(0, 0, 1200, 1450)
    for (let j = 0; j < 13; j++) {
      const u = (j * 0.663) % 1,
        x = 80 + 1040 * u,
        y = ((j * 0.396) % 1) * 1570
      const size = 560 + 254 * S(j * 23)
      m.globalAlpha = 0.19 + 0.11 * C(j * 9)
      m.drawImage(clouds[j % 4], x - size * 0.56, y - size * 0.28, size * 1.42, size * 0.73)
    }
    for (let i = 0; i < 2; i++) {
      m.save()
      m.translate(i ? 1200 : 0, 245 + 580 * i)
      m.scale(i ? -1 : 1, 1)
      m.globalAlpha = 0.4
      m.drawImage(maple[i], -30, -90, 420, 545)
      m.restore()
    }
    m.globalAlpha = 1
    fieldReady = true
  }

  // The lens starts directly above the slip. The camera lowers behind the
  // dragonfly, skims forward and then rises as the banks pass on either side.
  function poolCamera(s) {
    const tilt = 1.444 * ease((s - 0.13) / 3.11)
    const h = 400 - 300 * ease((s - 0.17) / 2.78) + 164 * ease((s - 3.48) / 1.98)
    const forward = (204 * s * s) / (1 + 0.425 * s)
    const yaw = min(W * 0.08, 48) * S((s - 2.95) * 1.27) * ease(s / 1.75)
    const si = S(tilt),
      co = C(tilt),
      lens = 400
    function project(x, z) {
      const depth = z - forward,
        k = lens / max(1, h * co + depth * si)
      return [W / 2 + (x - yaw) * k, 300 + (h * si - depth * co) * k, k]
    }
    function row(y) {
      const m = (y - 300) / lens,
        q = max(0.001, co + m * si)
      return [forward + (h * (si - m * co)) / q, h / (lens * q)]
    }
    return {
      tilt,
      forward,
      yaw,
      project,
      row,
      horizon: 300 - (lens * co) / max(0.001, si),
      shore: project(0, 1560)[1],
    }
  }
  function skimmingPose(t, alt, original) {
    const s = t - pushAt
    if (s <= 0.08) return landing(t, alt)
    if (s > 5.35) return original
    const up = ease((s - 0.08) / 1.21),
      follow = ease((s - 0.35) / 2.92)
    const near = min(1, W / 331),
      span = min(0.18 * W, 123),
      sweep = (s - 2.07) * 1.59
    const moving = {
      x: W * 0.5 + span * (0.58 * S(sweep) + 0.156 * S(s * 3.26 - 1.7)),
      y: 250 + 81 * follow + 9 * S(4 * s + 0.31) + 13 * S(1.96 * s + 1.6) - 25 * ease((s - 3.32) / 1.33),
      heading: 0.14 + 0.37 * C(sweep) + 0.14 * C(s * 3.26 - 1.7),
      bank: 0.24 * S(sweep) + 0.1 * S(3.26 * s - 1.7),
      pitch: 0.046 + 0.054 * S(s * 3.1) + 0.111 * ease((s - 3.56) / 0.92),
      scale: mix(restPose(0).scale * 1.14, near * 0.435, ease((s - 0.31) / 3.43)) * (1 + 0.042 * S(s * 3.31)),
      alt,
      feet: 0,
      fly: 1,
      height: 44 + 17 * S(2.8 * s) + 82 * ease((s - 3.33) / 1.15),
    }
    const pose = up < 1 ? between(landing(t, alt), moving, up) : moving
    return between(pose, original, ease((s - 3.74) / 1.61))
  }
  function copyFrame(m) {
    if (m.canvas.width !== cv.width || m.canvas.height !== cv.height) {
      m.canvas.width = cv.width
      m.canvas.height = cv.height
    }
    m.globalCompositeOperation = 'copy'
    m.drawImage(cv, 0, 0)
    m.globalCompositeOperation = 'source-over'
  }
  function prepareCloseWater(t, s) {
    distantWater(t, 1)
    if (s < 1.54) {
      angle = P / 2
      dist = 3.1
      focus = look = 0
      focal = min(706, W * 2.29)
      floatPaper(t, 1, 0.022 * S(now), 0, 0.032 * S(now * 0.74))
    }
    copyFrame(closeWater)
    // Blend the near edge of the pond into the longer stretch of water.
    closeWater.save()
    closeWater.globalCompositeOperation = 'destination-in'
    const grad = closeWater.createLinearGradient(0, 0, 0, cv.height * 0.22 * max(0.001, ease(s / 0.61)))
    grad.addColorStop(0, '#0000')
    grad.addColorStop(1, '#000')
    closeWater.fillStyle = grad
    closeWater.fillRect(0, 0, cv.width, cv.height)
    closeWater.restore()
  }
  // Both sides of the pass are located in the same coordinates as the pool.
  function drawBanks(s, cam) {
    const opening = ease((s - 1.31) / 1.12) * (1 - ease((s - 4.18) / 1.18))
    if (!opening) return
    for (const [side, x, z, size, id] of [
      [1, 475, 1930, 870, 9],
      [-1, 550, 1820, 890, 7],
      [-1, 410, 1570, 695, 2],
      [1, 345, 1490, 595, 5],
      [-1, 278, 1200, 365, 3],
      [1, 325, 1120, 306, 6],
    ]) {
      if (z - cam.forward < 52) continue
      const [px, py, k] = cam.project(side * x * min(1, 0.36 + W / 1230), z)
      const w = size * k * (W < 440 ? 0.89 : 1.36),
        h = w * 0.87
      if (px < -0.25 * w || px > W + 0.25 * w || py + h < 0) continue
      c.save()
      c.globalAlpha = opening * ease((z - cam.forward - 52) / 170) * (z > 1700 ? 0.47 : 0.85)
      c.translate(px, py)
      c.scale(-side, 1)
      c.drawImage(rocks[id], -w * 0.8, -h * 0.82, w, h)
      c.restore()
    }
  }
  function glideOverWater(t, s, cam) {
    if (s < 1.66) prepareCloseWater(t, s)
    const line = cam.shore,
      shore = max(-1, Math.floor(line))
    buildSurface()
    const blend = ease((s - 3.04) / 1.84)
    // Aim the original valley at the same vanishing point as the water.
    c.save()
    c.fillStyle = '#f5f5f1'
    c.fillRect(0, 0, W, 600)
    if (line > -140) {
      const pan = mix(0.5 + 0.026 * S(s * 1.57), 0.5 + 0.045 * S(s + pushAt - glideTime), blend)
      const skyY = mix(cam.horizon - 250, 0, blend)
      c.translate(0, min(0, skyY))
      const z = 1.01 + 0.32 * ease((s - 1.25) / 3.48)
      vista(valley, z, 1, pan, mix(0.516, 0.61 - 0.14 * ease((s + pushAt - glideTime - 5) / 3), blend))
    }
    c.restore()
    drawBanks(s, cam)
    if (shore >= 600) return
    if (line > 0) copyFrame(shoreView)
    const top = max(0, shore),
      sampleY = cv.height / 600
    c.save()
    c.beginPath()
    c.rect(0, top, W, 600 - top)
    c.clip()
    const wash = c.createLinearGradient(0, top, 0, 600)
    const light = ease((s - 0.5) / 1.64)
    wash.addColorStop(
      0,
      'rgb(' +
        Math.round(124 + 99 * light) +
        ',' +
        Math.round(125 + 99 * light) +
        ',' +
        Math.round(123 + 99 * light) +
        ')',
    )
    wash.addColorStop(0.38, '#9b9c97')
    wash.addColorStop(1, '#717574')
    c.fillStyle = wash
    c.fillRect(0, top, W, 600 - top)
    // Inverse-project each strip of pool surface. Distant details travel
    // slowly, while the paper and the nearest leaves pass below the viewer.
    const rowSize = max(1, Math.round(sampleY)),
      dh = rowSize / sampleY
    for (let idx = Math.floor(top * sampleY); idx < cv.height; idx += rowSize) {
      const y = idx / sampleY
      const [z, q] = cam.row(y)
      const delta = y - top
      const r = cam.row(y + dh)
      const w = max(1.16, min(2.6, 1060 / W) * min(1.42, 1 / q))
      const src = cl((1560 - z) / 1430) * 1444
      const wobble = 1.41 * S(0.213 * y + now * 2.2) + 1.16 * S(0.49 * y + now) + 0.62 * C(0.053 * y - now)
      const left = W * 0.5 * (1 - w) - cam.yaw * 0.34 + 5 * S(0.062 * y + now * 0.88) + 0.8 * wobble
      c.globalAlpha = (0.82 - 0.25 * ease((s - 0.9) / 1.5)) * (1 - 0.73 * ease((z - 775) / 670))
      c.drawImage(
        poolField.canvas,
        0,
        max(0, src + wobble),
        1200,
        min(8, max(0.75, z - r[0])),
        left,
        y,
        W * w,
        dh,
      )
      if (line > 0) {
        const r = (1.1 * S(0.46 * y + 2.45 * now) + 0.59 * C(0.29 * y - 2 * now)) * ease(delta / 32)
        const v = line - 1.19 * delta - 3 + r
        if (v >= 0 && v < 597) {
          const drift =
            (3 * S(0.21 * y + now * 1.5) + 2 * C(0.069 * y - now)) * (0.45 + 0.77 * ease(delta / 95))
          c.globalAlpha = 0.56 * ease(line / 46) * ease(v / 87) * (1 - ease((delta - 42) / 350))
          c.drawImage(shoreView.canvas, 0, v * sampleY, cv.width, 2.5 * sampleY, drift - 8, y, W + 16, dh)
        }
      }
      if (z >= 300 || s >= 1.66) continue
      const srcY = (300 - z) * sampleY
      const srcH = max(0.22, (z - r[0]) * sampleY)
      if (srcY >= cv.height) continue
      c.globalAlpha = 1
      const cover = max(W / q, W + (2 * abs(cam.yaw)) / q)
      c.drawImage(closeWater.canvas, 0, srcY, cv.width, srcH, W / 2 - cover / 2 - cam.yaw / q, y, cover, dh)
    }
    for (let i = 0; i < 28; i++) {
      const z = 236 + i * 45.3 + 3.7 * C(0.64 * now + i * 7)
      if (z < cam.forward - 25) continue
      const x = S(i * 1.94 + 1.8) * min(W * 0.61, 620) + 22 * S(i + now * 0.34)
      const [px, py, k] = cam.project(x, z)
      if (px < -32 || px > W + 32 || py < top - 8 || py > 630) continue
      const w = k * (10 + 6 * S(i * 72)),
        h = w * max(0.1, 400 / (400 + z))
      c.save()
      c.globalAlpha = 0.43 * ease((py - top) / 105) * ease(s / 0.62)
      c.translate(px, py)
      c.rotate(0.7 * S(0.21 * now + 5 * i))
      c.drawImage(fallenLeaf.canvas, -w / 2, -h / 2, w, h)
      c.restore()
    }
    for (let i = 0; i < 4; i++) {
      const z = 435 + i * 245
      if (z < cam.forward) continue
      const [x, y, k] = cam.project(min(W * 0.43, 340) * C(i * 3), z)
      if (y < top || y > 655) continue
      const age = (now * 0.38 + i * 0.36) % 1
      const r = (7 + 54 * age) * k
      c.globalAlpha = 0.34 * ease(age / 0.13) * (1 - age) ** 2 * ease(s / 0.79)
      c.beginPath()
      c.ellipse(x, y, r, r * min(1, cam.row(y)[1] ** -1 * 0.54), 0, 0, 2 * P)
      c.strokeStyle = '#fff'
      c.lineWidth = 0.8
      c.stroke()
    }
    c.restore()
    if (line > -72) {
      c.save()
      const g = c.createLinearGradient(0, line - 59, 0, line + 103)
      for (let [u, a] of [
        [0, 0],
        [0.26, 0.21],
        [0.38, 0.58],
        [0.5, 0.34],
        [1, 0],
      ])
        g.addColorStop(u, 'rgba(238,238,235,' + a + ')')
      c.fillStyle = g
      c.fillRect(0, line - 59, W, 162)
      for (let i = 0; i < 3; i++) {
        const size = max(W, 520) * (0.72 + 0.12 * i)
        c.globalAlpha = 0.48 * ease((s - 1.23) / 0.78)
        c.drawImage(
          clouds[i],
          W * (i * 0.46 - 0.08) + 33 * S(now * 0.36 + i) - size * 0.46,
          line - 70 + 13 * i,
          size,
          122,
        )
      }
      c.restore()
    }
  }
  function home(t, dt) {
    dt -= pullTime
    if (dt < 0) {
      render(t)
      return
    }
    const s = dt - pushAt
    if (s <= 0) {
      render(t)
      insect(dt, P / 2, dt)
      return
    }
    const flight = dt - glideTime,
      cam = poolCamera(s)
    const arrive = ease((flight - 9.15) / 2.98)
    const alt = mix(
      P / 2 - cam.tilt * 0.85,
      0.37 + 0.09 * S((flight - 6.1) * 1.58) + 0.17 * ease((flight - 8.7) / 1.4),
      ease((s - 3.12) / 2.12),
    )
    if (s < 5.45) glideOverWater(t, s, cam)
    else vista(valley, 1.33, 1, 0.5 + 0.045 * S(flight), 0.61 - 0.14 * ease((flight - 5) / 3))
    if (s > 3.48) {
      const pathTime = 1.65 + 10 * cl((flight - 4.88) / 5.95)
      canyon(pathTime)
      cloudRun(pathTime, true)
      if (arrive) {
        html.classList.remove('yu-in-valley')
        wingVar('--wing-trail', ease((arrive - 0.7) / 0.3))
        tone(1 - arrive)
        site(ease((arrive - 0.52) / 0.48), 1 + 0.2 * (1 - arrive) ** 2, arrive)
      }
      mist(W / 2, 300, max(W, 600) * 1.8, 0.32 * Math.exp(-((flight - 9.7) ** 2) * 2.3))
      if (flight > 7.42) summit(pineApproach(flight), 0, flight)
    }
    insect(flight, alt, dt)
    if (flight >= 13.42) reset(false)
  }

  function depart() {
    if (stage === 3 && done) {
      stage = 4
      back = clock
      cv.style.cursor = 'default'
      cv.removeAttribute('role')
      cv.removeAttribute('tabindex')
      cv.setAttribute('aria-label', '蜻蜓引路，穿雲歸山')
    }
  }
  cv.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (stage === 0) ringBell()
      else if (done) depart()
    }
  }

  let prev = 0,
    clock = 0,
    active = true
  // A visible embedded browser can stop sending animation frames while
  // its event loop is still running. Both drivers use one clock and one
  // paint function. Only take over when the normal driver has gone quiet.
  let rafId = 0,
    rescueId = 0,
    restId = 0,
    turn = 0,
    lastFrame = 0,
    loaded = false
  function canPaint() {
    return loaded && root.isConnected && document.visibilityState !== 'hidden'
  }
  // Settled on the bell, she is printed every 46 ms.
  function resting() {
    return !stage && birth !== null && now - birth > 3
  }
  function restartClock() {
    turn++
    cancelAnimationFrame(rafId)
    clearTimeout(rescueId)
    clearTimeout(restId)
    if (!canPaint()) return
    prev = lastFrame = performance.now()
    rafId = requestAnimationFrame(frame)
    rescueId = setTimeout(checkFrame, 175)
  }
  function nextFrame() {
    if (canPaint()) rafId = requestAnimationFrame(frame)
  }
  function frame() {
    if (!canPaint()) return
    const painted = prev,
      mine = turn
    lastFrame = performance.now()
    try {
      paint(lastFrame)
    } finally {
      lastPaintEnd = performance.now()
      // Out of view at rest there is nothing to paint: the observer below restarts
      // the clock. The bell at rest (46 ms) and the temple (31 ms) are not printed
      // at every vsync: ask for a frame only when the next print is due, so the
      // page does not have to produce an empty frame in between.
      // The way home ends inside paint: reset() restarts the clock, and that
      // restart has already asked for the next frame. Asking again here would
      // leave two loops painting the same frame from then on.
      if (mine === turn && (stage || active)) {
        const due = stage === 2 ? 18 : resting() ? 34 : 0
        if (due && prev !== painted) restId = setTimeout(nextFrame, max(0, due - (lastPaintEnd - lastFrame)))
        else rafId = requestAnimationFrame(frame)
      }
    }
  }
  let lastPaintEnd = 0
  function checkFrame() {
    rescueId = 0
    if (!canPaint()) return
    const ms = performance.now()
    const stalled = (stage || active) && ms - max(lastFrame, lastPaintEnd) >= 170
    if (stalled) paint(ms)
    if (!rescueId && (stage || birth === null)) {
      rescueId = setTimeout(checkFrame, stalled ? 33 : 116)
    }
  }
  document.addEventListener('visibilitychange', restartClock)
  window.addEventListener('pageshow', restartClock)

  function paint(ms) {
    if (!W || !pageH || (!active && !stage)) return
    if (!stage && html.classList.contains('intro-on') && !document.querySelector('#yuIntro.is-out')) return
    if (ms - prev < (stage === 2 ? 31 : resting() ? 46 : 14)) return
    // A delayed frame must not stretch a 15-second flight into minutes.
    // restartClock resets prev on a real visibility change.
    clock += stage ? ms - prev : min(80, ms - prev)
    prev = ms
    now = clock / 1000
    ms = clock
    if (stage !== 2 && boardResolution) {
      boardResolution = false
      resize()
    }
    if (needsTone) {
      needsTone = false
      if (stage === 3) tone(1)
    }
    c.clearRect(0, 0, W, 600)
    if (birth === null) {
      birth = now - (reduced.matches ? 4 : 0)
      btn.hidden = false
    }
    if (!stage) {
      summit(1, 0)
      perched(0)
      return
    }
    if ((stage === 1 || stage === 2) && taipeiDay() !== boardDay) {
      refreshBoard()
      selectScene(boardDay, 1)
    }
    if (stage === 1) {
      let t = (ms - launch) / 1000
      if (reduced.matches || t >= 14.95) {
        site(0)
        tone(1)
        board()
      } else {
        fly(t)
        return
      }
    }
    if (stage === 2) {
      temple()
      tags()
      return
    }
    let t = (ms - start) / 1000
    if (stage === 4) {
      if (reduced.matches) {
        reset()
        return
      }
      home(t, (ms - back) / 1000)
      return
    }
    if (reduced.matches) t += 4.6
    render(t)
    if (hits.length && t >= hits[0][0] + 4.3 && !done) {
      done = true
      cv.style.cursor = 'pointer'
      cv.setAttribute('role', 'button')
      cv.tabIndex = 0
      cv.setAttribute('aria-label', description(last) + '輕點喚來蜻蜓')
      if (returningFocus) cv.focus({ preventScroll: true })
    }
  }
  new ResizeObserver(resize).observe(root)
  resize()
  new IntersectionObserver((entries) => {
    const seen = active
    active = entries[0].isIntersecting
    if (active && !seen && !stage) restartClock()
  }).observe(root)
  // Keep the first gesture responsive, even if no idle callback is available.
  // Drain the remaining work only if the camera reaches a scene before it is ready.
  const scenes = prepare()
  function prepareScenery(immediate = false) {
    if (ready) return
    const until = performance.now() + 6
    do {
      if (scenes.next().done) return
    } while (immediate || performance.now() < until)
    setTimeout(prepareScenery, 8)
  }
  Promise.all(
    [atlas, pond, rock, valley, bellBody, summitPine, cliffFace].map((img) =>
      img.decode().catch(() => {
        if (!img.naturalWidth) throw Error('水籤圖像未載入')
      }),
    ),
  )
    .then(() => {
      loaded = true
      restartClock()
      setTimeout(prepareScenery, 8)
    })
    .catch(() => {
      root.hidden = true
    })
})()
