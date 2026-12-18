# xtetsuji/tools

小さな道具と、知識と、実験の置き場所。HTMLを第一級のコンテンツとして扱う静的サイトです。

## HTMLを作る・使う

通常のコンテンツはビルド不要です。例えば `japanese-calendar.html` をブラウザで直接開けます。新しいHTMLは `templates/tool.html` をコピーして作成できます。詳しくは [TOOLS_GUIDE.md](TOOLS_GUIDE.md) を参照してください。ブラウザAPIの制限などにより、個別にローカルサーバーやビルドが必要なコンテンツもありえます。

## サイト全体をビルドする（任意）

一覧・全文検索の生成と自動テストにはNode.js 22以降とpnpm 10を使います。初回は `pnpm install`、テストする場合は `pnpm exec playwright install chromium` を実行します。

- `pnpm dev`：ビルドしてローカル表示
- `pnpm build`：`dist/` にサイトと検索インデックスを生成
- `pnpm preview`：ビルド済みサイトを表示
- `pnpm test`：ビルドとPlaywrightテスト

ルートに `title`、`description`、`keywords` を持つHTMLを追加すれば、次のビルドで一覧に掲載されます。Gitに未記録のファイルは日付を未記録と表示します。GitHub Pagesでは設定画面の公開元に GitHub Actions を選択してください。公開時のビルドはActionsで実行されます。

