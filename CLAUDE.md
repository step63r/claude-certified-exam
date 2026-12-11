# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

Anthropic の Claude 認定試験 5 種（CCAO-F / CCAR-F / CCDV-F / CCDV-P / CCAR-P）の個人用模擬試験サイト。バックエンドを持たない React 19 + Vite + Tailwind 4 + shadcn/ui の SPA で、受験結果は localStorage にのみ保存する。問題は `docs/` の Exam Guide（PDF、`.gitignore` で追跡対象外）をもとに作成した非公式のオリジナル問題。

## コマンド

```powershell
npm run dev      # 開発サーバー
npm test         # vitest run（ロジック + 問題バンク検証）
npm run lint     # oxlint
npm run build    # tsc -b && vite build → dist/
npx vitest run src/lib/allocate.test.ts          # 単一ファイル
npx vitest run src/data/questions.test.ts -t "ccar-f"   # テスト名で絞り込み
```

デプロイは Cloudflare Workers の静的アセット配信（`wrangler.jsonc`、`dist/` を配信）。`master` への push で Workers Builds が自動デプロイするため、手元で `wrangler deploy` する必要は通常ない。Node は `.node-version`（24）に従う。

## アーキテクチャ

- **ルーティング**: `src/App.tsx` は `createHashRouter`。ホスト側の SPA フォールバックに依存しないためのハッシュ方式で、受験中の離脱確認（`useBlocker`）のためデータルーターを使う。画面は Home → `/exam/:code`（出題数選択・履歴）→ `/exam/:code/session?count=N`（受験）→ `/exam/:code/result/:id`。
- **試験定義 (`src/data/exams.ts`)**: 試験・単元・配点（weight）・スキル名・シナリオ。Exam Guide の blueprint を転記したもので、スキル名は問題の `skill` フィールドと完全一致させる必要があるため英語原文のまま保持している。
- **問題バンク (`src/data/questions/<exam>/d<N>.json`)**: 単元ごとの JSON を `questions/index.ts` が `import.meta.glob`（eager）で試験コード単位に束ねる。1 試験 100 問固定で、単元別の問題数は weight と同数。問題 ID は `<exam>-d<N>-NNN`。
- **出題 (`src/lib/allocate.ts`)**: `buildSession` が出題数を weight 比で最大剰余法により単元へ配分し（プール不足分は配点の大きい単元から補填）、単元内・全体・選択肢順をシャッフルする。セッションは `SessionItem`（問題 ID + 表示順→元の choices 添字の `choiceOrder`）だけを持ち、問題本体は `getQuestion(id)` で引く。
- **選択肢の正誤**: 選択肢は表示時にシャッフルされるため、`Question.answer` と `AnsweredItem.selected` は常に「元の choices 添字」。表示添字との変換は `choiceOrder` 経由で行い、解説も選択肢ごとの `rationale` に持たせている。
- **永続化 (`src/lib/storage.ts`)**: キー `cce:results:<試験コード>` に `ExamResult[]` を保存。結果 ID は開始日時のローカル時刻 `YYYYMMDDHHmmss`。結果画面は ID から保存済みの `items` と `getQuestion` で再構成するため、保存後に問題 ID を変更・削除すると過去の結果が壊れる。
- パスエイリアス `@` → `src/`（`vite.config.ts` / tsconfig）。`src/components/ui/` は shadcn 生成物。

## 問題データの変更時の制約

`src/data/questions.test.ts` が全試験の問題バンクを検証する。問題を追加・修正するときは次を満たすこと。

- 1 試験ちょうど 100 問、単元別の問題数が weight と一致
- 各問は 4 択、`answer` は 0〜3、`stem` / `explanation` / 各 `choices[].text` / `rationale` が空でなく、選択肢の `text` が重複しない
- `skill` が該当単元の `skills` に存在し、`scenario`（任意）が試験の `scenarios` に存在
- 正解位置が各 15〜35%、正解が最長の選択肢である問題は 50% 以下、最短である問題は 5% 以上（長さで解けないようにするため）
