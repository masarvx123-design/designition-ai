# صَفّ AI (Saff AI) — مكتبة الخطوط العربية والعالمية للذكاء الاصطناعي

> **125+ curated Arabic & English fonts** in a fast, RTL-first web app **+ an AI-native toolkit** (MCP Server, CLI, `llms.txt`, JSON API, OpenAPI 3.1) built for **Antigravity, Claude, ChatGPT, Cursor, and Copilot**.

---

## ✨ المميزات الرئيسية (Features)

- **أكثر من 125 خطاً حقيقياً (Arabic & English):** خطوط عربية (نسخ، كوفي، رقعة، حديث، عناوين) وخطوط عالمية (Sans, Serif, Mono, Display).
- **معاينة حية فورية (Live Preview):** اكتب أي نص وجرّبه مباشرة على جميع البطاقات مع التحكم بالحجم والأوزان والأرقام (`٠١٢٣٤٥٦٧٨٩` / `0123456789`).
- **تصنيفات ذكية:** العربية • الإنجليزية • الشعر • الإنفوجرافيك • البوسترات • المفضلة.
- **مقارنة الخطوط + الوضع الداكن والفاتح:** بدون وميض (No-flash) مع حفظ المفضلة محلياً.
- **مصمم خصيصاً للذكاء الاصطناعي (AI-Native):**
  - **MCP Server (`saff-ai-mcp`):** يعمل مع **Antigravity** و**Claude Desktop / Code** و**Cursor**.
  - **ChatGPT Custom GPT Actions:** ملف `public/api/openapi.yaml` جاهز للاستيراد.
  - **فهرس `llms.txt` و `llms-full.txt`:** لقراءة الكتالوج كاملاً بواسطة أي نموذج أو وكيل.
  - **واجهة CLI:** للبحث واستخراج أكواد CSS و Tailwind v4 من الطرفية.

---

## 🚀 التشغيل السريع (Quick Start)

```bash
# 1. تثبيت الحزم
npm install

# 2. تشغيل الموقع محلياً
npm run dev

# 3. بناء الموقع + توليد ملفات الذكاء الاصطناعي (llms.txt, fonts.json, openapi.yaml)
npm run build
```

---

## 🤖 ربط الأداة مع منصات الذكاء الاصطناعي (Multi-AI Support)

### 1. Google Antigravity
- انسخ `ai-integrations/antigravity/SKILL.md` إلى مجلد المهارات، أو أضف سيرفر MCP من `ai-integrations/antigravity/mcp_config.json`.

### 2. Claude Desktop / Claude Code
```bash
npm --prefix packages/mcp-server install
npm run build:mcp
claude mcp add saff-ai -- node packages/mcp-server/dist/index.js
```
الأدوات المتوفرة داخل MCP:
- `search_fonts` — البحث بالكلمة، التصنيف، النمط، أو دعم العربية.
- `recommend_fonts` — اقتراح أفضل الخطوط حسب نوع المشروع.
- `get_font_css` — استخراج `<link>` و `@import` و `Tailwind v4 @theme`.
- `get_font_pairing` — اقتراح خطوط متناسقة (عربي + إنجليزي).
- `list_categories` — إحصائيات التصنيفات.

### 3. ChatGPT (Custom GPT Actions)
1. ارفع الموقع على GitHub Pages (مرفق Workflow جاهز في `.github/workflows/deploy.yml`).
2. في إعدادات Custom GPT -> **Actions**، استورد `https://YOUR-SITE/api/openapi.yaml`.

### 4. واجهة سطر الأوامر (CLI)
```bash
node packages/mcp-server/dist/cli.js search "إنفوجرافيك" --arabic
node packages/mcp-server/dist/cli.js recommend "SaaS dashboard" --arabic
node packages/mcp-server/dist/cli.js css alexandria
```

---

## 📄 الرخصة (License)
MIT License — جميع الخطوط المضمنة مرخّصة برخص مفتوحة (OFL / Apache-2.0) للاستخدام الشخصي والتجاري.
