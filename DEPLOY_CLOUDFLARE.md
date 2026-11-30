# EN 2809 — Cloudflare Pages 三端自動同步部署指南（只要 3 步）

把這份壓縮檔解壓後，裡面包含 `index.html` 和 `functions/api/progress.js`。部署上 Cloudflare 後，電腦、手機、iPad 只要輸入同一個 **ID**，過關字數、每日目標與練習時長就會自動雲端合併同步！

## 部署步驟（免費額度即可）

1. **建立免費 KV 儲存空間**
   - 登入 Cloudflare Dashboard → 左側點 **Storage & Databases** → **KV**。
   - 點 **Create a namespace**，名稱輸入 **`EN2809_KV`** → 按建立。

2. **部署網站到 Cloudflare Pages**
   - 左側點 **Workers & Pages** → **Create** → 切到 **Pages** 分頁。
   - 選擇 **Upload assets（直接上傳）**（或連接你的 GitHub Repo），把解壓後的整個 `en2809_cloudflare_sync` 資料夾（裡面要有 `index.html` 與 `functions/` 資料夾）上傳並按 **Deploy site**。

3. **綁定 KV 空間（關鍵一步！）**
   - 進入剛建好的 Pages 專案 → 點 **Settings** → **Bindings**（或 **Functions** → **KV namespace bindings**）。
   - 點 **Add binding** → 選 **KV namespace**：
     - **Variable name** 務必填寫：**`PROGRESS_KV`**
     - **KV namespace** 選擇剛建的：**`EN2809_KV`**
   - 按儲存後，到 **Deployments** 點最新一筆右側的 **Retry deployment**（重新部署一次讓綁定生效）。

完成後打開你的 `https://xxx.pages.dev` 網址，右上角看到 **「☁️ 雲端已同步」**，就代表電腦、手機、iPad 輸入同一個 ID 已經三端打通了！
