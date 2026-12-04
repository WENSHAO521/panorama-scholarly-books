# PSG Books 2.0 · Stage 0 基線審查報告

審查日期：2026-12-04
審查分支：`main` @ `35f3d4a`（PR #16 合併後；與規格書審查基準 commit 相同，期間無新合併）

---

## 1. 技術與部署基線

| 項目 | 現況 |
| --- | --- |
| 框架 | Next.js 16.4.6（App Router）、React 19.3.1、TypeScript 6.0.3、Tailwind CSS 4.3.5 |
| 匯出模式 | `output: "export"`、`trailingSlash: true`、`experimental.globalNotFound` |
| 構建命令 | `next build --webpack`（Turbopack 字體載入器曾令 Cloudflare 構建失敗，見 PR #8） |
| 套件管理 | npm + `package-lock.json` |
| 部署 | Cloudflare Pages（Git 整合，自動構建 `main` 及各分支預覽）。倉庫原本**沒有** GitHub Actions |
| 快取（線上實測） | HTML：`max-age=0, must-revalidate`；`/_next/static/*`：`max-age=14400`（4 小時，未設 immutable） |
| 測試 | 原本**沒有**任何測試或測試命令 |
| 路由結構 | 英文：`src/app/(en)/…`；中文：`src/app/[locale]/…`（`zh-hant`、`zh-hans`）；頁面主體在 `src/app/_pages/**` 共用 |

## 2. 構建與檢查結果（基線）

| 檢查 | 結果 |
| --- | --- |
| `npm ci` | 通過 |
| `npm run lint` | 通過，0 警告 |
| `tsc --noEmit` | 通過 |
| `npm run build` | 通過，約 50 秒，輸出 84 個 HTML |
| 線上與本地構建 | 線上 JS chunk 檔名與本地構建一致，線上即為 `35f3d4a` |
| 舊示例網址（線上） | `/books/education-policy-digital-age/` 返回 404（正確，無錯誤重定向） |

## 3. 正式書目盤點

`citationEligible: true` 的紀錄共 4 筆（全部保存於 `tests/baseline/production-records.json`）：

| slug | 書名 | 狀態 | 年份 | ISBN | 頁數 | 授權 |
| --- | --- | --- | --- | --- | --- | --- |
| `chan-buddhism-sinicization-collected-essays-cn` | 禅宗与佛教中国化论集 | Published | 2026 | 978-988-72442-0-2（平裝）／978-988-72442-1-9（eISBN），校驗位皆正確 | 172 | Restricted — Not for Sale |
| `china-development-strategy-policy-practice-vol1-cn` | 中国发展战略与政策实践（上册） | Forthcoming | 2027（暫定） | 未分配 | 未定 | All Rights Reserved |
| `china-development-strategy-policy-practice-vol2-cn` | 中国发展战略与政策实践（下册） | Forthcoming | 2027（暫定） | 未分配 | 未定 | All Rights Reserved |
| `weight-of-institutions` | The Weight of Institutions | Forthcoming | 2027（暫定） | 未分配 | 未定 | All Rights Reserved |

另有 11 筆開發示例（虛構作者、`978-3-987650-…` 虛構 ISBN、`10.47892/…` 虛構 DOI），預設不輸出頁面。

正式資料中**沒有**：DOI、目錄（上下冊及 Weight of Institutions）、作者簡介（上下冊及 Weight of Institutions）、頁數（三本即將出版書）、定價、公開 PDF。這些欄位在後續階段保持空白，不會補寫。

## 4. 永久網址盤點

`tests/baseline/routes.txt` 記錄 81 個必須永久保留的網址（每種語言 27 個）：

- 16 個固定頁面 × 3 語言（首頁、書目、書系、作者、關於、聯絡、發行、作者投稿、出版服務、出版政策及其 6 個子頁）
- 4 個圖書詳情頁 × 3 語言
- 7 個作者頁 × 3 語言（`chengwen-song`、`u5b8b-u6210-u6587`〔宋成文〕、`u5434-u68a6-u821f`〔吴梦舟〕、`u738b-u6615-u840c`〔王昕萌〕、`u5f90-u8363-u5229`〔徐荣利〕、`u9648-u970f-u970f`〔陈霏霏〕、`u91ca-u5ef6-u6657`〔释延晗〕）

`sitemap.xml` 現有 81 條，與上述一致。

## 5. 既有缺陷（已核實）

### 嚴重

1. **虛構書目被打包進線上公開 JS（P0-01）**
   `catalogue` 在 `books.ts` 內以 `books` 陣列過濾產生，而首頁、書目頁、搜尋彈窗都是 client component，整個 `books` 陣列（含 11 筆虛構書、作者簡介、虛構大學名稱）因此進入公開 chunk。
   證據：線上 `/_next/static/chunks/661-b064cfe55fb946e3.js` 含 `Elena Richter`、`978-3-987650-01-3`、`Westlake International University`。頁面雖不顯示，但任何人都能從原始碼讀到。
2. **即將出版圖書顯示「索取樣書」主按鈕及「訂購諮詢」（P0-03）**
   `BookDetailClient` 的主按鈕只看 `pdfUrl`：沒有 PDF 就一律顯示「Request a copy／索取樣書」；非 Restricted 就顯示「Order inquiry」。三本即將出版書目前都顯示這兩個入口。
3. **即將出版圖書輸出「已出版」語義的學術元數據（SEO）**
   三本即將出版書輸出 `citation_publication_date=2027` 及 JSON-LD `datePublished: "2027"`，對 Google Scholar 等同宣稱已出版。版權行亦寫「© 2027」。

### 中等

4. **搜尋後排序失效（P0-04）**：`BooksPageClient` 在有關鍵詞時走 `searchBooks()`，排序寫在 `else`，選擇排序無效。
5. **同一作者被拆成兩個作者頁（P1-10）**：上下冊編者「宋成文」與 Weight of Institutions 作者「Chengwen Song」分別生成 `/authors/u5b8b-u6210-u6587/` 與 `/authors/chengwen-song/`。資料中的 `nameRomanizations` 已記錄兩者為同一人，但作者聚合未使用。
6. **搜尋不支援繁簡交叉、羅馬字、譯名（P1-05）**：`禪宗` 搜不到《禅宗与佛教中国化论集》；`Chengwen Song` 搜不到上下冊；`titleTranslation` 未索引。
7. **語言切換丟失查詢參數與錨點（P1-11）**：`LanguageMenu` 只用 pathname 組網址，`?q=`、篩選及 `#cite` 等會消失。
8. **上下冊沒有關聯（P1-07）**：兩冊是兩筆獨立紀錄，無整套入口，無互相切換。
9. **目錄是純字串陣列（P1-08）**：以正則猜「Part／第…部分」，並自動加上 01、02… 序號（非真實頁碼）。
10. **展示模式由書目數量決定（P1-03）**：≤12 本強制單列紀錄，>12 本強制網格，使用者不能切換。
11. **首頁主推書取 `catalogue[0]`（P1-01）**：沒有人工推薦配置。
12. **書系無獨立頁（P1-09）**：只有 `/book-series/` 一頁及錨點。
13. **`citation_language` 寫成 `zh`**，未區分繁簡；`languageCodes` 未涵蓋 `Chinese (Traditional)`。
14. **Open Access 同時是 `BookType` 和 `format` 值**，與授權模式混用（P0-02）。

### 輕微 / 待確認

15. 帶雜湊的靜態資源只快取 4 小時，可透過 `public/_headers` 改為長期 immutable（P0-05）。
16. 兩個詳情頁路由檔（`(en)` 與 `[locale]`）重複了引用格式化與 metadata 生成邏輯，修改時容易只改一邊。
17. `README.md` 仍是 create-next-app 範本內容。
18. `public/` 中沒有 PDF；目前沒有任何書設定 `pdfUrl`／`epubUrl`。未授權全文外洩風險目前為零，但缺少防呆檢查。

## 6. 規格與近期已批准設計的差異

規格書 7.2 的色票與 `globals.css` 現有 token **完全一致**；7.3 的字級範圍也涵蓋 PR #16 的字級（中文正文 15、介面 14、元數據 13、頁面標題 32、首頁主視覺 40；英文大一級）。以下幾處與 12 月 4 日剛合併並獲認可的設計不同：

| # | 規格 | 現行（已批准） | 建議 |
| --- | --- | --- | --- |
| A | 7.2：全景紅用於「主操作按鈕」 | PR #15：主按鈕為黑色，紅色只用於連結與 Logo | **需要決定**（已另行詢問） |
| B | 7.5：禁止「玻璃擬態濫用」 | PR #16：頂欄捲動後半透明＋模糊 | 單一頂欄屬克制使用，非濫用；保留 |
| C | P1-01：首頁分為最新出版、即將出版、學科、書系、作者服務、圖書館服務等獨立區塊 | PR #15：主推書＋全部書目，書系／作者／圖書館合為頁尾一個安靜區塊 | 依規格把「已出版」與「即將出版」分開；空區塊自動隱藏；作者與圖書館區塊保持低調排版，不放收費資訊 |
| D | P1-03：取消以 12 本為門檻強制模式 | PR #15：≤12 本強制單列 | 加入網格／列表切換，書少時預設列表（維持目前觀感） |

## 7. 本階段新增的基線工具

| 檔案 | 用途 |
| --- | --- |
| `tests/baseline/production-records.json` | 4 筆正式紀錄的受保護欄位快照（書名、作者、ISBN、DOI、年份、狀態、授權、封面等） |
| `tests/baseline/routes.txt` | 81 個永久網址 |
| `tests/unit/production-baseline.test.ts` | 正式資料與快照不一致即失敗；經授權的資料變更需以 `BASELINE_WRITE=1 npm test` 明確更新並在 PR 說明 |
| `scripts/validate-routes.mjs` | 構建後檢查 81 個網址仍在 `out/` 中 |
| `tests/support/*.mjs` | 零依賴測試啟動器（Node 內建 test runner＋型別剝除＋`@/` 別名） |
| `.github/workflows/ci.yml` | PR 與 main 的品質門檻：lint → 型別 → 資料與單元測試 → 構建 → 路由檢查 |

測試工具選擇說明：嘗試加入 Vitest 4.x／5.x 時，npm 10.9 的 arborist 在解析其 optional peer 依賴時崩潰（`Cannot read properties of null (reading 'edgesOut')`），且產生的 lockfile 令 `npm ci` 失敗，會直接打斷 Cloudflare 構建。因此改用 Node 22 內建 `node --test`，不新增任何依賴。E2E 與截圖使用環境中已有的 Playwright，在後續階段加入。

## 8. Stage 1 計劃（Publication Core）

依依賴順序拆成小 PR：

1. **P0-01 正式與示例資料分離**：示例移至 `tests/fixtures/`；正式資料來源不再匯入示例；移除 `NEXT_PUBLIC_SHOW_SAMPLE_BOOKS`；新增 `scripts/validate-export.mjs` 掃描 `out/` 確認無示例內容。
2. **P0-02 出版資料模型**：`src/domain/publishing/` 型別（Work／Edition／Volume／Product／Contributor）、正式資料遷移為新模型、Legacy Book Adapter（現有元件不變）、ISBN 校驗與外鍵驗證。上下冊建模為同一 Work 的兩個 Volume；不填任何未提供的資料。
3. **P0-03 Publication Action Resolver**：統一決定每本書的主要／次要操作，修正即將出版書的「索取樣書」與「訂購諮詢」；同時修正即將出版書的學術元數據。
4. **P0-05 下載授權與部署核查**：統一下載授權判斷；`public/_headers` 設定靜態資源快取；部署與回退說明。
