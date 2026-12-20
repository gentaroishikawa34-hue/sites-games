# くるまのまち

[ブラウザで遊ぶ](https://gentaroishikawa34-hue.github.io/sites-games/kuruma-no-machi/)

車や電車をタップすると音が鳴ります。画面を約1.5秒長押しすると音量調整と終了メニューが開きます。

公開用ファイルはリポジトリ直下の packages/manifest.json に登録してあります。ルートで python3 scripts/build-pages.py を実行し、_site/kuruma-no-machi/ の内容をこのディレクトリの dist/ にコピーしてください。npm ci 後に bash build.sh で再ビルドできます。変更を公開する場合は dist の中身を kuruma-no-machi/ 配下に格納したZIPとmanifestのハッシュ等を更新します。

GLBは dist/models.js に車種名と相対パスを設定します。前方は+X、上は+Y、地面はY=0です。部品のアニメーションには個別の対応が必要です。
