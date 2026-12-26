# កម្មវិធីតេស្តត្រៀមប្រឡងគ្រូបឋមសិក្សា (MCS-MoEYS 2026)

កម្មវិធីវេប (`HTML / CSS / JS`) ទំនើប សម្រាប់ត្រៀមប្រឡងគ្រូបឋមសិក្សា ផ្ទុកឃ្លាំងសំណួរពហុជ្រើសរើស **២,១០០ សំណួរ**, គំរូតែងសេចក្ដី **៥**, និងលំហាត់គណិតវិទ្យាកម្រិតខ្ពស់ **២០** ព្រមទាំងភ្ជាប់ **Google Sheet** សម្រាប់គ្រប់គ្រងគណនីអ្នកប្រើប្រាស់។

---

## ជំហានទី ១៖ បង្កើត Google Sheet គ្រប់គ្រងគណនី

1. ចូលទៅ [Google Sheets](https://sheets.new) ហើយបង្កើតតារាងថ្មីមួយ (ឧ. `MCS-MoEYS 2026 Users`)
2. ចុចម៉ឺនុយ **Extensions → Apps Script**
3. លុបកូដចាស់ចេញ រួចចម្លងកូដទាំងមូលពី [`google-apps-script/Code.gs`](google-apps-script/Code.gs) ទៅ Paste ហើយចុច **Save**
4. ចុច **Deploy → New deployment** → ជ្រើសប្រភេទ **Web app**
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
5. ចុច **Deploy** ហើយអនុញ្ញាតសិទ្ធិ (Authorize access)
6. ចម្លង **Web app URL** (`https://script.google.com/macros/s/.../exec`)
7. បើកឯកសារ [`config.js`](config.js) រួចដាក់ URL នោះចូល `API_URL`៖
   ```js
   window.APP_CONFIG = {
     API_URL: "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"
   };
   ```

> **សុវត្ថិភាព៖** ពេលអ្នកប្រើចុះឈ្មោះ ប្រព័ន្ធនឹងបង្កើតតារាង `Users`, `History`, និង `Sessions` ដោយស្វ័យប្រវត្តិ។ ពាក្យសម្ងាត់ត្រូវបានបំប្លែងជា SHA-256 ហើយប្រវត្តិតេស្តមើលឃើញតែម្ចាស់គណនីប៉ុណ្ណោះ។

### ការកំណត់សិទ្ធិមើល/ប្រើផ្នែកនីមួយៗតាមគណនី (Column `J: permissions`)
នៅក្នុងតារាង **`Users`** អ្នកគ្រប់គ្រងអាចកំណត់ផ្នែកដែលគណនីនីមួយៗអាចមើលឃើញ និងប្រើបាន ដោយសរសេរឈ្មោះផ្នែកបំបែកដោយសញ្ញាក្បៀស (`,`):
- `guide` = ១. ការណែនាំ
- `lessons` = ២. មេរៀន
- `tests` = ៣. ប្រភេទតេស្ត
- `history` = ៤. ប្រវត្តិតេស្ត

**ឧទាហរណ៍៖**
- `guide,lessons,tests,history` → បើកទាំង ៤ ផ្នែក (លំនាំដើម)
- `guide,lessons` → មើលឃើញតែ «ការណែនាំ» និង «មេរៀន»
- `tests,history` → ប្រើបានតែ «ប្រភេទតេស្ត» និង «ប្រវត្តិតេស្ត»

*(ពេលកែ `Code.gs` លើ Apps Script សូមចុច **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** ដើម្បីរក្សា Web app URL ដដែល)*

---

## ជំហានទី ២៖ ដាក់ដំណើរការលើ GitHub Pages

1. ចូលទៅ GitHub ហើយបង្កើត Repository ថ្មី (ឧ. `mcs-moeys-2026-quiz`) ជា **Public**
2. ដំណើរការពាក្យបញ្ជាខាងក្រោមក្នុងថតគម្រោង៖
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/mcs-moeys-2026-quiz.git
   git push -u origin main
   ```
3. នៅលើ GitHub ចូល **Settings → Pages**
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
   - ចុច **Save**
4. រង់ចាំប្រហែល ១ នាទី នោះអ្នកនឹងទទួលបានតំណផ្សាយផ្ទាល់៖
   `https://YOUR_USERNAME.github.io/mcs-moeys-2026-quiz/`
