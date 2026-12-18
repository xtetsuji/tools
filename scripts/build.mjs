import { readdir, readFile, mkdir, writeFile, cp, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { parse } from "parse5";

/** HTML属性や本文に表示する文字列をエスケープする。 */
function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

/** parse5のノードとその子孫を順に配列に追加する。 */
function collectNodes(node, nodes) {
  nodes.push(node);
  for (const child of node.childNodes || []) {
    collectNodes(child, nodes);
  }
}

/** HTML要素の指定された属性値を返す。 */
function attribute(node, name) {
  return node?.attrs?.find((item) => item.name === name)?.value;
}

/** 一覧に表示するカードを作る。メタデータはHTMLとして扱わない。 */
function renderCard(item) {
  const tags = item.tags
    .map(
      (tag) => `<button class="tag" type="button">${escapeHtml(tag)}</button>`,
    )
    .join(" ");
  return `<article data-created="${item.created}" data-updated="${item.updated}">
  <h2><a href="./${encodeURIComponent(item.file)}">${escapeHtml(item.title)}</a></h2>
  <p>${escapeHtml(item.description)}</p>
  <p>${tags} <small>作成 ${item.created || "未記録"} / 更新 ${item.updated || "未記録"}</small></p>
</article>`;
}

const files = (await readdir(".")).filter((file) => file.endsWith(".html"));
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
const items = [];

for (const file of files) {
  const html = await readFile(file, "utf8");
  const tree = parse(html);
  const nodes = [];
  collectNodes(tree, nodes);

  /** name属性でmeta要素を探し、そのcontentを返す。 */
  function metadata(name) {
    const element = nodes.find(
      (node) => node.tagName === "meta" && attribute(node, "name") === name,
    );
    return attribute(element, "content") || "";
  }

  const title = nodes.find((node) => node.tagName === "title")?.childNodes?.[0]
    ?.value;
  if (!title || !metadata("description")) {
    throw Error(`${file}: title と description が必要です`);
  }

  let dates = [];
  try {
    dates = execFileSync(
      "git",
      ["log", "--follow", "--format=%cs", "--", file],
      {
        encoding: "utf8",
      },
    )
      .trim()
      .split("\n")
      .filter(Boolean);
  } catch {
    // Git履歴がない環境でも一覧を生成する。
  }

  items.push({
    file,
    title,
    description: metadata("description"),
    tags: metadata("keywords")
      .split(/[,、]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
    created: dates.at(-1) || "",
    updated: dates[0] || "",
  });
  await cp(file, `dist/${file}`);
}

items.sort(
  (a, b) => b.created.localeCompare(a.created) || a.file.localeCompare(b.file),
);
const cards = items.map(renderCard).join("\n");
const page = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>xtetsuji/tools</title>
  <link href="./pagefind/pagefind-ui.css" rel="stylesheet">
  <style>
    body { font-family: system-ui, sans-serif; background: #f6f5ef; color: #222; max-width: 900px; margin: auto; padding: 2rem; }
    h1 { font-size: clamp(2rem, 6vw, 4rem); margin-bottom: 0; }
    header { border-bottom: 2px solid #222; padding-bottom: 1rem; }
    article { background: white; border: 1px solid #ddd; border-radius: 12px; padding: 1rem 1.4rem; margin: 1rem 0; }
    a { color: #075d61; }
    .tag { border: 0; border-radius: 2rem; background: #dcefeb; padding: .3rem .7rem; cursor: pointer; }
    small { color: #666; }
    select { padding: .5rem; }
  </style>
</head>
<body>
  <header>
    <p>道具箱 / TOOLBOX</p>
    <h1>xtetsuji/tools</h1>
    <p>小さな道具と、知識と、実験の置き場所。</p>
    <a href="https://github.com/xtetsuji/tools">GitHub ↗</a>
  </header>
  <main>
    <h2>探す</h2>
    <div id="search"></div>
    <h2>コンテンツ</h2>
    <label>並び順 <select id="sort">
      <option value="created">新着順</option>
      <option value="updated">更新順</option>
    </select></label>
    <div id="items">${cards}</div>
  </main>
  <script src="./pagefind/pagefind-ui.js"></script>
  <script>
    new PagefindUI({ element: '#search', showSubResults: true });
    const list = document.querySelector('#items');
    document.querySelector('#sort').onchange = (event) => {
      [...list.children]
        .sort((a, b) => b.dataset[event.target.value].localeCompare(a.dataset[event.target.value]))
        .forEach((item) => list.append(item));
    };
    document.querySelectorAll('.tag').forEach((button) => {
      button.onclick = () => {
        const query = document.querySelector('.pagefind-ui__search-input');
        query.value = button.textContent;
        query.dispatchEvent(new Event('input', { bubbles: true }));
        query.focus();
      };
    });
  </script>
</body>
</html>`;
await writeFile("dist/index.html", page);
await writeFile("dist/manifest.json", JSON.stringify(items, null, 2));
