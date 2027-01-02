# コード地図

探す前にここを見る。ファイルを足したり役割を変えたりしたら1行直す。`three.js` は同梱ライブラリ（約690KB）なので読まない。

| 探すもの | ファイル |
|---|---|
| 読み込み順 | `index.html` |
| ゲーム本体（移動、記憶、手帳、設定、船） | `game.js` |
| キー設定（割り当ての変換と保存内容） | `keys.js` |
| 起動失敗の説明／ゲームパッド／音／クレジット | `boot-guard.js`／`gamepad.js`／`audio.js`／`credits.js` |
| 空、光、塵、光芒 | `atmosphere.js` |
| 土台（シーン、霧、太陽、箱の作成）／内装の材質 | `world-core.js`／`world-materials.js` |
| ツタと植物の生成（葉の板、吊り蔦、壁の蔦、茂み） | `world-growth.js` |
| 葉の絵、植物の要求キュー、植物禁止域、屋根の鉄骨 | `world-plants-base.js` |
| 植物の要求（駅）／線路脇の根 | `world-plants.js`／`world-roots.js` |
| 床の苔・割れ目・屋根の蔦の幕 | `world-floor.js` |
| 後処理（植物の除外、一括メッシュ化） | `world-flush.js` |
| 駅ホーム／線路／車両 | `world-platform.js`／`world-track.js`／`world-train.js` |
| アクセスプラザ／第1ターミナル | `world-link.js`／`world-terminal.js`、`world-arrival.js` |
| 検査場と店舗／搭乗口／スカイタウン／風の湯 | `world-t1-shops.js`／`world-t1-gates.js`／`world-skytown.js`／`world-bath.js` |
| 第2ターミナル／Flight of Dreams の787 | `world-t2.js`／`world-za001.js` |
| 島の地形と滑走路／建物／施設／橋／岸壁／管制塔／水面 | `world-island.js`／`world-buildings.js`／`world-facilities.js`／`world-bridges.js`／`world-quay.js`／`world-tower.js`／`world-water.js` |
| 駐機中の航空機／ガラス面の蔦 | `world-aircraft.js`／`world-ruins.js` |
| 自動検査／撮影／配布物の作成／CI | `scripts/audit.mjs`、`audit-page.js`／`scripts/store-shots.js`／`scripts/build-web.mjs`／`scripts/ci.sh` |
| 指示のたびのリモート同期 | `scripts/sync-remote.sh`（`.claude/settings.json`） |
