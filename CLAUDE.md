# CLAUDE.md

King of Time の勤務データのエラー行に打刻申請を自動実行する CLI。

## 開発コマンド

- `pnpm install` — 依存関係のインストール
- `pnpm timecard-apply` — 実行（Playwright で King of Time にログインする。`.env` が必要）
- `pnpm build` — `tsc`
- `pnpm test` — vitest（unit）
- `pnpm test:e2e` — Playwright

## 開発時の注意点

- Playwright のセレクタは King of Time の画面変更で壊れる。変更時は要確認。
- 認証情報は絶対にコミットしないこと（`.gitignore` で `.env` を除外済み）。
- タイムアウト値は環境により調整が必要な場合がある。

## ルールと強制

| ルール | 強制するもの |
| --- | --- |
| `src/` が読む環境変数は `.env.example` に書く | `test/unit/env-docs.test.ts` |
| `test/unit` のヘルパー・`REPO_ROOT`/`SRC_DIR`・ファイル走査は再定義せず `test/unit/source-files.ts` から import する | `test/unit/helper-owner.test.ts` |
| ネットワークエラー判定は `src/utils/network-error.ts` の `isNetworkError()` を使う | `test/unit/network-error-owner.test.ts` |
| `ELEMENT_NOT_FOUND` の `KingOfTimeError` は `src/utils/error-handler.ts` の `handleElementNotFound()` で投げる | `test/unit/element-not-found-owner.test.ts` |
| `src/` に未使用の import / 変数を残さない | `tsconfig.json` の `noUnusedLocals` / `noUnusedParameters` |
| `Config` のリトライ設定を `withRetry` のオプションへ変換するのは `src/utils/retry.ts` の `retryOptionsFromConfig()` だけ | `test/unit/retry-options-owner.test.ts` |
