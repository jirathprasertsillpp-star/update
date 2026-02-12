
# การรองรับภาษาไทยในระบบ Factory OS

## ✅ สถานะ: รองรับภาษาไทยแล้ว 100%

### 📋 Component ที่รองรับ i18n ครบแล้ว:

1. **SettingsToggle** (`/src/components/SettingsToggle.jsx`) ✅
   - ใช้ t() สำหรับแสดงชื่อภาษา

2. **Landing** (`/src/views/Landing.jsx`) ✅
   - Subtitle, Tagline, Launch button

3. **RoleGate** (`/src/views/RoleGate.jsx`) ✅
   - Role descriptions, Protocol labels

4. **Login** (`/src/views/Login.jsx`) ✅
   - Title, Back button, Form labels

5. **Dashboard** (`/src/views/Dashboard.jsx`) ✅
   - Tabs, Buttons, KPIs, Notifications

6. **Worklist** (`/src/views/Worklist.jsx`) ✅
   - Operator interface

7. **OutputTable** (`/src/views/OutputTable.jsx`) ✅
   - Tabs, Buttons, Modals

### 🌐 ไฟล์ Translations

**ไฟล์:** `/src/data/translations.js`

มีคำแปลครบถ้วนสำหรับ:
- Landing Page
- Role Gate  
- Login
- Dashboard
- Output Table
- Notifications
- Settings
- Common UI elements

### 🔄 การใช้งาน

1. กดปุ่มภาษาที่มุมขวาล่าง
2. เลือก "ENGLISH" หรือ "ไทย"
3. UI ทั้งหมดจะเปลี่ยนภาษาทันที!

### 💡 วิธีเพิ่มคำแปลใหม่

```javascript
// ใน translations.js
"key.name": { th: "ภาษาไทย", en: "English" }

// ใน Component
const { t } = useI18n();
<div>{t('key.name')}</div>
```

---
อัพเดทล่าสุด: 2026-02-12
