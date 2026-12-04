# 下載授權、部署快取與回退（P0-05）

## 1. 下載授權

靜態網站沒有伺服器端權限檢查：隱藏按鈕不等於限制存取，凡是放進 `public/` 的檔案，任何人都能下載。因此：

- 只有通過 `canPublicDownload()`（`src/domain/publishing/permissions.ts`）的出版產品才會出現下載入口。條件全部成立才算通過：
  1. 版次已出版；
  2. 產品為開放獲取（`accessModel: "open-access"`）；
  3. `download.publicAccess` 為 true；
  4. 有授權條款（`license`）；
  5. 未停止發行、非未發行；
  6. 網址為 `/downloads/…pdf|epub` 或 https。
- 只有 `pdfUrl` 不會再出現下載按鈕。
- 開放獲取全文放在 `public/downloads/`，並在對應 Product 填 `download`。
- 限制發行、非賣品或未授權的全文**不得**放入倉庫的 `public/`，也不得把私人下載網址、金鑰寫進程式。日後需要付費或授權下載，應使用獨立的受控檔案服務（例如有簽名網址的物件儲存），本階段不建後端。
- `npm run validate:export` 在構建後檢查：`out/` 中每個 PDF／EPUB 都必須是已授權的公開下載；已授權的下載檔必須真的存在；不得含任何示例或非公開紀錄。CI 每次執行。

## 2. 部署方式（Cloudflare Pages）

- Cloudflare Pages 與 GitHub 連接，`main` 的每次合併自動構建並部署正式站；每個分支有預覽網址（PR 上的 Cloudflare 檢查會貼出連結）。
- 構建命令：`npm run build`（`next build --webpack`，之後 `postbuild` 寫入 `out/version.json`）。輸出目錄：`out`。
- 每次部署都是一份完整、不可變的快照，HTML 與 `_next/static` 資源來自同一次構建，不會混用不同版本。

## 3. 快取策略

| 路徑 | 策略 | 來源 |
| --- | --- | --- |
| HTML | `public, max-age=0, must-revalidate`（每次向 Cloudflare 驗證，部署後立即生效） | Cloudflare Pages 預設，已實測 |
| `/_next/static/*` | `public, max-age=31536000, immutable` | `public/_headers`（新增）。檔名含內容雜湊，內容變了檔名就變，可安全長期快取 |
| `/version.json` | `no-store` | `public/_headers` |

修改前，`/_next/static/*` 只快取 4 小時。

`Nav` 中作者頁使用整頁跳轉（`hardNav`）是因為 Next.js 靜態匯出對非 ASCII slug 的客戶端路由有已知問題（見 `slugifyName` 註解），與 CDN 快取無關，保留不動。

## 4. 部署後驗證

```
npm run verify:live -- https://books.panorama-sg.com <commit>
```

檢查：

- `version.json` 的 commit 與預期一致（即線上確實是這一版）；
- 81 個基線網址直接開啟均為 200（三語深層網址）；
- 頁面引用的每個 `_next/static` 資源都存在（沒有舊 HTML 指向已刪除的資源）；
- 已刪除的示例網址返回 404。

預覽網址同樣適用：`npm run verify:live -- https://<分支>.<專案>.pages.dev`。

2026-12-04 對正式站（`35f3d4a`）執行：81 個網址、43 個資源全部正常；`version.json` 尚不存在（本 PR 合併後才有）。

## 5. 回退

1. **最快**：Cloudflare 控制台 → Workers & Pages → 本專案 → Deployments，選上一個成功的部署 →「Rollback to this deployment」。數秒內生效，不需重新構建。
2. **程式層面**：在 GitHub revert 出問題的 PR，合併後 Cloudflare 自動重新部署。
3. 回退後執行 `npm run verify:live`，確認 `version.json` 已回到舊 commit。
