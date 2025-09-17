/***********************
 * 設定區 
 ***********************/
const PROPS = PropertiesService.getScriptProperties();
function readToken_() {
  const t = PROPS.getProperty('LINE_CHANNEL_ACCESS_TOKEN');
  if (!t) throw new Error('缺少 LINE_CHANNEL_ACCESS_TOKEN（Script Properties）');
  return t;
}
const REMINDER_TEXT = '🔔 每日最後提醒：請在今天上傳/填寫妳的 iThome 喔～';
const GROUP_IDS_KEY = 'GROUP_IDS'; 

function doGet() {                      // 健康檢查
  return ContentService.createTextOutput('ok');
}

/***********************
 * 1) Webhook：用來「一次性」擷取 groupId
 ***********************/
function doPost(e) {
  const out = ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '';
    if (!raw) return out; // Verify/健康檢查 → 直接 200
    const body = JSON.parse(raw);
    const events = body.events || [];
    const has = PROPS.getProperty('GROUP_ID');
    for (const ev of events) {
      if (!has && ev.source && ev.source.type === 'group' && ev.source.groupId) {
        PROPS.setProperty('GROUP_ID', ev.source.groupId); // 只存一次
        console.log('Saved GROUP_ID=' + ev.source.groupId);
      }
    }
  } catch (err) { console.error('doPost error:', err); }
  return out;
}

/***********************
 * 2) 發送群組提醒（每天 20:00 由觸發器呼叫）
 ***********************/
function sendDailyReminder() {
  const groupId = PROPS.getProperty('GROUP_ID');
  if (!groupId) {
    console.log('GROUP_ID 未設定，請先完成一次性 Webhook 擷取流程。');
    return;
  }
  const url = 'https://api.line.me/v2/bot/message/push';
  const payload = {
    to: groupId,
    messages: [{ type: 'text', text: REMINDER_TEXT }]
  };
  const options = {
    method: 'post',
    headers: { 'Authorization': 'Bearer ' + readToken_() }, 
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  const res = UrlFetchApp.fetch(url, options);
  console.log('Push result: ' + res.getResponseCode() + ' - ' + res.getContentText());
}

/***********************
 * 3) 一鍵建立「每天 20:00」定時器
 ***********************/
function setupDailyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'sendDailyReminder')
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('sendDailyReminder')
    .timeBased()
    .atHour(20)     // 20:00
    .everyDays(1)
    .create();

  console.log('Daily trigger created for 20:00 Asia/Taipei.');
}

/***********************
 * 4) 小工具：查看目前抓到的 groupId
 ***********************/
function showGroupId() {
  console.log('GROUP_ID = ' + (PROPS.getProperty('GROUP_ID') || '(尚未擷取)'));
}
