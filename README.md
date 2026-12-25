# AI 花札

[ブラウザで遊ぶ](https://inata169.github.io/AI-Hanafuda/)

金色の印の手札を選ぶと、取れる場札が光ります。手札をもう一度選ぶと選択を解除できます。「取り札」で種類別の枚数と役を、「遊び方」で月別早見表を確認できます。

ブラウザ内で動く全3局のこいこい。AIは公開された場札と自分の札から、役の得点と札の価値で手を選びます。通信やAPIキーは不要です。ローカルでは `python3 -m http.server` で起動できます。

絵札は Louie Mantia 原作、[dotty-dev の配色版](https://github.com/dotty-dev/Hanafuda-Louie-Recolor)をファイル名のみ変更して使用。[CC BY-SA 4.0](cards/LICENSE) / [出典一覧](cards/credits.md)。

役判定のテストは `node --test tests/game.test.cjs` で実行できます。
