// ---------------------------------------------------------------
// Win Cards — a client win, drawn as a shareable image on-device.
// Nothing uploads anywhere: the canvas becomes a PNG that Jean shares
// or saves herself. Colors are fixed (not theme-driven) so every card
// looks like it came from the same person.
// ---------------------------------------------------------------

export const CARD_STYLES = [
  { id: 'poster', label: 'Poster' },
  { id: 'loud', label: 'Loud' },
  { id: 'receipt', label: 'Receipt' },
]
export const CARD_SIZES = {
  story: { label: 'Story 9:16', w: 1080, h: 1920 },
  feed: { label: 'Feed 4:5', w: 1080, h: 1350 },
}

const C = { bg: '#0c0c0d', volt: '#c6ff2e', hot: '#ff3d9a', ink: '#f4f1ea', dim: '#9d998f', cream: '#f3efe6', black: '#0b0b0b', paper: '#fffdf7' }
const ANTON = 'Anton, Impact, sans-serif'
const INTER = 'Inter, system-ui, sans-serif'
const HAND = 'Caveat, "Bradley Hand", cursive'
const MONO = '"Courier New", Courier, monospace'

// Who may appear on a card, and where the card may go.
export function cardRules(client) {
  if (!client) return { allowed: true, postable: true, note: 'No client attached. Post away.' }
  if (client.age && client.age < 18) return { allowed: false, postable: false, note: 'Minor. No cards, no posts. Tell them in person.' }
  const level = client.consent || 'none'
  if (level === 'none' || level === 'internal') {
    return { allowed: true, postable: false, note: `Private only. Send it to ${client.name.split(' ')[0]}, do not post it. No sharing consent on file.` }
  }
  return { allowed: true, postable: true, note: 'OK to post with first name. Consent is on file.' }
}

async function loadFonts() {
  try {
    await Promise.all([
      document.fonts.load(`200px ${ANTON}`),
      document.fonts.load(`700 60px ${HAND}`),
      document.fonts.load(`800 40px ${INTER}`),
    ])
  } catch { /* fall back to system fonts */ }
}

function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (!line || ctx.measureText(test).width <= maxW) line = test
    else { lines.push(line); line = w }
  }
  if (line) lines.push(line)
  return lines
}

// Largest size at which the text fits the box (width, line count, and height).
function fit(ctx, text, family, maxW, maxLines, start, min, maxH = Infinity, leading = 1.03) {
  for (let size = start; size > min; size -= 6) {
    ctx.font = `${size}px ${family}`
    const lines = wrap(ctx, text, maxW)
    if (lines.length <= maxLines && lines.length * size * leading <= maxH && lines.every((l) => ctx.measureText(l).width <= maxW)) return { size, lines }
  }
  ctx.font = `${min}px ${family}`
  return { size: min, lines: wrap(ctx, text, maxW).slice(0, maxLines) }
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function sticker(ctx, text, x, y, deg, bg, fg, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((deg * Math.PI) / 180)
  ctx.font = `${size}px ${ANTON}`
  const w = ctx.measureText(text).width
  const padX = size * 0.3
  const h = size * 1.2
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  rounded(ctx, 9, 9, w + padX * 2, h, 16); ctx.fill()
  ctx.fillStyle = bg
  rounded(ctx, 0, 0, w + padX * 2, h, 16); ctx.fill()
  ctx.fillStyle = fg
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(text, padX, h * 0.83)
  ctx.restore()
}

function wordmark(ctx, x, y, size, fg, dot) {
  ctx.font = `${size}px ${ANTON}`
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = fg
  ctx.fillText('GENFIT', x, y)
  let cx = x + ctx.measureText('GENFIT').width
  ctx.fillStyle = dot
  ctx.fillText('.', cx, y)
  cx += ctx.measureText('.').width
  ctx.fillStyle = fg
  ctx.fillText('ONSITE', cx, y)
}

function tape(ctx, W, y, bg, fg) {
  ctx.save()
  ctx.translate(W / 2, y)
  ctx.rotate((-3 * Math.PI) / 180)
  ctx.fillStyle = bg
  ctx.fillRect(-W, -58, W * 2, 116)
  ctx.fillStyle = fg
  ctx.font = `58px ${ANTON}`
  ctx.textBaseline = 'middle'
  const unit = 'TRAIN WITH JEAN  •  TRAINING WHERE LIFE ACTUALLY HAPPENS  •  '
  const uw = ctx.measureText(unit).width
  for (let x = -W; x < W; x += uw) ctx.fillText(unit, x, 4)
  ctx.restore()
}

function drawPoster(ctx, W, H, o, pal) {
  const M = 84
  ctx.fillStyle = pal.bg
  ctx.fillRect(0, 0, W, H)

  // header: wordmark left, sticker right
  wordmark(ctx, M, 140, 50, pal.body, pal.dot)
  ctx.font = `84px ${ANTON}`
  const stickerW = ctx.measureText(o.tag).width + 84 * 0.6
  sticker(ctx, o.tag, W - M - stickerW, 62, 5, pal.stickerBg, pal.stickerFg, 84)

  // footer: what this is, and when
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 28px ${INTER}`
  ctx.fillStyle = pal.dim
  ctx.fillText('IN-HOME PERSONAL TRAINING', M, H - 96)
  ctx.textAlign = 'right'
  ctx.fillText(o.date.toUpperCase(), W - M, H - 96)
  ctx.textAlign = 'left'
  tape(ctx, W, H - 250, pal.tapeBg, pal.tapeFg)

  // everything else is one group, centred in the space between header and tape
  const top = 260
  const bottom = H - 370
  const maxW = W - M * 2
  const note = o.detail ? fit(ctx, o.detail, HAND, maxW, 2, 84, 52) : null
  const noteH = note ? 54 + note.lines.length * note.size * 1.02 : 0
  const bylineH = 104
  const head = fit(ctx, o.headline.toUpperCase(), ANTON, maxW, 5, 250, 80, bottom - top - bylineH - noteH)
  const lh = head.size * 1.03
  const headH = head.lines.length * lh
  let y = top + (bottom - top - headH - bylineH - noteH) / 2

  ctx.font = `${head.size}px ${ANTON}`
  ctx.fillStyle = pal.head
  head.lines.forEach((l, i) => ctx.fillText(l, M, y + head.size * 0.88 + i * lh))
  y += headH + 62
  ctx.font = `800 40px ${INTER}`
  ctx.fillStyle = pal.body
  ctx.fillText(o.byline.toUpperCase(), M, y)
  if (note) {
    y += 42 + note.size * 0.8
    ctx.save()
    ctx.translate(M, y)
    ctx.rotate((-2.5 * Math.PI) / 180)
    ctx.font = `700 ${note.size}px ${HAND}`
    ctx.fillStyle = pal.note
    note.lines.forEach((l, i) => ctx.fillText(l, 0, i * note.size * 1.02))
    ctx.restore()
  }
}

// The receipt is a tall paper slip laid out once at a fixed size, then scaled
// to sit inside whichever canvas shape was asked for.
const SLIP = { w: 860, h: 1652 }
function drawReceipt(ctx, W, H, o) {
  ctx.fillStyle = C.cream
  ctx.fillRect(0, 0, W, H)
  const k = Math.min((W * 0.8) / SLIP.w, (H * 0.86) / SLIP.h)
  ctx.save()
  ctx.translate((W - SLIP.w * k) / 2, (H - SLIP.h * k) / 2 - 10 * k)
  ctx.scale(k, k)

  // paper, with a torn zig-zag bottom
  const PW = SLIP.w
  const PH = SLIP.h
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.18)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 18
  ctx.fillStyle = C.paper
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(PW, 0)
  ctx.lineTo(PW, PH)
  const teeth = 24
  const tw = PW / teeth
  for (let i = 0; i < teeth; i++) {
    ctx.lineTo(PW - tw * (i + 0.5), PH + 22)
    ctx.lineTo(PW - tw * (i + 1), PH)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  const L = 64
  const R = PW - 64
  const cx = PW / 2
  ctx.fillStyle = C.black
  ctx.textBaseline = 'alphabetic'
  const dashed = (y) => {
    ctx.save()
    ctx.setLineDash([14, 12])
    ctx.lineWidth = 4
    ctx.strokeStyle = C.black
    ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke()
    ctx.restore()
  }
  const row = (label, value, y, size = 32) => {
    ctx.font = `700 ${size}px ${MONO}`
    ctx.textAlign = 'left'
    ctx.fillText(label, L, y)
    ctx.textAlign = 'right'
    ctx.fillText(value, R, y)
    ctx.textAlign = 'left'
  }

  ctx.textAlign = 'center'
  ctx.font = `76px ${ANTON}`
  ctx.fillText('GENFIT ONSITE', cx, 130)
  ctx.font = `700 30px ${MONO}`
  ctx.fillText('RECEIPT OF WORK DONE', cx, 184)
  ctx.textAlign = 'left'
  dashed(236)
  row('CLIENT', o.who.toUpperCase(), 300)
  row('WHERE', o.where.toUpperCase().slice(0, 22), 352)
  row('DATE', o.date.toUpperCase(), 404)
  dashed(444)

  // bottom of the slip is fixed: barcode, thanks, signature
  const barTop = PH - 190
  // the item (the win) takes whatever is left after totals and the stamp get their room
  ctx.font = `700 28px ${MONO}`
  ctx.fillText('ITEM', L, 506)
  const headTop = 532
  ctx.font = `700 30px ${MONO}`
  const fine = o.detail ? wrap(ctx, o.detail.toUpperCase(), R - L).slice(0, 2) : []
  const fineH = fine.length ? 30 + fine.length * 40 : 0
  const after = 44 + fineH + 40 + 122 + 230
  const item = fit(ctx, o.headline.toUpperCase(), ANTON, R - L, 5, 190, 64, barTop - headTop - after, 1.04)
  ctx.font = `${item.size}px ${ANTON}`
  item.lines.forEach((l, i) => ctx.fillText(l, L, headTop + item.size * 0.9 + i * item.size * 1.04))
  let y = headTop + item.lines.length * item.size * 1.04 + 44
  if (fine.length) {
    ctx.font = `700 30px ${MONO}`
    fine.forEach((l, i) => ctx.fillText(l, L, y + 26 + i * 40))
    y += fineH
  }
  y += 10
  dashed(y)
  y += 70
  row('TOTAL', '1 WIN', y, 40)
  y += 52
  row('EXCUSES', '0', y)

  // rubber stamp, in the gap it was promised
  ctx.save()
  ctx.translate(cx + 30, (y + 30 + barTop - 10) / 2 + 10)
  ctx.rotate((-7 * Math.PI) / 180)
  ctx.strokeStyle = C.hot
  ctx.fillStyle = C.hot
  ctx.lineWidth = 9
  ctx.font = `88px ${ANTON}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const sw = ctx.measureText('PAID IN SWEAT').width
  rounded(ctx, -sw / 2 - 32, -64, sw + 64, 128, 18); ctx.stroke()
  ctx.fillText('PAID IN SWEAT', 0, 6)
  ctx.restore()

  // barcode + sign-off
  ctx.fillStyle = C.black
  ctx.textBaseline = 'alphabetic'
  let bx = L
  let seed = 7
  while (bx < R) {
    seed = (seed * 31 + 11) % 97
    const bw = 4 + (seed % 4) * 4
    if (bx + bw > R) break
    ctx.fillRect(bx, barTop, bw, 78)
    bx += bw + 6 + (seed % 3) * 4
  }
  ctx.textAlign = 'center'
  ctx.font = `700 28px ${MONO}`
  ctx.fillText('THANK YOU FOR SHOWING UP', cx, PH - 66)
  ctx.font = `700 58px ${HAND}`
  ctx.fillStyle = C.hot
  ctx.fillText('— Jean', cx, PH - 6)
  ctx.textAlign = 'left'
  ctx.restore()
}

// o: { style, size, headline, who, where, detail, date, tag }
export async function drawWinCard(canvas, o) {
  await loadFonts()
  const { w: W, h: H } = CARD_SIZES[o.size] || CARD_SIZES.story
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const data = {
    headline: (o.headline || 'Showed up. Did the work.').trim(),
    who: o.who || 'A client',
    where: o.where || 'At home',
    detail: (o.detail || '').trim(),
    date: o.date || new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
    tag: (o.tag || 'WIN').toUpperCase(),
  }
  data.byline = `${data.who}  ·  ${data.where}`
  if (o.style === 'receipt') return drawReceipt(ctx, W, H, data)
  const pal = o.style === 'loud'
    ? { bg: C.volt, head: C.black, body: C.black, dim: 'rgba(11,11,11,0.6)', dot: C.hot, stickerBg: C.black, stickerFg: C.volt, note: C.black, tapeBg: C.black, tapeFg: C.volt }
    : { bg: C.bg, head: C.volt, body: C.ink, dim: C.dim, dot: C.volt, stickerBg: C.hot, stickerFg: C.black, note: C.hot, tapeBg: C.volt, tapeFg: C.black }
  return drawPoster(ctx, W, H, data, pal)
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Share sheet where the phone supports sharing files, plain download otherwise.
export async function shareCard(canvas, filename, { downloadOnly = false } = {}) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return 'failed'
  if (!downloadOnly) {
    try {
      const file = new File([blob], filename, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
        return 'shared'
      }
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }
  download(blob, filename)
  return 'saved'
}
