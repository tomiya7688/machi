# Codex 固有ルール（machi）

**Codex 専用**。共通ルールは [`docs/project-rules.md`](docs/project-rules.md) を参照。

- 「次」では、独立した修正・改善・検証を1回でまとめて進める。設計やルールの無駄があれば合わせて直す。
- 同じファイルを同時に編集しない。独立した調査・確認・別ファイル編集だけ並列化する。
- CI 実行:
  - Linux / macOS: `bash scripts/ci.sh`
  - Windows (PowerShell): `& "<git-dir>\bin\bash.exe" scripts/ci.sh`（`system32\bash.exe` は WSL スタブの場合あり）
- 報告は変更点・CI 結果・（視覚変更時）確認結果・未確認事項を簡潔にまとめる。
- 長い処理（`npm run desktop:build`、ヘッドレス撮影）は 30 秒で打ち切られる。バックグラウンドで起動し、ログと出力ファイルを見て待つ。
- 視覚確認: Windows では Chrome のヘッドレス撮影を使う（`chrome --headless=new --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1280,800 --virtual-time-budget=45000 --screenshot=<png> file:///<abs>/index.html`）。手帳や設定は開いた状態で撮るため、`scratchpad/shot.html` に同期読み込みの検証ページを作って位置と画面を指定する。デスクトップ版は `src-tauri/target/release/shio-terminal.exe` を起動して確認する。画像は `scratchpad/` に置き、commit しない。
