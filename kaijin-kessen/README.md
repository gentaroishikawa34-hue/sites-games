# 怪人決戦

[ゲームを開く](https://gentaroishikawa34-hue.github.io/sites-games/kaijin-kessen/)

公開データは packages/manifest.json の kaijin-kessen 項目から scripts/build-pages.py が展開します。未加工の録音は含みません。

## 開発用の復元

このディレクトリで次のコマンドを実行します。Python 3、Node.js 22.7 以降と esbuild を使用します。

```sh
python3 restore.py
npx esbuild@0.27.3 source/main.js --bundle --target=safari13,es2019 --outfile=dist/game.js
node tests/music.mjs
python3 -m http.server 8000 --directory dist
```

敵の掛け声は source/enemy_voice.py で加工し、右側の会心と必殺技発動時に使用します。自由対戦の右側を選んで「演出確認」で必殺技を試せます。
