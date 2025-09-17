# Line_Bot_Reminder_sample
簡單的定時傳輸固定訊息的Line Bot 例子


# LINE Reminder (GAS)

## 使用方式
1. 新增 Apps Script 專案 → 貼上 `Code.gs`。
2. 專案設定時區：Asia/Taipei。
3. 在「專案屬性 → 指令碼屬性」新增：
   - LINE_CHANNEL_ACCESS_TOKEN = <你的長效 Token>
4. 部署為 Web App：Execute as = Me、Access = Anyone。
5. LINE Developers：
   - 啟用 Use webhook、把 Webhook URL 指到上一步的 URL。
   - 將 Bot 加入群組並隨便講一句話以擷取 `GROUP_ID`。
6. 在 GAS 手動執行 `setupDailyTrigger()` 建立每日 20:00 排程。
