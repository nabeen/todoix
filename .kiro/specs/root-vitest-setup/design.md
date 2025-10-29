# Design Document

## Overview

本機能は、モノレポのルートに Vitest ベースのテスト基盤を導入し、全パッケージが同一の依存関係と実行手順でテストできる状態を提供する。既存の `pnpm -r test` 依存から脱却し、ルートがテスト実行とカバレッジ生成の単一入口となることで、CI/ローカルの差分を解消する。

主な利用者はモノレポに参加する開発者および CI パイプラインであり、標準化された `pnpm test`/`pnpm test:watch` コマンドを通じてテストを実行する。CI は同じコマンドでカバレッジレポートを生成し、成果物を収集する。

### Goals

- ルート `devDependencies` に Vitest と関連ユーティリティを追加し、Node 24.10.0 上での互換性を確保する
- `pnpm test` / `pnpm test:watch` で Vitest を呼び出す共通エントリーポイントを提供する
- `vitest.config.ts` で `packages/*` の TypeScript 解決とカバレッジ出力方針を統一する

### Non-Goals

- 各パッケージ個別の Vitest 設定最適化は対象外
- Jest や他テストランナーへの対応は含めない
- CI ワークフローファイルの作成・編集は当フェーズでは行わない（手順の明記のみ）

## Architecture

### Existing Architecture Analysis

- モノレポは pnpm と Node 24.10.0 を使用し、ルート `package.json` は Biome スクリプトを中心に構成されている
- 現在 `pnpm test` は `pnpm -r test` を委譲しており、パッケージ間でテスト実行コマンドが散在する
- ルートの TypeScript 設定は `tsconfig.base.json` と `tsconfig.json` により共有パス解決を提供している

### High-Level Architecture

```mermaid
graph TB
    RootScripts[pnpm root scripts] --> VitestConfig[vitest.config.ts]
    VitestConfig --> Packages[packages/* source]
    RootScripts --> CoverageArtifacts[coverage output]
    RootDocs[docs/README 等] --> Developers[Developers]
    RootScripts --> CI[CI pipeline]
```

**Architecture Integration**

- 既存パターン維持: pnpm ワークスペース、ルート集中管理の devDependencies、ドキュメント駆動の運用共有
- 新規コンポーネント: `vitest.config.ts`、Vitest 用ルート scripts、カバレッジ成果物ディレクトリ
- 技術整合: Node 24.10.0 と pnpm 10.19.0 に整合する Vitest 1.x 系列を採用
- ステアリング遵守: プロジェクト標準（ルート集中管理）に沿うが、ステアリング資料は未整備のため都度明記する

## Technology Alignment

- 既存依存: pnpm 10.19.0、Node 24.10.0、TypeScript（ルート tsconfig）、Biome
- 新規依存: `vitest@^2.1.x`（実際には固定バージョン）、`@vitest/coverage-v8`（または同等プラグイン）、必要に応じて `@types/node`
- 逸脱無し: すべてルート devDependencies で管理し、既存の pnpm ポリシー（`save-exact`）に従う

### Key Design Decisions

- **Decision**: ルート `pnpm test` を Vitest CLI 呼び出しに統一する  
  **Context**: Requirement 2 が全開発者・CI のコマンド統一を要求  
  **Alternatives**: (1) 各パッケージごとにスクリプトを維持、(2) Turborepo など別ツール導入、(3) 既存 `pnpm -r test` をラップ  
  **Selected Approach**: ルート `pnpm test` が直接 `vitest run` を実行し、`pnpm test:watch` が `vitest watch` を起動  
  **Rationale**: 単一入口によりスクリプトが簡潔になり、CI/ローカルで同一挙動を保証  
  **Trade-offs**: 各パッケージ固有のテストオプションは別途 Vitest プロジェクト設定で吸収する必要がある

- **Decision**: `vitest.config.ts` で `packages/*` をプロジェクト参照するモードを採用  
  **Context**: Requirement 3 が TypeScript パス解決とパッケージ横断テスト実行を求める  
  **Alternatives**: (1) pnpm workspace を `projects` 定義に列挙、(2) 各パッケージに独自 config を配置、(3) Nx/Turbo 等の統合ツールを導入  
  **Selected Approach**: ルート config で `projects` と `resolve.alias` を設定し、共通 tsconfig を参照  
  **Rationale**: 既存構成への追加のみで済み、設定の重複を避けられる  
  **Trade-offs**: プロジェクト数が増えると config の更新コストが発生する

- **Decision**: カバレッジは `coverage/` ディレクトリへ V8 レポートを出力し `.gitignore` 管理する  
  **Context**: Requirement 3.2 が CI で成果物を生成し不要ファイルを除外することを求める  
  **Alternatives**: (1) Istanbul フォーマット、(2) 各パッケージごとの coverage、(3) 出力無し  
  **Selected Approach**: `@vitest/coverage-v8` を利用し、ルートで統合レポートを生成  
  **Rationale**: CI で HTML/JUnit など複数フォーマットを生成しやすく、設定がシンプル  
  **Trade-offs**: カバレッジ集計のためにテスト時間が若干増加

## Components and Interfaces

### Root Test Scripts

- **責務**: `pnpm test` / `pnpm test:watch` を提供し、Vitest CLI を正しい引数で起動する
- **インターフェース**: `package.json` scripts (`test`, `test:watch`, 必要なら `test:coverage`)
- **依存関係**: pnpm CLI、Vitest CLI、Node 24.10.0
- **振る舞い**: 実行時に Vitest プロセス終了コードをそのまま伝播

### Vitest Configuration Module

- **責務**: ルートで Vitest 設定を一元管理し、`packages/*` の TypeScript 設定を解決
- **主要設定**:
  - `projects`: 各ワークスペースパッケージを列挙、または `include`/`testMatch` をワイルドカード指定
  - `resolve.alias`: `tsconfig.json` の `paths` を同期
  - `coverage`: `provider: "v8"`, `reportsDirectory: "coverage"`, `reporter`: `["text", "html"]`
  - `test`: `environment: "node"`, `globals: true`（必要に応じて）
- **インターフェース**: Vitest CLI (`vitest.config.ts`)、tsconfig 参照（`tsconfig.base.json`）

### Documentation Surface

- **責務**: README などのルートドキュメントに、新しいテスト手順と Node/Vitest バージョン互換性を記載
- **インターフェース**: `docs/task/...` または `README.md` の運用手順節
- **非機能要件**: バージョン固定の方針やカバレッジディレクトリについても明記

### CI & Coverage Integration (将来作業)

- **責務**: CI ワークフローで `pnpm test` を呼び出し、`coverage/` のアーティファクトを収集
- **連携**: 現時点ではドキュメント化のみ。将来は GitHub Actions 等で `actions/upload-artifact` を利用

## Error Handling

### Error Strategy

- Vitest 実行が失敗した場合、scripts は非ゼロ終了コードを返し CI/開発者に失敗を通知する
- 設定パースエラーや依存欠如は `pnpm install` 段階で検出されるよう devDependencies に固定追加する
- カバレッジ出力失敗時は Vitest が例外を投げるため、CI ログにて検知・修正する

### Error Categories and Responses

- **User Errors (開発者起因)**: テストコードの失敗 → Vitest 失敗ログでスタックトレースを提示
- **System Errors**: Node/Vitest バージョン不整合 → README に互換性と再現手順を記載し再セットアップを促す
- **Business Logic Errors**: テスト設定の逸脱（プロジェクト追加漏れ等）→ Vitest 設定に `projects` を必須列挙し、CI で失敗させる

### Monitoring

- CI が `pnpm test` の終了コードとログを収集する。カバレッジ成果物はアーティファクトとして保存し、閾値による失敗判定を将来的に導入可能。

## Testing Strategy

- **Unit Tests**: Vitest 自己検証は対象外。代わりに設定検証用の meta テスト（例: `tests/toolchain/test_root_vitest.py`）で scripts と config を確認。
- **Integration Tests**: ルートから `pnpm test` をモック実行するスモークテスト、複数パッケージのアサーションが集約されることを確認。
- **E2E Tests**: CI 上で `pnpm test` -> coverage 生成 -> アーティファクト収集の流れを将来の Workflow で自動化予定。
- **Performance/Load**: テスト時間監視。Vitest 並列実行設定（ワーカー数）を調整できるよう README にトラブルシューティングを追記。
