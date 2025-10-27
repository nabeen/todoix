# Requirements Document

## Project Description (Input)

005-root-biome を対応して

## Requirements

この仕様は todoix プロジェクトにおける Biome (旧 Rome) をルートに導入し、フォーマットと静的解析の共通ポリシーを確立する。

### Requirement 1: Biome の共通設定ファイル整備

**Objective:** As a プロジェクトコントリビューター, I want ルートに統一的な Biome 設定を提供される, so that 各パッケージが同じフォーマット／Lint ポリシーを共有できる

#### Acceptance Criteria

1. WHEN 開発者がルート .biome.json を参照する THEN Biome 設定管理 SHALL フォーマットと lint のルールセットを定義する
2. WHEN Biome CLI が実行される THEN Biome 設定管理 SHALL Node 24.10.0 / pnpm 環境で互換性のある設定を提供する
3. IF 新しいパッケージが追加される THEN Biome 設定管理 SHALL paths や ignore 設定を調整しなくても既存ルールが適用される
4. WHEN Biome 設定が更新される THEN Biome 設定管理 SHALL 変更理由と影響範囲を README 等に記載する

### Requirement 2: ワークスペース全体での Biome CLI 運用

**Objective:** As a リポジトリメンテナー, I want ルート scripts から Biome を実行できる, so that ワークスペース全体に対しフォーマット／Lint を一括適用できる

#### Acceptance Criteria

1. WHEN 開発者が pnpm run lint を実行する THEN Biome CLI 運用 SHALL ワークスペース配下のソースを lint する
2. WHEN 開発者が pnpm run format を実行する THEN Biome CLI 運用 SHALL Biome の format コマンドを利用してファイルを書き換える
3. IF Biome CLI がエラーコードを返す THEN Biome CLI 運用 SHALL CI を失敗させるようにルート scripts を構成する
4. WHEN Biome CLI の設定が更新される THEN Biome CLI 運用 SHALL scripts と README の記載を同期する

### Requirement 3: ホットパスの除外とファイル対象の明確化

**Objective:** As a プロジェクトコントリビューター, I want Biome が不要な生成物を解析しない, so that 実行速度とノイズの少ないレポートを維持できる

#### Acceptance Criteria

1. WHEN Biome が走査を開始する THEN 対象ファイル管理 SHALL node_modules や dist など生成物ディレクトリを除外する
2. IF CI で Biome を実行する THEN 対象ファイル管理 SHALL packages/\*/src や config ファイルなど必要なソースのみを解析する
3. WHEN 新たな生成物ディレクトリが追加される THEN 対象ファイル管理 SHALL ルート設定に除外パターンを追加してドリフトを防ぐ
4. IF 開発者がローカルで Biome を実行する THEN 対象ファイル管理 SHALL エディタプラグインチームにも同じ除外が適用される
