# xtetsuji/tools

小さな道具と、知識と、実験の置き場所。HTMLを第一級のコンテンツとして扱う静的サイトです。

公開サイト: https://xtetsuji.github.io/tools/

## 個別のHTMLを作る・使う

通常のコンテンツはビルド不要です。例えば `japanese-calendar.html` をブラウザで直接開けます。新しいHTMLは `templates/tool.html` をコピーして作成できます。詳しくは [TOOLS_GUIDE.md](TOOLS_GUIDE.md) を参照してください。個別の事情でローカルサーバーやビルドが必要な場合は、その条件を記録します。

## サイト全体をビルドする（任意）

一覧・検索の生成と自動テストにはNode.js 22以降とpnpm 10を使います。初回は `pnpm install`、テストには `pnpm exec playwright install chromium` も実行します。

- `pnpm dev`：ビルドしてローカル表示
- `pnpm build`：`dist/` にサイトと検索インデックスを生成
- `pnpm preview`：ビルド済みサイトを表示
- `pnpm test`：ビルドとPlaywrightテスト
- `pnpm format` / `pnpm format:check`：任意の整形と確認

ルートに必要なメタデータを持つHTMLを追加すると次のビルドで一覧に掲載されます。Gitに未記録のファイルは日付を未記録と表示します。公開時のサイト全体のビルドはGitHub Actionsが行います。

プロジェクトの意図は [INTENT.md](INTENT.md)、デザインの考え方は [DESIGN.md](DESIGN.md)、エージェント向け指針は [AGENTS.md](AGENTS.md) を参照してください。
