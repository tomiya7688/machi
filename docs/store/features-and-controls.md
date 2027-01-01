# 機能一覧と操作（Features and controls）

機能は、現行の `index.html` と `game.js` / `world-*.js` で確認できたものだけを載せる。

## 機能一覧 / Feature list
| 機能 / Feature | 内容 / Description | 確認元 / Source |
|---|---|---|
| 九つの記憶 / Nine memories | 駅の車内から海の見える手すりまで、九つを発見する | `game.js` の `names` / `notes` |
| 手帳 / Notebook | 発見した記憶と次の目印（矢印）を確認する | `game.js` `journal()`、M キー |
| 潮位計 / Tide gauge | 画面右上に潮位を表示する。干潮の間だけ通れる堤道・駐機場がある | `index.html` `#tide`、`game.js` `crossingOpen` |
| 船 / Boat | 桟橋で船を出し、対岸の桟橋へ固定の水路で渡る | `game.js` `DOCKS`, `startSail()`、Q キー |
| 階段・はしご / Ladder | はしごを W / S で一段ずつ登り降りする | `game.js` `ladder`, `ladderStep()` |
| 音 / Sound | 画面左上の「音 ON/OFF」で切り替える。初期値は OFF | `audio.js`、`settings.audio` |
| 設定 / Settings | 音量、視点感度、描画品質（低・中・高）、全画面切替、データ初期化 | `game.js` `settingsDialog()` |
| 自動保存 / Auto-save | 進行状況（発見した記憶と現在地）と設定を保存する | `game.js` `SAVE_KEY`, `SETTINGS_KEY` |
| 終章 / Ending | 九つすべてを見つけたあと、スカイデッキの録音機を再生すると終章が流れる | `game.js` の `TOTAL`、`finish()`、`mission` 表示 |

## 操作 / Controls（キーボード・マウス）
| 操作 / Action | キー / Input |
|---|---|
| 移動 / Move | W A S D |
| 走る / Run | Shift |
| 跳ぶ / Jump | Space |
| 調べる・乗る / Investigate, board | E（金色の光に近づいて調べる） |
| 手帳 / Notebook | M |
| 出航（桟橋で） / Sail from dock | Q |
| 表示の切替（HUD） / Toggle HUD | H |
| 全画面 / Fullscreen | F11（設定からも可） |
| 視点 / Look | マウス（画面をクリックすると視点操作が始まる）。矢印キーでも可 |
| 視点の解除 / Release look | Esc |
| はしご / Ladder | W（登る）、S（降りる）。一段ずつ |

## 操作 / Controls（タッチ）
| 操作 / Action | 入力 / Input |
|---|---|
| 移動 / Move | 左の円（スティック） |
| 視点 / Look | 画面のスワイプ |
| 跳ぶ / Jump | 右中段の「跳ぶ」ボタン |
| 調べる / Investigate | 画面下の行動ボタン |
| 出航 / Sail | 桟橋にいるときに表示される「出航」ボタン |

注: 操作の割り当ては実装からの確認。実機のタッチ操作は未確認。
