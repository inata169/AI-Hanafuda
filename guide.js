function guide(list = false) {
  if (list) {
    const rows = [
      ['五光', lights, 10],
      ['四光', [0, 8, 28, 44], 8],
      ['雨四光', [0, 8, 28, 40], 7],
      ['三光', [0, 8, 28], 5],
      ['猪鹿蝶', [24, 36, 20], 5],
      ['赤短', red, 5],
      ['青短', blue, 5],
      ['花見で一杯', [8, 32], 5],
      ['月見で一杯', [28, 32], 5],
      ['タネ', [4, 12, 16, 20, 24], 1, 'タネ5枚'],
      ['タン', [1, 5, 13, 17, 21], 1, '短冊5枚'],
      ['カス', [2, 6, 10, 14, 18, 22, 26, 30, 34, 38], 1, 'カス10枚']
    ]
    showInfo('役一覧', `
      <table class="guide-table">
        <thead><tr><th>役名</th><th>組み合わせ（例）</th><th>点数</th></tr></thead>
        <tbody>${rows.map(([name, cards, value, count]) => `
          <tr>
            <th scope="row"><span class="guide-title">${name}</span>${count ? `<small>${count}</small>` : ''}</th>
            <td><div class="guide-cards">${cards.map(face).join('')}</div></td>
            <td class="guide-value">${value} 文</td>
          </tr>`).join('')}
        </tbody>
      </table>
      <ul class="guide-copy guide-notes">
        <li>光の役は最も高い役だけを数えます。雨札（柳に小野道風）を含む3枚は三光になりません。</li>
        <li>タネ・タン・カスは、必要な枚数を超えると1枚ごとに1文増えます。菊の盃はタネとカスの両方に数えます。</li>
      </ul>`, '取り札で役をそろえ、上がると得点になります。')
    return
  }

  showInfo('遊び方', `
    <div class="guide-copy">
      <p>同じ月の札を合わせて取り札を集め、役を作ります。全3局の合計得点を競います。</p>
      <h3 class="guide-title">手札を出す</h3>
      <p>金色の印は場札を取れる手札です。手札を1枚選び、同じ月の場札を選ぶと両方を取れます。選んだ手札をもう一度押すと選択を取り消せます。場に同じ月の札が3枚あれば、すべて取れます。合う札がなければ、出した札は場に残ります。</p>
      <h3 class="guide-title">山札を引く</h3>
      <p>自動で山札を1枚引き、同じように札を取ります。場に同じ月の札が2枚あるときは、取る札を選んでください。</p>
      <h3 class="guide-title">上がるか、こいこいか</h3>
      <p>役ができたら「上がる」で得点を確定できます。「こいこい」で続けると、役の合計が増えるまで上がれません。先に上がった人だけが得点します。</p>
      <p>最後の手番で役の合計が増えると自動で上がります。どちらも上がらず手札が尽きると流局で、両者とも0文です。先手は交代制で、倍付け・手役はありません。</p>
      <h3 class="guide-title">月別早見表</h3>
      <p>札の植物で月を見分けられます。</p>
    </div>
    <table class="guide-table guide-months" aria-label="月別早見表"><tbody>
      ${months.map((flower, i) => `
        <tr>
          <th scope="row">${i + 1}月　${flower}</th>
          <td><div class="guide-cards">${[0, 1, 2, 3].map(n => face(i * 4 + n)).join('')}</div></td>
        </tr>`).join('')}
    </tbody></table>
    <p class="guide-credits">絵札 © Louie Mantia ／ <a href="https://github.com/dotty-dev/Hanafuda-Louie-Recolor" target="_blank" rel="noopener">dotty-dev</a>
      · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>`)
}

function collection(p) {
  const cards = won[p]
  const roles = yaku(cards)
  const groups = ['光', 'タネ', '短冊', 'カス'].map(kind => {
    const group = cards.filter(c => type(c) === kind).sort((a, b) => a - b)
    return `<tr>
      <th scope="row"><span class="guide-title">${kind}</span></th>
      <td><div class="guide-cards">${group.length ? group.map(face).join('') : '―'}</div></td>
      <td class="guide-value">${group.length} 枚</td>
    </tr>`
  })
  showInfo(p ? 'AIの取り札' : 'あなたの取り札', `
    <div class="guide-total">取り札 ${cards.length} 枚 <strong>役の合計　${points(cards)} 文</strong></div>
    <div class="guide-roles">${roles.length
      ? roles.map(([name, value]) => `<span>${name} ${value}文</span>`).join('')
      : 'まだ役はありません'}</div>
    <table class="guide-table" aria-label="種類別の取り札"><tbody>${groups.join('')}</tbody></table>`,
    cards.includes(32) ? '菊の盃はタネに表示し、カスの役にも数えます。' : '')
}
