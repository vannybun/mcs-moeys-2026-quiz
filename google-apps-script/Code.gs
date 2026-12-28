/**
 * MCS-MoEYS 2026 Quiz App — ប្រព័ន្ធគ្រប់គ្រងគណនីលើ Google Sheet (ជាភាសាខ្មែរ)
 * ------------------------------------------------------------------------
 * របៀបប្រើប្រាស់ / អាប់ដេត៖
 * 1. បើក Google Sheet របស់អ្នក -> Extensions -> Apps Script
 * 2. លុបកូដចាស់ចេញ រួច Paste កូដនេះទាំងមូល -> ចុច Save
 * 3. ចុច Deploy -> Manage deployments -> Edit (រូបខ្មៅដៃ)
 *    - Version: ជ្រើស "New version"
 *    - ចុច Deploy (Web app URL រក្សាទុកដដែល!)
 * 4. ត្រឡប់ទៅផ្ទាំង Google Sheet រួច Refresh ទំព័រ -> អ្នកនឹងឃើញតារាងជាភាសាខ្មែរ
 *    ព្រមទាំង Dropdown ជ្រើស «បើក / បិទ» សម្រាប់ផ្នែកទាំង ៤ លើគណនីនីមួយៗ!
 */

const SHEET_USERS = "គណនីអ្នកប្រើ";
const SHEET_HISTORY = "ប្រវត្តិតេស្ត";
const SHEET_SESSIONS = "សម័យចូលគណនី";

const OLD_USERS = "Users";
const OLD_HISTORY = "History";
const OLD_SESSIONS = "Sessions";

const USER_HEADERS = [
  "លេខកូដគណនី",
  "ឈ្មោះពេញ",
  "ឈ្មោះគណនី (Username)",
  "ពាក្យសម្ងាត់ (SHA-256)",
  "Salt",
  "គោលដៅប្រឡង",
  "ស្ថានភាព",
  "ថ្ងៃបង្កើត",
  "ចូលចុងក្រោយ",
  "១. ការណែនាំ",
  "២. មេរៀន",
  "៣. ប្រភេទតេស្ត",
  "៤. ប្រវត្តិតេស្ត",
  "កំណត់រយៈពេល",
  "ថ្ងៃផុតកំណត់ (ស្វ័យប្រវត្តិ)",
  "តួនាទី (Role)"
];

const MASTER_USERNAME = "bunvanny";
const MASTER_NAME = "ប៊ុន វណ្ណនី (Admin)";
const MASTER_SALT = "9b9366bf-2a7e-493e-98a9-c2008d3b3440";
const MASTER_HASH = "58ec174dbfd81565effa9fafec7121da5c3605952c225d0db9c09bf6f1585e38";

function isAdminRole(val) {
  const s = String(val || "").trim().toLowerCase();
  return s === "admin" || s === "គណនីមេ";
}

const DURATION_LIST = [
  "១ ថ្ងៃ", "២ ថ្ងៃ", "៣ ថ្ងៃ", "៥ ថ្ងៃ",
  "១ សប្តាហ៍", "២ សប្តាហ៍",
  "១ ខែ", "២ ខែ", "៣ ខែ", "៥ ខែ", "៦ ខែ",
  "១ ឆ្នាំ", "២ ឆ្នាំ",
  "មិនកំណត់"
];

function calcExpiryFromDuration(label) {
  const s = String(label || "").trim();
  if (!s || s === "មិនកំណត់") return "";
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (s === "១ ថ្ងៃ") d.setDate(d.getDate() + 1);
  else if (s === "២ ថ្ងៃ") d.setDate(d.getDate() + 2);
  else if (s === "៣ ថ្ងៃ") d.setDate(d.getDate() + 3);
  else if (s === "៥ ថ្ងៃ") d.setDate(d.getDate() + 5);
  else if (s === "១ សប្តាហ៍") d.setDate(d.getDate() + 7);
  else if (s === "២ សប្តាហ៍") d.setDate(d.getDate() + 14);
  else if (s === "១ ខែ") d.setMonth(d.getMonth() + 1);
  else if (s === "២ ខែ") d.setMonth(d.getMonth() + 2);
  else if (s === "៣ ខែ") d.setMonth(d.getMonth() + 3);
  else if (s === "៥ ខែ") d.setMonth(d.getMonth() + 5);
  else if (s === "៦ ខែ") d.setMonth(d.getMonth() + 6);
  else if (s === "១ ឆ្នាំ") d.setFullYear(d.getFullYear() + 1);
  else if (s === "២ ឆ្នាំ") d.setFullYear(d.getFullYear() + 2);
  else return null;
  const pad = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

// ដំណើរការស្វ័យប្រវត្តិពេល Admin ជ្រើស Dropdown ក្នុងជួរឈរ N («កំណត់រយៈពេល»)
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sheet = e.range.getSheet();
    if (sheet.getName() !== SHEET_USERS) return;
    const row = e.range.getRow();
    const col = e.range.getColumn();
    if (row < 2 || col !== 14) return;
    const label = String(e.range.getValue() || "").trim();
    const newDate = calcExpiryFromDuration(label);
    if (newDate !== null) {
      sheet.getRange(row, 15).setValue(newDate);
      e.source.toast(
        newDate ? ("បានកំណត់ថ្ងៃផុតកំណត់៖ " + newDate + " (" + label + ")") : "បានកំណត់៖ ប្រើបានគ្មានកំណត់",
        "កំណត់រយៈពេលជោគជ័យ",
        4
      );
    }
  } catch (_) {}
}

const HISTORY_HEADERS = [
  "លេខកូដតេស្ត",
  "លេខកូដគណនី",
  "កាលបរិច្ឆេទ",
  "កូដផ្នែក",
  "ឈ្មោះផ្នែក",
  "សំណួរសរុប",
  "ឆ្លើយត្រូវ",
  "ភាគរយ",
  "រយៈពេល (វិនាទី)",
  "ព័ត៌មានលម្អិត (JSON)"
];

const SESSION_HEADERS = [
  "Token",
  "លេខកូដគណនី",
  "កាលបរិច្ឆេទបង្កើត"
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("⚙️ គ្រប់គ្រងប្រព័ន្ធតេស្ត")
    .addItem("ធ្វើបច្ចុប្បន្នភាពតារាង និង Dropdown ជាខ្មែរ", "setupKhmerSheets")
    .addItem("👑 បង្កើត/កំណត់គណនីមេ (Admin: bunvanny)", "setupMasterAccount")
    .addToUi();
}

function setupMasterAccount() {
  const { users } = getOrCreateSheets();
  const rows = users.getDataRange().getValues();
  const now = new Date().toISOString();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][2]).trim().toLowerCase() === MASTER_USERNAME) {
      users.getRange(i + 1, 4, 1, 2).setValues([[MASTER_HASH, MASTER_SALT]]);
      users.getRange(i + 1, 7).setValue("សកម្ម");
      users.getRange(i + 1, 10, 1, 4).setValues([["បើក", "បើក", "បើក", "បើក"]]);
      users.getRange(i + 1, 14, 1, 3).setValues([["មិនកំណត់", "", "admin"]]);
      try {
        SpreadsheetApp.getUi().alert("បានអាប់ដេតគណនីមេ «" + MASTER_USERNAME + "» ទៅជា Admin (មិនកំណត់, បើកគ្រប់ផ្នែកទាំង ៤) និងកំណត់ពាក្យសម្ងាត់រួចរាល់!");
      } catch (_) {}
      return;
    }
  }
  const userId = "u_master_admin";
  users.appendRow([
    userId, MASTER_NAME, MASTER_USERNAME, MASTER_HASH, MASTER_SALT,
    "ទាំងអស់", "សកម្ម", now, now,
    "បើក", "បើក", "បើក", "បើក",
    "មិនកំណត់", "", "admin"
  ]);
  try {
    SpreadsheetApp.getUi().alert("បានបង្កើតគណនីមេ «" + MASTER_USERNAME + "» រួចរាល់! អាចចូលប្រើបានគ្រប់ផ្នែក និង Map ១០០% ទាំង ៨០ វគ្គ។");
  } catch (_) {}
}

function setupKhmerSheets() {
  getOrCreateSheets();
  SpreadsheetApp.getUi().alert("រួចរាល់! តារាង និង Dropdown «បើក / បិទ» ជាភាសាខ្មែរត្រូវបានកំណត់ដោយជោគជ័យ។");
}

function applyDropdowns(usersSheet) {
  const maxRows = Math.max(usersSheet.getMaxRows() - 1, 500);
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["សកម្ម", "ផ្អាក"], true)
    .setAllowInvalid(false)
    .build();
  const permRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["បើក", "បិទ"], true)
    .setAllowInvalid(false)
    .build();
  const durationRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(DURATION_LIST, true)
    .setAllowInvalid(false)
    .build();
  const roleRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["អ្នកប្រើ", "admin"], true)
    .setAllowInvalid(false)
    .build();

  usersSheet.getRange(2, 7, maxRows, 1).setDataValidation(statusRule);
  usersSheet.getRange(2, 10, maxRows, 4).setDataValidation(permRule);
  usersSheet.getRange(2, 14, maxRows, 1).setDataValidation(durationRule);
  usersSheet.getRange(2, 16, maxRows, 1).setDataValidation(roleRule);
  usersSheet.getRange(1, 1, 1, USER_HEADERS.length)
    .setFontWeight("bold")
    .setBackground("#4f46e5")
    .setFontColor("#ffffff")
    .setHorizontalAlignment("center");
  usersSheet.setFrozenRows(1);
}

function isEnabledCell(val) {
  const s = String(val === undefined || val === null ? "" : val).trim().toLowerCase();
  if (!s) return true; // លំនាំដើម = បើក
  if (s === "បិទ" || s === "off" || s === "no" || s === "false" || s === "0") return false;
  return true;
}

function isActiveStatus(val) {
  const s = String(val === undefined || val === null ? "" : val).trim().toLowerCase();
  if (!s) return true;
  return s === "សកម្ម" || s === "active";
}

function parseExpiry(val) {
  if (val === undefined || val === null || val === "") {
    return { expiresAt: "", isExpired: false, daysLeft: null };
  }
  let d = null;
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    d = new Date(val.getFullYear(), val.getMonth(), val.getDate(), 23, 59, 59, 999);
  } else {
    const s = String(val).trim();
    if (!s) return { expiresAt: "", isExpired: false, daysLeft: null };
    const m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) {
      d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999);
    } else {
      const parsed = new Date(s);
      if (!isNaN(parsed.getTime())) {
        d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59, 999);
      }
    }
  }
  if (!d) return { expiresAt: "", isExpired: false, daysLeft: null };
  const pad = (n) => String(n).padStart(2, "0");
  const isoDate = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / 86400000);
  return {
    expiresAt: isoDate,
    isExpired: diffMs < 0,
    daysLeft: daysLeft
  };
}

function rowToPerms(row) {
  const perms = [];
  if (isEnabledCell(row[9]))  perms.push("guide");
  if (isEnabledCell(row[10])) perms.push("lessons");
  if (isEnabledCell(row[11])) perms.push("tests");
  if (isEnabledCell(row[12])) perms.push("history");
  return perms;
}

function getSheetsFast() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const users = ss.getSheetByName(SHEET_USERS);
  const history = ss.getSheetByName(SHEET_HISTORY);
  const sessions = ss.getSheetByName(SHEET_SESSIONS);
  if (users && history && sessions) {
    return { users, history, sessions };
  }
  return getOrCreateSheets();
}

function getOrCreateSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Rename legacy English tabs automatically if present
  let users = ss.getSheetByName(SHEET_USERS) || ss.getSheetByName(OLD_USERS);
  if (users && users.getName() === OLD_USERS) users.setName(SHEET_USERS);
  if (!users) {
    users = ss.insertSheet(SHEET_USERS);
    users.appendRow(USER_HEADERS);
  } else {
    // Ensure Khmer headers & migrate old single-column permissions (if any)
    const oldJ = String(users.getRange(1, 10).getValue() || "").trim().toLowerCase();
    const lastRow = users.getLastRow();
    if (oldJ === "permissions" && lastRow >= 2) {
      const migRange = users.getRange(2, 7, lastRow - 1, 7);
      const migVals = migRange.getValues();
      for (let r = 0; r < migVals.length; r++) {
        const st = String(migVals[r][0] || "").toLowerCase();
        if (st === "active") migVals[r][0] = "សកម្ម";
        if (st === "disabled") migVals[r][0] = "ផ្អាក";
        const raw = String(migVals[r][3] || "").toLowerCase();
        const has = (k) => (!raw || raw.indexOf(k) !== -1) ? "បើក" : "បិទ";
        migVals[r][3] = has("guide");
        migVals[r][4] = has("lessons");
        migVals[r][5] = has("tests");
        migVals[r][6] = has("history");
      }
      migRange.setValues(migVals);
    }
    // Migrate old column N (ថ្ងៃផុតកំណត់) -> O (ថ្ងៃផុតកំណត់ ស្វ័យប្រវត្តិ)
    const oldN = String(users.getRange(1, 14).getValue() || "").trim();
    if (oldN.indexOf("ថ្ងៃផុតកំណត់") !== -1 && lastRow >= 2) {
      const oldDates = users.getRange(2, 14, lastRow - 1, 1).getValues();
      users.getRange(2, 15, lastRow - 1, 1).setValues(oldDates);
      users.getRange(2, 14, lastRow - 1, 1).setValue("មិនកំណត់");
    }
    users.getRange(1, 1, 1, USER_HEADERS.length).setValues([USER_HEADERS]);
    // Batch-fill defaults for any existing blank status/perm/duration/role cells (2 RPCs total)
    if (lastRow >= 2) {
      const allRange = users.getRange(2, 1, lastRow - 1, USER_HEADERS.length);
      const allVals = allRange.getValues();
      let dirty = false;
      for (let r = 0; r < allVals.length; r++) {
        const row = allVals[r];
        const st = String(row[6] || "").trim();
        if (st === "active" || st === "") { row[6] = "សកម្ម"; dirty = true; }
        else if (st === "disabled") { row[6] = "ផ្អាក"; dirty = true; }
        for (let c = 9; c <= 12; c++) {
          if (String(row[c] || "").trim() === "") { row[c] = "បើក"; dirty = true; }
        }
        if (String(row[13] || "").trim() === "") { row[13] = "មិនកំណត់"; dirty = true; }
        if (String(row[15] || "").trim() === "") { row[15] = "អ្នកប្រើ"; dirty = true; }
      }
      if (dirty) allRange.setValues(allVals);
    }
  }
  applyDropdowns(users);

  let history = ss.getSheetByName(SHEET_HISTORY) || ss.getSheetByName(OLD_HISTORY);
  if (history && history.getName() === OLD_HISTORY) history.setName(SHEET_HISTORY);
  if (!history) {
    history = ss.insertSheet(SHEET_HISTORY);
    history.appendRow(HISTORY_HEADERS);
  } else {
    history.getRange(1, 1, 1, HISTORY_HEADERS.length).setValues([HISTORY_HEADERS]);
  }
  history.setFrozenRows(1);
  history.getRange(1, 1, 1, HISTORY_HEADERS.length)
    .setFontWeight("bold")
    .setBackground("#0ea5e9")
    .setFontColor("#ffffff");

  let sessions = ss.getSheetByName(SHEET_SESSIONS) || ss.getSheetByName(OLD_SESSIONS);
  if (sessions && sessions.getName() === OLD_SESSIONS) sessions.setName(SHEET_SESSIONS);
  if (!sessions) {
    sessions = ss.insertSheet(SHEET_SESSIONS);
    sessions.appendRow(SESSION_HEADERS);
  } else {
    sessions.getRange(1, 1, 1, SESSION_HEADERS.length).setValues([SESSION_HEADERS]);
  }
  sessions.setFrozenRows(1);

  return { users, history, sessions };
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sha256Hex(text) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  return raw.map(b => ((b < 0 ? b + 256 : b).toString(16).padStart(2, "0"))).join("");
}

function newId(prefix) {
  return prefix + "_" + Date.now().toString(36) + "_" + Utilities.getUuid().slice(0, 8);
}

function createSession(sessionsSheet, userId, nowIso) {
  const token = Utilities.getUuid() + "-" + Utilities.getUuid().slice(0, 12);
  sessionsSheet.appendRow([token, userId, nowIso || new Date().toISOString()]);
  try {
    CacheService.getScriptCache().put("sess_" + token, String(userId), 300);
  } catch (_) {}
  return token;
}

function verifySession(sessionsSheet, token) {
  if (!token) return null;
  try {
    const cached = CacheService.getScriptCache().get("sess_" + token);
    if (cached) return String(cached);
  } catch (_) {}
  const lastS = sessionsSheet.getLastRow();
  if (lastS < 2) return null;
  const rows = sessionsSheet.getRange(2, 1, lastS - 1, 2).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    if (rows[i][0] === token) {
      const uid = String(rows[i][1]);
      try { CacheService.getScriptCache().put("sess_" + token, uid, 300); } catch (_) {}
      return uid;
    }
  }
  return null;
}

function doGet(e) {
  if (e && e.parameter && e.parameter.ping === "1") {
    return jsonOut({ ok: true, pong: true });
  }
  getSheetsFast();
  return jsonOut({ ok: true, service: "MCS-MoEYS Quiz API (Khmer Sheet)", time: new Date().toISOString() });
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (_) {
    return jsonOut({ ok: false, error: "Invalid JSON payload." });
  }
  const action = body.action || "";
  const needsLock = (action === "register" || action === "saveHistory" || action === "clearHistory" || action === "logout");
  const lock = needsLock ? LockService.getScriptLock() : null;
  if (lock) lock.waitLock(10000);
  try {
    const { users, history, sessions } = getSheetsFast();

    if (action === "register") {
      const name = String(body.name || "").trim();
      const username = String(body.username || "").trim().toLowerCase().replace(/\s+/g, "");
      const password = String(body.password || "");
      const target = String(body.target || "");

      if (!name || username.length < 3 || password.length < 4) {
        return jsonOut({ ok: false, error: "សូមបំពេញព័ត៌មានឱ្យបានគ្រប់គ្រាន់ (Username ≥ 3, Password ≥ 4)។" });
      }

      if (username === MASTER_USERNAME) {
        return jsonOut({ ok: false, error: "ឈ្មោះគណនីនេះត្រូវបានបម្រុងទុកសម្រាប់គណនីមេ។ សូមជ្រើសឈ្មោះផ្សេង។" });
      }
      // Fast duplicate check: read ONLY column C (Username) instead of all 16 columns
      const lastU = users.getLastRow();
      if (lastU >= 2) {
        const unames = users.getRange(2, 3, lastU - 1, 1).getValues();
        for (let i = 0; i < unames.length; i++) {
          if (String(unames[i][0]).trim().toLowerCase() === username) {
            return jsonOut({ ok: false, error: "ឈ្មោះគណនីនេះមានអ្នកប្រើរួចហើយ។ សូមជ្រើសឈ្មោះផ្សេង។" });
          }
        }
      }

      const userId = newId("u");
      const salt = Utilities.getUuid();
      const hash = sha256Hex(salt + "::" + password + "::mcs2026");
      const now = new Date().toISOString();

      const trialDate = calcExpiryFromDuration("២ ថ្ងៃ");
      const trialExp = parseExpiry(trialDate);
      const nextRow = Math.max(lastU + 1, 2);
      if (nextRow > users.getMaxRows()) {
        users.insertRowsAfter(users.getMaxRows(), 100);
      }
      users.getRange(nextRow, 1, 1, USER_HEADERS.length).setValues([[
        userId, name, username, hash, salt, target, "សកម្ម", now, now,
        "បើក", "បើក", "បើក", "បើក", "២ ថ្ងៃ", trialDate, "អ្នកប្រើ"
      ]]);
      const token = createSession(sessions, userId, now);

      return jsonOut({
        ok: true,
        token,
        user: {
          id: userId,
          name,
          username,
          target,
          isAdmin: false,
          permissions: ["guide", "lessons", "tests", "history"],
          expiresAt: trialExp.expiresAt,
          isExpired: trialExp.isExpired,
          daysLeft: trialExp.daysLeft
        }
      });
    }

    if (action === "login") {
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      let uRows = users.getDataRange().getValues();

      // Auto-provision master account on first login if not yet created in Sheet
      let foundMaster = false;
      for (let i = 1; i < uRows.length; i++) {
        if (String(uRows[i][2]).trim().toLowerCase() === username) {
          if (username === MASTER_USERNAME) foundMaster = true;
          break;
        }
      }
      if (username === MASTER_USERNAME && !foundMaster) {
        const checkMaster = sha256Hex(MASTER_SALT + "::" + password + "::mcs2026");
        if (checkMaster === MASTER_HASH) {
          const now = new Date().toISOString();
          users.appendRow([
            "u_master_admin", MASTER_NAME, MASTER_USERNAME, MASTER_HASH, MASTER_SALT,
            "ទាំងអស់", "សកម្ម", now, now,
            "បើក", "បើក", "បើក", "បើក",
            "មិនកំណត់", "", "admin"
          ]);
          uRows = users.getDataRange().getValues();
        }
      }

      for (let i = 1; i < uRows.length; i++) {
        if (String(uRows[i][2]).trim().toLowerCase() === username) {
          if (!isActiveStatus(uRows[i][6])) {
            return jsonOut({ ok: false, error: "គណនីនេះត្រូវបានផ្អាកបណ្ដោះអាសន្ន។ សូមទាក់ទងអ្នកគ្រប់គ្រង។" });
          }
          const salt = String(uRows[i][4]);
          const expected = String(uRows[i][3]);
          const actual = sha256Hex(salt + "::" + password + "::mcs2026");
          if (actual !== expected) {
            return jsonOut({ ok: false, error: "ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។" });
          }
          const userId = String(uRows[i][0]);
          const adminFlag = isAdminRole(uRows[i][15]);
          const perms = adminFlag ? ["guide", "lessons", "tests", "history"] : rowToPerms(uRows[i]);
          const exp = adminFlag ? { expiresAt: "", isExpired: false, daysLeft: null } : parseExpiry(uRows[i][14]);
          users.getRange(i + 1, 9).setValue(new Date().toISOString());
          const token = createSession(sessions, userId);
          return jsonOut({
            ok: true,
            token,
            user: {
              id: userId,
              name: String(uRows[i][1]),
              username: String(uRows[i][2]),
              target: String(uRows[i][5] || ""),
              isAdmin: adminFlag,
              permissions: perms,
              expiresAt: exp.expiresAt,
              isExpired: exp.isExpired,
              daysLeft: exp.daysLeft
            }
          });
        }
      }
      return jsonOut({ ok: false, error: "រកមិនឃើញឈ្មោះគណនីនេះទេ។" });
    }

    // Authenticated actions (strictly owner-only!)
    const ownerId = verifySession(sessions, body.token);
    if (!ownerId) {
      return jsonOut({ ok: false, error: "សម័យចូលគណនីផុតកំណត់ សូមចូលគណនីម្ដងទៀត។", authError: true });
    }

    let ownerRow = null;
    const uAll = users.getDataRange().getValues();
    for (let i = 1; i < uAll.length; i++) {
      if (String(uAll[i][0]) === ownerId) {
        ownerRow = uAll[i];
        break;
      }
    }
    if (!ownerRow || !isActiveStatus(ownerRow[6])) {
      return jsonOut({ ok: false, error: "គណនីនេះត្រូវបានផ្អាក ឬលុបចេញហើយ។", authError: true });
    }
    const ownerAdmin = isAdminRole(ownerRow[15]);
    const ownerPerms = ownerAdmin ? ["guide", "lessons", "tests", "history"] : rowToPerms(ownerRow);
    const ownerExp = ownerAdmin ? { expiresAt: "", isExpired: false, daysLeft: null } : parseExpiry(ownerRow[14]);

    if (action === "getMe") {
      return jsonOut({
        ok: true,
        user: {
          id: ownerId,
          name: String(ownerRow[1]),
          username: String(ownerRow[2]),
          target: String(ownerRow[5] || ""),
          isAdmin: ownerAdmin,
          permissions: ownerPerms,
          expiresAt: ownerExp.expiresAt,
          isExpired: ownerExp.isExpired,
          daysLeft: ownerExp.daysLeft
        }
      });
    }

    if (action === "getHistory") {
      if (ownerExp.isExpired) {
        return jsonOut({ ok: false, error: "គណនីរបស់អ្នកបានផុតកំណត់ប្រើប្រាស់ហើយ។ សូមទំនាក់ទំនងបន្តគណនី។", expired: true });
      }
      if (ownerPerms.indexOf("history") === -1 && ownerPerms.indexOf("tests") === -1) {
        return jsonOut({ ok: false, error: "គណនីរបស់អ្នកមិនមានសិទ្ធិមើលប្រវត្តិតេស្តទេ។", noPermission: true });
      }
      const hRows = history.getDataRange().getValues();
      const list = [];
      for (let i = hRows.length - 1; i >= 1; i--) {
        if (String(hRows[i][1]) === ownerId) {
          let details = [];
          try { details = JSON.parse(String(hRows[i][9] || "[]")); } catch (_) {}
          list.push({
            id: String(hRows[i][0]),
            date: String(hRows[i][2]),
            catId: String(hRows[i][3]),
            catName: String(hRows[i][4]),
            total: Number(hRows[i][5]),
            correct: Number(hRows[i][6]),
            pct: Number(hRows[i][7]),
            durationSec: Number(hRows[i][8]),
            details
          });
        }
      }
      return jsonOut({ ok: true, history: list });
    }

    if (action === "saveHistory") {
      if (ownerExp.isExpired) {
        return jsonOut({ ok: false, error: "គណនីរបស់អ្នកបានផុតកំណត់ប្រើប្រាស់ហើយ។ សូមទំនាក់ទំនងបន្តគណនី។", expired: true });
      }
      if (ownerPerms.indexOf("tests") === -1) {
        return jsonOut({ ok: false, error: "គណនីរបស់អ្នកមិនមានសិទ្ធិធ្វើតេស្តទេ។", noPermission: true });
      }
      const r = body.record || {};
      history.appendRow([
        String(r.id || newId("att")),
        ownerId,
        String(r.date || new Date().toISOString()),
        String(r.catId || ""),
        String(r.catName || ""),
        Number(r.total || 0),
        Number(r.correct || 0),
        Number(r.pct || 0),
        Number(r.durationSec || 0),
        JSON.stringify(r.details || [])
      ]);
      return jsonOut({ ok: true });
    }

    if (action === "clearHistory") {
      if (ownerExp.isExpired) {
        return jsonOut({ ok: false, error: "គណនីរបស់អ្នកបានផុតកំណត់ប្រើប្រាស់ហើយ។ សូមទំនាក់ទំនងបន្តគណនី។", expired: true });
      }
      if (ownerPerms.indexOf("history") === -1) {
        return jsonOut({ ok: false, error: "គណនីរបស់អ្នកមិនមានសិទ្ធិលុបប្រវត្តិតេស្តទេ។", noPermission: true });
      }
      const hRows = history.getDataRange().getValues();
      for (let i = hRows.length - 1; i >= 1; i--) {
        if (String(hRows[i][1]) === ownerId) {
          history.deleteRow(i + 1);
        }
      }
      return jsonOut({ ok: true });
    }

    if (action === "logout") {
      try { CacheService.getScriptCache().remove("sess_" + String(body.token)); } catch (_) {}
      const lastS = sessions.getLastRow();
      if (lastS >= 2) {
        const sRows = sessions.getRange(2, 1, lastS - 1, 1).getValues();
        for (let i = sRows.length - 1; i >= 0; i--) {
          if (String(sRows[i][0]) === String(body.token)) {
            sessions.deleteRow(i + 2);
          }
        }
      }
      return jsonOut({ ok: true });
    }

    return jsonOut({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err && err.message || err) });
  } finally {
    if (lock) lock.releaseLock();
  }
}
