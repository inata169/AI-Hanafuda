const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { runInNewContext } = require('node:vm')

const source = readFileSync(join(__dirname, '..', 'rules.js'), 'utf8')
const { month, type, yaku, points } = runInNewContext(
  source + '\n;({ month, type, yaku, points })'
)

function check(cards, expected) {
  assert.deepEqual(Object.fromEntries(yaku(cards)), expected)
  assert.equal(points(cards), Object.values(expected).reduce((sum, n) => sum + n, 0))
}

test('全48枚の月と種類', () => {
  const deck = Array.from({ length: 48 }, (_, i) => i)
  for (const card of deck) assert.equal(month(card), Math.floor(card / 4))
  const counts = {}
  for (const card of deck) counts[type(card)] = (counts[type(card)] || 0) + 1
  assert.deepEqual(counts, { 光: 5, タネ: 9, 短冊: 10, カス: 24 })
})

test('光役は雨の有無を区別し、最上位のみを数える', () => {
  check([0, 8, 40], {})
  check([0, 8, 28], { 三光: 5 })
  check([0, 8, 28, 40], { 雨四光: 7 })
  check([0, 8, 28, 44], { 四光: 8 })
  check([0, 8, 28, 40, 44], { 五光: 10 })
})

test('猪鹿蝶・赤短・青短は枚数役と複合する', () => {
  check([24, 36, 20, 4, 16, 41], { 猪鹿蝶: 5, タネ: 2 })
  check([1, 5, 9, 21, 33, 37], { 赤短: 5, 青短: 5, タン: 2 })
})

test('盃で花見・月見とタネ・カスの両方が成立する', () => {
  const cards = [8, 28, 4, 12, 16, 29, 2, 3, 6, 7, 10, 11, 14, 15, 18]
  check(cards, {})
  check([...cards, 32], { 花見で一杯: 5, 月見で一杯: 5, タネ: 1, カス: 1 })
})

test('短冊は5枚、カスは10枚から1枚ごとに加点する', () => {
  const cards = [13, 17, 25, 42, 2, 3, 6, 7, 10, 11, 14, 15, 18]
  check(cards, {})
  check([...cards, 1, 19], { タン: 1, カス: 1 })
  check([...cards, 1, 21, 19, 22], { タン: 2, カス: 2 })
})
