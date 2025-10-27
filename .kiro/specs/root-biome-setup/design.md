# Design Document

## Overview

todoix リポジトリに Biome (旧 Rome) を導入し、フォーマットと lint の共通ポリシーをルートで管理する。対象はプロジェクトコントリビューターと CI であり、pnpm scripts を通じて一貫した開発体験を提供する。

### Goals

- ルート `.biome.json` でフォーマット／Lint の共通設定を定義する
- pnpm scripts から Biome CLI を一括実行できるようにする
- 生成物ディレクトリや一時ファイルを除外して効率的な解析を行う
- 設定変更に備えた検証テストとドキュメントを整備する

### Non-Goals

- パッケージ個別の詳細な Biome 設定調整
- ESLint や Prettier との併用戦略
- Biome 以外の静的解析ツール導入

## Architecture

### Existing Architecture Analysis

- ルートに Biome 設定は未配置で、フォーマット／Lint は未整備。
- Node 24.10.0 / pnpm 10.19.0 がルートで利用されている。
- Devcontainer が pnpm install を自動実行し、ルート scripts との統合が前提となる。
- `.kiro/steering/` が存在しないため一般的な Biome ベストプラクティスを採用する。

### High-Level Architecture

BiomConfig(.biome.json) を中心に、pnpm scripts から Biome CLI を呼び出し、packages 配下のソースを対象に処理する。

**Architecture Integration**

- Existing patterns preserved: pnpm scripts によるルート統制、Devcontainer／CI での再利用。
- New components rationale: `.biome.json`、pnpm scripts、tests/toolchain での検証追加。
- Technology alignment: Biome CLI v1.x を pnpm devDependencies に追加。
- Steering compliance: Node/pnpm 方針に沿い、ルート管理を徹底。

### Technology Alignment

- **Biome CLI**: `pnpm add -D @biomejs/cli` を採用し、`pnpm biome lint` / `pnpm biome format` を利用。
- **設定ファイル**: `.biome.json` で formatter/linter のルール、`files.ignore`、`overrides` を定義。
- **pnpm scripts**: `lint`, `lint:fix`, `format`, `format:check` を追加し、CI でも統一コマンドを利用。
- **ドキュメント**: README に Biome コマンド、VSCode 拡張、エディタとの統合方法を追記。

### Key Design Decisions

- **Decision**: `.biome.json` を単一ソースとして全パッケージに共有
  **Context**: モノレポ全体で統一ルールを維持する必要がある。
  **Alternatives**: パッケージごとに個別設定／ESLint+Prettier を継続。
  **Selected Approach**: ルート設定を用意し、必要に応じて overrides で個別対応。
  **Trade-offs**: 特殊ケースでは overrides の保守が必要。

- **Decision**: pnpm scripts に Biome 操作用コマンドを追加
  **Context**: 開発者・CI が単一コマンドで操作したい。
  **Alternatives**: 直接 `pnpm biome` を実行、別ツールチェーンでラップ。
  **Selected Approach**: `pnpm run lint` / `pnpm run format` を Biome に割り当て。
  **Trade-offs**: scripts と README、テストの整合が常に必要。

- **Decision**: tests/toolchain で設定ファイルと scripts を検証
  **Context**: 設定ドリフトや scripts 消失を早期検知したい。
  **Alternatives**: 手動レビュー、CI で `biome check` のみ。
  **Selected Approach**: JSON と package.json を読み取るテストを追加。
  **Trade-offs**: 設定変更時にテスト更新が必要。

## Components and Interfaces

### BiomeConfig (.biome.json)

- `formatter`, `linter`, `files.ignore`, `overrides` を管理。
- `files.ignore` に `node_modules`, `dist`, `.kiro`, `coverage`, `*.log` 等を含める。
- パッケージ固有の除外は `overrides` で設定可能。

### PnpmScripts (package.json)

- `lint`: `pnpm biome lint`、`lint:fix`: `pnpm biome lint --apply`。
- `format`: `pnpm biome format --write`、`format:check`: `pnpm biome format --no-write`。
- scripts の変更は README と tests で同期。

### Toolchain Tests

- `tests/toolchain/test_root_biome.py` を追加し `.biome.json` の必須キーや ignore リスト、`package.json` の scripts を検証。
- Biome CLI コマンドが scripts で利用可能か確認し、設定ドリフトを防ぐ。

## Error Handling

- 設定欠落: テストで検知し CI を失敗させる。
- CLI 未導入: README に `pnpm add -D @biomejs/cli` を案内。
- scripts 失敗: CI でビルド失敗とし、開発者に通知。

## Testing Strategy

- **Unit/Static**: JSON パーサーで `.biome.json` と `package.json` scripts を検証。
- **Integration**: CI で `pnpm biome lint --no-write` を実行。
- **Manual**: エディタ拡張でフォーマット結果を確認。

## Migration Strategy

- Phase0: 現在のフォーマッタ状況を確認。
- Phase1: `pnpm add -D @biomejs/cli` を実行。
- Phase2: `.biome.json` を作成しルール・除外を定義。
- Phase3: package.json に scripts を追加。
- Phase4: tests/toolchain で構成を検証。
- Phase5: README を更新し開発者に共有。
