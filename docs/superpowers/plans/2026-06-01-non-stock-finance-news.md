# Non-Stock Finance News Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Tailwind-based web app for collecting, reading, and organizing non-stock economic and personal finance news.

**Architecture:** Scaffold a focused Next.js app with local seed data and pure client-side interactions for the MVP. Keep the product surface as a first-screen workspace: topic navigation, news feed, detail panel, watchlist, collection form, and archive preview.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, ESLint.

---

## File Structure

- Create `package.json`: scripts and dependencies for a Next.js/Tailwind app.
- Create `next.config.ts`: minimal Next configuration.
- Create `tsconfig.json`: TypeScript configuration with path alias.
- Create `postcss.config.mjs`: Tailwind PostCSS plugin configuration.
- Create `eslint.config.mjs`: Next lint configuration.
- Create `app/layout.tsx`: global metadata, fonts, and app shell.
- Create `app/globals.css`: Tailwind import, theme variables, custom animations, and base styles.
- Create `app/page.tsx`: main client workspace UI.
- Create `lib/finance-data.ts`: typed seed data, categories, filtering helpers, and stock-related exclusion logic.
- Create `components/workspace/*`: focused UI components for shell, navigation, feed, detail panel, watchlist, collection form, and archive.
- Create `__tests__/finance-data.test.ts`: tests for stock exclusion and topic data behavior.
- Create `vitest.config.ts`: test config.

## Task 1: Scaffold Project and Validation Tooling

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`

- [ ] **Step 1: Create app dependency manifest**

Create `package.json`:

```json
{
  "name": "finance-v2",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "next lint",
    "test": "vitest run"
  },
  "dependencies": {
    "@tailwindcss/postcss": "^4.1.8",
    "next": "^15.3.3",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@eslint/eslintrc": "^3.3.1",
    "@types/node": "^22.15.29",
    "@types/react": "^19.1.6",
    "@types/react-dom": "^19.1.5",
    "eslint": "^9.28.0",
    "eslint-config-next": "^15.3.3",
    "tailwindcss": "^4.1.8",
    "typescript": "^5.8.3",
    "vitest": "^3.1.4"
  }
}
```

- [ ] **Step 2: Create framework config**

Create `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create style and lint config**

Create `postcss.config.mjs`:

```js
const config = {
  plugins: ["@tailwindcss/postcss"]
};

export default config;
```

Create `eslint.config.mjs`:

```js
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript")
];

export default eslintConfig;
```

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true
  },
  resolve: {
    alias: {
      "@": new URL(".", import.meta.url).pathname
    }
  }
});
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: dependencies installed and `package-lock.json` created.

## Task 2: Add Typed Finance Data and Tests

**Files:**
- Create: `lib/finance-data.ts`
- Create: `__tests__/finance-data.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/finance-data.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  financeNews,
  getVisibleNews,
  isStockRelated,
  topicGroups
} from "@/lib/finance-data";

describe("finance data filtering", () => {
  it("hides stock-related content from the default news list", () => {
    expect(isStockRelated("某公司发布财报，股价大涨，券商建议买入")).toBe(true);
    expect(isStockRelated("央行开展逆回购操作，流动性保持合理充裕")).toBe(false);
    expect(getVisibleNews(financeNews).every((item) => !item.isStockRelated)).toBe(true);
  });

  it("keeps a broad non-stock personal finance taxonomy", () => {
    const names = topicGroups.map((topic) => topic.name);

    expect(names).toContain("基金");
    expect(names).toContain("债券");
    expect(names).toContain("黄金");
    expect(names).toContain("保险养老");
    expect(names).not.toContain("股票");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`

Expected: FAIL because `@/lib/finance-data` does not exist.

- [ ] **Step 3: Implement typed data**

Create `lib/finance-data.ts` with:

```ts
export type NewsStatus = "unread" | "read" | "saved" | "archived";

export type TopicName =
  | "宏观"
  | "利率"
  | "存款"
  | "基金"
  | "债券"
  | "黄金"
  | "汇率"
  | "房贷"
  | "保险养老"
  | "税务"
  | "国际经济";

export type NewsItem = {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  summary: string;
  category: TopicName;
  impactTags: string[];
  evidence: string;
  isStockRelated: boolean;
  status: NewsStatus;
};

export type WatchTopic = {
  id: string;
  name: string;
  description: string;
  tags: TopicName[];
  updatedAt: string;
};

export type SavedExcerpt = {
  id: string;
  newsItemId: string;
  watchTopicId: string;
  quote: string;
  note: string;
  createdAt: string;
};

export const topicGroups: Array<{
  name: TopicName;
  description: string;
  tone: "blue" | "yellow" | "green" | "red" | "gray";
}> = [
  { name: "宏观", description: "通胀、就业、消费与经济周期", tone: "blue" },
  { name: "利率", description: "LPR、央行操作与资金价格", tone: "yellow" },
  { name: "存款", description: "银行存款、结构性存款与现金管理", tone: "green" },
  { name: "基金", description: "货币基金、债券基金、QDII 与 REITs", tone: "blue" },
  { name: "债券", description: "国债、地方债、信用债与收益率变化", tone: "green" },
  { name: "黄金", description: "避险需求、实际利率与央行购金", tone: "yellow" },
  { name: "汇率", description: "人民币、美元指数与跨境资金", tone: "gray" },
  { name: "房贷", description: "房贷利率、地产政策与家庭负债", tone: "red" },
  { name: "保险养老", description: "养老金、年金险、医保与社保", tone: "green" },
  { name: "税务", description: "个税、消费税与家庭财务政策", tone: "yellow" },
  { name: "国际经济", description: "主要经济体政策与全球贸易", tone: "gray" }
];

const stockKeywords = [
  "个股",
  "股价",
  "股票",
  "A股",
  "港股",
  "美股",
  "财报",
  "IPO",
  "券商",
  "荐股",
  "减持",
  "回购",
  "上证指数",
  "沪深300"
];

export function isStockRelated(text: string) {
  const normalized = text.toLowerCase();
  return stockKeywords.some((keyword) => normalized.includes(keyword.toLowerCase()));
}

export const financeNews: NewsItem[] = [
  {
    id: "n-001",
    title: "多家银行继续下调中长期定期存款挂牌利率",
    source: "中国证券报",
    sourceUrl: "https://example.com/deposit-rate",
    publishedAt: "2026-06-01 09:10",
    summary: "存款利率继续下行，现金类资产的再配置压力上升，用户需要重新比较存款、货币基金和短债产品。",
    category: "存款",
    impactTags: ["存款利率", "现金管理", "家庭资产配置"],
    evidence: "部分期限挂牌利率较上一轮下调 5 至 15 个基点。",
    isStockRelated: false,
    status: "unread"
  },
  {
    id: "n-002",
    title: "5 月制造业景气度边际改善，需求恢复仍需观察",
    source: "国家统计局",
    sourceUrl: "https://example.com/pmi",
    publishedAt: "2026-06-01 10:30",
    summary: "PMI 变化提示经济修复节奏仍不均衡，债券收益率和政策预期可能受到影响。",
    category: "宏观",
    impactTags: ["PMI", "债券", "政策预期"],
    evidence: "生产指数高于临界点，新订单指数仍处于温和修复区间。",
    isStockRelated: false,
    status: "saved"
  },
  {
    id: "n-003",
    title: "美元指数回落，人民币汇率压力短期缓和",
    source: "第一财经",
    sourceUrl: "https://example.com/fx",
    publishedAt: "2026-06-01 13:20",
    summary: "汇率压力缓和有利于跨境消费和 QDII 资产净值稳定，但仍需关注海外利率路径。",
    category: "汇率",
    impactTags: ["人民币", "美元指数", "QDII"],
    evidence: "美元指数连续两个交易日回落，离岸人民币波动收窄。",
    isStockRelated: false,
    status: "read"
  },
  {
    id: "n-004",
    title: "商业养老保险税优政策扩围，长期养老金配置关注度提升",
    source: "财政部",
    sourceUrl: "https://example.com/pension",
    publishedAt: "2026-06-01 15:00",
    summary: "养老税优政策扩围后，年金险、个人养老金和长期储蓄产品的比较需求会增加。",
    category: "保险养老",
    impactTags: ["个人养老金", "税优", "长期储蓄"],
    evidence: "政策文件提到扩大适用产品范围并优化抵扣流程。",
    isStockRelated: false,
    status: "unread"
  },
  {
    id: "n-005",
    title: "某上市公司发布财报后股价上涨，券商上调目标价",
    source: "市场快讯",
    sourceUrl: "https://example.com/stock",
    publishedAt: "2026-06-01 16:00",
    summary: "这是一条用于验证过滤规则的股票相关样例，不应出现在默认信息流。",
    category: "国际经济",
    impactTags: ["过滤样例"],
    evidence: "文章核心围绕财报、股价和券商目标价。",
    isStockRelated: true,
    status: "archived"
  }
];

export const watchTopics: WatchTopic[] = [
  {
    id: "w-001",
    name: "LPR 与房贷成本",
    description: "追踪贷款市场报价利率、存量房贷调整和家庭负债压力。",
    tags: ["利率", "房贷"],
    updatedAt: "今天 09:40"
  },
  {
    id: "w-002",
    name: "现金类资产再配置",
    description: "比较存款、货币基金、短债和银行理财的风险收益变化。",
    tags: ["存款", "基金", "债券"],
    updatedAt: "今天 11:15"
  },
  {
    id: "w-003",
    name: "黄金与汇率压力",
    description: "观察实际利率、美元指数、人民币汇率和黄金需求的共同变化。",
    tags: ["黄金", "汇率", "国际经济"],
    updatedAt: "今天 14:30"
  }
];

export const savedExcerpts: SavedExcerpt[] = [
  {
    id: "e-001",
    newsItemId: "n-001",
    watchTopicId: "w-002",
    quote: "部分期限挂牌利率较上一轮下调 5 至 15 个基点。",
    note: "存款到期后需要比较现金管理和短债替代品。",
    createdAt: "今天 09:45"
  },
  {
    id: "e-002",
    newsItemId: "n-003",
    watchTopicId: "w-003",
    quote: "美元指数连续两个交易日回落，离岸人民币波动收窄。",
    note: "QDII 和跨境消费成本短期压力略有缓和。",
    createdAt: "今天 13:35"
  }
];

export function getVisibleNews(items: NewsItem[]) {
  return items.filter((item) => !item.isStockRelated);
}
```

- [ ] **Step 4: Run tests**

Run: `npm test`

Expected: PASS.

## Task 3: Build Global App Shell and Theme

**Files:**
- Create: `app/layout.tsx`
- Create: `app/globals.css`

- [ ] **Step 1: Create layout**

Create `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "非股票理财信息台",
  description: "收集、阅读和沉淀非股票经济与理财新闻。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Create global styles**

Create `app/globals.css`:

```css
@import "tailwindcss";

:root {
  --canvas: #f7f6f3;
  --paper: #ffffff;
  --paper-soft: #f9f9f8;
  --ink: #2f3437;
  --ink-strong: #111111;
  --muted: #787774;
  --line: #eaeaea;
  --blue-bg: #e1f3fe;
  --blue-fg: #1f6c9f;
  --green-bg: #edf3ec;
  --green-fg: #346538;
  --yellow-bg: #fbf3db;
  --yellow-fg: #956400;
  --red-bg: #fdebec;
  --red-fg: #9f2f2d;
}

* {
  box-sizing: border-box;
}

html {
  background: var(--canvas);
}

body {
  margin: 0;
  min-height: 100dvh;
  background:
    radial-gradient(circle at 12% 8%, rgba(149, 100, 0, 0.05), transparent 28rem),
    linear-gradient(180deg, #fbfbfa 0%, var(--canvas) 100%);
  color: var(--ink);
  font-family: "Geist Sans", "SF Pro Display", "Helvetica Neue", sans-serif;
}

button,
input,
textarea {
  font: inherit;
}

::selection {
  background: #fbf3db;
  color: var(--ink-strong);
}

.font-editorial {
  font-family: "Newsreader", "Instrument Serif", "Georgia", serif;
}

.font-mono-ui {
  font-family: "Geist Mono", "SF Mono", "JetBrains Mono", monospace;
}

.reveal {
  animation: reveal-up 680ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--index, 0) * 70ms);
}

@keyframes reveal-up {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

## Task 4: Build Workspace Components

**Files:**
- Create: `components/workspace/Tag.tsx`
- Create: `components/workspace/TopicRail.tsx`
- Create: `components/workspace/NewsFeed.tsx`
- Create: `components/workspace/DetailPanel.tsx`
- Create: `components/workspace/WatchPanel.tsx`
- Create: `components/workspace/CollectionForm.tsx`
- Create: `components/workspace/ArchivePreview.tsx`

- [ ] **Step 1: Create shared tag component**

Create `components/workspace/Tag.tsx`:

```tsx
import type { topicGroups } from "@/lib/finance-data";

type Tone = (typeof topicGroups)[number]["tone"];

const toneClass: Record<Tone, string> = {
  blue: "bg-[#E1F3FE] text-[#1F6C9F]",
  green: "bg-[#EDF3EC] text-[#346538]",
  yellow: "bg-[#FBF3DB] text-[#956400]",
  red: "bg-[#FDEBEC] text-[#9F2F2D]",
  gray: "bg-[#F1F0EE] text-[#62605C]"
};

export function Tag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${toneClass[tone]}`}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 2: Create topic rail**

Create `components/workspace/TopicRail.tsx`:

```tsx
import { topicGroups, type TopicName } from "@/lib/finance-data";
import { Tag } from "./Tag";

export function TopicRail({
  activeTopic,
  onSelectTopic
}: {
  activeTopic: TopicName | "全部";
  onSelectTopic: (topic: TopicName | "全部") => void;
}) {
  return (
    <aside className="reveal rounded-xl border border-[#EAEAEA] bg-white p-3" style={{ "--index": 1 } as React.CSSProperties}>
      <div className="mb-4 px-2">
        <p className="font-mono-ui text-[11px] uppercase tracking-[0.18em] text-[#787774]">Topics</p>
        <h2 className="mt-2 text-base font-semibold text-[#111111]">主题</h2>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible">
        <button
          onClick={() => onSelectTopic("全部")}
          className={`min-w-max rounded-lg px-3 py-2 text-left text-sm transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] lg:w-full ${
            activeTopic === "全部" ? "bg-[#111111] text-white" : "text-[#2F3437] hover:bg-[#F7F6F3]"
          }`}
        >
          全部信息
        </button>
        {topicGroups.map((topic) => (
          <button
            key={topic.name}
            onClick={() => onSelectTopic(topic.name)}
            className={`min-w-[148px] rounded-lg px-3 py-2 text-left transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] lg:w-full ${
              activeTopic === topic.name ? "bg-[#111111] text-white" : "text-[#2F3437] hover:bg-[#F7F6F3]"
            }`}
          >
            <span className="block text-sm font-medium">{topic.name}</span>
            <span className={`mt-1 block text-xs ${activeTopic === topic.name ? "text-white/70" : "text-[#787774]"}`}>
              {topic.description}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-5 hidden border-t border-[#EAEAEA] pt-4 lg:block">
        <Tag tone="red">不含股票</Tag>
        <p className="mt-3 text-xs leading-5 text-[#787774]">默认隐藏个股、指数行情、财报和荐股内容。</p>
      </div>
    </aside>
  );
}
```

- [ ] **Step 3: Create news feed**

Create `components/workspace/NewsFeed.tsx`:

```tsx
import type { NewsItem } from "@/lib/finance-data";
import { topicGroups } from "@/lib/finance-data";
import { Tag } from "./Tag";

export function NewsFeed({
  items,
  selectedId,
  onSelect
}: {
  items: NewsItem[];
  selectedId: string;
  onSelect: (item: NewsItem) => void;
}) {
  return (
    <section className="space-y-3">
      {items.map((item, index) => {
        const topic = topicGroups.find((entry) => entry.name === item.category);
        return (
          <article
            key={item.id}
            className={`reveal cursor-pointer rounded-xl border border-[#EAEAEA] bg-white p-5 transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#FBFBFA] hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] ${
              selectedId === item.id ? "ring-1 ring-[#111111]" : ""
            }`}
            style={{ "--index": index + 2 } as React.CSSProperties}
            onClick={() => onSelect(item)}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone={topic?.tone ?? "gray"}>{item.category}</Tag>
              <span className="font-mono-ui text-[11px] text-[#787774]">{item.publishedAt}</span>
              <span className="text-xs text-[#787774]">{item.source}</span>
            </div>
            <h3 className="mt-4 text-xl font-semibold leading-snug tracking-[-0.01em] text-[#111111]">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-[#5F6364]">{item.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.impactTags.map((tag) => (
                <span key={tag} className="rounded-md border border-[#EAEAEA] bg-[#F9F9F8] px-2 py-1 text-xs text-[#62605C]">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
```

- [ ] **Step 4: Create detail panel**

Create `components/workspace/DetailPanel.tsx`:

```tsx
import type { NewsItem } from "@/lib/finance-data";

export function DetailPanel({ item }: { item: NewsItem }) {
  return (
    <section className="reveal rounded-xl border border-[#EAEAEA] bg-white p-5" style={{ "--index": 4 } as React.CSSProperties}>
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono-ui text-[11px] uppercase tracking-[0.18em] text-[#787774]">Reading</p>
        <span className="rounded-md border border-[#EAEAEA] bg-[#F7F6F3] px-2 py-1 font-mono-ui text-[11px] text-[#787774]">
          {item.status}
        </span>
      </div>
      <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#111111]">{item.title}</h2>
      <p className="mt-3 text-sm leading-6 text-[#5F6364]">{item.summary}</p>
      <div className="mt-5 rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] p-4">
        <p className="font-mono-ui text-[11px] uppercase tracking-[0.16em] text-[#787774]">Evidence</p>
        <blockquote className="mt-3 text-sm leading-6 text-[#2F3437]">{item.evidence}</blockquote>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg border border-[#EAEAEA] bg-[#F9F9F8] p-3">
          <p className="text-xs text-[#787774]">来源</p>
          <p className="mt-1 font-medium text-[#111111]">{item.source}</p>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-[#F9F9F8] p-3">
          <p className="text-xs text-[#787774]">主题</p>
          <p className="mt-1 font-medium text-[#111111]">{item.category}</p>
        </div>
      </div>
      <a
        href={item.sourceUrl}
        className="mt-5 inline-flex w-full items-center justify-between rounded-md bg-[#111111] px-4 py-3 text-sm font-medium text-white transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
      >
        打开来源
        <span className="rounded bg-white/10 px-2 py-1 font-mono-ui text-[11px]">URL</span>
      </a>
    </section>
  );
}
```

- [ ] **Step 5: Create watch panel**

Create `components/workspace/WatchPanel.tsx`:

```tsx
import type { WatchTopic } from "@/lib/finance-data";

export function WatchPanel({ topics }: { topics: WatchTopic[] }) {
  return (
    <section className="reveal rounded-xl border border-[#EAEAEA] bg-white p-5" style={{ "--index": 5 } as React.CSSProperties}>
      <p className="font-mono-ui text-[11px] uppercase tracking-[0.18em] text-[#787774]">Watchlist</p>
      <h2 className="mt-2 text-lg font-semibold text-[#111111]">观察清单</h2>
      <div className="mt-4 space-y-3">
        {topics.map((topic) => (
          <article key={topic.id} className="rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] p-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#111111]">{topic.name}</h3>
              <span className="font-mono-ui text-[10px] text-[#787774]">{topic.updatedAt}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-[#62605C]">{topic.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {topic.tags.map((tag) => (
                <span key={tag} className="rounded bg-white px-2 py-1 text-[11px] text-[#62605C] ring-1 ring-[#EAEAEA]">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Create collection form**

Create `components/workspace/CollectionForm.tsx`:

```tsx
export function CollectionForm() {
  return (
    <section className="reveal rounded-xl border border-[#EAEAEA] bg-white p-5" style={{ "--index": 6 } as React.CSSProperties}>
      <p className="font-mono-ui text-[11px] uppercase tracking-[0.18em] text-[#787774]">Inbox</p>
      <h2 className="mt-2 text-lg font-semibold text-[#111111]">收集箱</h2>
      <form className="mt-4 space-y-3">
        <input
          aria-label="新闻链接"
          placeholder="粘贴一条经济或理财新闻链接"
          className="w-full rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] px-3 py-3 text-sm text-[#111111] outline-none transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] placeholder:text-[#A3A09B] focus:border-[#111111]"
        />
        <textarea
          aria-label="备注"
          placeholder="备注：为什么值得关注"
          rows={3}
          className="w-full resize-none rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] px-3 py-3 text-sm text-[#111111] outline-none transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] placeholder:text-[#A3A09B] focus:border-[#111111]"
        />
        <button
          type="button"
          className="w-full rounded-md bg-[#111111] px-4 py-3 text-sm font-medium text-white transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#333333] active:scale-[0.98]"
        >
          保存为待读
        </button>
      </form>
    </section>
  );
}
```

- [ ] **Step 7: Create archive preview**

Create `components/workspace/ArchivePreview.tsx`:

```tsx
import type { SavedExcerpt } from "@/lib/finance-data";

export function ArchivePreview({ excerpts }: { excerpts: SavedExcerpt[] }) {
  return (
    <section className="reveal rounded-xl border border-[#EAEAEA] bg-white p-5" style={{ "--index": 7 } as React.CSSProperties}>
      <p className="font-mono-ui text-[11px] uppercase tracking-[0.18em] text-[#787774]">Archive</p>
      <h2 className="mt-2 text-lg font-semibold text-[#111111]">保存线索</h2>
      <div className="mt-4 space-y-3">
        {excerpts.map((excerpt) => (
          <article key={excerpt.id} className="border-b border-[#EAEAEA] pb-3 last:border-b-0 last:pb-0">
            <p className="text-sm leading-6 text-[#2F3437]">{excerpt.quote}</p>
            <p className="mt-2 text-xs leading-5 text-[#787774]">{excerpt.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
```

## Task 5: Compose Main Workspace Page

**Files:**
- Create: `app/page.tsx`

- [ ] **Step 1: Create client page**

Create `app/page.tsx`:

```tsx
"use client";

import { useMemo, useState } from "react";
import { ArchivePreview } from "@/components/workspace/ArchivePreview";
import { CollectionForm } from "@/components/workspace/CollectionForm";
import { DetailPanel } from "@/components/workspace/DetailPanel";
import { NewsFeed } from "@/components/workspace/NewsFeed";
import { TopicRail } from "@/components/workspace/TopicRail";
import { WatchPanel } from "@/components/workspace/WatchPanel";
import {
  financeNews,
  getVisibleNews,
  savedExcerpts,
  type NewsItem,
  type TopicName,
  watchTopics
} from "@/lib/finance-data";

export default function Home() {
  const visibleNews = useMemo(() => getVisibleNews(financeNews), []);
  const [activeTopic, setActiveTopic] = useState<TopicName | "全部">("全部");
  const filteredNews = useMemo(
    () => (activeTopic === "全部" ? visibleNews : visibleNews.filter((item) => item.category === activeTopic)),
    [activeTopic, visibleNews]
  );
  const [selected, setSelected] = useState<NewsItem>(filteredNews[0] ?? visibleNews[0]);

  function handleSelectTopic(topic: TopicName | "全部") {
    setActiveTopic(topic);
    const next = topic === "全部" ? visibleNews[0] : visibleNews.find((item) => item.category === topic) ?? visibleNews[0];
    setSelected(next);
  }

  return (
    <main className="min-h-[100dvh] px-4 py-6 text-[#2F3437] md:px-6 lg:px-8">
      <div className="mx-auto max-w-[1480px]">
        <header className="reveal flex flex-col gap-6 border-b border-[#EAEAEA] pb-8 md:flex-row md:items-end md:justify-between" style={{ "--index": 0 } as React.CSSProperties}>
          <div className="max-w-3xl">
            <p className="font-mono-ui text-[11px] uppercase tracking-[0.2em] text-[#787774]">Non-stock finance intelligence</p>
            <h1 className="font-editorial mt-4 text-5xl leading-[0.95] tracking-[-0.04em] text-[#111111] md:text-7xl">
              理财与经济信息收集台
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#62605C]">
              收集宏观、利率、基金、债券、黄金、汇率、房贷、保险养老等信息。默认排除股票内容，只保留可追溯的来源与证据。
            </p>
          </div>
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-3">
            <p className="font-mono-ui text-[11px] text-[#787774]">2026.06.01</p>
            <p className="mt-2 text-sm font-medium text-[#111111]">今日已隐藏 1 条股票相关内容</p>
          </div>
        </header>

        <div className="mt-8 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)_360px]">
          <TopicRail activeTopic={activeTopic} onSelectTopic={handleSelectTopic} />

          <section className="min-w-0">
            <div className="reveal mb-4 rounded-xl border border-[#EAEAEA] bg-white p-3" style={{ "--index": 1 } as React.CSSProperties}>
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <input
                  aria-label="搜索"
                  placeholder="搜索主题、来源、关键词"
                  className="min-w-0 flex-1 rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] px-4 py-3 text-sm outline-none transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] placeholder:text-[#A3A09B] focus:border-[#111111]"
                />
                <button className="rounded-md border border-[#EAEAEA] bg-white px-4 py-3 text-sm font-medium text-[#111111] transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#F7F6F3] active:scale-[0.98]">
                  筛选
                </button>
                <button className="rounded-md bg-[#111111] px-4 py-3 text-sm font-medium text-white transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#333333] active:scale-[0.98]">
                  添加链接
                </button>
              </div>
            </div>
            {filteredNews.length > 0 ? (
              <NewsFeed items={filteredNews} selectedId={selected.id} onSelect={setSelected} />
            ) : (
              <div className="rounded-xl border border-[#EAEAEA] bg-white p-10 text-center text-sm text-[#787774]">
                这个主题下暂时没有信息。
              </div>
            )}
          </section>

          <aside className="space-y-5">
            <DetailPanel item={selected} />
            <WatchPanel topics={watchTopics} />
            <CollectionForm />
            <ArchivePreview excerpts={savedExcerpts} />
          </aside>
        </div>
      </div>
    </main>
  );
}
```

## Task 6: Verify Build, Lint, and Runtime

**Files:**
- Modify only if verification finds defects.

- [ ] **Step 1: Run tests**

Run: `npm test`

Expected: PASS.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: PASS.

- [ ] **Step 3: Run production build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 4: Start dev server**

Run: `npm run dev`

Expected: app available at `http://localhost:3000`.

- [ ] **Step 5: Smoke test in browser**

Open `http://localhost:3000` and verify:
- The first viewport is the workspace, not a landing page.
- No stock cards appear in the default feed.
- Topic filters change the feed.
- Mobile width stacks content without overlap.
- The visual style is warm, simple, and not stock-market-like.

## Self-Review

- Spec coverage: MVP workspace, non-stock filtering, topic navigation, news list, detail panel, collection form, watchlist, archive preview, Tailwind visual rules, and responsive behavior are all represented.
- Placeholder scan: no placeholder tasks remain.
- Type consistency: `NewsItem`, `TopicName`, `WatchTopic`, and `SavedExcerpt` are defined before component usage.
- Known risk: dependency install may need network access because this is an empty directory.
