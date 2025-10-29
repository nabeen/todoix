# Implementation Plan

- [ ] 1. ルートに固定化した Vitest 依存関係を導入する
- [ ] 1.1 ルート `devDependencies` に Vitest とカバレッジ関連パッケージをピン留めで追加する
  - `package.json` の `devDependencies` に Vitest 本体と必要なプラグインを固定バージョンで追加する
  - `pnpm install --lockfile-only` を実行してロックファイルに新依存関係を反映する
  - 依存バージョンを検証するメタテストを追加し、意図しないアップデートを検出できるようにする
  - _Requirements: 1_
- [ ] 1.2 Node 24.10.0 上での Vitest 動作互換性を検証する
  - Node 24.10.0 で Vitest CLI が起動するかローカル実行し結果を記録する
  - engines フィールドおよびドキュメントに Node バージョン要件を明示し再現手順を追記する
  - メタテストで `packageManager` 内の Node バージョン固定を照合して互換性崩れを検知する
  - _Requirements: 1_
- [ ] 1.3 CI が Vitest 依存のドリフトを検出できるようにする

  - ルートテスト検証スクリプトに依存バージョン差分チェックを追加する
  - 失敗時に明確なメッセージで理想バージョンとの不一致を表示する
  - CI で `pnpm test` 実行時に上述チェックが走ることを確認する
  - _Requirements: 1_

- [ ] 2. 統一されたテスト実行コマンドを提供する
- [ ] 2.1 `pnpm test` / `pnpm test:watch` を Vitest CLI に接続する
  - ルート `package.json` のテスト系スクリプトを Vitest CLI 呼び出しに置き換える
  - watch モード用の追加スクリプトを用意し、必要に応じてデバッグオプションを反映する
  - スクリプト変更に関する運用メモを README に追記し、既存コマンドとの差分を明示する
  - _Requirements: 2_
- [ ] 2.2 スクリプトの終了コードとウォッチ動作を検証する

  - meta テストで `pnpm test` 実行結果が Vitest の終了コードを伝播するか確認する
  - watch モードが失敗時に差分を表示することを確認する検証シナリオを追加する
  - CI で実行する際のワークフロー説明をドキュメントに追記する
  - _Requirements: 2_

- [ ] 3. Vitest 設定とカバレッジ運用を整備する
- [ ] 3.1 `vitest.config.ts` を作成しパッケージ横断の解決を設定する
  - `projects` もしくは `testMatch` で `packages/*` 配下を包括する設定を追加する
  - `resolve.alias` を `tsconfig.base.json` と同期させ TypeScript パスを解決する
  - 必要な実行環境（Node）やグローバル設定を構成する
  - _Requirements: 3_
- [ ] 3.2 カバレッジ出力と成果物管理を定義する
  - `coverage` セクションで V8 レポート生成と `coverage/` 出力ディレクトリを指定する
  - `.gitignore` へ coverage ディレクトリを追記しバージョン管理対象外とする
  - CI で収集する成果物形式（HTML/Text など）を README に明記する
  - _Requirements: 3_
- [ ] 3.3 運用ドキュメントとトラブルシューティングを更新する
  - ルート README にテスト手順・Node バージョン・カバレッジ収集手順を追記する
  - よくある失敗例（依存未同期など）と対処法を整理する
  - ドキュメント更新を検証する meta テストで記述の存在を確認する
  - _Requirements: 1, 2, 3_
