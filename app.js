(() => {
  "use strict";

  const DATA = window.QUIZ_DATA;
  const API_URL = ((window.APP_CONFIG && window.APP_CONFIG.API_URL) || "").trim();
  const IS_CLOUD = API_URL.length > 0;
  const KEYS = {
    USERS: "mcs_quiz_users_v1",
    SESSION: "mcs_quiz_session_v1",
    THEME: "mcs_quiz_theme_v1",
    hist: (uid) => `mcs_quiz_hist_${uid}_v1`,
  };

  let _apiWarmDone = false;
  function warmApi() {
    if (!IS_CLOUD || _apiWarmDone) return;
    _apiWarmDone = true;
    try {
      fetch(`${API_URL}?ping=1`, { method: "GET", mode: "no-cors" }).catch(() => {});
    } catch (_) {}
  }

  async function apiPost(payload, timeoutMs = 25000) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined,
      });
      return await res.json();
    } finally {
      if (tid) clearTimeout(tid);
    }
  }
  const OPT_LETTERS = ["ក", "ខ", "គ", "ឃ"];

  const ICONS = {
    calc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    scale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18M3 7h18"/></svg>`,
    grad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    chevron: `<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  };

  // Curated structured lesson summaries extracted directly from 00A, 01, 03, 04
  const STRUCTURED_LESSONS = {
    law: [
      {
        num: "០១",
        title: "រដ្ឋធម្មនុញ្ញនៃព្រះរាជាណាចក្រកម្ពុជា (១៩៩៣)",
        sub: "កាលបរិច្ឆេទ និងមាត្រាគន្លឹះដែលចេញប្រឡងញឹកញាប់",
        items: [
          "ប្រកាសឱ្យប្រើថ្ងៃទី ២៤ កញ្ញា ១៩៩៣ (សភាធម្មនុញ្ញអនុម័តថ្ងៃ ២១ កញ្ញា ១៩៩៣)។",
          "មាត្រា ៤៖ បាវចនា «ជាតិ សាសនា ព្រះមហាក្សត្រ»។",
          "មាត្រា ៣១៖ ពលរដ្ឋខ្មែរមានភាពស្មើគ្នាចំពោះមុខច្បាប់ ឥតប្រកាន់ពូជសាសន៍ ភេទ ឬសាសនា។",
          "មាត្រា ៥១ ថ្មី៖ កម្ពុជាអនុវត្តប្រជាធិបតេយ្យសេរីពហុបក្ស និងបែងចែកអំណាច ៣ (នីតិប្បញ្ញត្តិ នីតិប្រតិបត្តិ តុលាការ)។",
          "ជំពូកទី ៦ (មាត្រា ៦៥–៦៨)៖ ការអប់រំ វប្បធម៌ និងសង្គមកិច្ច — រដ្ឋផ្តល់ការអប់រំបឋម និងមធ្យមដោយឥតគិតថ្លៃយ៉ាងតិច ៩ ឆ្នាំ។",
          "មាត្រា ៧៦៖ រដ្ឋសភាមានសមាជិកយ៉ាងតិច ១២០ រូប (អាណត្តិ ៥ ឆ្នាំ; នីតិកាលទី ៧ មាន ១២៥ រូប)។",
        ],
      },
      {
        num: "០២",
        title: "ច្បាប់ស្តីពីការអប់រំ ឆ្នាំ២០០៧ (នស/រកម/១២០៧/០៣២)",
        sub: "១១ ជំពូក ៥៥ មាត្រា — ប្រកាសថ្ងៃ ០៨ ធ្នូ ២០០៧",
        items: [
          "ប្រព័ន្ធអប់រំជាតិមាន ៣ ប្រភេទ៖ ផ្លូវការ (Formal), ក្រៅប្រព័ន្ធ (Non-formal) និងមិនផ្លូវការ (Informal)។",
          "ការអប់រំមូលដ្ឋាន (Basic Education) មាន ៩ ឆ្នាំ (ថ្នាក់ទី ១ ដល់ទី ៩)។",
          "មាត្រា ២០៖ ការបណ្តុះបណ្តាលគ្រូជាកាតព្វកិច្ចរបស់រដ្ឋ។",
          "មាត្រា ៣១៖ សិទ្ធិសិក្សាដោយឥតគិតថ្លៃយ៉ាងតិច ៩ ឆ្នាំនៅសាលារដ្ឋ។",
          "មាត្រា ៣៤៖ ហាមឃាត់ដាច់ខាតការឃោសនានយោបាយបក្សពួក ឬសាសនាក្នុងសាលារដ្ឋ។",
          "មាត្រា ៣៧៖ សិទ្ធិទទួលប្រាក់បៀវត្សសមរម្យរបស់គ្រូបង្រៀន។",
        ],
      },
      {
        num: "០៣",
        title: "សហលក្ខន្តិកៈមន្ត្រីរាជការស៊ីវិល (១៩៩៤) & ក្រមសីលធម៌គ្រូ (អនក្រ.១២៦)",
        sub: "សិទ្ធិ កាតព្វកិច្ច វិន័យ និងការឈប់សម្រាក",
        items: [
          "កម្មសិក្សាមន្ត្រីថ្មី៖ ១២ ខែ មុននឹងត្រូវតាំងស៊ប់ក្នុងក្របខ័ណ្ឌ។",
          "ឈប់សម្រាកប្រចាំឆ្នាំ៖ ១៨ ថ្ងៃ (មិនគិតសៅរ៍-អាទិត្យ និងបុណ្យជាតិ)។",
          "ឈប់សម្រាកលំហែមាតុភាព៖ ៩០ ថ្ងៃ ដោយមានបៀវត្សពេញលេញ។",
          "ទណ្ឌកម្មថ្នាក់ទី ១ (ស្រាល)៖ ស្តីបន្ទោស, ស្តីបន្ទោសកត់ក្នុងសំណុំលិខិត, ផ្លាស់ដោយបង្ខំ។",
          "ទណ្ឌកម្មថ្នាក់ទី ២ (ធ្ងន់)៖ លុបឈ្មោះពីតារាងដំឡើងថ្នាក់, បន្ថយថ្នាក់, ចូលនិវត្តន៍មុនកំណត់, បណ្តេញចេញ។",
          "អនុក្រឹត្យ ១២៦ (០៩ កញ្ញា ២០០៨ — ៦ ជំពូក ៣០ មាត្រា)៖ មាត្រា ១២ ហាមទណ្ឌកម្មផ្លូវកាយ/ចិត្ត, មាត្រា ១៣ ហាមប្រមូលប្រាក់ក្រៅផ្លូវការ, មាត្រា ២៧ ហាមបង្ខំសិស្សរៀនគួរ។",
        ],
      },
      {
        num: "០៤",
        title: "យុទ្ធសាស្ត្របញ្ចកោណ ដំណាក់កាលទី១ & ស្តង់ដាសាលារៀនគំរូ ទាំង ៥",
        sub: "គោលនយោបាយអប់រំ ២០២៣–២០២៧ និងចក្ខុវិស័យ ២០៥០",
        items: [
          "បាវចនា ៥៖ កំណើន, ការងារ, សមធម៌, ប្រសិទ្ធភាព និងចីរភាព។",
          "អាទិភាពគន្លឹះ ៥៖ មនុស្ស, ផ្លូវ, ទឹក, ភ្លើង និងបច្ចេកវិទ្យា។",
          "បញ្ចកោណទី ១ ផ្តោតលើ «ការអភិវឌ្ឍមូលធនមនុស្ស» ដើម្បីឈានទៅចក្ខុវិស័យកម្ពុជាឆ្នាំ ២០៥០ (ប្រទេសចំណូលខ្ពស់)។",
          "ស្តង់ដាសាលារៀនគំរូទាំង ៥ (សេចក្តីណែនាំលេខ ៥៩, ២០២៣)៖ (១) លទ្ធផលសិក្សារបស់សិស្ស, (២) ដំណើរការបង្រៀន និងរៀន, (៣) ការចូលរួមរបស់សហគមន៍/មាតាបិតា, (៤) ដំណើរការប្រតិបត្តិ និងរដ្ឋបាលសាលា, (៥) គណនេយ្យភាពរបស់សាលារៀន។",
        ],
      },
    ],
    pedagogy: [
      {
        num: "០១",
        title: "កិច្ចតែងការបង្រៀន ៥ ជំហានស្តង់ដា (MoEYS)",
        sub: "រចនាសម្ព័ន្ធមេរៀនបឋមសិក្សា",
        items: [
          "ជំហានទី ១ — លំនឹងថ្នាក់រៀន៖ ពិនិត្យអវត្តមាន អនាម័យ សណ្តាប់ធ្នាប់ និងទាក់ទាញចំណាប់អារម្មណ៍សិស្ស។",
          "ជំហានទី ២ — រំឭកមេរៀនចាស់ / ទំនាក់ទំនងមេរៀនថ្មី៖ សួរសំណួររំឭក ឬបង្កើតស្ថានភាពតភ្ជាប់មកមេរៀនថ្មី។",
          "ជំហានទី ៣ — មេរៀនថ្មី (បង្រៀនខ្លឹមសារ)៖ គ្រូដឹកនាំសកម្មភាព សិស្សសង្កេត ពិភាក្សា ធ្វើការជាក្រុម និងសង្ខេបបញ្ញត្តិ។",
          "ជំហានទី ៤ — ពង្រឹងពុទ្ធិ៖ អនុវត្តលំហាត់ សួរសំណួរផ្ទៀងផ្ទាត់ការយល់ដឹង និងកែកំហុសភ្លាមៗ។",
          "ជំហានទី ៥ — បណ្តាំផ្ញើ និងកិច្ចការផ្ទះ៖ សរុបចំណុចសំខាន់ ដាក់កិច្ចការផ្ទះ និងអប់រំសីលធម៌ខ្លី។",
        ],
      },
      {
        num: "០២",
        title: "កញ្ចប់អំណានដំបូង (EGR) និងគណិតវិទ្យាថ្នាក់ដំបូង (EGM)",
        sub: "សមាសភាគគន្លឹះសម្រាប់ថ្នាក់ទី ១–៣",
        items: [
          "សមាសភាគ ៥ នៃ EGR៖ (១) ការស្គាល់សូរសំឡេង, (២) ការស្គាល់តួអក្សរ និងប្រកប, (៣) ភាពស្ទាត់ក្នុងការអាន, (៤) វាក្យសព្ទ និង (៥) ការអានយល់ន័យ។",
          "គោលការណ៍ EGM៖ បង្រៀនពី «រូបី → រូបភាព → អរូបី» (CPA: Concrete – Pictorial – Abstract) ដោយប្រើសម្ភារៈឧបទេសជាក់ស្តែង។",
          "វាយតម្លៃដើម្បីកែលម្អ (Formative Assessment)៖ ពិនិត្យវឌ្ឍនភាពសិស្សជាប្រចាំ និងរៀបចំម៉ោងបំប៉នជួយសិស្សរៀនយឺត។",
        ],
      },
      {
        num: "០៣",
        title: "ទ្រឹស្តីចិត្តវិទ្យាអប់រំសំខាន់ៗ",
        sub: "Bloom, Vygotsky, Piaget, Gardner",
        items: [
          "Bloom's Taxonomy (៦ កម្រិត)៖ ចងចាំ → យល់ → អនុវត្ត → វិភាគ → វាយតម្លៃ → បង្កើតថ្មី។",
          "Vygotsky (ZPD & Scaffolding)៖ តំបន់អភិវឌ្ឍន៍ជិតបំផុត ដែលកុមារអាចរៀនបានល្អពេលមានគ្រូ ឬមិត្តជួយគាំទ្រ (Scaffolding)។",
          "Piaget (៤ ដំណាក់កាល)៖ កុមារបឋមសិក្សា (៧–១១ ឆ្នាំ) ស្ថិតក្នុងដំណាក់កាល «ប្រតិបត្តិការរូបី» (Concrete Operational)។",
          "Gardner (ពហុបញ្ញា)៖ ទទួលស្គាល់ថាសិស្សម្នាក់ៗមានចំណុចខ្លាំងខុសៗគ្នា (ភាសា, តក្កវិទ្យា, តន្ត្រី, ចលនា, រូបភាព, សង្គម, ធម្មជាតិ...)។",
        ],
      },
    ],
  };

  // App State
  const state = {
    view: "guide",
    lessonTab: "all",
    lessonSearch: "",
    historyFilter: "all",
    pendingCategory: null,
    user: null,
    quiz: null, // active quiz session
    timerId: null,
  };

  // ---------- Utility helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg, ms = 2600) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), ms);
  }

  // Deterministic SHA-256 fallback (for file:// non-secure contexts) + native WebCrypto when available
  async function hashPassword(password, salt) {
    const text = `${salt}::${password}::mcs2026`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      } catch (_) {}
    }
    // Lightweight fallback hash
    let h1 = 0xdeadbeef ^ text.length, h2 = 0x41c6ce57 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  function formatDateKh(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString("km-KH", { dateStyle: "medium", timeStyle: "short" });
    } catch (_) {
      return iso;
    }
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Convert math explanation string into clean visual step-by-step rows
  function renderMathSteps(text, title = "លំនាំធ្វើ និងពន្យល់ងាយយល់ (Step-by-Step)") {
    if (!text) return "";
    // Split smartly by ⇒ or ; or ។ (keeping meaningful segments)
    let rawParts = text
      .split(/\s*(?:⇒|;|\u17D4)\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (rawParts.length <= 1) {
      rawParts = text.split(/\s*(?:,|\s+រួច\s+)\s*/).map((s) => s.trim()).filter(Boolean);
    }
    const rows = rawParts.map((part, idx) => {
      const isLast = idx === rawParts.length - 1;
      return `
        <div class="step-row">
          <span class="step-pill ${isLast ? "final" : ""}">${isLast ? "លទ្ធផល" : `ជំហាន ${idx + 1}`}</span>
          <span>${esc(part)}</span>
        </div>
      `;
    }).join("");
    return `
      <div class="math-steps">
        <div class="math-steps-title">${ICONS.sparkles} <span>${esc(title)}</span></div>
        ${rows}
      </div>
    `;
  }

  // ---------- Storage & Private Account Management ----------
  function getUsers() {
    try { return JSON.parse(localStorage.getItem(KEYS.USERS) || "[]"); }
    catch (_) { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }
  function getSession() {
    try { return JSON.parse(localStorage.getItem(KEYS.SESSION) || "null"); }
    catch (_) { return null; }
  }
  const ALL_SECTIONS = ["guide", "lessons", "tests", "history"];
  const SECTION_LABELS = {
    guide: "១. ការណែនាំ",
    lessons: "២. ឯកសារសម្រាប់រៀន",
    tests: "៣. ប្រភេទតេស្ត",
    history: "៤. ប្រវត្តិតេស្ត",
    contact: "បន្តគណនី / ទំនាក់ទំនង",
  };

  function getUserPerms() {
    if (!state.user) return ALL_SECTIONS.slice();
    if (!Array.isArray(state.user.permissions)) return ALL_SECTIONS.slice();
    return state.user.permissions.filter((p) => ALL_SECTIONS.includes(p));
  }

  function isUserAdmin() {
    return !!(state.user && state.user.isAdmin);
  }

  function isUserExpired() {
    if (isUserAdmin()) return false;
    return !!(state.user && state.user.isExpired);
  }

  function hasPerm(section) {
    if (section === "contact") return true; // តែងតែអាចមើលទំព័រទំនាក់ទំនងបន្តគណនីបាន
    if (!state.user) return true;
    if (isUserAdmin()) return true;
    if (isUserExpired()) return false;
    const key = (section === "quiz" || section === "map") ? "tests" : section;
    return getUserPerms().includes(key);
  }

  function firstAllowedSection() {
    if (isUserExpired()) return "contact";
    const p = getUserPerms();
    return p.length ? p[0] : "contact";
  }

  function applyNavPermissions() {
    $$(".nav-btn, .mnav-btn").forEach((btn) => {
      const nav = btn.dataset.nav;
      btn.classList.toggle("hidden", !hasPerm(nav));
    });
  }

  function setSession(user, token = null) {
    if (user) {
      const perms = Array.isArray(user.permissions)
        ? user.permissions.filter((p) => ALL_SECTIONS.includes(p))
        : ALL_SECTIONS.slice();
      const sess = {
        id: user.id,
        name: user.name,
        username: user.username,
        target: user.target,
        isAdmin: Boolean(user.isAdmin),
        permissions: user.isAdmin ? ALL_SECTIONS.slice() : perms,
        expiresAt: user.isAdmin ? "" : (user.expiresAt || ""),
        isExpired: user.isAdmin ? false : !!user.isExpired,
        daysLeft: user.isAdmin ? null : (user.daysLeft !== undefined ? user.daysLeft : null),
        token: token || user.token || null,
      };
      localStorage.setItem(KEYS.SESSION, JSON.stringify(sess));
      state.user = sess;
    } else {
      localStorage.removeItem(KEYS.SESSION);
      state.user = null;
    }
    applyNavPermissions();
    renderAccountArea();
    if (typeof updateReminderIndicator === "function") updateReminderIndicator();
  }
  async function syncProfileAndHistoryFromCloud() {
    if (!IS_CLOUD || !state.user || !state.user.token) return;
    try {
      const me = await apiPost({ action: "getMe", token: state.user.token });
      if (me && me.authError) {
        setSession(null);
        showToast("សម័យចូលគណនីផុតកំណត់ សូមចូលគណនីម្ដងទៀត");
        navigate("guide");
        return;
      }
      if (me && me.ok && me.user) {
        setSession(me.user, state.user.token);
        if (!hasPerm(state.view)) {
          const fallback = firstAllowedSection();
          if (fallback) navigate(fallback);
          else renderNoPermission(state.view);
        } else {
          if (state.view === "guide") renderGuide();
          if (state.view === "lessons") renderLessons();
          if (state.view === "tests") renderTests();
        }
      }
      if (hasPerm("history") || hasPerm("tests")) {
        const res = await apiPost({ action: "getHistory", token: state.user.token });
        if (res.ok && Array.isArray(res.history)) {
          saveUserHistory(res.history);
          if (state.view === "history") renderHistory();
          if (state.view === "tests") renderTests();
        }
      }
    } catch (_) {}
  }
  function getUserHistory() {
    if (!state.user) return [];
    try { return JSON.parse(localStorage.getItem(KEYS.hist(state.user.id)) || "[]"); }
    catch (_) { return []; }
  }
  function saveUserHistory(list) {
    if (!state.user) return;
    localStorage.setItem(KEYS.hist(state.user.id), JSON.stringify(list));
  }

  function getCategoryPool(catId) {
    if (catId === "mixed") return DATA.questions;
    if (catId === "hard") return DATA.questions.filter((q) => q.hard);
    return DATA.questions.filter((q) => q.cat === catId);
  }

  function getCategoryMeta(catId) {
    if (catId === "mixed") {
      return {
        id: "mixed",
        name: "ប្រឡងសាកល្បងចម្រុះ (MCS 2026)",
        short: "ប្រឡងចម្រុះ",
        desc: "សំណួរចម្រុះគ្រប់មុខវិជ្ជា ដូចការប្រឡងជម្រុះដំណាក់កាលទី ១ ពិតប្រាកដ",
        color: "#4f46e5",
        icon: "layers",
      };
    }
    return DATA.categories.find((c) => c.id === catId) || { id: catId, name: catId, short: catId, color: "#64748b", icon: "book" };
  }

  let _cachedAdminHistory = null;

  function buildAdminSampleDetails(questions, maxItems = 50) {
    return questions.slice(0, maxItems).map((item) => ({
      id: item.id,
      cat: item.cat,
      q: item.q,
      opts: item.opts,
      ans: item.ans,
      chosen: item.ans,
      exp: item.exp,
      ok: true,
    }));
  }

  function getAdminHistory() {
    if (_cachedAdminHistory) return _cachedAdminHistory;
    const baseTime = Date.now();
    const records = [];
    let offsetMin = 0;

    const pushRec = (id, catId, catName, pool, durationSec, detailLimit = 50) => {
      records.push({
        id,
        date: new Date(baseTime - offsetMin * 60000).toISOString(),
        catId,
        catName,
        total: pool.length,
        correct: pool.length,
        pct: 100,
        durationSec,
        details: buildAdminSampleDetails(pool, detailLimit),
        isAdminPreset: true,
      });
      offsetMin += 15;
    };

    const mixedMeta = getCategoryMeta("mixed");
    pushRec("admin_mixed_full", "mixed", mixedMeta.short, DATA.questions, 2700, 50);

    DATA.categories.forEach((c) => {
      const pool = getCategoryPool(c.id);
      if (pool.length > 0) {
        pushRec(`admin_cat_${c.id}`, c.id, c.short, pool, Math.max(300, Math.round(pool.length * 1.5)), 50);
      }
    });

    const stages = getMapStages().slice().reverse();
    stages.forEach((st) => {
      pushRec(`admin_${st.id}`, st.id, `ផែនទី — ${st.name}`, st.questions, 900, 50);
    });

    _cachedAdminHistory = records;
    return records;
  }

  function computeUserStats() {
    const adminMode = isUserAdmin();
    const realHist = getUserHistory();
    const hist = adminMode ? getAdminHistory() : realHist;
    const totalAttempts = hist.length;
    const totalQuestions = adminMode
      ? DATA.questions.length
      : hist.reduce((s, a) => s + a.total, 0);
    const totalCorrect = adminMode
      ? DATA.questions.length
      : hist.reduce((s, a) => s + a.correct, 0);
    const avgPct = adminMode ? 100 : (totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0);

    const allCatIds = DATA.categories.map((c) => c.id);
    const byCat = {};
    allCatIds.forEach((cid) => {
      if (adminMode) {
        const poolLen = getCategoryPool(cid).length;
        byCat[cid] = { attempts: poolLen > 0 ? 1 : 0, best: 100, avg: 100, sumQ: poolLen, sumC: poolLen };
        return;
      }
      const catAttempts = hist.filter((a) => a.catId === cid);
      const best = catAttempts.length ? Math.max(...catAttempts.map((a) => a.pct)) : null;
      const sumQ = catAttempts.reduce((s, a) => s + a.total, 0);
      const sumC = catAttempts.reduce((s, a) => s + a.correct, 0);
      const avg = sumQ > 0 ? Math.round((sumC / sumQ) * 100) : null;
      byCat[cid] = { attempts: catAttempts.length, best, avg, sumQ, sumC };
    });
    if (adminMode) {
      byCat.mixed = {
        attempts: 1,
        best: 100,
        avg: 100,
        sumQ: DATA.questions.length,
        sumC: DATA.questions.length,
      };
    }

    const testedCount = adminMode
      ? allCatIds.length
      : allCatIds.filter((cid) => byCat[cid].attempts > 0).length;
    const masteredCount = adminMode
      ? allCatIds.length
      : allCatIds.filter((cid) => (byCat[cid].best ?? 0) >= 70).length;

    // Recommendations: untested first, then lowest avg
    const recs = adminMode
      ? []
      : allCatIds
          .map((cid) => ({ cat: getCategoryMeta(cid), st: byCat[cid] }))
          .filter((x) => x.st.attempts === 0 || (x.st.best ?? 0) < 80)
          .sort((a, b) => {
            if (a.st.attempts === 0 && b.st.attempts > 0) return -1;
            if (b.st.attempts === 0 && a.st.attempts > 0) return 1;
            return (a.st.avg ?? 0) - (b.st.avg ?? 0);
          });

    return { hist, realHist, adminMode, totalAttempts, totalQuestions, totalCorrect, avgPct, byCat, testedCount, masteredCount, recs };
  }

  // ---------- Theme ----------
  function initTheme() {
    const saved = localStorage.getItem(KEYS.THEME) || "light";
    document.documentElement.setAttribute("data-theme", saved);
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(KEYS.THEME, next);
    });
  }

  function renderNoPermission(view) {
    const allowed = firstAllowedSection();
    const targetEl = $(`#view-${view}`);
    if (!targetEl) return;
    if (isUserExpired()) {
      navigate("contact");
      return;
    }
    targetEl.innerHTML = `
      <div class="card lock-card">
        <div class="lock-icon" style="background:var(--danger-soft); color:var(--danger);">${ICONS.lock}</div>
        <h2>គណនីនេះមិនមានសិទ្ធិចូលប្រើផ្នែក «${esc(SECTION_LABELS[view] || view)}» ទេ</h2>
        <p class="muted" style="margin:0.6rem 0 1.4rem;">អ្នកគ្រប់គ្រងប្រព័ន្ធបានកំណត់ឱ្យគណនី @${esc(state.user ? state.user.username : "")} មិនអាចមើល ឬប្រើប្រាស់ផ្នែកនេះបានឡើយ។</p>
        ${allowed ? `<button class="btn btn-primary" id="goAllowedBtn">ទៅកាន់ផ្នែក «${esc(SECTION_LABELS[allowed])}» →</button>` : `<p class="badge badge-danger">គ្មានផ្នែកណាត្រូវបានបើកឱ្យគណនីនេះទេ</p>`}
      </div>
    `;
    const btn = $("#goAllowedBtn");
    if (btn) btn.addEventListener("click", () => navigate(allowed));
  }

  function buildPricingTableHtml() {
    return `
      <div class="card pricing-table-card">
        <div class="pricing-table-head">
          <div>
            <h3>តារាងតម្លៃ និងអត្ថប្រយោជន៍កញ្ចប់សិក្សា</h3>
            <p>ជ្រើសរើសកញ្ចប់ដែលស័ក្ដិសមសម្រាប់ការត្រៀមប្រឡងគ្រូបឋមសិក្សារបស់អ្នក</p>
          </div>
          <span class="badge badge-success">សាកល្បងឥតគិតថ្លៃ ២ ថ្ងៃដំបូង</span>
        </div>
        <div class="table-wrap">
          <table class="pricing-table">
            <thead>
              <tr>
                <th>មុខងារ & អត្ថប្រយោជន៍</th>
                <th>
                  <div class="pt-plan-name">កញ្ចប់សាកល្បង</div>
                  <div class="pt-price">$1</div>
                  <div class="pt-period">២ ខែ (៦០ ថ្ងៃ)</div>
                </th>
                <th>
                  <div class="pt-plan-name">កញ្ចប់សន្សំ</div>
                  <div class="pt-price">$2</div>
                  <div class="pt-period">៥ ខែ (១៥០ ថ្ងៃ)</div>
                </th>
                <th>
                  <div class="pt-plan-name">កញ្ចប់ស្តង់ដា</div>
                  <div class="pt-price">$5</div>
                  <div class="pt-period">១ ឆ្នាំ (៣៦៥ ថ្ងៃ)</div>
                </th>
                <th class="col-featured">
                  <span class="pt-best">⭐ ពេញនិយមបំផុត</span>
                  <div class="pt-plan-name" style="color:var(--primary);">កញ្ចប់ VIP Lifetime</div>
                  <div class="pt-price">$10</div>
                  <div class="pt-period">រៀនបានឥតកំណត់</div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>រយៈពេលប្រើប្រាស់</td>
                <td><strong>២ ខែ</strong></td>
                <td><strong>៥ ខែ</strong></td>
                <td><strong>១ ឆ្នាំ</strong></td>
                <td class="col-featured"><strong style="color:var(--primary);">ឥតកំណត់</strong></td>
              </tr>
              <tr>
                <td>ឃ្លាំងសំណួរ QCM ពិត ${DATA.questions.length.toLocaleString()}+</td>
                <td><span class="pt-yes">✓</span></td>
                <td><span class="pt-yes">✓</span></td>
                <td><span class="pt-yes">✓</span></td>
                <td class="col-featured"><span class="pt-yes">✓</span></td>
              </tr>
              <tr>
                <td>សេចក្ដីពន្យល់ & លំនាំធ្វើគណិតវិទ្យា</td>
                <td><span class="pt-yes">✓</span></td>
                <td><span class="pt-yes">✓</span></td>
                <td><span class="pt-yes">✓</span></td>
                <td class="col-featured"><span class="pt-yes">✓</span></td>
              </tr>
              <tr>
                <td>ប្រវត្តិតេស្តឯកជនផ្ទាល់ខ្លួន</td>
                <td><span class="pt-yes">✓</span></td>
                <td><span class="pt-yes">✓</span></td>
                <td><span class="pt-yes">✓</span></td>
                <td class="col-featured"><span class="pt-yes">✓</span></td>
              </tr>
              <tr>
                <td>ទទួលសំណួរថ្មីៗរាល់ពេល Update</td>
                <td><span class="pt-no">—</span></td>
                <td><span class="pt-no">—</span></td>
                <td><span class="pt-no">—</span></td>
                <td class="col-featured"><span class="pt-yes">✓</span></td>
              </tr>
              <tr>
                <td></td>
                <td><a href="https://t.me/bunvanny?text=សួស្តី! ខ្ញុំចង់បន្តគណនីកញ្ចប់ $1 (២ ខែ)" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">ជ្រើស $1</a></td>
                <td><a href="https://t.me/bunvanny?text=សួស្តី! ខ្ញុំចង់បន្តគណនីកញ្ចប់ $2 (៥ ខែ)" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">ជ្រើស $2</a></td>
                <td><a href="https://t.me/bunvanny?text=សួស្តី! ខ្ញុំចង់បន្តគណនីកញ្ចប់ $5 (១ ឆ្នាំ)" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">ជ្រើស $5</a></td>
                <td class="col-featured"><a href="https://t.me/bunvanny?text=សួស្តី! ខ្ញុំចង់បន្តគណនីកញ្ចប់ $10 (ឥតកំណត់)" target="_blank" rel="noopener" class="btn btn-primary btn-sm">ជ្រើស $10 →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ---------- 5. VIEW: CONTACT & RENEW ACCOUNT ----------
  function renderContact() {
    const u = state.user;
    let statusHtml = "";
    if (u) {
      if (u.isExpired) {
        statusHtml = `
          <div class="expiry-banner expired">
            <div>
              <strong>⚠ គណនី @${esc(u.username)} បានផុតកំណត់ប្រើប្រាស់ហើយ</strong>
              <div style="font-size:0.84rem; opacity:0.9;">ថ្ងៃផុតកំណត់៖ <strong>${esc(u.expiresAt)}</strong> — សូមទូទាត់ KHQR និងផ្ញើវិក្កយបត្រតាម Telegram ដើម្បីបន្តសុពលភាព។</div>
            </div>
            <span class="badge badge-danger">ផុតកំណត់</span>
          </div>
        `;
      } else if (u.expiresAt) {
        const soon = u.daysLeft !== null && u.daysLeft <= 7;
        statusHtml = `
          <div class="expiry-banner ${soon ? "warn" : ""}" style="${!soon ? "background:var(--success-soft); border:1px solid rgba(16,185,129,0.3); color:#047857;" : ""}">
            <div>
              <strong>✓ គណនី @${esc(u.username)} កំពុងសកម្ម</strong>
              <div style="font-size:0.84rem;">ថ្ងៃផុតកំណត់៖ <strong>${esc(u.expiresAt)}</strong> (នៅសល់ <strong>${Math.max(0, u.daysLeft || 0)} ថ្ងៃ</strong>)</div>
            </div>
            <span class="badge ${soon ? "badge-warning" : "badge-success"}">${soon ? "ជិតផុតកំណត់" : "សកម្ម"}</span>
          </div>
        `;
      } else {
        statusHtml = `
          <div class="expiry-banner" style="background:var(--primary-soft); border:1px solid rgba(79,70,229,0.25); color:var(--primary);">
            <div>
              <strong>✓ គណនី @${esc(u.username)} កំពុងសកម្ម</strong>
              <div style="font-size:0.84rem;">រយៈពេលប្រើប្រាស់៖ <strong>គ្មានកំណត់</strong></div>
            </div>
            <span class="badge badge-primary">សកម្ម</span>
          </div>
        `;
      }
    }

    $("#view-contact").innerHTML = `
      <div class="section-head">
        <div>
          <h2>ទំនាក់ទំនង និងបន្តសុពលភាពគណនី</h2>
          <p>ស្កេន KHQR អេស៊ីលីដា រួចផ្ញើវិក្កយបត្រមកអ្នកគ្រប់គ្រង ដើម្បីបើក ឬបន្តរយៈពេលប្រើប្រាស់</p>
        </div>
      </div>

      ${statusHtml}

      ${buildPricingTableHtml()}

      <div class="contact-grid">
        <div>
          <div class="card" style="margin-bottom:1.15rem;">
            <h3 style="margin-bottom:0.85rem;">ព័ត៌មានទំនាក់ទំនងផ្ទាល់</h3>

            <div class="contact-item">
              <div class="contact-item-left">
                <div class="contact-icon" style="background:#0088cc;">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 0 0-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>
                </div>
                <div>
                  <div style="font-weight:700; font-size:0.95rem;">Telegram</div>
                  <div style="font-size:0.86rem; color:var(--text-muted);">@bunvanny</div>
                </div>
              </div>
              <a href="https://t.me/bunvanny" target="_blank" rel="noopener" class="btn btn-primary btn-sm">ផ្ញើសារ Telegram →</a>
            </div>

            <div class="contact-item">
              <div class="contact-item-left">
                <div class="contact-icon" style="background:#10b981;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </div>
                <div>
                  <div style="font-weight:700; font-size:0.95rem;">Smart</div>
                  <div style="font-size:0.88rem; color:var(--text-muted);">096 794 3637</div>
                </div>
              </div>
              <a href="tel:0967943637" class="btn btn-secondary btn-sm">ហៅទូរស័ព្ទ</a>
            </div>

            <div class="contact-item" style="margin-bottom:0;">
              <div class="contact-item-left">
                <div class="contact-icon" style="background:#f59e0b;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </div>
                <div>
                  <div style="font-weight:700; font-size:0.95rem;">Metfone</div>
                  <div style="font-size:0.88rem; color:var(--text-muted);">088 255 2776</div>
                </div>
              </div>
              <a href="tel:0882552776" class="btn btn-secondary btn-sm">ហៅទូរស័ព្ទ</a>
            </div>
          </div>

          <div class="card">
            <h3 style="margin-bottom:0.75rem;">របៀបបន្តសុពលភាពគណនី (៣ ជំហាន)</h3>
            <ol style="padding-left:1.3rem; color:var(--text-soft); font-size:0.9rem; line-height:1.85;">
              <li>ស្កេនកូដ <strong>ACLEDA KHQR</strong> ឈ្មោះ <strong>ប៊ុន វណ្ណនី</strong> (គណនីរៀល ឬដុល្លារ)។</li>
              <li>ផ្ញើរូបវិក្កយបត្របង់ប្រាក់ + <strong>ឈ្មោះគណនី (Username)</strong> របស់អ្នកមក Telegram <strong>@bunvanny</strong> ឬទូរស័ព្ទ <strong>096 794 3637 / 088 255 2776</strong>។</li>
              <li>ក្រោយអ្នកគ្រប់គ្រងបន្តថ្ងៃផុតកំណត់រួច សូម <strong>Refresh</strong> គេហទំព័រ ដើម្បីចូលប្រើប្រាស់ភ្លាម!</li>
            </ol>
          </div>
        </div>

        <div class="khqr-card">
          <div class="badge badge-danger" style="margin-bottom:0.4rem;">ACLEDA KHQR • ផ្លូវការ</div>
          <h3 style="margin-bottom:0.15rem;">ប៊ុន វណ្ណនី</h3>
          <p class="muted" style="font-size:0.82rem;">ស្កេនទូទាត់ជាមួយគ្រប់កម្មវិធីធនាគារដែលគាំទ្រ KHQR</p>
          <img src="assets/khqr.jpg" alt="ACLEDA KHQR ប៊ុន វណ្ណនី" class="khqr-img" />
          <a href="assets/khqr.jpg" download="ACLEDA-KHQR-Bun-Vanny.jpg" class="btn btn-secondary btn-sm btn-block">ទាញយករូប KHQR</a>
        </div>
      </div>
    `;
  }

  function formatDaysLeftText(user) {
    if (!user) return "";
    if (user.isExpired) return "ផុតកំណត់";
    if (!user.expiresAt || user.daysLeft === null || user.daysLeft === undefined) return "មិនកំណត់";
    const d = Math.max(0, Number(user.daysLeft));
    return `នៅសល់ ${d} ថ្ងៃ`;
  }

  function daysPillClass(user) {
    if (!user) return "ok";
    if (user.isExpired) return "expired";
    if (user.daysLeft !== null && user.daysLeft !== undefined && user.daysLeft <= 3) return "warn";
    return "ok";
  }

  function renderGlobalDaysBar() {
    let bar = $("#globalDaysBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "globalDaysBar";
      const main = document.querySelector("main.container");
      if (main) main.prepend(bar);
    }
    if (!state.user || state.view === "contact" || state.view === "quiz") {
      bar.innerHTML = "";
      return;
    }
    const u = state.user;
    if (u.isExpired) {
      bar.innerHTML = `
        <div class="expiry-banner expired">
          <div><strong>⚠ គណនី @${esc(u.username)} ផុតកំណត់ប្រើប្រាស់ហើយ</strong> (${esc(u.expiresAt)})</div>
          <button class="btn btn-primary btn-sm" id="barRenewBtn">បន្តគណនីឥឡូវ →</button>
        </div>`;
    } else if (u.expiresAt && u.daysLeft !== null && u.daysLeft !== undefined) {
      const cls = u.daysLeft <= 3 ? "warn" : "ok";
      bar.innerHTML = `
        <div class="expiry-banner ${cls}">
          <div>${u.daysLeft <= 3 ? "⏳" : "✓"} រយៈពេលប្រើប្រាស់គណនី <strong>@${esc(u.username)}</strong>៖ <strong>នៅសល់ ${Math.max(0, u.daysLeft)} ថ្ងៃ</strong> (ផុតកំណត់៖ ${esc(u.expiresAt)})</div>
          <button class="btn btn-secondary btn-sm" id="barRenewBtn">បន្តគណនី</button>
        </div>`;
    } else {
      bar.innerHTML = `
        <div class="expiry-banner ok">
          <div>✓ រយៈពេលប្រើប្រាស់គណនី <strong>@${esc(u.username)}</strong>៖ <strong>មិនកំណត់</strong></div>
          <span class="badge badge-success">សកម្ម</span>
        </div>`;
    }
    const rb = $("#barRenewBtn");
    if (rb) rb.addEventListener("click", () => navigate("contact"));
  }

  // ---------- DETERMINISTIC 42-STAGE MIXED MAP (50 Q per stage = all 2,100 Q) ----------
  const MAP_STAGE_SIZE = 50;
  const MAP_PASS_PCT = 60;
  let _cachedMapStages = null;

  function seededShuffle(arr, seed) {
    const a = arr.slice();
    let s = seed >>> 0;
    const rand = () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getMapStages() {
    if (_cachedMapStages) return _cachedMapStages;
    const mixed = seededShuffle(DATA.questions, 2026042);
    const stages = [];
    for (let i = 0; i < mixed.length; i += MAP_STAGE_SIZE) {
      const num = stages.length + 1;
      const chunk = mixed.slice(i, i + MAP_STAGE_SIZE);
      stages.push({
        num,
        id: `map_stage_${num}`,
        name: `វគ្គទី ${num}`,
        rangeLabel: `សំណួរ ${i + 1}–${i + chunk.length}`,
        questions: chunk,
      });
    }
    _cachedMapStages = stages;
    return stages;
  }

  function getStageProgress(hist) {
    const stages = getMapStages();
    const adminMode = isUserAdmin();
    let clearedCount = 0;
    let totalStars = 0;
    const map = {};
    let highestUnlocked = 1;

    stages.forEach((st) => {
      if (adminMode) {
        clearedCount++;
        totalStars += 3;
        highestUnlocked = stages.length;
        map[st.num] = { attempts: 1, best: 100, cleared: true, stars: 3 };
        return;
      }
      const attempts = hist.filter((h) => h.catId === st.id);
      const best = attempts.length ? Math.max(...attempts.map((a) => a.pct)) : null;
      const cleared = best !== null && best >= MAP_PASS_PCT;
      const stars = best === null ? 0 : best >= 90 ? 3 : best >= 75 ? 2 : best >= MAP_PASS_PCT ? 1 : 0;
      if (cleared) {
        clearedCount++;
        totalStars += stars;
        highestUnlocked = Math.max(highestUnlocked, st.num + 1);
      }
      map[st.num] = { attempts: attempts.length, best, cleared, stars };
    });

    return { stages, map, clearedCount, totalStars, highestUnlocked: Math.min(highestUnlocked, stages.length) };
  }

  function renderMap() {
    const hist = state.user ? getUserHistory() : [];
    const prog = getStageProgress(hist);
    const totalStages = prog.stages.length;
    const pctDone = Math.round((prog.clearedCount / totalStages) * 100);
    const maxStars = totalStages * 3;

    $("#view-map").innerHTML = `
      <div class="quiz-topbar" style="position:static; background:transparent; border:none; padding:0; margin-bottom:0.85rem;">
        <button class="btn btn-secondary btn-sm" id="mapBackBtn">← ត្រឡប់ទៅប្រភេទតេស្ត</button>
        <span class="badge badge-primary">លក្ខខណ្ឌឆ្លងវគ្គ៖ ≥ ${MAP_PASS_PCT}%</span>
      </div>

      <div class="map-hero">
        <h2>🗺️ តេស្តតាមលំដាប់លំដោយ (ពីដើមដល់ចប់) ${isUserAdmin() ? `<span class="badge" style="background:rgba(251,191,36,0.22); color:#fde68a; vertical-align:middle; margin-left:0.35rem;">👑 Admin 100%</span>` : ""}</h2>
        <p>បែងចែកជា <strong>${totalStages} វគ្គ</strong> (១ វគ្គ = <strong>${MAP_STAGE_SIZE} សំណួរចម្រុះ</strong> គ្រប់មុខវិជ្ជា) គ្របដណ្តប់សំណួរទាំងអស់ <strong>${DATA.questions.length.toLocaleString()} សំណួរ</strong>។ ឆ្លងវគ្គនីមួយៗបាន ≥ ${MAP_PASS_PCT}% ដើម្បីដោះសោវគ្គបន្ទាប់!</p>
        <div class="map-stats-row">
          <span class="map-stat-chip">✓ ឆ្លងបាន៖ ${prog.clearedCount} / ${totalStages} វគ្គ</span>
          <span class="map-stat-chip">⭐ ផ្កាយ៖ ${prog.totalStars} / ${maxStars}</span>
          <span class="map-stat-chip">🔓 កំពុងបើកដល់៖ វគ្គទី ${prog.highestUnlocked}</span>
        </div>
        <div class="progress-bar" style="background:rgba(255,255,255,0.2);">
          <div class="progress-fill" style="width:${pctDone}%; background:#34d399;"></div>
        </div>
      </div>

      <div class="map-grid">
        ${prog.stages.map((st) => {
          const ps = prog.map[st.num];
          const unlocked = st.num <= prog.highestUnlocked || ps.attempts > 0;
          let cls = "stage-node ";
          let badgeText = String(st.num);
          let starsHtml = "";
          let subText = st.rangeLabel;

          if (ps.cleared) {
            cls += "cleared";
            badgeText = "✓";
            starsHtml = "⭐".repeat(ps.stars);
            subText = `ខ្ពស់បំផុត ${ps.best}%`;
          } else if (unlocked) {
            cls += "current";
            starsHtml = ps.best !== null ? `ធ្លាក់ ${ps.best}%` : "ចុចចាប់ផ្ដើម";
          } else {
            cls += "locked";
            badgeText = "🔒";
            starsHtml = "ជាប់សោ";
          }

          return `
            <button type="button" class="${cls}" data-stage-num="${st.num}" ${!unlocked ? "disabled" : ""}>
              <div class="stage-badge-num">${badgeText}</div>
              <div class="stage-title">${esc(st.name)}</div>
              <div class="stage-sub">${esc(subText)}</div>
              <div class="stage-stars">${starsHtml}</div>
            </button>
          `;
        }).join("")}
      </div>
    `;

    $("#mapBackBtn").addEventListener("click", () => navigate("tests"));
    $$("[data-stage-num]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.user) {
          state.pendingCategory = "map_open";
          openAuthModal("register", "សូមចូលគណនី ឬបង្កើតគណនីថ្មី ដើម្បីចាប់ផ្ដើមផែនទីវគ្គ និងរក្សាទុកវឌ្ឍនភាពផ្ទាល់ខ្លួន!");
          return;
        }
        const num = Number(btn.dataset.stageNum);
        const st = getMapStages().find((x) => x.num === num);
        if (!st) return;
        startStageQuiz(st);
      });
    });
  }

  function startStageQuiz(stage) {
    state.quiz = {
      catId: stage.id,
      stageNum: stage.num,
      meta: {
        id: stage.id,
        name: `ផែនទី — ${stage.name}`,
        short: `ផែនទី ${stage.name}`,
        color: "#4f46e5",
      },
      questions: stage.questions.slice(),
      index: 0,
      answers: {},
      startedAt: Date.now(),
      remainingSec: null,
      finished: false,
    };
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    navigate("quiz");
    renderQuizQuestion();
  }

  // ---------- Navigation ----------
  function navigate(view) {
    if (view !== "quiz" && state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.view = view;
    $$(".view").forEach((v) => v.classList.remove("active"));
    $(`#view-${view}`).classList.add("active");

    const navTarget = (view === "quiz" || view === "map") ? "tests" : view;
    applyNavPermissions();
    $$(".nav-btn, .mnav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === navTarget);
    });

    renderGlobalDaysBar();

    if (view === "contact") {
      renderContact();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (state.user && !hasPerm(view)) {
      renderNoPermission(view);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (view === "guide") renderGuide();
    if (view === "lessons") renderLessons();
    if (view === "tests") renderTests();
    if (view === "map") renderMap();
    if (view === "history") renderHistory();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- Account Area & Modal ----------
  function renderAccountArea() {
    const area = $("#accountArea");
    if (!state.user) {
      area.innerHTML = `<button class="btn btn-primary btn-sm" id="openAuthBtn">${ICONS.lock}<span>ចូលគណនី</span></button>`;
      $("#openAuthBtn").addEventListener("click", () => openAuthModal("login"));
      return;
    }
    const initial = (state.user.name || state.user.username || "U").trim().charAt(0).toUpperCase();
    const dText = isUserAdmin() ? "👑 Admin" : formatDaysLeftText(state.user);
    const dCls = isUserAdmin() ? "ok" : daysPillClass(state.user);
    area.innerHTML = `
      <div class="user-chip-wrap">
        <button class="user-chip" id="userChipBtn">
          <span class="avatar">${esc(initial)}</span>
          <span class="user-name">${esc(state.user.name)}</span>
          <span class="days-pill ${dCls}">${esc(dText)}</span>
        </button>
        <div class="user-menu hidden" id="userMenu">
          <div class="user-menu-head">
            <div class="user-menu-name">${esc(state.user.name)}</div>
            <div class="user-menu-sub">@${esc(state.user.username)} • <strong>${isUserAdmin() ? "👑 គណនីមេ (មិនកំណត់)" : esc(dText)}</strong></div>
          </div>
          ${hasPerm("history") ? `<button class="menu-item" id="menuGoHistory">${ICONS.check}<span>ប្រវត្តិតេស្តរបស់ខ្ញុំ</span></button>` : ""}
          <button class="menu-item" id="menuGoContact">${ICONS.clock}<span>បន្តសុពលភាពគណនី</span></button>
          <button class="menu-item danger" id="menuLogout">${ICONS.logout}<span>ចាកចេញពីគណនី</span></button>
        </div>
      </div>
    `;
    $("#userChipBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("#userMenu").classList.toggle("hidden");
    });
    const mgh = $("#menuGoHistory");
    if (mgh) mgh.addEventListener("click", () => {
      $("#userMenu").classList.add("hidden");
      navigate("history");
    });
    $("#menuGoContact").addEventListener("click", () => {
      $("#userMenu").classList.add("hidden");
      navigate("contact");
    });
    $("#menuLogout").addEventListener("click", async () => {
      if (IS_CLOUD && state.user && state.user.token) {
        try { await apiPost({ action: "logout", token: state.user.token }); } catch (_) {}
      }
      setSession(null);
      state.quiz = null;
      showToast("បានចាកចេញពីគណនីដោយសុវត្ថិភាព");
      navigate(state.view === "quiz" ? "guide" : state.view);
    });
  }

  function openAuthModal(defaultTab = "login", subtitle = null) {
    $("#authModal").classList.remove("hidden");
    if (subtitle) $("#authModalSub").textContent = subtitle;
    switchAuthTab(defaultTab);
    $("#loginError").classList.add("hidden");
    $("#regError").classList.add("hidden");
    warmApi();
  }
  function closeAuthModal() {
    $("#authModal").classList.add("hidden");
    state.pendingCategory = null;
  }
  function switchAuthTab(tab) {
    $$(".auth-tab").forEach((t) => t.classList.toggle("active", t.dataset.authTab === tab));
    $("#loginForm").classList.toggle("hidden", tab !== "login");
    $("#registerForm").classList.toggle("hidden", tab !== "register");
    $("#authModalTitle").textContent = tab === "login" ? "ចូលប្រើប្រាស់គណនី" : "បង្កើតគណនីផ្ទាល់ខ្លួនថ្មី";
  }

  function initAuthEvents() {
    $("#authModalClose").addEventListener("click", closeAuthModal);
    $("#authModal").addEventListener("click", (e) => {
      if (e.target.id === "authModal") closeAuthModal();
    });
    $$(".auth-tab").forEach((t) => t.addEventListener("click", () => switchAuthTab(t.dataset.authTab)));

    document.addEventListener("click", () => {
      const m = $("#userMenu");
      if (m) m.classList.add("hidden");
    });

    $("#loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = $("#loginUsername").value.trim().toLowerCase();
      const password = $("#loginPassword").value;
      const err = $("#loginError");
      const btn = e.target.querySelector("button[type='submit']");

      if (IS_CLOUD) {
        const origText = btn.textContent;
        btn.disabled = true;
        btn.textContent = "កំពុងចូលគណនី...";
        err.classList.add("hidden");
        try {
          const res = await apiPost({ action: "login", username, password });
          if (!res.ok) {
            err.textContent = res.error || "ចូលគណនីមិនបានជោគជ័យទេ។";
            err.classList.remove("hidden");
            return;
          }
          setSession(res.user, res.token);
          const pending = state.pendingCategory;
          closeAuthModal();
          e.target.reset();
          showToast(`សូមស្វាគមន៍ ${res.user.name}!`);
          if (pending === "map_open" && hasPerm("tests")) navigate("map");
          else if (pending && hasPerm("tests")) openQuizSetup(pending);
          else {
            const nextView = hasPerm(state.view) ? state.view : (firstAllowedSection() || "guide");
            navigate(nextView);
          }
          syncProfileAndHistoryFromCloud();
        } catch (ex) {
          err.textContent = ex && ex.name === "AbortError"
            ? "ការភ្ជាប់ប្រើពេលយូរពេក។ សូមព្យាយាមម្ដងទៀត។"
            : "មិនអាចភ្ជាប់ទៅ Google Sheet API បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ឬ API_URL។";
          err.classList.remove("hidden");
        } finally {
          btn.disabled = false;
          btn.textContent = origText;
        }
        return;
      }

      const users = getUsers();
      const user = users.find((u) => u.username === username);
      if (!user) {
        err.textContent = "រកមិនឃើញឈ្មោះគណនីនេះទេ។ សូមពិនិត្យឡើងវិញ ឬបង្កើតគណនីថ្មី។";
        err.classList.remove("hidden");
        return;
      }
      const hashed = await hashPassword(password, user.salt);
      if (hashed !== user.hash) {
        err.textContent = "ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។ សូមព្យាយាមម្ដងទៀត។";
        err.classList.remove("hidden");
        return;
      }
      setSession(user);
      const pending = state.pendingCategory;
      closeAuthModal();
      e.target.reset();
      showToast(`សូមស្វាគមន៍ ${user.name}!`);
      if (pending) openQuizSetup(pending);
      else navigate(state.view);
    });

    $("#registerForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#regName").value.trim();
      const username = $("#regUsername").value.trim().toLowerCase().replace(/\s+/g, "");
      const password = $("#regPassword").value;
      const target = $("#regTarget").value;
      const err = $("#regError");
      const btn = e.target.querySelector("button[type='submit']");

      if (username.length < 3) {
        err.textContent = "ឈ្មោះគណនីត្រូវមានយ៉ាងតិច ៣ តួអក្សរ។";
        err.classList.remove("hidden");
        return;
      }

      if (IS_CLOUD) {
        const origText = btn.textContent;
        btn.disabled = true;
        btn.textContent = "កំពុងបង្កើតគណនី...";
        err.classList.add("hidden");
        try {
          const res = await apiPost({ action: "register", name, username, password, target });
          if (!res.ok) {
            err.textContent = res.error || "បង្កើតគណនីមិនបានជោគជ័យទេ។";
            err.classList.remove("hidden");
            return;
          }
          setSession(res.user, res.token);
          saveUserHistory([]);
          const pending = state.pendingCategory;
          closeAuthModal();
          e.target.reset();
          showToast("បង្កើតគណនីជោគជ័យ!");
          if (pending === "map_open" && hasPerm("tests")) navigate("map");
          else if (pending && hasPerm("tests")) openQuizSetup(pending);
          else navigate(state.view);
        } catch (ex) {
          err.textContent = ex && ex.name === "AbortError"
            ? "ការភ្ជាប់ប្រើពេលយូរពេក។ សូមព្យាយាមម្ដងទៀត។"
            : "មិនអាចភ្ជាប់ទៅ Google Sheet API បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ឬ API_URL។";
          err.classList.remove("hidden");
        } finally {
          btn.disabled = false;
          btn.textContent = origText;
        }
        return;
      }

      const users = getUsers();
      if (users.some((u) => u.username === username)) {
        err.textContent = "ឈ្មោះគណនីនេះមានអ្នកប្រើរួចហើយ។ សូមជ្រើសរើសឈ្មោះផ្សេង។";
        err.classList.remove("hidden");
        return;
      }
      const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
      const hash = await hashPassword(password, salt);
      const trialDateObj = new Date();
      trialDateObj.setDate(trialDateObj.getDate() + 2);
      const pad2 = (n) => String(n).padStart(2, "0");
      const trialIso = `${trialDateObj.getFullYear()}-${pad2(trialDateObj.getMonth() + 1)}-${pad2(trialDateObj.getDate())}`;
      const newUser = {
        id: "u_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
        name,
        username,
        target,
        salt,
        hash,
        expiresAt: trialIso,
        isExpired: false,
        daysLeft: 2,
        createdAt: new Date().toISOString(),
      };
      users.push(newUser);
      saveUsers(users);
      setSession(newUser);
      const pending = state.pendingCategory;
      closeAuthModal();
      e.target.reset();
      showToast(`បង្កើតគណនីជោគជ័យ! សូមស្វាគមន៍ ${newUser.name}`);
      if (pending) openQuizSetup(pending);
      else navigate(state.view);
    });
  }

  // ---------- 1. VIEW: GUIDE ----------
  function renderGuide() {
    const mathCount = getCategoryPool("math").length;
    const totalQ = DATA.meta.totalQuestions;
    const userNote = state.user
      ? `កំពុងប្រើគណនី <strong>${esc(state.user.name)}</strong> (@${esc(state.user.username)}) — ប្រវត្តិតេស្តរបស់អ្នកត្រូវបានការពារ និងមើលឃើញតែអ្នកម្នាក់ប៉ុណ្ណោះ។`
      : `ដើម្បីចាប់ផ្ដើមធ្វើតេស្ត និងរក្សាទុកពិន្ទុផ្ទាល់ខ្លួន សូម <strong>បង្កើតគណនីថ្មី</strong> ឬចូលគណនីជាមុន។`;

    $("#view-guide").innerHTML = `
      <div class="hero">
        <div class="hero-badge">${ICONS.sparkles} <span>MCS-MoEYS 2026 • ប្រព័ន្ធសិក្សា និងតេស្តទំនើប</span></div>
        <h1>កម្មវិធីត្រៀមប្រឡងគ្រូបឋមសិក្សា ពេញលេញ និងងាយយល់</h1>
        <p>ចងក្រងផ្ទាល់ពីកម្រងឯកសារ ២៣ ច្បាប់ និងឯកសារត្រៀមប្រឡង ៤០ ក្បាល (MoEYS/MCS 2026)៖ ប្រវត្តិប្រឡង ២០០០–២០២៦, ផែនទី <strong>${getMapStages().length} វគ្គ</strong> និងឃ្លាំងសំណួរ QCM ឥតជាន់គ្នា <strong>${totalQ.toLocaleString()} សំណួរ</strong> មានសេចក្ដីពន្យល់ និងលំនាំធ្វើគណិតវិទ្យាងាយយល់។</p>
        <div class="hero-actions">
          ${hasPerm("tests") ? `<button class="btn btn-primary" id="heroStartTests">${ICONS.check}<span>ចាប់ផ្ដើមធ្វើតេស្តឥឡូវ</span></button>` : ""}
          <button class="btn btn-secondary" id="heroInstallBtn"><span>ដំឡើងកម្មវិធីលើទូរស័ព្ទ</span></button>
          <button class="btn btn-secondary" id="heroGoPricing"><span>មើលតម្លៃ & បន្តគណនី</span></button>
          ${!state.user ? `<button class="btn btn-secondary" id="heroCreateAcc">${ICONS.lock}<span>បង្កើតគណនីផ្ទាល់ខ្លួន</span></button>` : ""}
        </div>
      </div>

      <div class="grid-3">
        <div class="card stat-card">
          <div class="stat-icon" style="background: rgba(79,70,229,0.12); color: #4f46e5;">${ICONS.layers}</div>
          <div><div class="stat-num">${totalQ.toLocaleString()}</div><div class="stat-label">សំណួរ QCM ពិត</div></div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background: rgba(59,130,246,0.12); color: #2563eb;">${ICONS.calc}</div>
          <div><div class="stat-num">${mathCount}</div><div class="stat-label">សំណួរគណិតវិទ្យា & តក្កវិទ្យា</div></div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background: rgba(16,185,129,0.12); color: #10b981;">${ICONS.lock}</div>
          <div><div class="stat-num">100%</div><div class="stat-label">គណនីឯកជនដាច់ដោយឡែក</div></div>
        </div>
      </div>

      <div class="spacer"></div>

      <div class="card" style="display:flex; align-items:center; justify-content:space-between; gap:1rem; flex-wrap:wrap; border-left:4px solid var(--primary);">
        <div>
          <div style="font-weight:700; margin-bottom:0.2rem;">ស្ថានភាពគណនីសិក្សា</div>
          <p class="muted" style="font-size:0.88rem;">${userNote}</p>
        </div>
        ${!state.user ? `<button class="btn btn-primary btn-sm" id="guideAccBtn">បង្កើតគណនី / ចូល</button>` : (hasPerm("history") ? `<button class="btn btn-secondary btn-sm" id="guideHistBtn">មើលប្រវត្តិរបស់ខ្ញុំ →</button>` : "")}
      </div>

      <div class="spacer"></div>

      <div class="section-head">
        <div>
          <h2>របៀបប្រើប្រាស់កម្មវិធីឱ្យមានប្រសិទ្ធភាព</h2>
          <p>៤ ជំហានងាយៗសម្រាប់ត្រៀមប្រឡងជាប់ស្ថាពរ</p>
        </div>
      </div>
      <div class="grid-4">
        <div class="card card-hover">
          <div class="step-num">១</div>
          <h3>បង្កើតគណនីផ្ទាល់ខ្លួន</h3>
          <p class="muted">ចុះឈ្មោះដោយប្រើឈ្មោះគណនី និងពាក្យសម្ងាត់ផ្ទាល់ខ្លួន ដើម្បីរក្សាទុកពិន្ទុដាច់ដោយឡែក មើលឃើញតែអ្នកម្នាក់។</p>
        </div>
        <div class="card card-hover">
          <div class="step-num">២</div>
          <h3>សិក្សាមេរៀនតាមប្រភេទ</h3>
          <p class="muted">ចូលផ្នែក «មេរៀន» ដើម្បីមើលសង្ខេបច្បាប់ គរុកោសល្យ គំរូតែងសេចក្ដី និងគណិតវិទ្យាមានលំនាំធ្វើលម្អិត។</p>
        </div>
        <div class="card card-hover">
          <div class="step-num">៣</div>
          <h3>ធ្វើតេស្តពហុជ្រើសរើស</h3>
          <p class="muted">ជ្រើសរើសមុខវិជ្ជា ឬប្រឡងចម្រុះ។ ពេលឆ្លើយរួចនឹងបង្ហាញសេចក្ដីពន្យល់ និងលំនាំធ្វើគណិតវិទ្យាភ្លាមៗ។</p>
        </div>
        <div class="card card-hover">
          <div class="step-num">៤</div>
          <h3>ពិនិត្យប្រវត្តិ & ពង្រឹងផ្នែកខ្សោយ</h3>
          <p class="muted">មើលភាគរយនៃផ្នែកនីមួយៗក្នុង «ប្រវត្តិតេស្ត» និងធ្វើតាមការណែនាំថាត្រូវទៅតេស្តផ្នែកណាបន្ថែម។</p>
        </div>
      </div>

      <div class="spacer"></div>

      ${buildReminderSummaryCardHtml()}

      <div class="spacer"></div>

      ${buildPricingTableHtml()}

      <div class="spacer"></div>

      <div class="card">
        <div class="section-head" style="margin-bottom:0.85rem;">
          <div>
            <h2>ទម្រង់វិញ្ញាសាប្រឡងស្តង់ដា (MCS-MoEYS 2026)</h2>
            <p>ដកស្រង់ពីមគ្គុទ្ទេសក៍ប្រឡងគ្រូបឋមសិក្សា (ឯកសារ 00A & 07)</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="modern-table">
            <thead>
              <tr><th>ដំណាក់កាល / វិញ្ញាសា</th><th>រចនាសម្ព័ន្ធសំណួរ</th><th>រយៈពេល</th><th>ពិន្ទុសរុប</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>ដំណាក់កាលទី ១ (QCM)</strong></td>
                <td>៥០ សំណួរពហុជ្រើសរើស (៥ ផ្នែកគោល)</td>
                <td>៩០ នាទី</td>
                <td><span class="badge badge-primary">១០០ ពិន្ទុ</span></td>
              </tr>
              <tr>
                <td><strong>ដំណាក់កាលទី ២ — ភាសាខ្មែរ</strong></td>
                <td>អានយល់ន័យ-វេយ្យាករណ៍ (៤០) + តែងសេចក្ដី (៦០)</td>
                <td>៩០ នាទី</td>
                <td><span class="badge badge-success">១០០ ពិន្ទុ</span></td>
              </tr>
              <tr>
                <td><strong>ដំណាក់កាលទី ២ — គណិតវិទ្យា</strong></td>
                <td>៥ លំហាត់ពហុជំហានកម្រិតក្របខ័ណ្ឌ (១២+២ / ១២+៤)</td>
                <td>៩០ នាទី</td>
                <td><span class="badge badge-success">១០០ ពិន្ទុ</span></td>
              </tr>
              <tr>
                <td><strong>ដំណាក់កាលទី ២ — គរុកោសល្យ</strong></td>
                <td>សំណួរទ្រឹស្តី-EGR (៤០) + កិច្ចតែងការ ៥ ជំហាន (៦០)</td>
                <td>៩០ នាទី</td>
                <td><span class="badge badge-success">១០០ ពិន្ទុ</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    const hst = $("#heroStartTests");
    if (hst) hst.addEventListener("click", () => navigate("tests"));
    const hib = $("#heroInstallBtn");
    if (hib) hib.addEventListener("click", triggerInstallApp);
    const hgp = $("#heroGoPricing");
    if (hgp) hgp.addEventListener("click", () => navigate("contact"));
    const hca = $("#heroCreateAcc");
    if (hca) hca.addEventListener("click", () => openAuthModal("register"));
    const gab = $("#guideAccBtn");
    if (gab) gab.addEventListener("click", () => openAuthModal("register"));
    const ghb = $("#guideHistBtn");
    if (ghb) ghb.addEventListener("click", () => navigate("history"));
    const grb = $("#guideReminderBtn");
    if (grb) grb.addEventListener("click", openReminderModal);
  }

  // ---------- 2. VIEW: STUDY MATERIALS (40 PDFs + Exam History) ----------
  function renderLessons() {
    const LIB = window.STUDY_LIBRARY || { rootUrl: "", categories: [], books: [] };
    const catMap = {};
    LIB.categories.forEach((c) => { catMap[c.id] = c; });

    const tabs = [
      { id: "all", label: `ទាំងអស់ (${LIB.books.length})` },
      ...LIB.categories.map((c) => ({
        id: c.id,
        label: `${c.name} (${LIB.books.filter((b) => b.cat === c.id).length})`,
      })),
      { id: "roadmap", label: "ប្រវត្តិប្រឡង ២០០០–២០២៦" },
    ];

    const q = state.lessonSearch.trim().toLowerCase();
    let contentHtml = "";

    if (state.lessonTab === "roadmap") {
      contentHtml = `
        <div class="card">
          <h3 style="margin-bottom:0.75rem;">តារាងសង្ខេបប្រវត្តិប្រឡងគ្រូបឋមសិក្សា (២០០០–២០២៦)</h3>
          <div class="table-wrap">
            <table class="modern-table">
              <thead>
                <tr><th>ដំណាក់កាល</th><th>ប្រព័ន្ធបណ្តុះបណ្តាល</th><th>ទម្រង់ប្រឡង</th><th>ព្រឹត្តិការណ៍សំខាន់</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><span class="badge badge-neutral">២០០០–២០១០</span></td>
                  <td>៩+២ និង ១២+២ (PTTC ១៦ កន្លែង, ២,៧២៦ ម៉ោង)</td>
                  <td>សរសេរ៖ គណិត (១២០ នាទី), ខ្មែរ, វប្បធម៌ទូទៅ</td>
                  <td>ច្បាប់អប់រំ ២០០៧, អនក្រ.១២៦ (២០០៨), ស្តង់ដាគ្រូ ២០១០</td>
                </tr>
                <tr>
                  <td><span class="badge badge-primary">២០១១–២០១៧</span></td>
                  <td>ពង្រីក ១២+២, បញ្ចប់ ៩+២, បង្កើត PTEC/BTEC (២០១៧)</td>
                  <td>វិញ្ញាសាសរសេរតឹងរ៉ឹងក្រោមកំណែទម្រង់ ២០១៤–២០១៥</td>
                  <td>សសរស្តម្ភ ៥ (២០១៤), TPAP ២០១៥, អនុក្រឹត្យ ១១៤</td>
                </tr>
                <tr>
                  <td><span class="badge badge-warning">២០១៨–២០២៤</span></td>
                  <td>១២+២ (PTTC) និង ១២+៤ (PTEC/BTEC) — MCS+MoEYS+ACU</td>
                  <td>២ ដំណាក់កាល៖ QCM (២ ម៉ោង) + សរសេរខ្មែរ-គណិត</td>
                  <td>ឆ្នាំ២០២៤៖ ជាប់ស្ថាពរ ១,៣៤៧ នាក់ (បេក្ខជន ៣៨,១៦៨ នាក់)</td>
                </tr>
                <tr>
                  <td><span class="badge badge-success">២០២៥–២០២៦</span></td>
                  <td>គ្រូកិច្ចព្រមព្រៀង (MCS+MoEYS+ACU+ERA) & ផ្ទៃក្នុង</td>
                  <td>៣ វិញ្ញាសា (ខ្មែរ, គណិត, ចំណេះទូទៅ+អង់គ្លេស)</td>
                  <td>បៀវត្ស ≥ ១,៥០០,០០០ រៀល/ខែ + ប.ស.ស. + បរិញ្ញាបត្រ ២០២៧</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      const filtered = LIB.books.filter((b) => {
        const matchCat = state.lessonTab === "all" || b.cat === state.lessonTab;
        const matchQ = !q || b.title.toLowerCase().includes(q) || (catMap[b.cat] && catMap[b.cat].name.toLowerCase().includes(q));
        return matchCat && matchQ;
      });
      contentHtml = filtered.length
        ? `<div class="grid-3">
            ${filtered.map((b) => {
              const cm = catMap[b.cat] || { name: "", color: "#4f46e5" };
              const viewUrl = `https://drive.google.com/file/d/${b.id}/view`;
              const dlUrl = `https://drive.google.com/uc?export=download&id=${b.id}`;
              return `
                <div class="card card-hover book-card">
                  <div class="book-top">
                    <div class="book-icon" style="background:${cm.color};">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      <span>PDF</span>
                    </div>
                    <span class="badge badge-neutral">${esc(b.size)}</span>
                  </div>
                  <div class="book-title">${esc(b.title)}</div>
                  <div class="book-meta">
                    <span class="badge" style="background:${cm.color}1a; color:${cm.color};">${esc(cm.name)}</span>
                  </div>
                  <div class="book-actions">
                    <a href="${viewUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      <span>មើល</span>
                    </a>
                    <a href="${dlUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      <span>ទាញយក</span>
                    </a>
                  </div>
                </div>
              `;
            }).join("")}
          </div>`
        : `<div class="card" style="text-align:center; padding:2rem;">រកមិនឃើញសៀវភៅត្រូវនឹងពាក្យស្វែងរក "${esc(q)}" ទេ។</div>`;
    }

    $("#view-lessons").innerHTML = `
      <div class="section-head">
        <div>
          <h2>ឯកសារសម្រាប់រៀន (${LIB.books.length} សៀវភៅ PDF)</h2>
          <p>សៀវភៅផ្លូវការ MoEYS/MCS — បែងចែកជា ${LIB.categories.length} ប្រភេទ ងាយស្រួលមើល និងទាញយកផ្ទាល់</p>
        </div>
      </div>

      <div class="lib-toolbar">
        <div class="search-box">
          ${ICONS.search}
          <input id="lessonSearchInput" type="text" placeholder="ស្វែងរកសៀវភៅ ឬឯកសារ..." value="${esc(state.lessonSearch)}" />
        </div>
      </div>

      <div class="pill-tabs">
        ${tabs.map((t) => `<button class="pill-tab ${state.lessonTab === t.id ? "active" : ""}" data-ltab="${t.id}">${esc(t.label)}</button>`).join("")}
      </div>

      <div>${contentHtml}</div>

      ${hasPerm("tests") ? `
      <div class="spacer"></div>
      <div class="card" style="display:flex; align-items:center; justify-content:space-between; gap:1rem; flex-wrap:wrap;">
        <div>
          <h3 style="margin-bottom:0.2rem;">អានសៀវភៅរួចហើយមែនទេ?</h3>
          <p class="muted">សាកល្បងវាស់សមត្ថភាពជាមួយឃ្លាំងសំណួរ QCM ចំនួន <strong>${DATA.questions.length.toLocaleString()} សំណួរ</strong>។</p>
        </div>
        <button class="btn btn-primary btn-sm" id="lessonToTestBtn">ទៅកាន់ប្រភេទតេស្ត →</button>
      </div>` : ""}
    `;

    $$("[data-ltab]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.lessonTab = btn.dataset.ltab;
        renderLessons();
      })
    );
    const sinp = $("#lessonSearchInput");
    if (sinp) {
      sinp.addEventListener("input", (e) => {
        state.lessonSearch = e.target.value;
        renderLessons();
        const nextInp = $("#lessonSearchInput");
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      });
    }
    const tbtn = $("#lessonToTestBtn");
    if (tbtn) tbtn.addEventListener("click", () => navigate("tests"));
  }

  // ---------- 3. VIEW: TEST CATEGORIES ----------
  function renderTests() {
    const stats = state.user ? computeUserStats() : null;
    const mixedMeta = getCategoryMeta("mixed");
    const cardsData = [...DATA.categories, mixedMeta];

    $("#view-tests").innerHTML = `
      <div class="section-head">
        <div>
          <h2>ប្រភេទតេស្តពហុជ្រើសរើស (QCM)</h2>
          <p>ជ្រើសរើសមុខវិជ្ជាដើម្បីចាប់ផ្ដើម — រាល់សំណួរមានសេចក្ដីពន្យល់ និងលំនាំធ្វើសម្រាប់គណិតវិទ្យា</p>
        </div>
        ${!state.user ? `<button class="btn btn-primary btn-sm" id="testsLoginBtn">${ICONS.lock}<span>ចូលគណនីដើម្បីតេស្ត</span></button>` : `<span class="badge badge-success">✓ គណនី៖ ${esc(state.user.name)}</span>`}
      </div>

      <div class="grid-3">
        <div class="card map-featured-card">
          <div>
            <span class="hero-badge" style="margin-bottom:0.5rem;">🗺️ ថ្មី • ផែនទី ${getMapStages().length} វគ្គ × ${MAP_STAGE_SIZE} សំណួរចម្រុះ</span>
            <h3>តេស្តតាមលំដាប់លំដោយ ពីដើមដល់ចប់</h3>
            <p>រៀបចំជាផែនទីដំណាក់កាលគ្របដណ្តប់សំណួរទាំងអស់ ${DATA.questions.length.toLocaleString()} សំណួរ (៥០ សំណួរចម្រុះ/វគ្គ)។ ឆ្លងវគ្គ ≥ ${MAP_PASS_PCT}% ដើម្បីដោះសោវគ្គបន្ទាប់!</p>
          </div>
          <button class="btn btn-primary" id="openStageMapBtn">បើកផែនទីវគ្គ →</button>
        </div>

        ${cardsData.map((c) => {
          const poolCount = getCategoryPool(c.id).length;
          const catStat = stats && stats.byCat[c.id] ? stats.byCat[c.id] : null;
          let statusBadge = `<span class="badge badge-neutral">មិនទាន់តេស្ត</span>`;
          let pct = 0;
          if (catStat && catStat.attempts > 0) {
            pct = catStat.best;
            if (pct >= 70) statusBadge = `<span class="badge badge-success">ស្ទាត់ជំនាញ (${pct}%)</span>`;
            else statusBadge = `<span class="badge badge-warning">កំពុងហ្វឹកហាត់ (${pct}%)</span>`;
          } else if (c.id === "mixed") {
            statusBadge = `<span class="badge badge-primary">ណែនាំពិសេស</span>`;
          }

          return `
            <div class="card card-hover cat-card">
              <div class="cat-top">
                <div class="cat-icon" style="background: ${c.color};">${ICONS[c.icon] || ICONS.book}</div>
                ${statusBadge}
              </div>
              <h3>${esc(c.name)}</h3>
              <p class="muted">${esc(c.desc)}</p>
              <div class="progress-wrap">
                <div class="progress-meta">
                  <span>${poolCount.toLocaleString()} សំណួរ</span>
                  <span>${catStat && catStat.attempts ? `តេស្តរួច ${catStat.attempts} ដង` : "ចាប់ផ្ដើម"}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${pct}%; background:${c.color};"></div>
                </div>
              </div>
              <button class="btn btn-primary btn-block btn-sm" data-start-cat="${c.id}">
                <span>ចាប់ផ្ដើមតេស្ត</span> →
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;

    const lbtn = $("#testsLoginBtn");
    if (lbtn) lbtn.addEventListener("click", () => openAuthModal("login"));

    const mbtn = $("#openStageMapBtn");
    if (mbtn) mbtn.addEventListener("click", () => {
      if (!state.user) {
        state.pendingCategory = "map_open";
        openAuthModal("register", "ដើម្បីលេងផែនទីវគ្គ និងរក្សាទុកវឌ្ឍនភាពផ្ទាល់ខ្លួន សូមបង្កើតគណនី ឬចូលគណនីជាមុន។");
        return;
      }
      navigate("map");
    });

    $$("[data-start-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.startCat;
        if (!state.user) {
          state.pendingCategory = cid;
          openAuthModal("register", "ដើម្បីធ្វើតេស្ត និងរក្សាទុកពិន្ទុផ្ទាល់ខ្លួន សូមបង្កើតគណនី ឬចូលគណនីជាមុន។");
          return;
        }
        openQuizSetup(cid);
      });
    });
  }

  // ---------- QUIZ SETUP MODAL ----------
  function openQuizSetup(catId) {
    const meta = getCategoryMeta(catId);
    const pool = getCategoryPool(catId);
    const countChoices = [10, 20, 30, 50].filter((n) => n <= pool.length);
    let selectedCount = countChoices.includes(20) ? 20 : countChoices[0] || pool.length;
    let selectedTimer = 0; // minutes; 0 = unlimited

    $("#quizSetupBody").innerHTML = `
      <div class="modal-header">
        <div class="auth-badge" style="background:${meta.color}20; color:${meta.color};">${ICONS[meta.icon] || ICONS.layers}<span>កំណត់រចនាសម្ព័ន្ធតេស្ត</span></div>
        <h2>${esc(meta.name)}</h2>
        <p>មានសំណួរសរុប ${pool.length.toLocaleString()} សំណួរក្នុងផ្នែកនេះ</p>
      </div>
      <div class="field">
        <label>ចំនួនសំណួរ</label>
        <div class="choice-grid" id="setupCounts">
          ${countChoices.map((n) => `<button type="button" class="choice-pill ${n === selectedCount ? "active" : ""}" data-count="${n}">${n} សំណួរ</button>`).join("")}
        </div>
      </div>
      <div class="field">
        <label>កំណត់ពេលវេលា (ស្រេចចិត្ត)</label>
        <div class="choice-grid" id="setupTimers">
          <button type="button" class="choice-pill active" data-timer="0">គ្មានកំណត់ម៉ោង</button>
          <button type="button" class="choice-pill" data-timer="10">១០ នាទី</button>
          <button type="button" class="choice-pill" data-timer="20">២០ នាទី</button>
          <button type="button" class="choice-pill" data-timer="45">៤៥ នាទី</button>
        </div>
      </div>
      <button class="btn btn-primary btn-block" id="launchQuizBtn">ចាប់ផ្ដើមធ្វើតេស្តឥឡូវ →</button>
    `;

    $$("#setupCounts .choice-pill").forEach((b) => b.addEventListener("click", () => {
      $$("#setupCounts .choice-pill").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      selectedCount = Number(b.dataset.count);
    }));
    $$("#setupTimers .choice-pill").forEach((b) => b.addEventListener("click", () => {
      $$("#setupTimers .choice-pill").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      selectedTimer = Number(b.dataset.timer);
    }));
    $("#launchQuizBtn").addEventListener("click", () => {
      $("#quizSetupModal").classList.add("hidden");
      startQuiz(catId, selectedCount, selectedTimer);
    });
    $("#quizSetupModal").classList.remove("hidden");
  }

  // ---------- 3B. ACTIVE QUIZ RUNNER ----------
  function startQuiz(catId, count, timerMinutes) {
    const pool = shuffle(getCategoryPool(catId)).slice(0, count);
    state.quiz = {
      catId,
      meta: getCategoryMeta(catId),
      questions: pool,
      index: 0,
      answers: {}, // idx -> chosen option idx
      startedAt: Date.now(),
      remainingSec: timerMinutes > 0 ? timerMinutes * 60 : null,
      finished: false,
    };

    if (state.timerId) clearInterval(state.timerId);
    if (state.quiz.remainingSec !== null) {
      state.timerId = setInterval(() => {
        if (!state.quiz || state.quiz.finished) { clearInterval(state.timerId); return; }
        state.quiz.remainingSec--;
        const tEl = $("#quizTimerText");
        if (tEl) {
          tEl.textContent = formatDuration(Math.max(0, state.quiz.remainingSec));
          tEl.closest(".quiz-timer").classList.toggle("warn", state.quiz.remainingSec <= 60);
        }
        if (state.quiz.remainingSec <= 0) {
          clearInterval(state.timerId);
          finishQuiz();
        }
      }, 1000);
    }

    navigate("quiz");
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const qz = state.quiz;
    if (!qz) return navigate("tests");
    if (qz.finished) return renderQuizResult();

    const item = qz.questions[qz.index];
    const chosen = qz.answers[qz.index];
    const answered = chosen !== undefined;
    const isCorrect = answered && chosen === item.ans;
    const pct = Math.round(((qz.index + 1) / qz.questions.length) * 100);
    const isMath = item.cat === "math";

    const timerHtml = qz.remainingSec !== null
      ? `<div class="quiz-timer ${qz.remainingSec <= 60 ? "warn" : ""}">${ICONS.clock} <span id="quizTimerText">${formatDuration(qz.remainingSec)}</span></div>`
      : `<div class="quiz-timer">${ICONS.clock} <span>គ្មានកំណត់ម៉ោង</span></div>`;

    // Compute live streak of consecutive correct answers up to current
    let streak = 0;
    for (let k = qz.index; k >= 0; k--) {
      if (qz.answers[k] !== undefined && qz.answers[k] === qz.questions[k].ans) streak++;
      else if (qz.answers[k] !== undefined) break;
    }
    const streakHtml = streak >= 2 ? `<span class="streak-pill">🔥 ត្រូវជាប់ ${streak}</span>` : "";

    // Mini clickable progress dots
    const dotsHtml = `
      <div class="q-dots" aria-label="Question progress">
        ${qz.questions.map((qq, idx) => {
          const a = qz.answers[idx];
          let cls = "q-dot";
          if (idx === qz.index) cls += " current";
          else if (a !== undefined) cls += (a === qq.ans ? " done-ok" : " done-bad");
          return `<button type="button" class="${cls}" data-jump="${idx}">${idx + 1}</button>`;
        }).join("")}
      </div>
    `;

    let expHtml = "";
    if (answered) {
      const correctLetter = OPT_LETTERS[item.ans];
      const correctText = item.opts[item.ans];
      expHtml = `
        <div class="exp-box ${isCorrect ? "is-correct" : "is-wrong"}">
          <div class="exp-head">${isCorrect ? "✓ ចម្លើយត្រឹមត្រូវ!" : `✕ មិនត្រឹមត្រូវ — ចម្លើយត្រឹមត្រូវគឺ ${correctLetter}. ${esc(correctText)}`}</div>
          ${isMath
            ? renderMathSteps(item.exp, "លំនាំធ្វើ និងពន្យល់គណិតវិទ្យា")
            : `<p class="exp-text"><strong>សេចក្ដីពន្យល់៖</strong> ${esc(item.exp || `ចម្លើយត្រឹមត្រូវគឺ ${correctLetter}. ${correctText}`)}</p>`
          }
        </div>
      `;
    }

    $("#view-quiz").innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-topbar">
          <button class="btn btn-secondary btn-sm" id="quitQuizBtn">← ត្រឡប់</button>
          <div style="font-weight:700; font-size:0.92rem;">${esc(qz.meta.short)} • សំណួរ ${qz.index + 1} / ${qz.questions.length}</div>
          ${timerHtml}
        </div>

        <div class="progress-bar" style="margin-bottom:0.55rem;">
          <div class="progress-fill" style="width:${pct}%; background:${qz.meta.color};"></div>
        </div>
        ${dotsHtml}

        <div class="card quiz-card">
          <div class="q-meta">
            <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
              <span class="badge badge-primary">${esc(getCategoryMeta(item.cat).short)}</span>
              ${streakHtml}
            </div>
            ${item.hard ? `<span class="badge badge-danger">កម្រិតជម្រុះពិបាក</span>` : `<span class="badge badge-neutral">ភាគទី ${esc(item.src)}</span>`}
          </div>
          <div class="q-text">${esc(item.q)}</div>
          <div class="opts-list">
            ${item.opts.map((opt, oi) => {
              let cls = "opt-btn";
              if (answered) {
                if (oi === item.ans) cls += " correct";
                else if (oi === chosen && chosen !== item.ans) cls += " wrong";
              }
              return `
                <button class="${cls}" data-opt="${oi}" ${answered ? "disabled" : ""}>
                  <span class="opt-key">${OPT_LETTERS[oi]}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${expHtml}

          <div class="quiz-footer">
            <button class="btn btn-secondary btn-sm" id="prevQBtn" ${qz.index === 0 ? "disabled style='opacity:0.45'" : ""}>← មុន</button>
            ${qz.index < qz.questions.length - 1
              ? `<button class="btn btn-primary btn-sm" id="nextQBtn">${answered ? "សំណួរបន្ទាប់ →" : "រំលង →"}</button>`
              : `<button class="btn btn-primary btn-sm" id="finishQBtn">បញ្ចប់ និងមើលពិន្ទុ ✓</button>`
            }
          </div>
        </div>
      </div>
    `;

    $("#quitQuizBtn").addEventListener("click", () => {
      if (confirm("តើអ្នកពិតជាចង់ចាកចេញពីតេស្តនេះមែនទេ? ពិន្ទុនឹងមិនត្រូវបានរក្សាទុកឡើយ។")) {
        clearInterval(state.timerId);
        state.quiz = null;
        navigate("tests");
      }
    });

    $$("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosenIdx = Number(btn.dataset.opt);
        qz.answers[qz.index] = chosenIdx;
        if (navigator.vibrate) {
          try {
            navigator.vibrate(chosenIdx === item.ans ? 18 : [25, 35, 25]);
          } catch (_) {}
        }
        renderQuizQuestion();
      });
    });

    $$("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        qz.index = Number(btn.dataset.jump);
        renderQuizQuestion();
      });
    });

    const prevBtn = $("#prevQBtn");
    if (prevBtn && qz.index > 0) prevBtn.addEventListener("click", () => { qz.index--; renderQuizQuestion(); });
    const nextBtn = $("#nextQBtn");
    if (nextBtn) nextBtn.addEventListener("click", () => { qz.index++; renderQuizQuestion(); });
    const finBtn = $("#finishQBtn");
    if (finBtn) finBtn.addEventListener("click", finishQuiz);
  }

  function finishQuiz() {
    const qz = state.quiz;
    if (!qz || qz.finished) return;
    qz.finished = true;
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }

    const durationSec = Math.max(1, Math.round((Date.now() - qz.startedAt) / 1000));
    let correct = 0;
    const details = qz.questions.map((item, i) => {
      const chosen = qz.answers[i] ?? -1;
      const ok = chosen === item.ans;
      if (ok) correct++;
      return { id: item.id, cat: item.cat, q: item.q, opts: item.opts, ans: item.ans, chosen, exp: item.exp, ok };
    });
    const total = qz.questions.length;
    const pct = Math.round((correct / total) * 100);

    const record = {
      id: "att_" + Date.now(),
      date: new Date().toISOString(),
      catId: qz.catId,
      catName: qz.meta.short,
      total,
      correct,
      pct,
      durationSec,
      details,
    };

    const hist = getUserHistory();
    hist.unshift(record);
    saveUserHistory(hist);
    if (IS_CLOUD && state.user && state.user.token) {
      apiPost({ action: "saveHistory", token: state.user.token, record }).catch(() => {});
    }
    qz.record = record;
    renderQuizResult();
    showToast("បានរក្សាទុកលទ្ធផលចូលប្រវត្តិតេស្តឯកជនរបស់អ្នក!");
  }

  function renderQuizResult() {
    const r = state.quiz.record;
    const isStage = Boolean(state.quiz.stageNum);
    const stageNum = state.quiz.stageNum || 0;
    const nextStage = isStage ? getMapStages().find((s) => s.num === stageNum + 1) : null;
    const passedStage = isStage && r.pct >= MAP_PASS_PCT;
    const ringColor = r.pct >= 70 ? "#10b981" : r.pct >= 50 ? "#f59e0b" : "#ef4444";
    const msg = passedStage && nextStage
      ? `🎉 អបអរសាទរ! អ្នកបានឆ្លង វគ្គទី ${stageNum} ហើយដោះសោ វគ្គទី ${stageNum + 1} រួចរាល់!`
      : r.pct >= 80
      ? "ល្អប្រសើរណាស់! អ្នកមានមូលដ្ឋានគ្រឹះរឹងមាំ!"
      : r.pct >= 60
      ? "ល្អ! បន្តហ្វឹកហាត់បន្ថែមដើម្បីឈានដល់ ៨០%+។"
      : isStage
      ? `ត្រូវការយ៉ាងតិច ${MAP_PASS_PCT}% ដើម្បីដោះសោវគ្គបន្ទាប់។ សូមសាកល្បងម្ដងទៀត!`
      : "កុំបោះបង់! សូមពិនិត្យមេរៀន និងលំនាំធ្វើខាងក្រោមឡើងវិញ។";

    $("#view-quiz").innerHTML = `
      <div class="card result-card">
        <div class="score-ring" style="background: conic-gradient(${ringColor} ${r.pct * 3.6}deg, var(--surface-2) 0deg);">
          <div class="score-ring-inner">
            <div class="score-pct" style="color:${ringColor};">${r.pct}%</div>
            <div class="score-frac">${r.correct} / ${r.total}</div>
          </div>
        </div>
        <h2>${esc(r.catName)}</h2>
        <p class="muted" style="margin:0.4rem 0 1.25rem;">${esc(msg)}</p>
        <div style="display:flex; justify-content:center; gap:1rem; flex-wrap:wrap; margin-bottom:1.5rem;">
          <span class="badge badge-success">ត្រូវ៖ ${r.correct}</span>
          <span class="badge badge-danger">ខុស/រំលង៖ ${r.total - r.correct}</span>
          <span class="badge badge-neutral">រយៈពេល៖ ${formatDuration(r.durationSec)}</span>
        </div>
        <div style="display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap;">
          ${passedStage && nextStage ? `<button class="btn btn-primary" id="resNextStageBtn">ទៅ ${esc(nextStage.name)} →</button>` : ""}
          <button class="btn ${passedStage && nextStage ? "btn-secondary" : "btn-primary"}" id="resReviewBtn">ពិនិត្យចម្លើយ និងពន្យល់</button>
          <button class="btn btn-secondary" id="resRetryBtn">តេស្តម្ដងទៀត</button>
          ${isStage ? `<button class="btn btn-secondary" id="resMapBtn">ត្រឡប់ទៅផែនទីវគ្គ</button>` : `<button class="btn btn-secondary" id="resHistoryBtn">មើលប្រវត្តិតេស្ត →</button>`}
        </div>
      </div>
    `;
    const nsb = $("#resNextStageBtn");
    if (nsb && nextStage) nsb.addEventListener("click", () => startStageQuiz(nextStage));
    const mb = $("#resMapBtn");
    if (mb) mb.addEventListener("click", () => navigate("map"));
    $("#resReviewBtn").addEventListener("click", () => openReviewModal(r));
    $("#resRetryBtn").addEventListener("click", () => {
      if (isStage) {
        const curStage = getMapStages().find((s) => s.num === stageNum);
        if (curStage) return startStageQuiz(curStage);
      }
      openQuizSetup(r.catId);
    });
    const hb = $("#resHistoryBtn");
    if (hb) hb.addEventListener("click", () => navigate("history"));
  }

  // ---------- 4. VIEW: PRIVATE HISTORY & ANALYTICS ----------
  function renderHistory() {
    if (!state.user) {
      $("#view-history").innerHTML = `
        <div class="card lock-card">
          <div class="lock-icon">${ICONS.lock}</div>
          <h2>ប្រវត្តិតេស្តជាទិន្នន័យឯកជន</h2>
          <p class="muted" style="margin:0.6rem 0 1.4rem;">ដើម្បីធានាភាពឯកជន គណនីនីមួយៗអាចមើលឃើញតែប្រវត្តិតេស្ត និងពិន្ទុរបស់ម្ចាស់ខ្លួនឯងប៉ុណ្ណោះ។ សូមចូលគណនី ឬបង្កើតគណនីថ្មី។</p>
          <div style="display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap;">
            <button class="btn btn-primary" id="lockLoginBtn">ចូលគណនី</button>
            <button class="btn btn-secondary" id="lockRegBtn">បង្កើតគណនីថ្មី</button>
          </div>
        </div>
      `;
      $("#lockLoginBtn").addEventListener("click", () => openAuthModal("login"));
      $("#lockRegBtn").addEventListener("click", () => openAuthModal("register"));
      return;
    }

    const st = computeUserStats();
    const mapStageCount = getMapStages().length;
    const hasMapHist = st.hist.some((h) => String(h.catId || "").startsWith("map_stage_"));
    const filteredHist = state.historyFilter === "all"
      ? st.hist
      : state.historyFilter === "map"
      ? st.hist.filter((h) => String(h.catId || "").startsWith("map_stage_"))
      : st.hist.filter((h) => h.catId === state.historyFilter);

    $("#view-history").innerHTML = `
      <div class="section-head">
        <div>
          <h2>ប្រវត្តិតេស្តរបស់ ${esc(state.user.name)} ${st.adminMode ? `<span class="badge badge-warning" style="vertical-align:middle; margin-left:0.35rem;">👑 Admin 100%</span>` : ""}</h2>
          <p>មើលឃើញតែម្ចាស់គណនី @${esc(state.user.username)} ប៉ុណ្ណោះ • ${esc(state.user.target || "")}</p>
        </div>
        ${!st.adminMode && st.hist.length ? `<button class="btn btn-danger btn-sm" id="clearHistBtn">លុបប្រវត្តិផ្ទាល់ខ្លួន</button>` : ""}
      </div>

      <div class="grid-4">
        <div class="card stat-card">
          <div class="stat-icon" style="background:var(--primary-soft); color:var(--primary);">${ICONS.layers}</div>
          <div><div class="stat-num">${st.totalAttempts.toLocaleString()}</div><div class="stat-label">ចំនួនដងបានតេស្ត</div></div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:var(--success-soft); color:var(--success);">${ICONS.check}</div>
          <div><div class="stat-num">${st.avgPct}%</div><div class="stat-label">មធ្យមភាគពិន្ទុ</div></div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:var(--warning-soft); color:#d97706;">${ICONS.book}</div>
          <div><div class="stat-num">${st.totalQuestions.toLocaleString()}</div><div class="stat-label">សំណួរបានឆ្លើយសរុប</div></div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:rgba(139,92,246,0.14); color:#7c3aed;">${ICONS.grad}</div>
          <div><div class="stat-num">${st.testedCount}/${DATA.categories.length}</div><div class="stat-label">ផ្នែកបានតេស្តរួច</div></div>
        </div>
      </div>

      <div class="spacer"></div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin-bottom:0.9rem;">វឌ្ឍនភាពតាមផ្នែកនីមួយៗ</h3>
          ${DATA.categories.map((c) => {
            const cs = st.byCat[c.id];
            const pct = cs.avg ?? 0;
            const label = cs.attempts === 0
              ? `<span class="badge badge-neutral">មិនទាន់តេស្ត</span>`
              : cs.best >= 70
              ? `<span class="badge badge-success">${cs.best}% (ខ្ពស់បំផុត)</span>`
              : `<span class="badge badge-warning">${cs.avg}% មធ្យម</span>`;
            return `
              <div style="margin-bottom:0.95rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.3rem;">
                  <span style="font-size:0.88rem; font-weight:600;">${esc(c.short)}</span>
                  ${label}
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${pct}%; background:${c.color};"></div>
                </div>
                <div style="font-size:0.74rem; color:var(--text-muted); margin-top:0.2rem;">
                  ${cs.attempts > 0 ? `តេស្ត ${cs.attempts} ដង • ត្រូវ ${cs.sumC.toLocaleString()}/${cs.sumQ.toLocaleString()} សំណួរ` : "សូមសាកល្បងតេស្តផ្នែកនេះ"}
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="card">
          <h3 style="margin-bottom:0.35rem;">ផ្នែកដែលគួរទៅតេស្តបន្ថែម</h3>
          <p class="muted" style="font-size:0.84rem; margin-bottom:0.9rem;">ប្រព័ន្ធណែនាំដោយស្វ័យប្រវត្តិតាមលទ្ធផលរបស់អ្នក</p>
          ${st.recs.length
            ? st.recs.slice(0, 4).map((r) => `
              <div class="rec-item">
                <div class="rec-left">
                  <span class="rec-dot" style="background:${r.cat.color};"></span>
                  <div>
                    <div style="font-weight:700; font-size:0.88rem;">${esc(r.cat.short)}</div>
                    <div style="font-size:0.75rem; color:var(--text-muted);">
                      ${r.st.attempts === 0 ? "មិនទាន់បានតេស្តនៅឡើយ" : `មធ្យមភាគ ${r.st.avg}% — គួរហ្វឹកហាត់បន្ថែម`}
                    </div>
                  </div>
                </div>
                <button class="btn btn-primary btn-sm" data-rec-start="${r.cat.id}">តេស្តឥឡូវ →</button>
              </div>
            `).join("")
            : `<div class="badge badge-success" style="padding:0.65rem 1rem; font-size:0.88rem;">🎉 អស្ចារ្យ! អ្នកស្ទាត់ជំនាញគ្រប់ផ្នែក (≥80%)!</div>`
          }
        </div>
      </div>

      <div class="spacer"></div>

      <div class="card">
        <div class="section-head" style="margin-bottom:0.85rem;">
          <h3>កំណត់ត្រាតេស្តកន្លងមក</h3>
          <select id="histFilterSel" style="padding:0.45rem 0.8rem; border-radius:10px; border:1px solid var(--border-strong); background:var(--bg); color:var(--text); font-family:var(--font); font-size:0.84rem;">
            <option value="all" ${state.historyFilter === "all" ? "selected" : ""}>គ្រប់ផ្នែកទាំងអស់</option>
            ${hasMapHist ? `<option value="map" ${state.historyFilter === "map" ? "selected" : ""}>ផែនទីវគ្គ (${mapStageCount} វគ្គ)</option>` : ""}
            ${[...DATA.categories, getCategoryMeta("mixed")].map((c) => `<option value="${c.id}" ${state.historyFilter === c.id ? "selected" : ""}>${esc(c.short)}</option>`).join("")}
          </select>
        </div>
        ${filteredHist.length
          ? `<div class="table-wrap">
              <table class="modern-table">
                <thead>
                  <tr><th>កាលបរិច្ឆេទ</th><th>ផ្នែក</th><th>ពិន្ទុ</th><th>ភាគរយ</th><th>រយៈពេល</th><th>សកម្មភាព</th></tr>
                </thead>
                <tbody>
                  ${filteredHist.map((h) => `
                    <tr>
                      <td style="white-space:nowrap;">${esc(formatDateKh(h.date))}</td>
                      <td><strong>${esc(h.catName)}</strong></td>
                      <td>${h.correct.toLocaleString()} / ${h.total.toLocaleString()}</td>
                      <td><span class="badge ${h.pct >= 70 ? "badge-success" : h.pct >= 50 ? "badge-warning" : "badge-danger"}">${h.pct}%</span></td>
                      <td>${formatDuration(h.durationSec)}</td>
                      <td><button class="btn btn-secondary btn-sm" data-review-id="${h.id}">មើលចម្លើយ</button></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>`
          : `<p class="muted" style="text-align:center; padding:1.5rem 0;">មិនទាន់មានកំណត់ត្រាតេស្តទេ។ សូមចូលទៅ «ប្រភេទតេស្ត» ដើម្បីចាប់ផ្ដើម!</p>`
        }
      </div>
    `;

    $$("[data-rec-start]").forEach((b) => b.addEventListener("click", () => openQuizSetup(b.dataset.recStart)));
    $$("[data-review-id]").forEach((b) => b.addEventListener("click", () => {
      const rec = st.hist.find((x) => x.id === b.dataset.reviewId);
      if (rec) openReviewModal(rec);
    }));
    const fs = $("#histFilterSel");
    if (fs) fs.addEventListener("change", (e) => { state.historyFilter = e.target.value; renderHistory(); });
    const cb = $("#clearHistBtn");
    if (cb) cb.addEventListener("click", async () => {
      if (confirm("តើអ្នកពិតជាចង់លុបប្រវត្តិតេស្តផ្ទាល់ខ្លួនទាំងអស់មែនទេ?")) {
        saveUserHistory([]);
        if (IS_CLOUD && state.user && state.user.token) {
          try { await apiPost({ action: "clearHistory", token: state.user.token }); } catch (_) {}
        }
        renderHistory();
        showToast("បានលុបប្រវត្តិតេស្តរួចរាល់");
      }
    });
  }

  // ---------- REVIEW MODAL ----------
  function openReviewModal(rec) {
    $("#reviewModalBody").innerHTML = `
      <div class="modal-header">
        <h2>ពិនិត្យចម្លើយ — ${esc(rec.catName)}</h2>
        <p>${esc(formatDateKh(rec.date))} • ពិន្ទុ ${rec.correct.toLocaleString()}/${rec.total.toLocaleString()} (${rec.pct}%)</p>
      </div>
      ${rec.details.map((d, i) => `
        <div class="review-item ${d.ok ? "ok" : "bad"}">
          <div style="font-weight:700; font-size:0.93rem; margin-bottom:0.35rem;">${i + 1}. ${esc(d.q)}</div>
          <div style="font-size:0.84rem; margin-bottom:0.35rem;">
            ${d.ok
              ? `<span style="color:var(--success); font-weight:600;">✓ អ្នកឆ្លើយត្រូវ៖ ${OPT_LETTERS[d.ans]}. ${esc(d.opts[d.ans])}</span>`
              : `<span style="color:var(--danger); font-weight:600;">✕ អ្នកឆ្លើយ៖ ${d.chosen >= 0 ? `${OPT_LETTERS[d.chosen]}. ${esc(d.opts[d.chosen])}` : "រំលង"}</span><br/><span style="color:var(--success); font-weight:600;">✓ ចម្លើយត្រឹមត្រូវ៖ ${OPT_LETTERS[d.ans]}. ${esc(d.opts[d.ans])}</span>`
            }
          </div>
          ${d.cat === "math"
            ? renderMathSteps(d.exp, "លំនាំធ្វើគណិតវិទ្យា")
            : `<div style="font-size:0.83rem; color:var(--text-soft);"><strong>ពន្យល់៖</strong> ${esc(d.exp || "")}</div>`
          }
        </div>
      `).join("")}
      ${rec.details.length < rec.total ? `<p class="muted" style="font-size:0.82rem; text-align:center; margin-top:0.75rem;">បង្ហាញគំរូ ${rec.details.length} សំណួរដំបូង ក្នុងចំណោម ${rec.total.toLocaleString()} សំណួរ (ឆ្លើយត្រូវទាំងអស់ ១០០%)</p>` : ""}
    `;
    $("#reviewModal").classList.remove("hidden");
  }

  // ---------- PWA Install App ----------
  let deferredInstallPrompt = null;

  function initPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      showToast("ដំឡើងកម្មវិធី MCS-MoEYS 2026 ជោគជ័យ!");
    });
    const btn = $("#installAppBtn");
    if (btn) btn.addEventListener("click", triggerInstallApp);
  }

  async function triggerInstallApp() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const res = await deferredInstallPrompt.userChoice;
        if (res && res.outcome === "accepted") {
          showToast("កំពុងដំឡើងកម្មវិធី...");
        }
      } catch (_) {}
      deferredInstallPrompt = null;
      return;
    }
    // Clear Khmer instructions modal for iPhone/iPad Safari & browsers without native prompt
    $("#reviewModalBody").innerHTML = `
      <div class="modal-header">
        <div class="auth-badge">${ICONS.sparkles}<span>ដំឡើងកម្មវិធី (Add to Home Screen)</span></div>
        <h2>របៀបដំឡើង MCS-MoEYS 2026</h2>
        <p>ដំឡើងជាកម្មវិធីលើអេក្រង់ដើម ដើម្បីចូលប្រើប្រាស់លឿន និងស្រួលប្រើដូច App ពិត!</p>
      </div>
      <div class="card" style="background:var(--bg); margin-bottom:0.85rem;">
        <h3 style="margin-bottom:0.4rem;">📱 សម្រាប់ iPhone / iPad (Safari)</h3>
        <ol style="padding-left:1.3rem; font-size:0.9rem; color:var(--text-soft); line-height:1.8;">
          <li>ចុចប៊ូតុង <strong>Share (រូបសញ្ញាព្រួញឡើងលើ)</strong> នៅខាងក្រោម Safari</li>
          <li>អូសចុះក្រោម រួចជ្រើស <strong>«Add to Home Screen»</strong></li>
          <li>ចុច <strong>«Add»</strong> នៅជ្រុងខាងស្ដាំលើ ជាការស្រេច!</li>
        </ol>
      </div>
      <div class="card" style="background:var(--bg);">
        <h3 style="margin-bottom:0.4rem;">🤖 សម្រាប់ Android / កុំព្យូទ័រ (Chrome / Edge)</h3>
        <ol style="padding-left:1.3rem; font-size:0.9rem; color:var(--text-soft); line-height:1.8;">
          <li>ចុចម៉ឺនុយ <strong>⋮ (៣ ចំណុច)</strong> នៅជ្រុងខាងស្ដាំលើ</li>
          <li>ជ្រើស <strong>«Install app»</strong> ឬ <strong>«Add to Home screen»</strong></li>
          <li>ចុច <strong>«Install»</strong> ជាការស្រេច!</li>
        </ol>
      </div>
    `;
    $("#reviewModal").classList.remove("hidden");
  }

  // ---------- STUDY REMINDER (Daily Schedule + Browser Notif + Calendar .ics) ----------
  const DAY_LABELS = [
    { id: 1, label: "ច័ន្ទ", ics: "MO" },
    { id: 2, label: "អង្គារ", ics: "TU" },
    { id: 3, label: "ពុធ", ics: "WE" },
    { id: 4, label: "ព្រហ", ics: "TH" },
    { id: 5, label: "សុក្រ", ics: "FR" },
    { id: 6, label: "សៅរ៍", ics: "SA" },
    { id: 0, label: "អាទិត្យ", ics: "SU" },
  ];
  const DEFAULT_REMINDER = {
    enabled: false,
    time: "19:30",
    days: [1, 2, 3, 4, 5, 6, 0],
    goal: 20,
    note: "ដល់ម៉ោងត្រៀមប្រឡងគ្រូបឋមសិក្សាហើយ! ហ្វឹកហាត់ថ្ងៃនេះដើម្បីជោគជ័យ 💪",
    lastFiredDate: "",
  };

  function reminderStorageKey() {
    return state.user ? `mcs_reminder_${state.user.id}_v1` : "mcs_reminder_guest_v1";
  }

  function getReminder() {
    try {
      const saved = JSON.parse(localStorage.getItem(reminderStorageKey()) || "null");
      return saved ? { ...DEFAULT_REMINDER, ...saved } : { ...DEFAULT_REMINDER };
    } catch (_) {
      return { ...DEFAULT_REMINDER };
    }
  }

  function saveReminder(cfg) {
    localStorage.setItem(reminderStorageKey(), JSON.stringify(cfg));
    updateReminderIndicator();
  }

  function updateReminderIndicator() {
    const cfg = getReminder();
    const dot = $("#reminderDot");
    if (dot) dot.classList.toggle("hidden", !cfg.enabled);
  }

  function formatReminderDays(days) {
    if (!days || !days.length) return "គ្មានថ្ងៃ";
    if (days.length === 7) return "រាល់ថ្ងៃ";
    return DAY_LABELS.filter((d) => days.includes(d.id)).map((d) => d.label).join(", ");
  }

  function buildReminderSummaryCardHtml() {
    const cfg = getReminder();
    if (cfg.enabled) {
      return `
        <div class="card reminder-summary-card">
          <div>
            <div style="font-weight:700; font-size:0.94rem; margin-bottom:0.15rem;">🔔 ការរំលឹករៀនប្រចាំថ្ងៃ៖ ម៉ោង ${esc(cfg.time)} (${esc(formatReminderDays(cfg.days))})</div>
            <p class="muted" style="margin:0; font-size:0.84rem;">គោលដៅ៖ <strong>${cfg.goal} សំណួរ/ថ្ងៃ</strong> — ${esc(cfg.note)}</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="guideReminderBtn">កែម៉ោងរំលឹក</button>
        </div>
      `;
    }
    return `
      <div class="card reminder-summary-card off">
        <div>
          <div style="font-weight:700; font-size:0.94rem; margin-bottom:0.15rem;">🔔 កំណត់ម៉ោងរំលឹករៀនប្រចាំថ្ងៃ</div>
          <p class="muted" style="margin:0; font-size:0.84rem;">កំណត់ម៉ោង ថ្ងៃ និងគោលដៅសំណួរ ដើម្បីឱ្យកម្មវិធី និងប្រតិទិនទូរស័ព្ទរំលឹកអ្នករៀនទៀងទាត់!</p>
        </div>
        <button class="btn btn-primary btn-sm" id="guideReminderBtn">កំណត់ម៉ោងរៀន</button>
      </div>
    `;
  }

  function downloadReminderICS(cfg) {
    const [hh, mm] = (cfg.time || "19:30").split(":").map((x) => Number(x) || 0);
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
    if (start.getTime() < now.getTime()) start.setDate(start.getDate() + 1);
    const pad = (n) => String(n).padStart(2, "0");
    const fmtLocal = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const end = new Date(start.getTime() + 30 * 60000);
    const byDay = DAY_LABELS.filter((d) => cfg.days.includes(d.id)).map((d) => d.ics).join(",");
    const desc = `${cfg.note || "ដល់ម៉ោងរៀនហើយ!"} (គោលដៅ ${cfg.goal} សំណួរ) — https://vannybun.github.io/mcs-moeys-2026-quiz/`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MCS-MoEYS 2026//Study Reminder//KM",
      "BEGIN:VEVENT",
      `UID:mcs-study-${Date.now()}@vannybun.github.io`,
      `DTSTAMP:${fmtLocal(now)}`,
      `DTSTART:${fmtLocal(start)}`,
      `DTEND:${fmtLocal(end)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${byDay || "MO,TU,WE,TH,FR,SA,SU"}`,
      `SUMMARY:📚 រំលឹករៀន MCS-MoEYS 2026 (${cfg.goal} សំណួរ)`,
      `DESCRIPTION:${desc}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT0M",
      "ACTION:DISPLAY",
      `DESCRIPTION:📚 ដល់ម៉ោងហ្វឹកហាត់ ${cfg.goal} សំណួរហើយ!`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mcs-moeys-study-reminder.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("បានទាញយកឯកសារប្រតិទិន (.ics)! សូមចុចបើកដើម្បីបញ្ចូលក្នុង Calendar។");
  }

  function fireStudyReminder(cfg, isTest = false) {
    const title = isTest ? "🔔 សាកល្បងការរំលឹករៀន MCS-MoEYS 2026" : "📚 ដល់ម៉ោងរៀនហើយ!";
    const body = `${cfg.note} (គោលដៅ៖ ${cfg.goal} សំណួរ)`;
    showToast(`${title} — គោលដៅ ${cfg.goal} សំណួរ`, 4500);

    // Show in-app reminder banner at top of main content
    let banner = $("#liveReminderBanner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "liveReminderBanner";
      const main = document.querySelector("main.container");
      if (main) main.prepend(banner);
    }
    banner.innerHTML = `
      <div class="reminder-banner">
        <div>
          <strong>${esc(title)}</strong>
          <div style="font-size:0.84rem; color:var(--text-soft);">${esc(body)}</div>
        </div>
        <div style="display:flex; gap:0.5rem; align-items:center;">
          ${hasPerm("tests") ? `<button class="btn btn-primary btn-sm" id="remStartNowBtn">រៀនឥឡូវ (${cfg.goal}) →</button>` : ""}
          <button class="btn btn-secondary btn-sm" id="remDismissBtn">បិទ</button>
        </div>
      </div>
    `;
    const snb = $("#remStartNowBtn");
    if (snb) snb.addEventListener("click", () => {
      banner.innerHTML = "";
      if (!state.user) {
        state.pendingCategory = "mixed";
        openAuthModal("login", "សូមចូលគណនី ដើម្បីចាប់ផ្ដើមហ្វឹកហាត់តាមម៉ោងរំលឹក!");
      } else {
        startQuiz("mixed", cfg.goal, 0);
      }
    });
    const db = $("#remDismissBtn");
    if (db) db.addEventListener("click", () => { banner.innerHTML = ""; });

    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, { body, icon: "assets/icon-192.png" });
      } catch (_) {}
    }
  }

  function startReminderWatcher() {
    updateReminderIndicator();
    setInterval(() => {
      const cfg = getReminder();
      if (!cfg.enabled || !cfg.time) return;
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const curHM = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const todayKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      if (curHM !== cfg.time) return;
      if (!cfg.days.includes(now.getDay())) return;
      if (cfg.lastFiredDate === todayKey) return;
      cfg.lastFiredDate = todayKey;
      saveReminder(cfg);
      fireStudyReminder(cfg, false);
    }, 20000);
  }

  function openReminderModal() {
    const cfg = getReminder();
    let selDays = cfg.days.slice();
    let selGoal = cfg.goal || 20;

    const notifStatus = !("Notification" in window)
      ? "Browser នេះមិនគាំទ្រ Notification ទេ (ប្រើប្រតិទិន .ics ជំនួស)"
      : Notification.permission === "granted"
      ? "✓ បានអនុញ្ញាត Notification លើឧបករណ៍នេះរួចរាល់"
      : Notification.permission === "denied"
      ? "⚠ Notification ត្រូវបានបិទក្នុង Browser — អាចបញ្ចូលទៅ Calendar (.ics) ជំនួស"
      : "ចុច «រក្សាទុក» ដើម្បីអនុញ្ញាត Notification";

    $("#reminderModalBody").innerHTML = `
      <div class="modal-header">
        <div class="auth-badge">${ICONS.clock}<span>រំលឹកម៉ោងរៀនប្រចាំថ្ងៃ</span></div>
        <h2 id="reminderModalTitle">កំណត់ពេលរំលឹករៀន</h2>
        <p>បង្កើតទម្លាប់រៀនទៀងទាត់ជារៀងរាល់ថ្ងៃ ដើម្បីត្រៀមប្រឡងជាប់ស្ថាពរ!</p>
      </div>

      <div class="reminder-toggle-row">
        <div>
          <div style="font-weight:700; font-size:0.92rem;">បើកការរំលឹករៀន</div>
          <div style="font-size:0.78rem; color:var(--text-muted);">${esc(notifStatus)}</div>
        </div>
        <label class="switch" aria-label="Toggle reminder">
          <input type="checkbox" id="remEnabledInput" ${cfg.enabled ? "checked" : ""} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="field">
        <label for="remTimeInput">ម៉ោងរំលឹក</label>
        <input type="time" id="remTimeInput" value="${esc(cfg.time)}" />
      </div>

      <div class="field">
        <label>ថ្ងៃរំលឹក</label>
        <div class="day-pills" id="remDayPills">
          ${DAY_LABELS.map((d) => `<button type="button" class="day-pill ${selDays.includes(d.id) ? "active" : ""}" data-day="${d.id}">${d.label}</button>`).join("")}
        </div>
      </div>

      <div class="field">
        <label>គោលដៅសំណួរប្រចាំថ្ងៃ</label>
        <div class="choice-grid" id="remGoalPills">
          ${[10, 20, 30, 50].map((g) => `<button type="button" class="choice-pill ${g === selGoal ? "active" : ""}" data-goal="${g}">${g} សំណួរ</button>`).join("")}
        </div>
      </div>

      <div class="field">
        <label for="remNoteInput">សាររំលឹកផ្ទាល់ខ្លួន</label>
        <input type="text" id="remNoteInput" value="${esc(cfg.note)}" placeholder="ឧ. ដល់ម៉ោងហ្វឹកហាត់គណិតវិទ្យាហើយ!" />
      </div>

      <div style="display:flex; flex-direction:column; gap:0.6rem; margin-top:0.5rem;">
        <button type="button" class="btn btn-primary btn-block" id="remSaveBtn">រក្សាទុកការរំលឹក</button>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.55rem;">
          <button type="button" class="btn btn-secondary btn-sm" id="remCalendarBtn">📅 បញ្ចូល Calendar (.ics)</button>
          <button type="button" class="btn btn-secondary btn-sm" id="remTestBtn">🔔 សាកល្បងឥឡូវ</button>
        </div>
      </div>
    `;

    $$("#remDayPills .day-pill").forEach((b) =>
      b.addEventListener("click", () => {
        const id = Number(b.dataset.day);
        if (selDays.includes(id)) {
          if (selDays.length > 1) selDays = selDays.filter((x) => x !== id);
        } else {
          selDays.push(id);
        }
        b.classList.toggle("active", selDays.includes(id));
      })
    );
    $$("#remGoalPills .choice-pill").forEach((b) =>
      b.addEventListener("click", () => {
        $$("#remGoalPills .choice-pill").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        selGoal = Number(b.dataset.goal);
      })
    );

    const readForm = () => ({
      enabled: $("#remEnabledInput").checked,
      time: $("#remTimeInput").value || "19:30",
      days: selDays.slice(),
      goal: selGoal,
      note: ($("#remNoteInput").value || DEFAULT_REMINDER.note).trim(),
      lastFiredDate: "",
    });

    $("#remSaveBtn").addEventListener("click", async () => {
      const next = readForm();
      if (next.enabled && "Notification" in window && Notification.permission === "default") {
        try { await Notification.requestPermission(); } catch (_) {}
      }
      saveReminder(next);
      $("#reminderModal").classList.add("hidden");
      showToast(next.enabled ? `បានកំណត់រំលឹកម៉ោង ${next.time} រួចរាល់!` : "បានបិទការរំលឹករៀន");
      if (state.view === "guide") renderGuide();
    });

    $("#remCalendarBtn").addEventListener("click", () => {
      const next = readForm();
      saveReminder(next);
      downloadReminderICS(next);
    });

    $("#remTestBtn").addEventListener("click", async () => {
      if ("Notification" in window && Notification.permission === "default") {
        try { await Notification.requestPermission(); } catch (_) {}
      }
      const next = readForm();
      $("#reminderModal").classList.add("hidden");
      fireStudyReminder(next, true);
    });

    $("#reminderModal").classList.remove("hidden");
  }

  // ---------- Init ----------
  function init() {
    initTheme();
    initPWA();
    startReminderWatcher();
    const rbtn = $("#reminderBtn");
    if (rbtn) rbtn.addEventListener("click", openReminderModal);
    const rclose = $("#reminderModalClose");
    if (rclose) rclose.addEventListener("click", () => $("#reminderModal").classList.add("hidden"));
    const rmodal = $("#reminderModal");
    if (rmodal) rmodal.addEventListener("click", (e) => {
      if (e.target.id === "reminderModal") rmodal.classList.add("hidden");
    });
    const fEl = $("#footerStatsText");
    if (fEl) {
      fEl.textContent = `ចងក្រងពីឯកសារ MCS-MoEYS 2026 • សំណួរ QCM ឥតជាន់គ្នា ${DATA.questions.length.toLocaleString()} សំណួរ • ផែនទី ${getMapStages().length} វគ្គ • ប្រវត្តិប្រឡង ២០០០–២០២៦`;
    }
    state.user = getSession();
    renderAccountArea();
    initAuthEvents();

    $$("[data-nav]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(btn.dataset.nav);
      })
    );
    $("#quizSetupClose").addEventListener("click", () => $("#quizSetupModal").classList.add("hidden"));
    $("#quizSetupModal").addEventListener("click", (e) => {
      if (e.target.id === "quizSetupModal") $("#quizSetupModal").classList.add("hidden");
    });
    $("#reviewModalClose").addEventListener("click", () => $("#reviewModal").classList.add("hidden"));
    $("#reviewModal").addEventListener("click", (e) => {
      if (e.target.id === "reviewModal") $("#reviewModal").classList.add("hidden");
    });

    applyNavPermissions();
    const startView = hasPerm("guide") ? "guide" : (firstAllowedSection() || "guide");
    navigate(startView);
    if (IS_CLOUD && state.user && state.user.token) syncProfileAndHistoryFromCloud();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
