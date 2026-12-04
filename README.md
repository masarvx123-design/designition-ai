# ديزاينيشن AI (Designition AI) — مكتبة الخطوط واستوديو الكتابة الحركية والفيديو

### 🚀 [اضغط هنا لتجربة الموقع مباشرة (Live Demo)](https://masarvx123-design.github.io/designition-ai/)
> **125+ curated Arabic & English fonts + 110+ Writing Motion & Match-Cut Video Effects** in a crisp white & orange (`#FF5500`) RTL-first web studio + AI-native toolkit (MCP Server, CLI, `llms.txt`, JSON API, OpenAPI 3.1).

---

## ✨ المميزات الرئيسية (Features)

- **استوديو الكتابة الحركية والفيديو (5 ثوانٍ):** اكتب أي كلمة (عربي أو إنجليزي)، اختر من بين **110+ تأثير حركة و Match Cut** (بنفس أسلوب ريلات الشورتس الاحترافية)، خصص **لون الخط أو دمج الألوان المتدرجة**، وصدّر فيديو 60 FPS بضغطة زر.
- **أكثر من 125 خطاً حقيقياً (Arabic & English):** خطوط عربية (نسخ، كوفي، رقعة، حديث، عناوين) وخطوط عالمية (Sans, Serif, Mono, Display).
- **تشغيل تلقائي للذكاء الاصطناعي (AI-Native):**
  - رابط مباشر للتوليد التلقائي: `/?studio=1&word=مسار&effect=match-cut-classic&duration=5&autoExport=1`
  - **MCP Server (`designition-ai-mcp`):** مع أدوات `search_fonts`, `recommend_fonts`, `get_font_css`, `get_font_pairing`, `list_motion_effects`, `generate_motion_config`.
  - **واجهة CLI:** `node packages/mcp-server/dist/cli.js motion "مسار" --effect match-cut-classic --duration 5`.

---

## 🚀 التشغيل والبناء (Quick Start)

```bash
npm install
npm run dev
npm run build
npm run build:mcp
```

## 📄 الرخصة (License)
MIT License — جميع الخطوط المضمنة مرخّصة برخص مفتوحة (OFL / Apache-2.0).
