/**
 * Quiz lead tracker. Paste this into Google Sheets > Extensions > Apps Script.
 * It creates two tabs automatically:
 *   Leads  - one row per person who finished the quiz, with their receipt link and booked call filled in later
 *   Funnel - every event (open, start, halfway, lead, book_click, pay_view, receipt, booked, wa_click...) so you can see where people drop off
 * Payment receipts are saved in a Google Drive folder called "Quiz receipts".
 *
 * Optional, to show the booked date and time on the page and in the Sheet:
 *   Project Settings (gear icon) > Script properties > Add property
 *   Name: CALENDLY_TOKEN   Value: your Calendly personal access token (Calendly > Integrations > API & Webhooks)
 */

const LEAD_COLS = ["Time","Name","WhatsApp","Email","Hot lead","Weakest","Overall %","Nutrition %","Workout %","Mindset %",
  "Goal","Tried before","Why now","Meals","Snacks & sweet drinks","Water","Workout","Work schedule","Alcohol/smoke/vape",
  "Sleep","Stress","Start","Struggles","Source","Language","Receipt","Booked call","Booked?"];
const COL = name => LEAD_COLS.indexOf(name) + 1;
const RECEIPT_FOLDER = "Quiz receipts";

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const funnel = sheet_(ss, "Funnel", ["Time","Event","Source","Name","WhatsApp"]);
    funnel.appendRow([new Date(), d.type, d.source || "", d.name || "", text_(d.whatsapp)].map(safe_));
    const leads = sheet_(ss, "Leads", LEAD_COLS);

    if (d.type === "lead") {
      leads.appendRow([new Date(), d.name, text_(d.whatsapp), d.email, d.hot, d.weakest, d.overall, d.nutritionPct, d.exercisePct, d.mindsetPct,
        d.goal, d.tried, d.why, d.meals, d.snacks, d.water, d.workout, d.work, d.habits,
        d.sleep, d.stress, d.start, d.struggles, d.source, d.lang === "ms" ? "BM" : "EN", "", "", ""].map(safe_));
    }

    if (d.type === "receipt") {
      const ext = { "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/heic":"heic", "image/heif":"heif", "application/pdf":"pdf" }[d.mime];
      if (!ext || !d.file) return json_({ ok:false });
      const blob = Utilities.newBlob(Utilities.base64Decode(d.file), d.mime,
        `${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HHmm")} ${d.name || ""} ${d.whatsapp || ""}.${ext}`);
      const file = folder_().createFile(blob);
      const r = lastRow_(leads, d.whatsapp);
      if (r) leads.getRange(r, COL("Receipt")).setValue(file.getUrl());
      return json_({ ok:true });
    }

    if (d.type === "booked") {
      const r = lastRow_(leads, d.whatsapp);
      if (r) {
        leads.getRange(r, COL("Booked call")).setValue(d.slot || "");
        leads.getRange(r, COL("Booked?")).setValue("YES " + new Date().toLocaleDateString());
      }
    }
    return json_({ ok:true });
  } finally {
    lock.releaseLock();
  }
}

// the page asks for the booked date and time here: ?slot=<Calendly event link>
function doGet(e) {
  const uri = (e.parameter && e.parameter.slot) || "";
  const token = PropertiesService.getScriptProperties().getProperty("CALENDLY_TOKEN");
  if (!token || !/^https:\/\/api\.calendly\.com\/scheduled_events\/[A-Za-z0-9-]+$/.test(uri)) return json_({});
  try {
    const res = UrlFetchApp.fetch(uri, { headers:{ Authorization:"Bearer " + token }, muteHttpExceptions:true });
    if (res.getResponseCode() !== 200) return json_({});
    return json_({ start: JSON.parse(res.getContentText()).resource.start_time });
  } catch (err) {
    return json_({});
  }
}

// the most recent lead row for this WhatsApp number
function lastRow_(leads, whatsapp) {
  const want = String(whatsapp || "").replace(/\D/g, "");
  if (!want) return 0;
  const data = leads.getRange(1, COL("WhatsApp"), leads.getLastRow(), 1).getValues();
  for (let r = data.length - 1; r >= 1; r--) {
    if (String(data[r][0]).replace(/\D/g, "") === want) return r + 1;
  }
  return 0;
}

function folder_() {
  const it = DriveApp.getFoldersByName(RECEIPT_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(RECEIPT_FOLDER);
}

// keeps "+60 12..." as text, and stops a typed answer from running as a formula
function text_(v) { return v ? "'" + v : ""; }

// a typed answer that starts with = + - @ is shown as text, never run as a formula
function safe_(v) { return typeof v === "string" && /^[=+\-@]/.test(v) && v[0] !== "'" ? "'" + v : v; }

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function sheet_(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, header.length).setFontWeight("bold");
  }
  return sh;
}
