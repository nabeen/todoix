# Implementation Plan

- [x] 1. tsconfig.base.json を作成する

  - 既存設定が存在しないことを確認しつつ、`strict: true`, `module: "ESNext"`, `target: "ESNext"`, `moduleResolution: "bundler"` など要件で求められるコンパイラオプションを定義する
  - `lib`, `skipLibCheck`, `isolatedModules`, `noUncheckedIndexedAccess`, `noImplicitOverride` 等、設計で指定した厳格オプションを追加する
  - `paths` と `baseUrl` を設定し、`@packages/*` → `packages/*/src` など想定ディレクトリにマッピングする
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.1, 3.2, 3.4_

- [x] 1.1 tsconfig.base.json の検証テストを追加する

  - `tests/toolchain/test_root_tsconfig.py`（新規）で tsconfig.base.json の必須キーとオプションを検証し、要件と乖離した場合に失敗させる
  - `paths` など配列・オブジェクトの構造が正しいかをチェックする
  - 将来のオプション追加に備え、テストをデータ駆動で拡張できるようにする
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.1, 3.2, 3.4_

- [x] 2. ルート tsconfig.json を整備する

  - tsconfig.base.json を `extends` し、`files` や `include` は空配列／コメントで運用方針を示す
  - `references` 配列を定義し、packages 配下の tsconfig を追加しやすいテンプレート（コメント）を準備する
  - README などドキュメントと整合が取れているか確認する
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 2.1 references 検証テストを追加する

  - `test_root_tsconfig.py` にルート tsconfig.json を読み込み、`extends` と `references` の構造が期待通りか検証する処理を追加する
  - `pnpm exec tsc --showConfig` をシミュレート（必要に応じてモック）し、ベース設定が継承されているかを確認する
  - references 未設定時にテストが意図した警告を出せるようにテストケースを設計する
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 3. paths / exclude 設定を整備する

  - tsconfig.base.json の `paths`, `include`, `exclude` を要件に沿って更新し、`packages/*`, `dist`, `node_modules` などを調整する
  - パッケージ固有 tsconfig から余計な重複設定が不要になるように整合性を取る
  - paths の変更が IDE やビルドツールに影響しないかを確認する
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 3.1 paths / exclude の検証テストを追加する
  - `test_root_tsconfig.py` に paths と exclude の必須パターンを検証するテストを追加し、ドリフトが発生した際に検知する
  - 新規ディレクトリ追加時のテンプレートコメントが存在するかをテストで確認する
  - `pnpm exec tsc --noEmit --project tsconfig.json` を実行する最小限のスモークテストを CI 向けに提案し、手順を README に反映する
  - _Requirements: 3.1, 3.2, 3.3, 3.4_
