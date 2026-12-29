# Codex 固有ルール（machi）

**Codex 専用**。共通ルールは [`docs/project-rules.md`](docs/project-rules.md) を参照。

- 「次」では、独立した修正・改善・検証を1回でまとめて進める。設計やルールの無駄があれば合わせて直す。
- 同じファイルを同時に編集しない。独立した調査・確認・別ファイル編集だけ並列化する。
- CI 実行:
  - Linux / macOS: `bash scripts/ci.sh`
  - Windows (PowerShell): `& "<git-dir>\bin\bash.exe" scripts/ci.sh`（`system32\bash.exe` は WSL スタブの場合あり）
- 報告は変更点・CI 結果・（視覚変更時）確認結果・未確認事項を簡潔にまとめる。
