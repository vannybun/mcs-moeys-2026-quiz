/**
 * MCS-MoEYS 2026 Quiz App — Google Sheet Backend (Google Apps Script)
 * ------------------------------------------------------------------
 * របៀបប្រើប្រាស់៖
 * 1. បង្កើត Google Sheet ថ្មីមួយ (ឧ. "MCS-MoEYS 2026 Users")
 * 2. ចុច Extensions -> Apps Script
 * 3. លុបកូដចាស់ចេញ រួច Paste កូដនេះទាំងមូល ចុច Save
 * 4. ចុច Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. ចម្លង Web app URL (https://script.google.com/macros/s/.../exec)
 *    យកទៅដាក់ក្នុងឯកសារ config.js -> API_URL
 */

const SHEET_USERS = "Users";
const SHEET_HISTORY = "History";
const SHEET_SESSIONS = "Sessions";

function getOrCreateSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let users = ss.getSheetByName(SHEET_USERS);
  if (!users) {
    users = ss.insertSheet(SHEET_USERS);
    users.appendRow(["userId", "name", "username", "passwordHash", "salt", "target", "status", "createdAt", "lastLoginAt"]);
    users.setFrozenRows(1);
    users.getRange("A1:I1").setFontWeight("bold").setBackground("#4f46e5").setFontColor("#ffffff");
  }

  let history = ss.getSheetByName(SHEET_HISTORY);
  if (!history) {
    history = ss.insertSheet(SHEET_HISTORY);
    history.appendRow(["attemptId", "userId", "date", "catId", "catName", "total", "correct", "pct", "durationSec", "detailsJson"]);
    history.setFrozenRows(1);
    history.getRange("A1:J1").setFontWeight("bold").setBackground("#0ea5e9").setFontColor("#ffffff");
  }

  let sessions = ss.getSheetByName(SHEET_SESSIONS);
  if (!sessions) {
    sessions = ss.insertSheet(SHEET_SESSIONS);
    sessions.appendRow(["token", "userId", "createdAt"]);
    sessions.setFrozenRows(1);
  }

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

function createSession(sessionsSheet, userId) {
  const token = Utilities.getUuid() + "-" + Utilities.getUuid().slice(0, 12);
  sessionsSheet.appendRow([token, userId, new Date().toISOString()]);
  return token;
}

function verifySession(sessionsSheet, token) {
  if (!token) return null;
  const rows = sessionsSheet.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) {
    if (rows[i][0] === token) return String(rows[i][1]);
  }
  return null;
}

function doGet() {
  getOrCreateSheets();
  return jsonOut({ ok: true, service: "MCS-MoEYS 2026 Quiz API", time: new Date().toISOString() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = body.action || "";
    const { users, history, sessions } = getOrCreateSheets();

    if (action === "register") {
      const name = String(body.name || "").trim();
      const username = String(body.username || "").trim().toLowerCase().replace(/\s+/g, "");
      const password = String(body.password || "");
      const target = String(body.target || "");

      if (!name || username.length < 3 || password.length < 4) {
        return jsonOut({ ok: false, error: "សូមបំពេញព័ត៌មានឱ្យបានគ្រប់គ្រាន់ (Username ≥ 3, Password ≥ 4)។" });
      }

      const uRows = users.getDataRange().getValues();
      for (let i = 1; i < uRows.length; i++) {
        if (String(uRows[i][2]).toLowerCase() === username) {
          return jsonOut({ ok: false, error: "ឈ្មោះគណនីនេះមានអ្នកប្រើរួចហើយ។ សូមជ្រើសឈ្មោះផ្សេង។" });
        }
      }

      const userId = newId("u");
      const salt = Utilities.getUuid();
      const hash = sha256Hex(salt + "::" + password + "::mcs2026");
      const now = new Date().toISOString();

      users.appendRow([userId, name, username, hash, salt, target, "active", now, now]);
      const token = createSession(sessions, userId);

      return jsonOut({
        ok: true,
        token,
        user: { id: userId, name, username, target }
      });
    }

    if (action === "login") {
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      const uRows = users.getDataRange().getValues();

      for (let i = 1; i < uRows.length; i++) {
        if (String(uRows[i][2]).toLowerCase() === username) {
          const status = String(uRows[i][6] || "active").toLowerCase();
          if (status !== "active") {
            return jsonOut({ ok: false, error: "គណនីនេះត្រូវបានផ្អាកបណ្ដោះអាសន្ន។ សូមទាក់ទងអ្នកគ្រប់គ្រង។" });
          }
          const salt = String(uRows[i][4]);
          const expected = String(uRows[i][3]);
          const actual = sha256Hex(salt + "::" + password + "::mcs2026");
          if (actual !== expected) {
            return jsonOut({ ok: false, error: "ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។" });
          }
          const userId = String(uRows[i][0]);
          users.getRange(i + 1, 9).setValue(new Date().toISOString());
          const token = createSession(sessions, userId);
          return jsonOut({
            ok: true,
            token,
            user: {
              id: userId,
              name: String(uRows[i][1]),
              username: String(uRows[i][2]),
              target: String(uRows[i][5] || "")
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

    if (action === "getHistory") {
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
      const hRows = history.getDataRange().getValues();
      for (let i = hRows.length - 1; i >= 1; i--) {
        if (String(hRows[i][1]) === ownerId) {
          history.deleteRow(i + 1);
        }
      }
      return jsonOut({ ok: true });
    }

    if (action === "logout") {
      const sRows = sessions.getDataRange().getValues();
      for (let i = sRows.length - 1; i >= 1; i--) {
        if (String(sRows[i][0]) === String(body.token)) {
          sessions.deleteRow(i + 1);
        }
      }
      return jsonOut({ ok: true });
    }

    return jsonOut({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
