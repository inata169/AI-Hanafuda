'use strict'

const $ = selector => document.querySelector(selector)
const info = $('#info')
const result = $('#result')
const sound = $('#sound')
const face = c => `<img class="face" src="cards/${c}.svg" alt="${title(c)}" title="${title(c)}" draggable="false">`
const back = '<span class="back" aria-hidden="true"></span>'
const playerName = p => p ? 'AI' : 'あなた'
const matches = c => field.filter(d => month(c) === month(d))

let hands, field, deck, won, turn, stage, pending, called
let scores = [0, 0], roundNo = 1
let audio, enabled = true

function beep() {
  if (!enabled || !window.AudioContext) return
  audio ??= new AudioContext()
  const tone = audio.createOscillator()
  const gain = audio.createGain()
  tone.frequency.value = 520
  gain.gain.setValueAtTime(0.08, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.08)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + 0.09)
}

function updateSound() {
  sound.setAttribute('aria-pressed', enabled)
  sound.title = enabled ? '効果音をオフにする' : '効果音をオンにする'
}
sound.onclick = () => {
  enabled = !enabled
  updateSound()
  beep()
}
updateSound()

$('#help').onclick = () => guide()
$('#yaku-list').onclick = () => guide(true)
for (const button of document.querySelectorAll('[data-owner]')) {
  button.onclick = () => collection(+button.dataset.owner)
}

function showInfo(name, html, footer = '') {
  $('#info-title').textContent = name
  $('#info .dialog-body').innerHTML = html
  $('#info footer').innerHTML = footer
  info.showModal()
  $('#info .dialog-body').scrollTop = 0
}
$('#info .close').onclick = () => info.close()
info.onclick = e => {
  if (e.target !== info) return
  const r = info.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) info.close()
}

function outcome(name, content, actions) {
  $('#result-title').textContent = name
  $('#result .dialog-body').innerHTML = content
  const footer = $('#result footer')
  footer.replaceChildren()
  for (const [label, action] of actions) {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = () => {
      result.close()
      action()
    }
    footer.append(button)
  }
  result.showModal()
}
result.oncancel = e => e.preventDefault()

function showPlayer(p) {
  const side = p ? '.opponent' : '.human'
  const button = $(side + ' .wins')
  const count = won[p].length
  $(side + ' .score').innerHTML = `${scores[p]}<small>文</small>`
  $(side + ' .profile').classList.toggle('large-score', scores[p] >= 100)
  const label = `${playerName(p)}の取り札 ${count}枚`
  $(side + ' .profile').setAttribute('aria-label', `${playerName(p)} ${scores[p]}文、取り札を表示`)
  if (button.dataset.count !== String(count)) {
    button.dataset.count = count
    button.innerHTML = `取り札 <b>${count}枚</b><i></i>`
    button.setAttribute('aria-label', label)
    if (count && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      button.animate([{ transform:'scale(1.08)', color:'#af251a' }, { transform:'none' }], 440)
    }
  }
}

function hint(c) {
  if (stage !== 'hand') return
  for (const button of document.querySelectorAll('[data-field]')) {
    button.classList.toggle('lit', c != null && +button.dataset.field === month(c))
  }
}

function render(msg) {
  const choosing = stage === 'choose'
  const fromHand = pending != null && hands[turn].includes(pending)
  const active = !turn && (stage === 'hand' || (choosing && fromHand))
  const showDraw = pending != null && !(fromHand && !turn)
  const matching = pending == null ? [] : matches(pending)
  showPlayer(0)
  showPlayer(1)
  $('.cpu').innerHTML = back.repeat(hands[1].length - (turn && fromHand ? 1 : 0))
  $('.cpu').setAttribute('aria-label', `AIの手札 ${hands[1].length}枚`)
  $('.deck').innerHTML = `<div class="stack">${showDraw ? face(pending) : back}</div>
    <span class="plaque">山札 ${deck.length}枚</span>`
  // Keep the board centred as the number of unclaimed cards changes.
  const rows = field.length > 12 ? 3 : 2
  const cols = Math.max(4, Math.ceil(field.length / rows))
  $('.table').style.setProperty('--cols', cols)
  $('.table').style.setProperty('--rows', rows)
  $('.field').innerHTML = field.map(c => {
    const lit = matching.includes(c)
    return `<button data-field="${month(c)}" data-card="${c}" class="${lit ? 'lit' : ''}"
      ${lit && choosing ? '' : 'disabled'}>${face(c)}</button>`
  }).join('')
  $('#message').textContent = msg
  $('.hand').innerHTML = hands[0].map(c => {
    const canTake = active && matches(c).length > 0
    const css = pending === c ? 'selected' : canTake ? 'match' : ''
    return `<button class="${css}" data-card="${c}" ${active ? '' : 'disabled'}
      aria-pressed="${pending === c}" aria-label="${title(c)}${canTake ? '・取れる札あり' : ''}">${face(c)}</button>`
  }).join('')
  for (const button of document.querySelectorAll('.hand button:enabled')) {
    const c = +button.dataset.card
    button.onclick = () => play(c)
    button.onmouseenter = button.onfocus = () => hint(c)
    button.onmouseleave = button.onblur = () => hint()
  }
  for (const button of document.querySelectorAll('.field button:enabled')) {
    button.onclick = () => take(+button.dataset.card)
  }
}

// Keep turns from advancing behind the rules or capture sheet.
async function pause() {
  await new Promise(resolve => setTimeout(resolve, 740))
  if (info.open) await new Promise(resolve => info.addEventListener('close', resolve, { once: true }))
}

function deal() {
  do {
    deck = Array.from({length: 48}, (_, i) => i)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    hands = [deck.splice(0, 8).sort((a, b) => a - b), deck.splice(0, 8)]
    field = deck.splice(0, 8)
  } while ([field, ...hands].some(row => row.some(c => row.filter(d => month(d) === month(c)).length === 4)))
  won = [[], []]
  called = [0, 0]
  turn = (roundNo - 1) % 2
  $('#round').textContent = '第' + '一二三'[roundNo - 1] + '局 / 全三局'
  begin()
}

function value(c) {
  return c === 32 ? 9 : lights.includes(c) ? 6 : animals.includes(c) ? 4 : ribbons.includes(c) ? 3 : 1
}

function rating(c, t) {
  const group = matches(c)
  const gain = [c, ...(group.length === 3 ? group : [t])]
  return points([...won[1], ...gain]) * 20 + gain.reduce((s, x) => s + value(x), 0)
}
const best = c => matches(c).sort((a, b) => rating(c, b) - rating(c, a))[0]

async function begin() {
  pending = null
  stage = 'hand'
  render(turn ? 'AI の番です' : 'あなたの番です')
  if (turn) {
    await pause()
    const rank = c => matches(c).length ? rating(c, best(c)) : -value(c)
    play(hands[1].sort((a, b) => rank(b) - rank(a))[0])
  }
}

async function play(c) {
  if (pending === c) return begin()
  pending = c
  if (turn) {
    stage = 'wait'
    render('AI が' + months[month(c)] + 'を出しました')
    await pause()
    take(best(c))
  } else if (matches(c).length) {
    stage = 'choose'
    render(months[month(c)] + 'の場札を選んでください')
  } else {
    take()
  }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !info.open && stage === 'choose' && hands[0].includes(pending)) begin()
})

async function take(target) {
  const c = pending
  const fromHand = hands[turn].includes(c)
  const same = matches(c)
  stage = 'wait'
  pending = null
  if (fromHand) hands[turn].splice(hands[turn].indexOf(c), 1)
  if (!same.length) {
    field.push(c)
  } else {
    const taken = same.length === 3 ? same : [target]
    won[turn].push(c, ...taken)
    field = field.filter(x => !taken.includes(x))
  }
  beep()
  if (fromHand) {
    pending = deck.pop()
    render(`${playerName(turn)}が${months[month(pending)]}を引きました`)
    await pause()
    if (!turn && matches(pending).length === 2) {
      stage = 'choose'
      render(months[month(pending)] + 'の場札を選んでください')
    } else {
      take(best(pending))
    }
    return
  }
  const v = points(won[turn])
  if (v > called[turn]) {
    if (!hands[turn].length || (turn && (v >= 3 || hands[1].length <= 2 || called[0]))) return finish(v)
    if (!turn) {
      render('役ができました')
      return outcome('役ができました', details(0) +
        '<p>こいこいを選ぶと、文数が増えるまで上がれません。</p>',
        [[`上がる（${v}文）`, () => finish(v)], ['こいこい', continueRound]])
    }
    return continueRound()
  }
  next()
}

async function continueRound() {
  called[turn] = points(won[turn])
  render(playerName(turn) + 'がこいこい！')
  await pause()
  next()
}

function next() {
  turn = 1 - turn
  if (!hands[turn].length) finish(0)
  else begin()
}

function details(p) {
  return yaku(won[p]).map(([name, v]) => `<div class="earned">${name}<b>${v}文</b></div>`).join('')
}

function finish(v) {
  scores[turn] += v
  render('局終了')
  const last = roundNo === 3
  const verdict = scores[0] === scores[1] ? '引き分け' : scores[0] > scores[1] ? 'あなたの勝ち' : 'AI の勝ち'
  const message = v ? playerName(turn) + 'の上がり' : '流局'
  const summary = (v ? details(turn) : 'この局は得点なし') +
    `<div class="totals"><span>あなた <b>${scores[0]}文</b></span>対<span>AI <b>${scores[1]}文</b></span></div>`
  outcome(last ? verdict : message, (last ? `<p>第三局　${message}</p>` : '') + summary,
    [[last ? 'もう一度遊ぶ' : '次の局へ', () => {
      if (last) {
        roundNo = 1
        scores = [0, 0]
      } else roundNo++
      deal()
    }]])
}

deal()
