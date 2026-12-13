# 潮の終着駅

index.html を WebGL 2 対応ブラウザで開く。ローカル配信する場合はこのディレクトリで python3 -m http.server 8080 を実行。外部配信やビルドは不要。story.html は旧版。

WASD で移動、Shift で走る。画面をクリックしてマウス視点、Esc で解除。ドラッグや矢印キーでも視点変更可能。E で調査、M で手帳。タッチ操作は左の円とスワイプを使う。進捗はページを開いている間のみ保持。

## モデルの資料と範囲

- [名鉄のりば案内](https://www.meitetsu.co.jp/train/centrair/station_2012/index.html) の配線、色分け、ミュースカイの1番ホーム、改札の位置関係を参考にした。
- [空港駅の連絡](https://www.centrair.jp/access/train.html) と [アクセスプラザの案内図](https://www.centrair.jp/access/access-plaza/) をもとに、駅から西へ向かい中央の到着階通路と左右の出発階通路に分岐する構造にした。
- [国内線到着](https://www.centrair.jp/flight/flow/t1-domestic-arrival.html) と [国際線出発](https://www.centrair.jp/flight/flow/t1-international-departure.html) の階層を参照。2階到着、3階出発、4階スカイタウンとデッキを接続した。

実測復元ではない。距離、柱、店舗、階段、カウンター位置、車体や植生は演出用。第2ターミナル、駐車場、全搭乗口の個別再現などは探索対象外。手帳の画像は物語用のイラスト。実際の経路案内には使えない。

three.js は three 0.170.0 と同梱の Water を esbuild でまとめたもの。ライセンスは THREE-LICENSE に収録。

## 駅と車両の外観

[名鉄の空港アクセス案内](https://www.meitetsu.co.jp/train/centrair/guidance/index.html) の車両写真と、[のりば案内](https://www.meitetsu.co.jp/train/centrair/station_2012/index.html) の各ホームの写真を参照。先頭車の曲面・貫通扉・前面窓、ホームのガラス壁や色分けを3Dで制作した。ガラスの欠損、開いた扉、植生は架空の表現。

## 第1ターミナルの探索

アクセスプラザの中央通路から2階へ、両脇の上り通路から3階へ進む。2階の南北には手荷物受取所、3階の南北には搭乗待合室がある。3階中央の階段を上がると4階の商店街とスカイデッキに出る。実在の施設を参考に、内部を歩いて回れるよう動線・店舗・設備を創作した。現地の立ち入り区分や運用は再現していない。
