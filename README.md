# todoix

## Devcontainer

VS Code Dev Containers を利用して、リポジトリの開発環境を統一できます。
推奨ツールチェーンは Node.js 24.10.0 と pnpm 10.19.0 です。

### 前提条件

- VS Code 本体
- Dev Containers 拡張
- Docker Desktop もしくは互換ランタイム
- ホスト側で `~/.codex` ディレクトリが存在し、Codex CLI が認証済みであること（未設定の場合は `codex login` を実行）

### 初回セットアップ

1. このリポジトリを VS Code で開き、左下の緑アイコンから「Dev Containers: Reopen in Container」を選択
2. コンテナ初期化後、`postCreateCommand` により `pnpm install` が自動実行されるので完了を待つ
3. `pnpm -v` と `node -v` を確認し、`10.19.0` / `v24.10.0` が返ることを確認
4. `codex status` を実行し、ホスト環境と同じ認証状態が維持されていることを確認

### トラブルシューティング

- keytar 関連のビルドエラーが出た場合はコンテナを再ビルドし、`libsecret-1-0` / `libsecret-1-dev` / `gnome-keyring` が導入されているか確認
- `pnpm install` が失敗する場合はネットワーク状態を確認し、必要に応じてコマンドを再実行
- 共有端末などで `.codex` をマウントしたくない場合は、Devcontainer 起動前に `devcontainer.json` の `mounts` セクションをコメントアウトし、コンテナ内で個別に `codex login` を実施

## ローカル環境でのセットアップ

Devcontainer を利用しない場合も、リポジトリ直下の `.node-version` / `.nvmrc` と `.npmrc` を用いて同じツールチェーンを再現できます。

1. Node バージョンマネージャー（asdf / nvm / Volta など）で `24.10.0` を切り替える（`.node-version` / `.nvmrc` 参照）
2. `corepack enable` を実行し Corepack を有効化したうえで、`corepack prepare pnpm@10.19.0 --activate` で pnpm を取得
3. `node -v` で `v24.10.0`、`pnpm -v` で `10.19.0` が表示されることを確認
4. 必要に応じて `pnpm install` を実行し依存関係を取得

## Biome (フォーマット / Lint)

- 依存追加: `pnpm install` 実行時に `@biomejs/cli` が devDependencies として取得されます
- 実行コマンド:
  - `pnpm run lint` … `pnpm biome lint`
  - `pnpm run lint:fix` … `pnpm biome lint --apply`
  - `pnpm run format` … `pnpm biome format --write`
  - `pnpm run format:check` … `pnpm biome format --no-write`
- VSCode: [Biome 拡張](https://marketplace.visualstudio.com/items?itemName=biomejs.biome) を導入すると保存時フォーマットが利用できます
- 生成物は `.biome.json` の `files.ignore` により除外されます（`node_modules`, `dist`, `.kiro`, `coverage`, `*.log` 等）
- CI で利用する場合は `pnpm run lint` / `pnpm run format:check` を呼び出してください（別途ワークフローに組み込み）

## テスト (Vitest)

- 依存関係はルート `package.json` の `devDependencies` に固定バージョンで定義されています（Vitest `4.0.5` 系列想定）
- テスト実行:
  - `pnpm test` … `pnpm exec vitest run` を呼び出し、CI でも同じコマンドを利用します
  - `pnpm test:watch` … `pnpm exec vitest watch` を呼び出し、開発中の差分検知に使用します
- Node.js 24.10.0 上で互換性を検証済みです。別バージョンで失敗した場合は `nvm use 24.10.0` 等で標準環境に切り替えてください
- カバレッジレポートは `coverage/` ディレクトリに出力されます（HTML/Text/LCOV）。CI で成果物を収集する場合はこのディレクトリを参照してください
- 依存バージョンを変更した際は `pnpm install --lockfile-only` を再実行し、メタテストが検出する差分を確認してください
- 型整合性チェックは `pnpm typecheck`（=`pnpm exec tsc --noEmit`）で実行します。コンパイルエラーが発生した場合は tsconfig の設定と依存関係を確認してください
