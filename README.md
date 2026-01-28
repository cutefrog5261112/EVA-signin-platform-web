# EVA Signin Platform - 物品發放平台

## 專案介紹 (Overview)
本專案為長榮航空 (EVA Air) 專用的物品發放與數位簽收平台。採用 **Neumorphism (新擬物化)** 設計風格，結合 **Google Sheets** 作為後端資料庫，透過 **Google Apps Script (GAS)** 實現資料同步與驗證。

## 功能列表 (Features)
- **視覺風格**: 墨綠與大地色系配色，細膩的軟陰影與模糊背景效果。
- **倉儲管理**: 物品入庫紀錄、即時庫存結算、快速搜尋與刪除。
- **發放作業**: 支援 RFID 刷卡模擬、組員與發放人員雙重驗證、重複領取偵測。
- **報表匯出**: 依品項匯出「今日已領取」與「今日未領取」CSV 報表。
- **安全性**: 具備員工登入驗證頁面，確保內部資料安全。
- **響應式設計**: 完全支援平板與手機（RWD）。

---

## 快速開始 (Quick Start)

### 1. 前端環境需求
- **Node.js**: `v20.11.0` (建議使用 `nvm` 切換版本)
- **套件管理**: `npm`

### 2. 安裝與執行
```bash
# 1. 進入專案目錄
cd signin-platform-web

# 2. 安裝依賴套件
npm install

# 3. 啟動開發環境
npm run dev
```

---

## 後端配置指南 (Backend Setup)

本系統使用 Google Sheets 作為資料庫，請依照以下步驟完成配置：

### 第一步：建立 Google 試算表
1. 建立一個新的 Google 試算表。
2. 建立以下四個工作表（Sheet），並設定對應的標題欄位（第一列）：

| 工作表名稱 | 標題欄位 (Headers) |
| :--- | :--- |
| **倉儲紀錄** | `itemId`, `itemName`, `quantity`, `date` |
| **領取紀錄** | `itemId`, `userId`, `userName`, `status`, `signedAt`, `staffId`, `staffName` |
| **組員名單** | `userId`, `userName`, `department` |
| **發放人員名單** | `staffId`, `staffName`, `role` |

### 第二步：部署 Google Apps Script (GAS)
1. 在試算表中，點擊選單的 **「擴充功能」 > 「Apps Script」**。
2. 將專案內 `gas/Code.gs` 的內容完整複製並貼上到 GAS 編輯器中。
3. 點擊 **「部署」 > 「新部署」**。
4. 設定如下：
   - **選取類型**: 網頁應用程式 (Web App)
   - **說明**: EVA Signin Backend
   - **執行身分**: 我 (Me)
   - **誰有權限存取**: 任何人 (Anyone)
5. 點擊「部署」，並複製產生的 **「網頁應用程式 URL」**。

### 第三步：連結前後端
1. 回到 React 專案，開啟 `src/services/api.ts`。
2. 將複製的 URL 貼上到 `GAS_URL` 變數中：
   ```typescript
   const GAS_URL = '你的_GAS_網頁應用程式_URL';
   ```

---

## 部署至 GitHub Pages
本專案使用 GitHub Actions 自動化部署至 GitHub Pages：
1. 將專案推送到 GitHub 的 `master` 分支（workflow 只監聽 `master`）。
2. Actions 會自動執行 `npm ci` / `npm run build`，並把 `dist/` 部署到 GitHub Pages（不需要 `gh-pages` 分支）。
3. 在 GitHub 儲存庫設定中開啟 Pages 功能，並將 **Build and deployment** 設為 **GitHub Actions**。

## 授權資訊 (License)
EVA Air Internal Use Only.
© 2026 EVA AIRWAYS CORP. ALL RIGHTS RESERVED.
