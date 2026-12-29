# Codex 固有ルール（machi）

このファイルは **Codex 専用** のルールのみを置く。
表現方針・物理配置・調査ルール・CI・PR 運用などの共通ルールは [`docs/project-rules.md`](docs/project-rules.md) を参照する。

## 進め方
- 「次」と言われたら、1回の指示で独立した改善・修正・検証を可能な限りまとめて進める。
- 設計・手順・ルール・仕組みに無駄や不整合があれば、コード変更と合わせて整える。
- 共通ルールをこのファイルや他ツール用ファイルに複製しない。Claude Code 固有ルール（モデル指定や署名など）はここに入れない。

## 環境・CI 実行
- Linux / macOS: `bash scripts/ci.sh`
- Windows (PowerShell): Git Bash を使って `& "<git-dir>\bin\bash.exe" scripts/ci.sh` を実行する（`C:\WINDOWS\system32\bash.exe` は WSL スタブの場合があるため注意）。
- `git` の変更確認・構文チェック・CI は、独立しているものを並列またはまとめて実行する。

## 編集・分担
- 同じファイルを同時に編集しない。並列化するのは独立した調査・確認・別ファイル編集に限る。
- 変更前後の確認（CI 結果、視覚変更時はスクリーンショット、未確認事項の明示）を簡潔に報告する。
- PR 作成・マージ手順は [`docs/project-rules.md`](docs/project-rules.md) に従う。
