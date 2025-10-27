# Implementation Plan

- [x] 1. Biome CLI を導入しルート設定を整備する

  - `pnpm add -D @biomejs/cli` で Biome CLI を追加し、package.json の devDependencies に登録する
  - `.biome.json` を作成し formatter / linter のルールセットや `files.ignore` を定義する
  - 追加されたルールが既存コードベースに与える影響を確認し、必要であれば README に記載する
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.1, 3.2, 3.4_

- [x] 1.1 Biome 設定検証テストを追加する

  - `tests/toolchain/test_root_biome.py` を作成し `.biome.json` の必須キー (formatter/linter/files.ignore 等) を検証する
  - ignore リストに `node_modules`, `dist`, `.kiro`, `coverage`, `*.log` などが含まれるか確認する
  - ルール変更があった場合にテストがドリフトを検知できるよう、データ駆動な形式でテストを記述する
  - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.2, 3.3, 3.4_

- [x] 2. pnpm scripts に Biome コマンドを追加する

  - `pnpm run lint` / `lint:fix` / `format` / `format:check` を Biome CLI に対応付けるよう `package.json` の scripts を更新する
  - scripts の存在とコマンド内容を README に追記し、開発フローを明文化する
  - CI で利用するコマンド (`pnpm run lint` 等) を決定し、今後のワークフロー連携へ備える
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 2.1 scripts の検証テストを追加する

  - `test_root_biome.py` で `package.json` の scripts に Biome コマンドが定義されているかを検証する
  - lint/format コマンドが期待通りのフラグ (例: `--apply`, `--no-write`) を使用しているか確認する
  - `pnpm exec biome` 形式で統一されているか等、シェル差異による不具合を防ぐ
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 3. ドキュメントと CI への反映を行う

  - README に Biome CLI の使い方、VSCode の推奨拡張、CI での利用方法を追記する
  - 設定変更時に README やチームガイドが更新されるフローを定義する
  - 必要に応じて CI ワークフローへ Biome コマンドを組み込む準備として TODO を明記する
  - _Requirements: 1.4, 2.4, 3.1, 3.2, 3.3, 3.4_

- [x] 3.1 Biome コマンドのスモークテストを追加する
  - `test_root_biome.py` に `pnpm biome lint --no-write` を用いたスモークテスト (ドライラン) を追加する
  - CI 環境での実行を想定し、エラー時のメッセージやログ出力が分かりやすいか確認する
  - ローカル実行時のトラブルシュート手順を README に追記する
  - _Requirements: 2.1, 2.3, 2.4, 3.1, 3.2_
