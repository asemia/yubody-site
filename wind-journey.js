;(() => {
  const root = document.getElementById('yuWing'),
    q = (s) => root.querySelector(s)
  const cv = q('canvas'),
    c = cv.getContext('2d'),
    btn = q('.wind-entry'),
    group = q('[role=group]')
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
  function site(a, z = 1, alpha = 1) {
    if (!stage) return
    html.style.setProperty('--wing-ink', String(a * alpha))
    html.style.setProperty('--wing-zoom', String(z))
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
    html.style.removeProperty('--wing-ink')
    html.style.removeProperty('--wing-zoom')
    html.style.removeProperty('--wing-trail')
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
    '花信 大吉 春風先到小庭東 一樹繁花映日紅 久盼佳期今已至 喜隨雙燕入簾中 時來花發 所求皆遂',
    '知音 上吉 隔岸誰家一曲琴 扁舟載月過溪尋 相逢未及通名姓 已有清音契兩心 良朋有約 知己相逢',
    '鵬程 大吉 長風萬里送君舟 雲外青山次第收 待得潮平揚帆去 滿江明月伴君遊 出行有利 前程遠大',
    '盈倉 上吉 一犁春雨潤平疇 千頃金波入眼秋 自從春日殷勤種 贏得如今滿廩收 勤耕有報 家業日豐',
    '雙棲 大吉 一雙新燕掠花叢 共築香巢小院東 紅線輕牽千里外 兩心相契沐春風 姻緣和合 比翼同心',
    '歸帆 上吉 江頭白鷺趁潮飛 遠浦斜陽映客衣 莫問歸舟今幾里 柴門犬吠故人歸 行人將至 骨肉團圓',
    '折桂 上吉 案頭燈火照寒窗 今夜庭前桂子香 一卷詩書千日力 明朝喜報到高堂 功名有望 學有所成',
    '泉湧 上吉 石罅清泉初一線 轉山忽作滿溪聲 但循流水尋源去 自有桃花夾岸迎 靈思泉湧 謀事可成',
    '逢春 大吉 昨夜東風過短牆 今晨新綠滿回廊 多年手植庭前樹 一枝先放滿庭香 舊願重萌 佳期已近',
    '閒福 上吉 茶煙輕繞竹間亭 午夢初回一鳥鳴 難得浮生無事日 坐看山色入杯青 靜中有福 身心安泰',
    '錦書 上吉 雲邊雁字落沙洲 一紙佳音到案頭 展卷方知千里意 故人相約桂花秋 音書有信 所盼有期',
    '松年 大吉 青松帶露立朝暉 白鶴銜芝入翠微 堂上雙親開笑口 階前兒女綵衣歸 家門多福 松柏長青',
    '明珠 上上 雨歇滄溟萬里晴 潮平沙白海波清 風來吹散浮沙去 一顆明珠掌上明 珍才得見 自有光華',
    '得渡 上吉 隔水青山一望遙 春風吹綠柳千條 忽聞岸上漁翁喚 願載行人渡晚潮 貴人相助 進退皆宜',
    '新篁 大吉 庭前翠竹報平安 雨後新篁出石欄 老幼相攜爭指看 又見新枝出舊竿 家添喜氣 後輩有成',
    '和合 上吉 東鄰送酒過西家 西舍烹泉煮早茶 一席清談春意暖 隔籬同看一枝花 以和為貴 舊好重修',
    '安居 大吉 繞屋疏篁一徑斜 流水環村映晚霞 春來燕子知佳處 銜得香泥入我家 移居得地 家宅安寧',
    '良工 上吉 山中良木待工師 斧鑿從容各有時 今日瑤琴初試曲 滿堂賓客聽如癡 技藝日精 終逢賞識',
    '開市 大吉 晨開小店對江津 一盞清茶敬遠人 客去猶誇相待厚 更邀知己作嘉賓 買賣順遂 以信招福',
    '結伴 上吉 兩岸桃花映碧流 有緣千里共蘭舟 齊心攜手隨潮上 一路春風到渡頭 同心協力 共事有成',
    '登高 上上 山徑回環接曉霞 松間石磴落晴花 轉過峰頭天地闊 滿城煙火萬人家 步步登高 眼界大開',
    '梅香 上吉 一枝疏影近書窗 雪霽初晴透暗香 誰道春光來尚早 梅花先為報韶光 先得佳音 諸事漸昌',
    '月圓 大吉 一庭秋露夜如泉 竹影篩金落簟前 今夕團圓人共坐 清光長照好因緣 所願圓滿 佳偶天成',
    '福田 上上 昔年栽柳小橋邊 今日垂陰覆客船 君今解擔濃陰下 一枕清風伴午眠 善因結果 福澤綿延',
  ]
  const { sin: S, cos: C, PI: P, min, max, abs } = Math,
    rand = Math.random,
    cl = (x) => min(1, max(0, x)),
    ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x)),
    mix = (a, b, t) => a + (b - a) * t
  function sheet(w, h) {
    let a = document.createElement('canvas')
    a.width = w
    a.height = h
    return a.getContext('2d')
  }
  let slip = sheet(540, 990),
    letters = sheet(540, 990),
    wet = sheet(540, 990)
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
    for (let [start, x, z, power] of hits) {
      let u = (t - start) / 3.85
      if (u < 0 || u > 0.98) continue
      let r = 0.027 + 2.36 * (1.42 * u - 0.42 * u * u)
      let [a, b] = proj(x, 0, z),
        [x1, b1] = proj(x + r, 0, z),
        [x2, b2] = proj(x, 0, z + r)
      let rx = abs(x1 - a),
        ry = min(abs(b2 - b), rx * 1.1)
      if (rx < 5 || ry < 2) continue
      c.save()
      c.beginPath()
      c.ellipse(a, b, rx + 8, ry + 6, 0, 0, P * 2)
      c.ellipse(a, b, max(0.6, rx - 8), max(0.6, ry - 6), 0, 0, P * 2)
      c.clip('evenodd')
      c.globalAlpha = intensity * 0.17 * power * (1 - u)
      c.drawImage(p.canvas, 2, 8)
      c.restore()
    }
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
  function ring(x, z, u, power, span) {
    if (u < 0 || u > 1) return
    let r = 0.027 + span * (1.42 * u - 0.42 * u * u),
      vis = power * (1 - u) ** 1.6 * ease(u / 0.026)
    let path = new Path2D()
    for (let i = 0; i <= 144; i++) {
      let a = (i * P) / 72,
        rr = r * (1 + 0.006 * S(6 * a + u * 9) + 0.004 * S(11 * a - u * 7))
      path.lineTo(...proj(x + rr * C(a), 0, z + rr * S(a)))
    }
    path.closePath()
    c.save()
    for (let [off, wid, col, strength] of [
      [2, 7, '#052f30', 0.22],
      [1, 1.7, '#163c36', 0.68],
      [-1, 1.6, '#fff6cb', 1],
      [-3, 0.7, '#fffdea', 0.57],
    ]) {
      c.save()
      c.translate(0, off)
      c.lineWidth = wid
      let shine = c.createLinearGradient(0, 0, W, 0)
      for (let n = 0; n <= 22; n++)
        shine.addColorStop(n / 22, col + (n % 4 === 0 ? '35' : n % 3 === 0 ? '9a' : 'ff'))
      c.strokeStyle = shine
      c.globalAlpha = vis * strength
      c.stroke(path)
      c.restore()
    }
    c.restore()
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
      const r = s * distantSheet.width * 0.5 + 67 * (1 - (1 - u) ** 1.86)
      c.save()
      c.translate(W / 2 + move.x + 4, 300 + move.y - 11 * s)
      const path = new Path2D()
      for (let i = 0; i <= 96; i++) {
        const theta = (i * P) / 48,
          rr = r * (1 + 0.014 * S(theta * 6 + now * 2) + 0.01 * S(theta * 9 - now))
        path.lineTo(rr * C(theta), 0.939 * rr * S(theta))
      }
      c.globalAlpha = 0.34 * (1 - u) ** 2 * ease(u / 0.09) * fade * (j === 3 ? 0.67 : 1 - j * 0.24)
      c.lineWidth = 1.28
      c.strokeStyle = '#333'
      c.stroke(path)
      c.translate(-0.36, -1.35)
      c.strokeStyle = '#fff'
      c.stroke(path)
      c.restore()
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
  const face = sheet(540, 990)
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
    node.connect(gain)
    gain.connect(ac.destination)
    node.onended = () => {
      playingSlip.delete(node)
      node.disconnect()
      gain.disconnect()
    }
    playingSlip.add(node)
    if (water) {
      node.start(at, 2.1)
    } else {
      const short = reduced.matches
      // Match the flutter to the descent. The first ripple will cue the water.
      const span = short ? 0.39 : min(1.79, 0.8 * (breeze.duration + breeze.delay - breeze.touch))
      node.playbackRate.value = short ? 1 : 1.61 / span
      gain.gain.setValueAtTime(1, at + span - 0.13)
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
    dragonfly(now, p.alt, p.feet, p.fly, p.bank, p.heading, p.pitch)
    c.save()
    c.translate(p.x, p.y)
    c.imageSmoothingQuality = 'high'
    c.drawImage(wf, -480 * k, -360 * k, 960 * k, 860 * k)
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
    c.drawImage(crown(), -417, -479, 1536, 1024)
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
    function ribbon(pts, w0, w1, cap, open) {
      var c = [],
        i,
        k,
        n
      for (i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i],
          p1 = pts[i],
          p2 = pts[i + 1],
          p3 = pts[i + 2] || p2
        for (k = 0; k < 7; k++) {
          var t = k / 7,
            t2 = t * t,
            t3 = t2 * t
          c.push([
            0.5 *
              (2 * p1[0] +
                (p2[0] - p0[0]) * t +
                (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
                (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 *
              (2 * p1[1] +
                (p2[1] - p0[1]) * t +
                (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
                (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3),
          ])
        }
      }
      c.push(pts[pts.length - 1])
      // Tight bends keep the paper close to the ankle instead of bowing out.
      if (pts.length === 4) {
        for (i = 1; i < c.length - 1; i++) {
          var seg = Math.floor(i / 7),
            part = (i % 7) / 7
          for (k = 0; k < 2; k++) c[i][k] = mix(c[i][k], mix(pts[seg][k], pts[seg + 1][k], part), 0.48)
        }
      }
      n = c.length
      var A = [],
        B = []
      for (i = 0; i < n; i++) {
        var a = c[Math.max(0, i - 1)],
          b = c[Math.min(n - 1, i + 1)],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          m = Math.sqrt(dx * dx + dy * dy) || 1
        var frac = i / (n - 1)
        var w = mix(w0, w1, frac) / 2
        if (pts.length === 4) w += 0.9 * Math.sin(frac * 6.28) - 0.48 * Math.cos(frac * 18.85)
        A.push((c[i][0] - (dy / m) * w).toFixed(1) + ' ' + (c[i][1] + (dx / m) * w).toFixed(1))
        B.unshift((c[i][0] + (dy / m) * w).toFixed(1) + ' ' + (c[i][1] - (dx / m) * w).toFixed(1))
      }
      var r1 = ((w1 / 2) * cap).toFixed(1),
        r0 = (w0 / 2).toFixed(1)
      var d = 'M' + A.join('L') + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + B.join('L')
      // open: the band just starts, uncapped, so an arm grows out of the body
      return open ? d : d + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + A[0] + 'Z'
    }

    const body = sheet(432, 420)
    const paper = gradient(body, 66, 52, 139, 83, ['#fffef9', '#fffdf7', '#f8f5eb', '#ebe8dc', '#d4d2c3'])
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
      const chest = [
        0.25 * j.hip[0] + 0.5 * j.mid[0] + 0.25 * j.sh[0],
        0.25 * j.hip[1] + 0.5 * j.mid[1] + 0.25 * j.sh[1],
      ]
      const parts = [
        ribbon([j.hipL, j.knL, j.anL, j.toL], 12.5, 7.5, 1),
        ribbon([j.hipR, j.knR, j.anR, j.toR], 12.5, 7.5, 1),
        ribbon([j.sh, j.head], 8.5, 7, 1),
        ribbon([j.hip, chest, j.sh], 28, 38, 1),
        ribbon([j.shL, j.elL, j.haL], 12.5, 9.6, 1),
        ribbon([j.shR, j.elR, j.haR], 12.5, 9.6, 1),
      ].map((d) => new Path2D(d))
      const [x, y] = j.head,
        head = new Path2D()
      head.arc(x, y, 18.4, 0, 2 * Math.PI)
      parts.push(head)
      const m = body
      m.clearRect(0, 0, 432, 420)
      m.save()
      m.translate(216, 8)
      m.scale(2 * side, 2)
      m.translate(-100, 0)
      m.strokeStyle = '#383d36'
      m.lineJoin = 'round'
      m.lineWidth = 5.35
      for (const part of parts) m.stroke(part)
      m.fillStyle = paper
      for (const part of parts) m.fill(part)
      const face = m.createRadialGradient(x - 5, y - 7, 0, x - 3, y - 4, 22)
      face.addColorStop(0, '#fff')
      face.addColorStop(0.63, '#f8f5eb')
      face.addColorStop(1, '#d4d2c3')
      m.fillStyle = face
      m.fill(head)
      m.translate(x, y)
      m.rotate(((180 - q.h) * Math.PI) / 180)
      for (const s of [-1, 1]) {
        m.fillStyle = '#343932'
        m.beginPath()
        m.ellipse(6.85 * s, 1.5, 2.68, 2.86, 0, 0, 2 * Math.PI)
        m.fill()
        m.fillStyle = '#b879464d'
        m.beginPath()
        m.ellipse(8 * s, 5.1, 2.65, 1.3, 0, 0, 2 * Math.PI)
        m.fill()
      }
      m.restore()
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
  function templeArrival() {
    const day = taipeiDay(),
      trip = launch
    const count = () => {
      let value = visits?.day === day ? visits.count : 0
      for (const key of ['localStorage', 'sessionStorage']) {
        try {
          const store = window[key]
          const old = JSON.parse(store.getItem(visitsKey))
          if (old?.day === day && Number.isInteger(old.count)) value = max(value, old.count)
          store.setItem(visitsKey, JSON.stringify({ day, count: min(value + 1, 3) }))
          break
        } catch {}
      }
      visits = { day, count: min(value + 1, 3) }
      if (value === 2 && stage === 2 && launch === trip) roofStart = clock
    }
    if (navigator.locks?.request) navigator.locks.request(visitsKey, count).catch(count)
    else count()
  }

  // The eaves share the courtyard's perspective, even during the first
  // moments of a draw. All coordinates below are on the 980-unit painting.
  const roofScene = (() => {
    const ink = '#393939',
      ivory = '#f5f5f5'
    // Pinecone and Lucide squirrel contours from the original schedule in
    // index.html (lucide-static 0.460.0, ISC, https://lucide.dev/license).
    const coneBody = new Path2D(
      'M12 4.6C9 6.1 6.4 9.4 6.4 13.5c0 4.5 2.5 8 5.6 8s5.6-3.5 5.6-8c0-4.1-2.6-7.4-5.6-8.9Z',
    )
    const scales = new Path2D(
      'M4 8l14 14M4 12.5l10 10M8 4l14 14M11.5 2.5l10 10M20 8 6 22M20 12.5l-10 10M16 4 2 18M12.5 2.5l-10 10',
    )
    const stem = new Path2D('M12 4.6c-.2-1.3.3-2.4 1.4-3')
    const tail = new Path2D(
      'M7 17c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h2',
    )
    const fur = new Path2D(
      'M6.7 17Q7 10 14 10a4 4 0 0 1 4-4V9a4 4 0 0 1 4 4v2a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3L15 22H8',
    )
    const leg = new Path2D('M15.236 22a3 3 0 0 0-2.2-5M8 22h10M18 9V4')
    const ramp = (s, a, b) => ease((s - a) / (b - a))
    function brush(path, width, fill, line = ink) {
      if (fill) {
        c.fillStyle = fill
        c.fill(path)
      }
      c.lineWidth = width
      c.strokeStyle = line
      c.stroke(path)
    }
    function stroke(x, y, bx, by, ex, ey, width, colour) {
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(bx, by, ex, ey)
      c.lineWidth = width
      c.strokeStyle = colour
      c.stroke()
    }
    function paperArm(...pts) {
      stroke(...pts, 7.2, ink)
      stroke(...pts, 4.4, ivory)
    }
    function shadow(x, y, r, a = 1) {
      c.save()
      c.translate(x, y)
      c.globalAlpha *= a
      c.scale(r, 2.3)
      const shade = c.createRadialGradient(0, 0, 0.1, 0, 0, 1)
      shade.addColorStop(0, '#191a19ce')
      shade.addColorStop(1, '#191a1900')
      c.fillStyle = shade
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    function cone(x, y, scale, tilt) {
      if (scale <= 0) return
      c.save()
      c.translate(x, y)
      c.rotate(tilt)
      c.scale(1.2 * scale, 1.2 * scale)
      c.translate(-12, -21.5)
      brush(stem, 1.7)
      brush(coneBody, 1.55, gradient(c, 6, 10, 18, 12, ['#a2a2a2', '#e6e6e6', '#b8b8b8', '#878787']))
      c.clip(coneBody)
      brush(scales, 1.03, null, '#4c4c4c')
      c.restore()
    }
    // Carry the cone close to the chest. Bend the knees and lower both hands
    // before releasing it, then push off on alternating feet.
    function messenger(t, edge) {
      const walk = cl(t / 2.56),
        put = ramp(t, 2.58, 3.16),
        stand = ramp(t, 3.29, 3.78)
      const crouch = put - stand,
        turn = ramp(t, 3.65, 3.9),
        run = cl((t - 3.91) / 1.17)
      const dx = edge - 25
      const x = edge - dx * (1 - (1 - walk) ** 1.18) + dx * run ** 1.16
      const running = t >= 3.91
      const stride = running ? 15 : 10.5
      const speed = running ? ramp(run, 0, 0.14) : 1 - ramp(walk, 0.88, 1)
      const phase = ((x - 25) / stride) * 1.56
      const bounce = speed * (running ? 5.6 : 2.9) * S(phase) ** 2
      const y = tile(x)
      const hip = -18 - bounce + 7.4 * crouch
      const sx = 1.2 + 6.6 * crouch + speed * (running ? 5 : 1.1),
        sy = hip - 14 + 2 * crouch
      const reach = 1 - ramp(t, 3.21, 3.55)
      const hx = 16 + 9 * put,
        hy = hip - 12 + 11.6 * put
      const fade = ramp(t, 0, 0.23) * (1 - ramp(run, 0.83, 1))
      c.save()
      c.globalAlpha *= fade
      shadow(x, y, 17, 1 - bounce * 0.08)
      c.translate(x, y)
      c.scale(-C(P * turn), 1)
      for (const dir of [-1, 1]) {
        const foot = 3.4 * dir + stride * speed * dir * S(phase)
        const lift = max(0, C(phase) * dir * (running ? 1 : -1)) * speed * (running ? 9 : 6)
        paperArm(dir * 2.5, hip, foot * 0.6 + 5.4 * crouch + 1.8 + lift * 0.3, hip * 0.48, foot, -2.1 - lift)
      }
      paperArm(sx, sy, mix(4, 16, reach), sy + 8, mix(1, hx + 4, reach), mix(hip, hy + 1, reach))
      stroke(0, hip, sx * 0.43, hip - 7, sx, sy, 15.4, ink)
      stroke(
        0,
        hip,
        sx * 0.43,
        hip - 7,
        sx,
        sy,
        12.6,
        gradient(c, -7, 0, 9, 0, ['#c5c5c5', '#f4f4f4', '#fefefe']),
      )
      const headX = sx + 1.8 * crouch,
        headY = sy - 13.5
      oval(headX, headY, 10.1, 10.1, ink)
      oval(
        headX,
        headY,
        8.75,
        8.75,
        gradient(c, headX - 4, headY - 5, headX + 4, headY + 7, ['#fefefe', '#eaeaea', '#d8d8d8']),
      )
      const close = 1 - 0.86 * ramp(t, 3.16, 3.23) * (1 - ramp(t, 3.23, 3.34))
      for (const dir of [-1, 1])
        oval(headX + 2.3 + dir * 3.24, headY + 1.4 + 2.2 * crouch, 1.28, 1.52 * close, ink)
      if (t < 3.16) cone(hx, hy + 11, 1, -0.16 * (1 - put) + 0.04 * S(phase) * speed)
      const swing = speed * 10 * S(phase)
      paperArm(
        sx - 4,
        sy + 1,
        mix(-6 + swing * 0.42, 5, reach),
        sy + 11,
        mix(-2 + swing, hx - 3, reach),
        mix(hip + 1 - abs(swing) * 0.42, hy + 3, reach),
      )
      c.restore()
    }
    const tile = (x) => 311 - 9 * (abs(x) / 392) ** 6
    // Same 560 ms leaps, 360 ms bounces, 520 ms mid-air turn, and 170 ms
    // nibble rhythm as the squirrel that used to live on the schedule.
    function squirrel(t, edge) {
      const u = t - 5.24
      const leave = cl((u - 8.46) / 1.06)
      if (u < 0 || leave >= 1) return
      let x = -edge,
        height = 0,
        run = 0,
        squash = 0,
        stretch = 0,
        face = 1
      const stop = -27
      function direction(a, b) {
        return C(P * ramp(u, a, b))
      }
      function bound(from, to, start, end) {
        const p = cl((u - start) / (end - start))
        return mix(from, to, p - 0.065 * S(2 * P * p))
      }
      function sneak(from, to, start, end, n, h) {
        if (u < start || u >= end) return
        const p = (u - start) / (end - start)
        x = bound(from, to, start, end)
        run = abs(S(P * p * n))
        height = run * h
        squash = 0.045 * C(2 * P * p * n)
      }
      function jump(x0, x1, y0, y1, arc, start, length) {
        if (u < start || u >= start + length) return
        const f = (u - start) / length
        const p = ramp(f, 0.12, 0.88)
        x = mix(x0, x1, p)
        height = mix(y0, y1, p) + 4 * p * (1 - p) * arc
        squash =
          0.1 * ramp(f, 0, 0.12) * (1 - ramp(f, 0.12, 0.31)) +
          0.08 * ramp(f, 0.78, 0.9) * (1 - ramp(f, 0.9, 1)) -
          0.06 * S(P * p)
      }
      const halfway = -edge * 0.57,
        approach = -edge * 0.22
      if (u >= 0.85) x = halfway
      if (u >= 2.2) x = approach
      if (u >= 3.12) x = stop
      sneak(-edge, halfway, 0, 0.85, 4, 4)
      sneak(halfway, approach, 1.38, 2.2, 4, 4.2)
      sneak(approach, stop, 2.68, 3.12, 2, 2.5)
      // Freeze mid-approach, lift the head, glance back, then edge closer.
      stretch = ramp(u, 0.8, 0.96) * (1 - ramp(u, 1.22, 1.41))
      if (u >= 0.91 && u < 1.42) face = direction(0.91, 1.09) * direction(1.22, 1.42)
      if (u >= 3.12 && u < 4.32) stretch = ramp(u, 3.12, 3.42) * (1 - ramp(u, 4.05, 4.32))
      const perch = 22
      jump(stop, 0, 0, perch, 12, 4.32, 0.56)
      for (let i = 0; i < 2; i++) jump(0, 0, perch, perch, 7, 4.88 + 0.36 * i, 0.36)
      jump(0, 0, perch, perch, 11, 5.6, 0.52)
      if (u > 5.6) face = direction(5.75, 5.95)
      jump(0, stop, perch, 0, 11, 6.12, 0.56)
      if (u >= 6.68) face = -direction(6.68, 6.88)
      const chew = cl((u - 6.88) / 1.36)
      const bite = S(chew * P * 8) ** 2
      const tuck = ramp(u, 6.84, 7.12) * (1 - ramp(u, 8.19, 8.4))
      const look = ramp(u, 2.19, 2.38) * (1 - ramp(u, 2.48, 2.7))
      if (u >= 8.28) face = direction(8.28, 8.5)
      if (leave > 0) {
        x = mix(stop, -edge, leave ** 1.23)
        run = abs(S(P * leave * 6))
        height = run * 5.8
      }
      const y = tile(x)
      c.save()
      c.globalAlpha *= ramp(u, 0, 0.16) * (1 - ramp(leave, 0.84, 1))
      shadow(x, y, 19, 1 - 0.56 * cl(height / 26))
      c.translate(x, y - height - 1.6 * bite)
      c.scale(
        face * (1 + 0.8 * squash - 0.06 * stretch + 0.12 * run),
        1 - squash + 0.12 * stretch - 0.11 * run,
      )
      c.rotate(0.16 * look + 0.23 * tuck - 0.087 * bite + 0.14 * run)
      c.scale(1.92, 1.92)
      c.translate(-12, -22)
      const furWash = gradient(c, 8, 11, 19, 20, ['#b8b8b8', '#eaeaea', '#fdfdfd'])
      c.save()
      c.translate(7.6, 19.6)
      c.rotate(-0.08 * S(u * 5.6) - 0.11 * stretch - 0.22 * run - 0.12 * tuck)
      c.translate(-7.6, -19.6)
      brush(tail, 1.4, gradient(c, 1, 7, 11, 15, ['#959595', '#ececec', '#bbbbbb']))
      c.restore()
      brush(fur, 1.4, furWash)
      brush(leg, 1.3)
      if (abs(u - 1.16) < 0.08 || abs(u - 3.97) < 0.08 || bite > 0.82)
        stroke(17, 13, 18, 13.9, 19, 13, 0.85, ink)
      else oval(18, 13, 1.06, 1.08, ink)
      if (tuck > 0) {
        stroke(15, 18, 16, 20, 21 + bite, 17.3 + 1.4 * bite, 2.5, ink)
        stroke(15, 18, 16, 20, 21 + bite, 17.3 + 1.4 * bite, 1.25, ivory)
      }
      c.restore()
    }
    return function roof(cx, top, size) {
      if (roofStart === null) return
      const t = reduced.matches ? 8.7 : (clock - roofStart) / 1000 - 0.32
      if (t < 0 || t > 14.77) return
      const edge = min(383, (490 * W) / size + 33)
      c.save()
      c.translate(cx, top)
      c.scale(size / 980, size / 980)
      c.lineJoin = c.lineCap = 'round'
      if (t < 5.08) messenger(t, edge)
      // Keep the cone fixed to the same tile throughout the hand-off.
      const eat = cl((t - 12.12) / 1.36)
      if (t >= 3.16 && eat < 1) {
        const nibble = 1 - (Math.floor(eat * 8) + ease((eat * 8) % 1)) / 8
        const amount = nibble ** 0.68
        const bite = S(8 * P * eat) ** 2
        shadow(0, tile(0), 11 * amount)
        cone(-4 * eat, tile(0) + 0.5 * eat, amount, 0.09 * S(13 * t) * bite - 0.2 * eat)
      }
      squirrel(t, edge)
      for (let j = 0; j < 8; j++) {
        const a = (t - 12.21 - 0.17 * j) / 0.39
        if (a <= 0 || a >= 1) continue
        c.fillStyle = 'rgba(55,52,44,' + (1 - a) + ')'
        c.beginPath()
        c.ellipse(
          -6 + 5 * S(8 * j) + a * (7 + 11 * C(7 * j)),
          tile(0) - 14 * (1 - a) - 24 * a * (1 - a),
          1.8,
          1.03,
          5 * a + j,
          0,
          2 * P,
        )
        c.fill()
      }
      c.restore()
    }
  })()
  function residents(cx, top, size) {
    if (roofStart === null) gateDoll(cx, top, size)
    else {
      if (!reduced.matches) gateDoll(cx, top, size, 1 - ease((clock - roofStart) / 300))
      roofScene(cx, top, size)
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
    // Follow the same projection as the far temple, then the assembled courtyard.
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
    html.style.setProperty('--wing-base', String(1 - reveal))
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
    html.style.removeProperty('--wing-base')
    if (!savedHands) return
    hands.forEach((el, i) => {
      const [opacity, visibility, transform] = savedHands[i]
      Object.assign(el.style, { opacity, visibility, transform })
    })
    savedHands = null
  }
  function fly(windTime) {
    openHands(windTime)
    if (windTime < 1.6) html.style.setProperty('--wing-trail', 1 - ease((windTime - 0.32) / 0.98))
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
    roofStart = null
    ringAge = now - birth
    launch = clock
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
    let m = wingFilm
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
    m.clearRect(0, 0, wf.width, wf.height)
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
    dragonfly(now, pos.alt, pos.feet, pos.fly, pos.bank, pos.heading, pos.pitch, elapsed)
    function print(k) {
      c.drawImage(wf, -480 * k, -360 * k, 960 * k, 860 * k)
    }
    if (elapsed < 5.12) {
      const h = max(0, height),
        fade = 1 - ease((elapsed - 4.41) / 0.71)
      c.save()
      c.translate(x + 1.6 + 0.18 * h, y + 2.2 + 0.34 * h)
      c.globalAlpha = (0.13 + 0.22 * Math.exp(-h / 33)) * fade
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
      c.globalAlpha = 0.2 * shadow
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
        html.style.setProperty('--wing-trail', ease((arrive - 0.7) / 0.3))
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
    lastFrame = 0,
    loaded = false
  function canPaint() {
    return loaded && root.isConnected && document.visibilityState !== 'hidden'
  }
  function restartClock() {
    cancelAnimationFrame(rafId)
    clearTimeout(rescueId)
    if (!canPaint()) return
    prev = lastFrame = performance.now()
    rafId = requestAnimationFrame(frame)
    rescueId = setTimeout(checkFrame, 175)
  }
  function frame() {
    if (!canPaint()) return
    rafId = requestAnimationFrame(frame)
    lastFrame = performance.now()
    paint(lastFrame)
    lastPaintEnd = performance.now()
  }
  let lastPaintEnd = 0
  function checkFrame() {
    rescueId = 0
    if (!canPaint()) return
    const ms = performance.now()
    const stalled = ms - max(lastFrame, lastPaintEnd) >= 170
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
    if (ms - prev < (stage === 2 ? 31 : !stage && birth !== null && now - birth > 3 ? 46 : 14)) return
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
    if ((stage === 1 || stage === 2) && taipeiDay() !== boardDay) refreshBoard()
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
    active = entries[0].isIntersecting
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
