# 出版資料模型與維護指南（PSG Books 2.0）

## 1. 結構

```
BookWork（作品）                      src/data/publications/works.ts
└─ BookEdition（版次）                src/data/publications/editions.ts
   ├─ BookVolume（分冊）              src/data/publications/volumes.ts
   │  └─ BookProduct（出版產品）      src/data/publications/products.ts
   └─ BookProduct（整套產品，可選）
Contributor（作者／編者）             src/data/contributors.ts
Subject（學科）                       src/data/subjects.ts
```

型別定義：`src/domain/publishing/types.ts`。
查詢函數：`src/domain/publishing/selectors.ts`。
驗證：`src/domain/publishing/validation.ts`（`npm run validate:publications`）。
舊介面轉接：`src/domain/publishing/migration.ts` → `src/data/books.ts` 的 `books`／`catalogue`。

**唯一資料來源是 `src/data/publications/`。** `src/data/books.ts` 不再存放任何書目，只由轉接器產生舊格式，供尚未遷移的頁面使用。

## 2. 各層存放什麼

| 層級 | 存放 | 不存放 |
| --- | --- | --- |
| Work | 書名、副書名、正式譯名、全書提要、作者／編者及其角色與順序、學科、書系、圖書類型、原文語言、公開狀態 | ISBN、頁數、封面 |
| Edition | 版次、出版狀態（forthcoming／published／withdrawn）、實際出版年份或預計年份、出版者、出版地、語言、DOI（如註冊在版次）、可否引用 | 格式、價格 |
| Volume | 頁面 slug、冊次（只在多冊時填）、冊名、頁數、封面、分冊提要、目錄、可否索取樣章 | ISBN |
| Product | 格式、**ISBN**、DOI（如註冊在產品）、發行狀態（availability）、取得方式（accessModel）、授權、價格、下載、外部購買連結 | 書名 |

四件事分開記錄，不得混用：

- **出版狀態** `edition.publicationStatus`：書出版了沒有。
- **發行狀態** `product.availability`：現在能不能取得（not-released、available、not-for-sale…）。
- **取得方式** `product.accessModel`：在什麼條件下取得（open-access、restricted、commercial、inquiry-only）。
- **授權** `product.license`。

「Open Access」不再是圖書類型。

## 3. 規則

1. ISBN 只寫在實際獲分配的 Product 上。未分配就不寫，不填佔位數字。
2. DOI 只寫實際註冊的對象，不自動生成。
3. 即將出版的版次用 `expectedPublicationYear`，出版後才填 `publicationYear`。驗證會攔下兩者混用。
4. 單冊書只有一個 Volume，不填 `volumeNumber`，頁面不會顯示「第一冊」。
5. 多冊書每冊都要有 `volumeNumber`；套裝 ISBN 用 `scope: "complete-set"` 的 Product。
6. 所有 id 手寫、穩定，不用陣列位置、時間或隨機數。已公開的 slug 永不更改。
7. 同名作者用不同 id 及 slug，系統不會自動合併。別名、ORCID、機構、照片只在有正式資料時填寫。
8. 作者在某本書上印的名字與 `displayName` 不同時（例如英文書上的羅馬字），在該書的 credit 加 `creditedAs`。
9. 這批資料會打包進網站公開 JavaScript。草稿、未公布書稿、隱藏紀錄**不得提交到倉庫**；驗證會把非 public 紀錄判為錯誤。
10. 開發示例只放在 `tests/fixtures/`，`src/` 不得匯入。`npm run validate:export` 會掃描構建產物。

## 4. 新增一本書

1. `works.ts` 加 Work（`visibility: "public"`、`recordType: "production"`）。
2. `editions.ts` 加 Edition。
3. `volumes.ts` 加 Volume。單冊書的 Volume `slug` 與 Work `slug` 相同。
4. `products.ts` 為每種格式加 Product。
5. 新作者加到 `contributors.ts`，新學科加到 `subjects.ts`。
6. 執行：

```
npm run validate:publications
npm test
```

新增書目會令 `tests/baseline/production-records.json` 與 `legacy-books.json` 不一致。確認資料由出版社提供後，以 `BASELINE_WRITE=1 npm test` 更新 `production-records.json`，重新產生 `legacy-books.json`，並在 PR 說明資料來源。

## 5. 現有正式資料的建模

| 作品 | Work id | Edition | Volume | Product |
| --- | --- | --- | --- | --- |
| 禅宗与佛教中国化论集 | `chan-buddhism-sinicization-essays` | 已出版 2026 | 1 冊（172 頁） | 平裝 978-988-72442-0-2；PDF 978-988-72442-1-9；均為非賣品、限制發行 |
| 中国发展战略与政策实践 | `china-development-strategy-policy-practice` | 即將出版，預計 2027 | 上冊、下冊（沿用舊網址） | 每冊平裝各一，ISBN 未分配，未發行 |
| The Weight of Institutions | `weight-of-institutions` | 即將出版，預計 2027 | 1 冊 | 平裝，ISBN 未分配，未發行 |

上下冊整套作品的 slug 預留為 `china-development-strategy-policy-practice-cn`（作品主頁在 Stage 3 建立）。出版社尚未提供全書提要，因此 Work 的 `abstract` 留空，不另行撰寫。

作者「宋成文」以單一 Contributor `song-chengwen` 記錄；在 The Weight of Institutions 上以 `creditedAs: "Chengwen Song"` 保留原署名。兩個舊作者網址在 Stage 4 處理，均不刪除。
