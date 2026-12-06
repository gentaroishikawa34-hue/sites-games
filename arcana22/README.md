# ARCANA 22 ― タロット鑑定室 ―
大アルカナ22枚、正逆なしのケルト十字。インストールやビルドは不要です。親ディレクトリで `python3 -m http.server` を起動し、ブラウザで `/arcana22/` を開きます。GitHub Pages では同じディレクトリを HTTPS で配信します。

## 操作
モードと相談テーマを選び、シャッフル後に10枚を順に選びます。1枚目の選択でデッキを固定します。開いた札を再度タップすると詳細とメモが開きます。占い師モードから同じ配置のまま自動鑑定へ移れます。図鑑・履歴を開いた後は「鑑定室」で現在の卓へ戻れます。手動保存した鑑定だけを端末内に記録します。画像保存は全札をめくった後に使えます。

## 解釈エンジン
`data/` には22枚の基本情報・属性、220の固有解釈、位置別の重み、12の相談テーマと120の具体的な着眼点、順序別の固有ペア解釈を収録。固有ペアのない場合は10軸の差、強度、対立軸から関係を判定します。7組と現状・課題・結果の三者を分析し、4枚の時系列を10の変化パターンと照合。内面の4位置を比較し、10位置の加重和で主要テーマを決めます。総合鑑定は関係の緊張度に応じて段落を構成します。属性はこの作品独自の象徴上の値です。相談文は記録用で、抽選・解析には使いません。抽選は Web Crypto の棄却法と Fisher–Yates を使用します。

## 端末と出力
初回オンライン利用時に Service Worker が全カードとデータを保存します。キャッシュの準備後はオフラインで利用できます。保存・共有用PNGは1080×1080または1080×1920。端末のファイル共有に対応しないブラウザではダウンロードできます。PNGには相談文とメモを含めません。

## テスト
Node.js 18以降でこのフォルダから `npm test`。1,200回の無作為配置、462の順序付きペア、データ完全性、再現性、相談テーマの反映、代表的な固有ペアを検査します。

## 絵札の出典
Pamela Colman Smith 作画、Arthur Edward Waite による Rider–Waite–Smith 版。Wikimedia Commons の各ファイル説明ページに利用条件・由来があります。初期版の絵柄を用い、360×610の WebP に縮小・余白調整しました。Commons のパブリックドメイン表示に基づきます。カード裏面とアプリアイコンは本作のために制作しました。

- 00 [Fool](https://commons.wikimedia.org/wiki/File:RWS_Tarot_00_Fool.jpg)
- 01 [Magician](https://commons.wikimedia.org/wiki/File:RWS_Tarot_01_Magician.jpg)
- 02 [High Priestess](https://commons.wikimedia.org/wiki/File:RWS_Tarot_02_High_Priestess.jpg)
- 03 [Empress](https://commons.wikimedia.org/wiki/File:RWS_Tarot_03_Empress.jpg)
- 04 [Emperor](https://commons.wikimedia.org/wiki/File:RWS_Tarot_04_Emperor.jpg)
- 05 [Hierophant](https://commons.wikimedia.org/wiki/File:RWS_Tarot_05_Hierophant.jpg)
- 06 [Lovers](https://commons.wikimedia.org/wiki/File:RWS_Tarot_06_Lovers.jpg)
- 07 [Chariot](https://commons.wikimedia.org/wiki/File:RWS_Tarot_07_Chariot.jpg)
- 08 [Strength](https://commons.wikimedia.org/wiki/File:RWS_Tarot_08_Strength.jpg)
- 09 [Hermit](https://commons.wikimedia.org/wiki/File:RWS_Tarot_09_Hermit.jpg)
- 10 [Wheel of Fortune](https://commons.wikimedia.org/wiki/File:RWS_Tarot_10_Wheel_of_Fortune.jpg)
- 11 [Justice](https://commons.wikimedia.org/wiki/File:RWS_Tarot_11_Justice.jpg)
- 12 [Hanged Man](https://commons.wikimedia.org/wiki/File:RWS_Tarot_12_Hanged_Man.jpg)
- 13 [Death](https://commons.wikimedia.org/wiki/File:RWS_Tarot_13_Death.jpg)
- 14 [Temperance](https://commons.wikimedia.org/wiki/File:RWS_Tarot_14_Temperance.jpg)
- 15 [Devil](https://commons.wikimedia.org/wiki/File:RWS_Tarot_15_Devil.jpg)
- 16 [Tower](https://commons.wikimedia.org/wiki/File:RWS_Tarot_16_Tower.jpg)
- 17 [Star](https://commons.wikimedia.org/wiki/File:RWS_Tarot_17_Star.jpg)
- 18 [Moon](https://commons.wikimedia.org/wiki/File:RWS_Tarot_18_Moon.jpg)
- 19 [Sun](https://commons.wikimedia.org/wiki/File:RWS_Tarot_19_Sun.jpg)
- 20 [Judgement](https://commons.wikimedia.org/wiki/File:RWS_Tarot_20_Judgement.jpg)
- 21 [World](https://commons.wikimedia.org/wiki/File:RWS_Tarot_21_World.jpg)
