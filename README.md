# Claude 認定試験 模擬試験

Anthropic の Claude 認定試験（CCAO-F / CCAR-F / CCDV-F / CCDV-P / CCAR-P）の個人用模擬試験サイト。
バックエンドを持たない静的サイトで、受験結果はブラウザの localStorage に保存する。

問題は `docs/` 配下の各 Exam Guide の出題範囲をもとに Claude が作成した非公式のオリジナル問題であり、内容の正確性は保証されない。

## 開発

```powershell
npm install
npm run dev      # 開発サーバー
npm test         # ロジックと問題バンクの検証
npm run lint
npm run build    # dist/ に出力
```

## 問題データ

- `src/data/exams.ts` … 試験・単元・配点・スキル（ブループリントの転記）
- `src/data/questions/<試験コード>/d<単元番号>.json` … 単元ごとの問題。1 試験 100 問で、単元別の問題数は配点（%）と同数
- `src/data/questions.test.ts` が、問題数・単元配分・4 択の形式・正解位置の偏り・「正解が最長の選択肢」の偏りを検証する

## localStorage

キー `cce:results:<試験コード>` に受験結果の配列を保存する。各結果の `id` は開始日時（ローカル時刻 `YYYYMMDDHHmmss`）。

## デプロイ

`npm run build` で生成される `dist/` を配信する。ルーティングはハッシュ方式（`/#/exam/...`）のため、どちらのホストでも SPA 用のフォールバック設定は不要。

### Cloudflare Workers（静的アセット）

設定はリポジトリ直下の `wrangler.jsonc`。サブドメインは同ファイルの `routes`（`custom_domain: true`）で割り当てる。最新の Wrangler は Node.js 22.19.0 以上が必要。

```powershell
npm run build
npx wrangler login   # 初回のみ
npx wrangler deploy
```

通常は Workers Builds（Cloudflare の Git 連携）により、`master` への push で自動デプロイされる。ビルド設定はダッシュボード側にあり、ビルドコマンドは `npm run build`、デプロイコマンドは `npx wrangler deploy`。Node.js のバージョンは `.node-version` で指定する。

### AWS（CloudFront + S3）

- S3 バケットは非公開とし、CloudFront の Origin Access Control（OAC）経由で配信する
- CloudFront のデフォルトルートオブジェクトを `index.html` にする

```powershell
npm run build
aws s3 sync dist/ s3://<バケット名>/ --delete
aws cloudfront create-invalidation --distribution-id <ディストリビューションID> --paths "/*"
```
