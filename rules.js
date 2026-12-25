// Card IDs are grouped into twelve months of four cards each, starting at zero.
const months = '松 梅 桜 藤 菖蒲 牡丹 萩 芒 菊 紅葉 柳 桐'.split(' ')
const lights = [0, 8, 28, 40, 44]
const animals = [4, 12, 16, 20, 24, 29, 32, 36, 41]
const red = [1, 5, 9]
const blue = [21, 33, 37]
const ribbons = [...red, ...blue, 13, 17, 25, 42]

const month = c => Math.floor(c / 4)
const title = c => `${month(c) + 1}月・${months[month(c)]}（${type(c)}）`

function type(c) {
  if (lights.includes(c)) return '光'
  if (animals.includes(c)) return 'タネ'
  if (ribbons.includes(c)) return '短冊'
  return 'カス'
}

function yaku(cards) {
  const count = set => set.filter(c => cards.includes(c)).length
  const n = count(lights)
  const rain = cards.includes(40)
  const out = []
  function add(name, v) {
    if (v > 0) out.push([name, v])
  }
  if (n === 5) add('五光', 10)
  else if (n === 4) add(rain ? '雨四光' : '四光', rain ? 7 : 8)
  else if (n === 3 && !rain) add('三光', 5)
  if (count([20, 24, 36]) === 3) add('猪鹿蝶', 5)
  if (count(red) === 3) add('赤短', 5)
  if (count(blue) === 3) add('青短', 5)
  if (count([8, 32]) === 2) add('花見で一杯', 5)
  if (count([28, 32]) === 2) add('月見で一杯', 5)
  add('タネ', count(animals) - 4)
  add('タン', count(ribbons) - 4)
  // The sake cup (32) counts as both an animal and a plain card.
  add('カス', cards.filter(c => type(c) === 'カス' || c === 32).length - 9)
  return out
}
const points = cards => yaku(cards).reduce((v, x) => v + x[1], 0)
