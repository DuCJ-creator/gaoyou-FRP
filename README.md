# 忠信雙語教案特色課程

Signature Bi-Lingual Courses @ FRP CHHS

網站只有一個首頁，以及五個獨立專案頁面。

## 日常維護：只 push 檔案，其他自動同步

### 新增圖片（最常用）

把圖片放進對應專案的資料夾，push 到 `main` 就好。**不需要改 `data.json`，也不需要改程式。**

```text
images/<專案>/<圖片集資料夾>/<圖片檔>
```

例如：

```text
images/stories/story-51/cover.webp
images/stories/story-51/p1.webp
images/science/V-R1/cover.webp
images/ivocab/class-2026/1.jpg
```

專案名稱固定五個，必須完全一致（小寫）：

```text
ivocab   stories   world   science   ai-writing
```

push 之後，GitHub Actions 建置時會自動：

1. 掃描 `images/` 全部資料夾（`scripts/sync-galleries.mjs`）。
2. 新資料夾自動變成一組圖片集，出現在該專案頁的「自動同步圖片集」選單裡。
3. 既有資料夾新增、刪除、改名圖片，輪播內容自動跟著變。
4. 重新發布 GitHub Pages。

規則：

- 支援 JPG、PNG、WebP、GIF、AVIF。
- 排序：`cover.*` 永遠第一張，其餘照自然順序（`p2` 在 `p10` 前面，`2` 在 `10` 前面）。
- 標題自動產生：`story-51` →「故事 51 / Story 51」；`I-R1` →「閱讀 I-R1 / Reading I-R1」；其他資料夾名會自動整理成標題。
- 直接把圖片丟進 `images/<專案>/`（不建子資料夾），會自動變成「最新圖片 / Latest Images」一組。
- 圖片集可以直接連結：專案頁網址後面加 `#gallery=story-51`。
- 空資料夾 Git 不會保存，裡面至少要有一張圖片才會出現。
- 同名圖片換新內容後，GitHub 快取可能需要幾分鐘才會更新。

### 置頂圖片集（選用，不必填）

想讓某一組圖片固定顯示在頁面上方、並使用自訂中英文標題，才需要在該專案的
`app/projects/<專案>/data.json` 的 `galleries` 加一筆：

```json
"galleries": [
  {
    "titleZh": "課堂活動",
    "titleEn": "Class Activities",
    "folder": "images/ivocab/class"
  }
]
```

沒有寫進 `galleries` 的資料夾不會消失，會自動出現在「自動同步圖片集」選單。

### Logo

把 Logo 放進 `public/logos/`，檔名用專案名稱即可自動套用
（`ivocab.png`、`stories.jpg`、`world.webp`、`science.svg`、`ai-writing.png` 都可以），
不需要改 `data.json` 的 `logo.src`。

### 文字、連結、嵌入頁面

這類內容本身就是文字，改該專案的 `data.json` 後 push 即可，沒有第二個地方要同步：

- `title`、`english`、`number`：專案名稱；首頁五扇門會自動跟著更新。
- `introZh`、`introEn`：中英文頁面介紹。
- `sections`：中英文文字段落。
- `youtube`：YouTube 連結清單，可留空。
- `links`：外部連結清單，可留空。
- `embeds`：iframe 外部頁面清單；每增加一筆就會增加一個嵌入區塊。
  部分網站會禁止被 iframe 嵌入；遇到這種情況，頁面下方仍會提供另開視窗的連結。

### 什麼還需要改程式

只有「新增第六個專案」這種結構改變：需要新增 `app/projects/<新專案>/`
（`page.tsx` + `data.json`）、首頁門的設計位置，以及首頁主視覺圖。
日常加圖片、換 Logo、改文字都不需要。

## 運作方式

```text
images/<專案>/<圖片集>/…        ← 只維護這裡（push 檔案）
app/projects/<專案>/data.json   ← 文字內容（選用置頂圖片集標題）
scripts/sync-galleries.mjs      ← 建置時自動掃描，產生清單
app/generated/*.json            ← 自動產生，不要手改、不進 Git
.github/workflows/deploy-pages.yml ← push main 後自動同步 + 發布
```

`npm run dev`、`npm run build`、`npm run build:pages`、`npm run lint`
都會先自動執行同步，不需要另外下指令。想單獨看同步結果：

```bash
npm run sync:galleries
```

它會列出每個專案找到幾組圖片集、幾張圖片；資料夾名稱打錯、放了不支援的
檔案等問題會以 warning 列出來（同時也會出現在 GitHub Actions 的 log）。

圖片網址由 `site.config.ts` 的 owner / repo / branch 組成，瀏覽器直接讀
GitHub raw 圖片，不再呼叫 GitHub API，所以沒有 API 次數上限問題。

## 本機預覽

```bash
npm install
npm run dev
```

## 發布至 GitHub Pages

push 到 `main` 後，GitHub Actions 會自動同步圖片集、建置並發布。
在 repository 的 **Actions** 頁面等 `Deploy GitHub Pages` 顯示成功即可。

網站網址：<https://ducj-creator.github.io/gaoyou-FRP/>

如需在本機檢查 GitHub Pages 版本：

```bash
GITHUB_PAGES=true npm run build:pages
```

建置完成的 HTML 會出現在 `out/`，這個資料夾不需要提交至 GitHub。

## Cloudflare（下一階段）

原本的 Cloudflare 建置仍然保留，圖片集同步同樣會自動執行：

```bash
npm run build
```

因此之後轉至 Cloudflare 時，不需要重做網站或改寫頁面。
