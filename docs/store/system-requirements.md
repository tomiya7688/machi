# 必要環境（System requirements）

**すべての数値は推定。** 実機での計測は未実施。リリース前に、対象 OS ごとに実機で確かめて置き換える。

## 最低（推定）/ Minimum (estimate)
- OS: Windows 10 以降（64bit、WebView2 が必要・推定）。配布ビルドは Windows（NSIS・MSI）、Linux（deb・AppImage）、macOS（dmg）の出力手順が README にある。動作確認は Windows のみ記録あり（推定の範囲）。
- CPU: 4 コア相当の 64bit CPU（推定）
- メモリ: 8 GB（推定）
- グラフィックス: WebGL 2 対応の GPU とドライバ。内蔵 GPU で動く想定（推定）
- 保存容量: 1 GB（推定。インストーラと展開後のサイズは未計測）
- 画面: 1280 × 720（推定）
- その他: 音声出力（任意）

## 推奨（推定）/ Recommended (estimate)
- OS: Windows 11 64bit
- CPU: 6 コア以上（推定）
- メモリ: 16 GB（推定）
- グラフィックス: 専用 GPU、VRAM 4 GB 以上（推定）
- 画面: 1920 × 1080

## 注記
- 描画品質は設定で低・中・高を切り替えられる。低品質にすると、内蔵 GPU でも動きやすい想定（推定）。
- ブラウザ版（`index.html`）は WebGL 2 対応ブラウザが必要。WebGL 2 が使えない環境では起動時に案内を表示する（コードの確認済み）。
- Node.js 20 以上と Rust（stable）は開発・ビルド時のみ必要（README の確認済み）。プレイヤーには不要。
