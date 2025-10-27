# Design Document

## Overview

この機能は todoix プロジェクトにルート共通の TypeScript 設定を整備し、複数パッケージが一貫したコンパイルオプションを利用できるようにする。対象はプロジェクトコントリビューターおよびリポジトリメンテナーであり、共通の `tsconfig.base.json` とルート `tsconfig.json` を基盤に、各パッケージの `tsconfig` から継承・参照できる状態を作る。

### Goals

- `tsconfig.base.json` で厳格なコンパイラオプション（strict、ESNext、moduleResolution bundler など）を定義する
- ルート `tsconfig.json` でベース設定を継承し、パッケージ参照 (`references`) を管理できるようにする
- `paths` と `exclude` を共通設定として整備し、各パッケージの個別定義を最小化する
- 共通設定が破壊されないように検証テストを追加する

### Non-Goals

- individual package の独自 tsconfig 調整（各パッケージ固有の追加設定）
- legacy CommonJS コンパイルや Node 以外のランタイムサポート
- IDE 設定ファイルや lint 設定の整備

## Architecture

### Existing Architecture Analysis

- 現状のリポジトリには共通 tsconfig が存在しない。パッケージ構成は今後 `packages/*` 以下に展開予定。
- Node 24.10.0 / pnpm 10.19.0 がルートで固定されており、TypeScript 実行は `pnpm exec tsc` を想定。
- `.kiro/steering/` は存在せず、共通ルールはプロジェクトタスクの要件に基づく。

### High-Level Architecture

```mermaid
graph TD
    TsconfigBase[tsconfig.base.json] --> PackageTsconfigA[packages/cli/tsconfig.json]
    TsconfigBase --> PackageTsconfigB[packages/core/tsconfig.json]
    TsconfigRoot[tsconfig.json] --> TsconfigBase
    TsconfigRoot --> PackageTsconfigA
    TsconfigRoot --> PackageTsconfigB
```

**Architecture Integration**

- Existing patterns preserved: Node/pnpm ツールチェーン、tests/toolchain による構成検証。
- New components rationale: tsconfig.base.json・tsconfig.json を追加し、paths/exclude を統一。
- Technology alignment: TypeScript 5.x 前提で ESNext・bundler 解決に合わせる。
- Steering compliance: 明示的なステアリングは無いが、厳格設定と ESM 重視の方針が要件化されている。

### Technology Alignment

- TypeScript 5.x で利用可能な `moduleResolution: "bundler"`、`module: "ESNext"`, `target: "ESNext"`, `lib: ["ESNext"]` を採用。
- `strict: true`, `noUncheckedIndexedAccess`, `noImplicitOverride` など高い安全性を提供。
- `paths` は `@packages/*` → `packages/*/src` といった構造を想定し、後続の実装タスクで調整。
- exclude に `dist`, `node_modules`, `.kiro` 等を追加し、生成物と開発補助ディレクトリを除外。

### Key Design Decisions

- **Decision**: tsconfig.base.json にすべての厳格コンパイラオプションを定義する  
  **Context**: 各パッケージで同じ厳格性を強制したい。  
  **Alternatives**: パッケージ個別で strict を設定する／共有しない。  
  **Selected Approach**: ベース設定で厳格モードを定義し、個別で緩める必要があれば override する。  
  **Trade-offs**: 汎用性が高い一方、例外的なパッケージでは追加調整が必要になる可能性がある。

- **Decision**: ルート tsconfig.json で Project References を管理する  
  **Context**: 将来的に複数パッケージ間の依存を考慮。  
  **Alternatives**: 各パッケージが手動で参照を管理する。  
  **Selected Approach**: ルート tsconfig.json に `references` をまとめ、`pnpm tsc --build` で一括ビルド可能にする。  
  **Trade-offs**: パッケージ追加時に references 追記が必要。タスクで検証テストを追加し管理性を上げる。

- **Decision**: `paths` を共通設定に含め、IDE との整合を図る  
  **Context**: 将来的に相互参照を簡易化したい。  
  **Alternatives**: packages 個別に paths を定義。  
  **Selected Approach**: 共通設定でベースを用意し、個別必要な場合に override 可能とする。  
  **Trade-offs**: 初期段階では未使用エイリアスも発生しうるため、テストで未対応パスがあれば調整。

## Components and Interfaces

### Tsconfig Base

- ファイル: `tsconfig.base.json`
- 主な `compilerOptions`: strict 系, ESNext, moduleResolution bundler, lib, skipLibCheck, incremental, isolatedModules。
- paths: `@packages/*` → `packages/*/src` を標準とし、後続タスクで実際の構成に合わせる。
- exclude: `dist`, `node_modules`, `coverage`, `.kiro` 等。

### Root Tsconfig

- ファイル: `tsconfig.json`
- extends: `"./tsconfig.base.json"`
- references: `packages/cli/tsconfig.json` など（初期は空配列またはコメントでガイド）
- files/include: 空配列とし、参照先で管理。
- コメントで、パッケージ追加時に references を更新する手順を明記。

### Toolchain Tests

- 既存の `tests/toolchain/` 配下に `test_root_tsconfig.py` を追加（タスク工程で実装）。
- JSON を読み込み、必須キーが存在するか、paths/exclude が期待通りかを検証。
- `pnpm exec tsc --showConfig` の出力をモックまたは実行して設定が正しく統合されるか検証。

## Error Handling

- 設定ファイルが欠落している場合：tests/toolchain でエラーを出し、CI で検知。
- ESM/strict モードが無効化された場合：テストで `strict: true` 等をチェック。
- references 未設定のパッケージ：テストや README ガイドでフォロー。

## Testing Strategy

- Unit/Static: `tests/toolchain/test_root_tsconfig.py` で JSON 内容を検査。
- Integration: `pnpm exec tsc --showConfig` を使用し、設定が反映されているか確認（CI では `--noEmit` 併用）。
- Regression Guard: paths/exclude が変更された場合もテストが失敗するようにし、ドリフトを防止。

## Migration Strategy

```mermaid
flowchart TD
    Phase0[既存設定確認] --> Phase1[tsconfig.base.json 作成]
    Phase1 --> Phase2[tsconfig.json 作成]
    Phase2 --> Phase3[paths/exclude 調整]
    Phase3 --> Phase4[テストとドキュメント更新]
```

- 既存 TypeScript 設定有無を確認し、競合があれば整理。
- ベース tsconfig を作成し、ルート tsconfig で継承。
- paths/exclude を実際のディレクトリ構成と合わせる。
- tests/toolchain で検証し、必要に応じて README に手順を追記。
