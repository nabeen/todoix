# Requirements Document

## Introduction

本ドキュメントは、モノレポのルートで Vitest を導入し、全パッケージが一貫したテスト体験を得られるようにするための要求を定義する。

## Requirements

### Requirement 1: ルート依存関係への Vitest 導入

**Objective:** As a モノレポ開発者, I want ルートで統一されたテスト依存関係を保持したい, so that 各パッケージが一貫したテスト基盤を利用できる

#### Acceptance Criteria

1. WHEN 開発者が ルートワークスペースで `pnpm install` を実行すると THEN Root Test Toolchain SHALL `devDependencies` に Vitest と関連プラグインをピン留めで追加し `pnpm-lock.yaml` に反映する。
2. IF プロジェクトの Node.js バージョンが 24.10.0 に設定されている THEN Root Test Toolchain SHALL 同バージョンで Vitest が動作する互換性をドキュメント化する。
3. WHERE ルートワークスペースに `pnpm-lock.yaml` が存在する THE Root Test Toolchain SHALL Vitest 依存関係のバージョン変更を CI チェックで検出可能にする。

### Requirement 2: 統一されたテスト実行コマンド

**Objective:** As a モノレポ開発者, I want 標準化されたテスト実行コマンドを使いたい, so that CI とローカルで同じ手順を再現できる

#### Acceptance Criteria

1. WHEN 開発者が ルートで `pnpm test` を実行すると THEN Root Test Toolchain SHALL Vitest を非ウォッチモードで実行し終了コードを伝播する。
2. WHEN 開発者が ルートで `pnpm test:watch` を実行すると THEN Root Test Toolchain SHALL Vitest のウォッチモードを起動し失敗時の差分を即時表示する。
3. IF Vitest のテストが失敗した THEN Root Test Toolchain SHALL プロセスをゼロ以外の終了コードで終了させる。

### Requirement 3: Vitest 設定と運用ガバナンス

**Objective:** As a モノレポメンテナ, I want Vitest 設定と運用ルールをルートで統制したい, so that プロジェクト全体でテスト品質を均一にできる

#### Acceptance Criteria

1. WHEN Root Test Toolchain が Vitest を初期化する THEN Root Test Toolchain SHALL `vitest.config.ts` で `packages/*` 配下の TypeScript パスエイリアスを解決する。
2. WHERE プロジェクト CI が `pnpm test` を呼び出す THE Root Test Toolchain SHALL カバレッジレポートを `coverage/` 配下に出力し不要ファイルをバージョン管理対象外にする。
3. IF テスト実行や設定手順に変更が発生した THEN Root Test Toolchain SHALL ルートドキュメントに最新の Vitest 運用手順を追記する。
