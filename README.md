# 潮の終着駅

index.html を WebGL 2 対応ブラウザで開く。ローカル配信する場合はこのディレクトリで python3 -m http.server 8080 を実行。外部配信やビルドは不要。story.html は旧版で、`0.png`〜`3.png`（生成 AI による参考画像）はそこでだけ使う。どちらも配布物には含めない。

WASD で移動、Shift で走る。Space でジャンプ、H で画面表示の切り替え。画面をクリックしてマウス視点、Esc で解除。ドラッグや矢印キーでも視点変更可能。E で調査、M で手帳、右上の「設定」で音量・視点感度・描画品質・データ初期化が可能。タッチ操作は左の円とスワイプを使う。進行状況と設定は自動保存される。

## 設定と設計方針

中部国際空港（セントレア）が使われなくなって百年。人の手が去った第1ターミナルと空港駅を、潮と植物がゆっくり取り戻している。プレイヤーは、置き去りにされた記憶を拾い集める探索者として歩く。

- **空気感:** 曇った空、くすんだ霧、弱い西日。水は濁った緑。明るく快適な空港ではなく、静かで冷たい廃墟として見せる。
- **崩壊の表現:** 屋根には抜けた区画があり、天井の下には割れたガラスが残る。案内板は色が褪せて錆と傷が入る。ホームやロビーには植物が入り込み、防波堤の外には崩れた庇が沈んでいる。
- **文言:** 世界観は「放棄から百年」で統一する。説明文は人が去った理由を断定せず、残された物から推測させる。
- **探索の流れ:** 九つの記憶は、駅の車内から海の見える手すりまで時系列に並ぶ。潮の引いた間だけ歩ける堤道の二つを含む。手帳で場所と順番を確認できる。

## モデルの資料と範囲

- [名鉄のりば案内](https://www.meitetsu.co.jp/train/centrair/station_2012/index.html) の配線、色分け、ミュースカイの1番ホーム、改札の位置関係を参考にした。
- [空港駅の連絡](https://www.centrair.jp/access/train.html) と [アクセスプラザの案内図](https://www.centrair.jp/access/access-plaza/) をもとに、駅から西へ向かい中央の到着階通路と左右の出発階通路に分岐する構造にした。
- [国内線到着](https://www.centrair.jp/flight/flow/t1-domestic-arrival.html) と [国際線出発](https://www.centrair.jp/flight/flow/t1-international-departure.html) の階層を参照。2階到着、3階出発、4階スカイタウンとデッキを接続した。

実測復元ではない。距離、柱、店舗、階段、カウンター位置、車体や植生は演出用。駐車場や全搭乗口の個別再現などは探索対象外。実際の経路案内には使えない。

three.js は three 0.170.0 と同梱の Water を esbuild でまとめたもの。ライセンスは THREE-LICENSE に収録。

## 駅と車両の外観

[名鉄の空港アクセス案内](https://www.meitetsu.co.jp/train/centrair/guidance/index.html) の車両写真と、[のりば案内](https://www.meitetsu.co.jp/train/centrair/station_2012/index.html) の各ホームの写真を参照。先頭車の曲面・貫通扉・前面窓、ホームのガラス壁や色分けを3Dで制作した。ガラスの欠損、開いた扉、植生は架空の表現。

## 自動監査

`npm run audit`（`node scripts/audit.mjs`）で、実際のページをヘッドレス Chrome（無ければ Edge）で開き、ゲーム本体の関数を使って次を確認する。失敗すると終了コード 1。

- 九つの記憶すべてに立てる場所があり、駅のホームから歩いて行けるか（高さ別の `floor()` と壁・段差の規則、潮で開く堤道を含む）
- 徒歩で行ける地名（風の湯、スカイタウン、レンガ通り、ちょうちん横丁、各ロビー、エプロン、車内など）
- 堤道の二つの記憶が、開いているときだけ足場を持つこと
- フライトオブドリームズの桟橋と第２ターミナルの水面（プール・水際の段）に船で着けられること
- 手帳の地図、設定ダイアログ、音の ON/OFF の記憶

Chrome の場所は環境変数 `CHROME` で指定できる。`scripts/audit-page.js` がページ側で動く検査本体。

## デスクトップ版と配布

同じ `index.html` を **Tauri v2** で包んだデスクトップ版を同梱している。必要環境は Node.js 20 以上と Rust（stable）、各 OS の [Tauri の前提パッケージ](https://v2.tauri.app/start/prerequisites/)。

- `npm install` — 依存を取得する。
- `npm run build:web` — 実行に必要なファイルだけを `dist/` に集める（`index.html` のスクリプト一覧を読む）。Web 版はこの `dist/` をそのまま zip にして配布でき、サーバもビルドも要らない。
- `npm run desktop:dev` — `dist/` を作ってから `tauri dev` を起動する。
- `npm run desktop:build` — 配布用にビルドする。Windows では `src-tauri/target/release/bundle/nsis/`（日本語・英語のインストーラ）と `bundle/msi/` に、Linux では `bundle/deb/` と `bundle/appimage/`、macOS では `bundle/dmg/` に出力される。
- `npm run desktop:build -- --no-bundle` — インストーラを作らず実行ファイルだけを作る（`src-tauri/target/release/shio-terminal.exe`）。

Windows / Linux / macOS の三つは、GitHub Actions の **Desktop release**（`.github/workflows/release.yml`）でも作れる。手動実行か `v*` タグの push で走り、各 OS のインストーラを artifact に残す。macOS は署名なしの arm64 のみ。

Linux の `.deb` はパッケージ名に ASCII しか使えないため、`src-tauri/tauri.linux.conf.json` で `productName` だけ `shio-terminal` に上書きしている（Windows と macOS は日本語名のまま）。

デスクトップ版は Windows の WebView2 上で動く。進行状況と設定は WebView の `localStorage` に保存され、Windows では `%LOCALAPPDATA%\jp.machi.shio-terminal\` に残る。全画面は F11 または設定の「全画面切替」で切り替える。

## 第1ターミナル・第2ターミナルの探索

アクセスプラザの中央通路から2階へ、両脇の上り通路から3階へ進む。2階の南北には手荷物受取所、3階の南北には搭乗待合室がある。3階中央の階段を上がると4階の商店街（スカイタウン）とスカイデッキ、南西側の展望風呂「風の湯」に出る。第2ターミナル南端サテライト（浸水した1階・船からの進入・搭乗橋）も内部を歩ける。実在の施設を参考に動線・店舗・設備を創作したものであり、現地の立ち入り区分や運用は再現していない。
