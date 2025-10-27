# Requirements Document

## Project Description (Input)

docs/task/004-root-tsconfig.md

## Requirements

todoix プロジェクトのルートに厳格な TypeScript 共通設定を導入し、各パッケージが一貫したコンパイル環境を利用できるようにする。

### Requirement 1: 共通 TypeScript ベース設定の定義

**Objective:** As a プロジェクトコントリビューター, I want ルートの tsconfig.base.json が厳格な共通ルールを提供する, so that すべてのパッケージで同じ型チェック基準を維持できる

#### Acceptance Criteria

1. WHEN 開発者が tsconfig.base.json を参照する THEN TypeScript 共通設定 SHALL `strict: true` を含む厳格モードを有効化する
2. WHEN tsconfig.base.json が読み込まれる THEN TypeScript 共通設定 SHALL `moduleResolution` を `bundler` に設定する
3. IF プロジェクトが ESM 出力を必要とする THEN TypeScript 共通設定 SHALL `module` と `target` を ESNext 系に統一する
4. WHEN 新しい設定項目が追加される THEN TypeScript 共通設定 SHALL 共通ルールとして整合性を保ち、各パッケージ側で上書きしなくてよいようにする

### Requirement 2: ルート tsconfig.json の参照管理

**Objective:** As a リポジトリメンテナー, I want tsconfig.json がワークスペースの参照関係を統括する, so that 各パッケージのビルドや解析をルートから制御できる

#### Acceptance Criteria

1. WHEN 開発者がルート tsconfig.json を開く THEN TypeScript 参照管理 SHALL `extends` で tsconfig.base.json を継承する
2. IF パッケージが追加される THEN TypeScript 参照管理 SHALL `references` セクションに対象パッケージ tsconfig を登録できる構造を提供する
3. WHEN `pnpm tsc --showConfig` を実行する THEN TypeScript 参照管理 SHALL 参照解決によりベース設定を反映した結果を出力する
4. IF 参照が未登録のパッケージが存在する THEN TypeScript 参照管理 SHALL コンパイルエラーや警告で検知できるようにガイドを提供する

### Requirement 3: パスエイリアスと除外設定の整備

**Objective:** As a プロジェクトコントリビューター, I want 共通 tsconfig が paths/exclude を適切に定義する, so that 各パッケージが同一の解決と不要ファイル除外を利用できる

#### Acceptance Criteria

1. WHEN tsconfig.base.json の `compilerOptions.paths` が参照される THEN パス設定管理 SHALL 現行ディレクトリ構成（例: `packages/*`）に一致するエイリアスを提供する
2. IF 新規ディレクトリが追加される THEN パス設定管理 SHALL 追加エイリアスを記載しやすいコメントやテンプレートを備える
3. WHEN TypeScript コンパイラが実行される THEN 除外設定管理 SHALL `dist` や `node_modules` など生成物ディレクトリを除外する
4. IF 各パッケージの tsconfig がルート設定を継承する THEN パス設定管理 SHALL 重複定義を不要にするための共通 exclude / include 方針を提供する
