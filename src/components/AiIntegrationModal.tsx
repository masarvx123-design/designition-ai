import { Bot, Check, Copy, ExternalLink, Terminal, X } from 'lucide-react';
import { useState } from 'react';
import { copyToClipboard } from '../utils/fontLoader';

interface AiIntegrationModalProps {
  open: boolean;
  onClose: () => void;
  totalFonts: number;
}

type PlatformTab = 'antigravity' | 'claude' | 'chatgpt' | 'cursor' | 'cli';

export function AiIntegrationModal({ open, onClose, totalFonts }: AiIntegrationModalProps) {
  const [tab, setTab] = useState<PlatformTab>('antigravity');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const configs: Record<PlatformTab, { title: string; desc: string; code: string }> = {
    antigravity: {
      title: 'Google Antigravity (MCP + SKILL.md)',
      desc: 'أضف سيرفر ديزاينيشن AI إلى إعدادات MCP في Antigravity ليتمكن الوكيل من البحث عن الخطوط واختيار الأوزان والتنسيق تلقائياً.',
      code: `{
  "mcpServers": {
    "khatt-ai": {
      "command": "node",
      "args": ["packages/mcp-server/dist/index.js"]
    }
  }
}

// أو انسخ ملف ai-integrations/antigravity/SKILL.md
// إلى مجلد ~/.gemini/config/skills/khatt-ai/SKILL.md`,
    },
    claude: {
      title: 'Claude Desktop & Claude Code (MCP)',
      desc: 'يدعم Claude عبر بروتوكول MCP الرسمي مع 5 أدوات ذكية: search_fonts, recommend_fonts, get_font_css, get_font_pairing, list_categories.',
      code: `// claude_desktop_config.json
{
  "mcpServers": {
    "khatt-ai": {
      "command": "npx",
      "args": ["-y", "khatt-ai-mcp"]
    }
  }
}

// Claude Code CLI:
// claude mcp add khatt-ai -- node packages/mcp-server/dist/index.js`,
    },
    chatgpt: {
      title: 'ChatGPT Custom GPT Actions (OpenAPI 3.1)',
      desc: 'استخدم ملف OpenAPI الجاهز في /api/openapi.yaml أو رابط /api/fonts.json لربط مكتبة الخطوط مع ChatGPT Actions.',
      code: `// 1. افتح ChatGPT -> Create a GPT -> Configure -> Actions
// 2. استورد المخطط من:
//    https://YOUR-DOMAIN/api/openapi.yaml
//
// أو وجّه ChatGPT لقراءة الفهرس الكامل مباشرة:
//    https://YOUR-DOMAIN/llms.txt
//    https://YOUR-DOMAIN/api/fonts.json`,
    },
    cursor: {
      title: 'Cursor / Windsurf / GitHub Copilot',
      desc: 'انسخ ملف .cursorrules أو copilot-instructions.md من مجلد ai-integrations/ داخل مشروعك، أو أضف رابط llms.txt.',
      code: `# .cursorrules
When choosing Arabic or English fonts, query the Designition AI catalog:
- Catalog JSON: /api/fonts.json (${totalFonts}+ fonts)
- AI Index: /llms.txt
- Prefer IBM Plex Sans Arabic, Alexandria, or Cairo for UI/Infographics.
- Prefer Amiri or El Messiri for Poetry/Editorial.
- Prefer Lalezar, Rakkas, or Bebas Neue for Posters.`,
    },
    cli: {
      title: 'سيرفر MCP وواجهة سطر الأوامر (CLI)',
      desc: 'شغّل الأداة محلياً أو عبر GitHub في أي بيئة Node.js بدون تعقيد:',
      code: `# البحث عن خطوط بالاستخدام أو النمط
node packages/mcp-server/dist/cli.js search "إنفوجرافيك"

# عرض كود CSS الجاهز لأي خط
node packages/mcp-server/dist/cli.js css alexandria

# اقتراح خطوط متناسقة لمشروعك
node packages/mcp-server/dist/cli.js recommend --vibe "modern" --arabic

# تشغيل سيرفر MCP عبر stdio
node packages/mcp-server/dist/index.js`,
    },
  };

  const current = configs[tab];

  const handleCopy = async () => {
    const ok = await copyToClipboard(current.code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl dark:border-slate-800 dark:bg-[#131622]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                ربط ديزاينيشن AI مع وكلاء الذكاء الاصطناعي
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                أداة مفتوحة المصدر لـ GitHub تدعم Antigravity و Claude و ChatGPT و Cursor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Platform Selector */}
        <div className="my-4 flex flex-wrap gap-1.5">
          {(
            [
              { id: 'antigravity', label: 'Antigravity' },
              { id: 'claude', label: 'Claude' },
              { id: 'chatgpt', label: 'ChatGPT' },
              { id: 'cursor', label: 'Cursor / Copilot' },
              { id: 'cli', label: 'CLI & MCP' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-[#FF5500] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{current.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {current.desc}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={handleCopy}
              className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
            </button>
            <pre
              dir="ltr"
              className="overflow-x-auto rounded-2xl bg-slate-950 p-4 pt-11 text-left text-xs leading-relaxed text-slate-100"
            >
              <code>{current.code}</code>
            </pre>
          </div>
        </div>

        {/* Direct Machine-Readable Endpoints */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
            <Terminal className="h-3.5 w-3.5 text-[#FF5500] dark:text-orange-400" />
            <span>نقاط الوصول المباشرة للذكاء الاصطناعي (Endpoints)</span>
          </div>
          <div className="grid gap-2 text-xs sm:grid-cols-2">
            {[
              { label: 'llms.txt (فهرس الذكاء الاصطناعي)', href: './llms.txt' },
              { label: 'llms-full.txt (الكتالوج الكامل)', href: './llms-full.txt' },
              { label: 'api/fonts.json (واجهة JSON)', href: './api/fonts.json' },
              { label: 'api/openapi.yaml (مخطط ChatGPT)', href: './api/openapi.yaml' },
            ].map((ep) => (
              <a
                key={ep.href}
                href={ep.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 transition hover:border-orange-300 hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-orange-400"
              >
                <span className="truncate">{ep.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
