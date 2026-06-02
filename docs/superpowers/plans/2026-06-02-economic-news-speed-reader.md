# Economic News Speed Reader Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the existing finance workspace into a focused economic-news speed reader where AI only summarizes individual articles and never presents macro conclusions or investment-style judgments.

**Architecture:** Keep the current Next.js client-side MVP and local seed data. Rename the domain model from watchlist/excerpt language to article-summary/source language, remove the right-side auxiliary stack, and render a two-column speed-reading workspace: article list plus selected article summary detail.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS v4, Vitest.

---

## File Structure

- Modify `lib/finance-data.ts`: update types and seed data from `evidence`, `impactTags`, `watchTopics`, and `savedExcerpts` to article speed-reader concepts: `aiSummary`, `keyFacts`, `relatedTopics`, `originalExcerpts`, `sourceSubscriptions`, and `savedSummaries`.
- Modify `__tests__/finance-data.test.ts`: lock the new single-article summary behavior, optional manual category behavior, source subscription data, and old terminology removal from exported seed data.
- Modify `components/workspace/CollectionForm.tsx`: rename the quick entry surface to link-paste behavior, keep optional category, and use accessible labels above inputs.
- Modify `components/workspace/TopicRail.tsx`: keep compact category filtering with only category names.
- Modify `components/workspace/NewsFeed.tsx`: rename article list semantics to a speed-read list and display `aiSummary`, source, date, category, and read status.
- Modify `components/workspace/DetailPanel.tsx`: rename the detail view to article summary, show AI summary, key facts, original excerpts, related topics, source link, and save summary action.
- Create `components/workspace/SourceSummary.tsx`: small top-level source status module for subscriptions and saved summary count.
- Modify `app/page.tsx`: remove `WatchPanel` and `ArchivePreview` from the first screen, wire the new data names, and render a two-column layout.
- Keep `components/workspace/WatchPanel.tsx` and `components/workspace/ArchivePreview.tsx` unused in this iteration to minimize churn. Delete them only in a later cleanup pass if no references remain.

## Task 1: Update Data Model Around Single-Article Summaries

**Files:**
- Modify: `__tests__/finance-data.test.ts`
- Modify: `lib/finance-data.ts`

- [ ] **Step 1: Write failing tests for speed-reader data semantics**

Replace `__tests__/finance-data.test.ts` with:

```ts
import { describe, expect, it } from "vitest";
import {
  createCollectedNewsItem,
  createSavedSummary,
  filterNews,
  financeNews,
  getVisibleNews,
  isStockRelated,
  savedSummaries,
  sourceSubscriptions,
  topicGroups
} from "@/lib/finance-data";

describe("economic news speed-reader data", () => {
  it("hides stock-related content from the default article list", () => {
    expect(isStockRelated("某公司发布财报，股价大涨，券商建议买入")).toBe(true);
    expect(isStockRelated("央行开展逆回购操作，流动性保持合理充裕")).toBe(false);
    expect(getVisibleNews(financeNews).every((item) => !item.isStockRelated)).toBe(true);
  });

  it("keeps a broad economic and personal-finance taxonomy without stock as a category", () => {
    const names = topicGroups.map((topic) => topic.name);

    expect(names).toEqual([
      "宏观",
      "利率",
      "存款",
      "基金",
      "债券",
      "黄金",
      "汇率",
      "房贷",
      "保险养老",
      "税务",
      "国际经济"
    ]);
    expect(names).not.toContain("股票");
  });

  it("stores AI output as per-article summaries rather than economic conclusions", () => {
    const visible = getVisibleNews(financeNews);

    expect(visible.length).toBeGreaterThan(0);
    for (const item of visible) {
      expect(item.aiSummary.length).toBeGreaterThan(12);
      expect(item.keyFacts.length).toBeGreaterThan(0);
      expect(item.originalExcerpts.length).toBeGreaterThan(0);
      expect(item.relatedTopics).toContain(item.category);
      expect(item.aiSummary).not.toMatch(/建议买入|建议卖出|应该配置|走势判断|今日结论/);
    }
  });

  it("filters visible articles by keyword and category", () => {
    const visible = getVisibleNews(financeNews);

    expect(filterNews(visible, { query: "存款", topic: "全部" }).map((item) => item.id)).toEqual(["n-001"]);
    expect(filterNews(visible, { query: "", topic: "汇率" }).map((item) => item.id)).toEqual(["n-003"]);
    expect(filterNews(visible, { query: "券商", topic: "全部" })).toEqual([]);
  });

  it("creates collected links with optional manual category and generated article summary fields", () => {
    const manualCategory = createCollectedNewsItem({
      url: "https://example.com/rate-watch",
      note: "央行操作和资金价格变化",
      category: "利率"
    });

    expect(manualCategory.category).toBe("利率");
    expect(manualCategory.aiSummary).toBe("这条链接来自手动粘贴，等待系统抓取正文后生成文章摘要。");
    expect(manualCategory.keyFacts).toEqual(["手动补充链接", "等待分析"]);
    expect(manualCategory.originalExcerpts).toEqual(["央行操作和资金价格变化"]);

    const inferredCategory = createCollectedNewsItem({
      url: "https://example.com/mortgage",
      note: "存量房贷调整，周末看"
    });

    expect(inferredCategory.category).toBe("房贷");
  });

  it("creates saved summaries from a single article without producing a new opinion", () => {
    const item = financeNews[0];
    const saved = createSavedSummary({
      item,
      note: "周末复看这篇文章的存款利率数据"
    });

    expect(saved.newsItemId).toBe(item.id);
    expect(saved.title).toBe(item.title);
    expect(saved.summary).toBe(item.aiSummary);
    expect(saved.excerpts).toEqual(item.originalExcerpts);
    expect(saved.note).toBe("周末复看这篇文章的存款利率数据");
  });

  it("keeps source subscriptions as a lightweight secondary object", () => {
    expect(sourceSubscriptions.length).toBeGreaterThanOrEqual(3);
    expect(sourceSubscriptions.map((source) => source.name)).toContain("国家统计局");
    expect(sourceSubscriptions.every((source) => source.articleCount >= 0)).toBe(true);
    expect(savedSummaries.every((summary) => summary.summary.length > 0)).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- __tests__/finance-data.test.ts`

Expected: FAIL because `createSavedSummary`, `sourceSubscriptions`, `savedSummaries`, `aiSummary`, `keyFacts`, `relatedTopics`, and `originalExcerpts` are not implemented yet.

- [ ] **Step 3: Implement the new finance data model**

In `lib/finance-data.ts`, replace the current exported types and seed data with this structure:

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
  aiSummary: string;
  category: TopicName;
  keyFacts: string[];
  relatedTopics: TopicName[];
  originalExcerpts: string[];
  isStockRelated: boolean;
  status: NewsStatus;
};

export type SourceSubscription = {
  id: string;
  name: string;
  description: string;
  latestAt: string;
  articleCount: number;
};

export type SavedSummary = {
  id: string;
  newsItemId: string;
  title: string;
  summary: string;
  excerpts: string[];
  note: string;
  createdAt: string;
};

export type NewsFilter = {
  query: string;
  topic: TopicName | "全部";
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
  "a股",
  "港股",
  "美股",
  "财报",
  "ipo",
  "券商",
  "荐股",
  "减持",
  "回购",
  "上证指数",
  "沪深300"
];

export function isStockRelated(text: string) {
  const normalized = text.toLowerCase().replaceAll("逆回购", "");
  return stockKeywords.some((keyword) => normalized.includes(keyword));
}

export const financeNews: NewsItem[] = [
  {
    id: "n-001",
    title: "多家银行继续下调中长期定期存款挂牌利率",
    source: "中国证券报",
    sourceUrl: "https://example.com/deposit-rate",
    publishedAt: "2026-06-01 09:10",
    aiSummary: "多家银行下调中长期定期存款挂牌利率，文章重点说明不同期限的利率变化，以及存款到期后需要比较现金管理、货币基金和短债产品。",
    category: "存款",
    keyFacts: ["部分期限挂牌利率下调 5 至 15 个基点", "内容涉及定期存款和现金管理替代品"],
    relatedTopics: ["存款", "基金", "债券"],
    originalExcerpts: ["部分期限挂牌利率较上一轮下调 5 至 15 个基点。"],
    isStockRelated: false,
    status: "unread"
  },
  {
    id: "n-002",
    title: "5 月制造业景气度边际改善，需求恢复仍需观察",
    source: "国家统计局",
    sourceUrl: "https://example.com/pmi",
    publishedAt: "2026-06-01 10:30",
    aiSummary: "文章介绍 5 月制造业景气度变化，生产端有所改善，新订单仍处于温和修复阶段，适合用于了解宏观数据背景。",
    category: "宏观",
    keyFacts: ["生产指数高于临界点", "新订单指数仍处于温和修复区间"],
    relatedTopics: ["宏观", "债券"],
    originalExcerpts: ["生产指数高于临界点，新订单指数仍处于温和修复区间。"],
    isStockRelated: false,
    status: "saved"
  },
  {
    id: "n-003",
    title: "美元指数回落，人民币汇率压力短期缓和",
    source: "第一财经",
    sourceUrl: "https://example.com/fx",
    publishedAt: "2026-06-01 13:20",
    aiSummary: "文章记录美元指数和人民币汇率的短期变化，主要信息是美元指数连续回落，离岸人民币波动收窄。",
    category: "汇率",
    keyFacts: ["美元指数连续两个交易日回落", "离岸人民币波动收窄"],
    relatedTopics: ["汇率", "基金", "国际经济"],
    originalExcerpts: ["美元指数连续两个交易日回落，离岸人民币波动收窄。"],
    isStockRelated: false,
    status: "read"
  },
  {
    id: "n-004",
    title: "商业养老保险税优政策扩围，长期养老金配置关注度提升",
    source: "财政部",
    sourceUrl: "https://example.com/pension",
    publishedAt: "2026-06-01 15:00",
    aiSummary: "文章说明商业养老保险税优政策扩围，重点在适用产品范围和抵扣流程变化，适合作为养老政策信息留存。",
    category: "保险养老",
    keyFacts: ["政策文件提到扩大适用产品范围", "抵扣流程将进一步优化"],
    relatedTopics: ["保险养老", "税务"],
    originalExcerpts: ["政策文件提到扩大适用产品范围并优化抵扣流程。"],
    isStockRelated: false,
    status: "unread"
  },
  {
    id: "n-005",
    title: "某上市公司发布财报后股价上涨，券商上调目标价",
    source: "市场快讯",
    sourceUrl: "https://example.com/stock",
    publishedAt: "2026-06-01 16:00",
    aiSummary: "这是一条用于验证过滤规则的股票相关样例，不应出现在默认信息流。",
    category: "国际经济",
    keyFacts: ["过滤样例"],
    relatedTopics: ["国际经济"],
    originalExcerpts: ["文章核心围绕财报、股价和券商目标价。"],
    isStockRelated: true,
    status: "archived"
  }
];

export const sourceSubscriptions: SourceSubscription[] = [
  {
    id: "s-001",
    name: "国家统计局",
    description: "宏观数据和统计公告",
    latestAt: "今天 10:30",
    articleCount: 1
  },
  {
    id: "s-002",
    name: "财政部",
    description: "财政、税务、养老相关政策",
    latestAt: "今天 15:00",
    articleCount: 1
  },
  {
    id: "s-003",
    name: "财经媒体订阅",
    description: "经济、利率、汇率和银行理财报道",
    latestAt: "今天 13:20",
    articleCount: 2
  }
];

export const savedSummaries: SavedSummary[] = [
  {
    id: "ss-001",
    newsItemId: "n-001",
    title: "多家银行继续下调中长期定期存款挂牌利率",
    summary: "多家银行下调中长期定期存款挂牌利率，文章重点说明不同期限的利率变化，以及存款到期后需要比较现金管理、货币基金和短债产品。",
    excerpts: ["部分期限挂牌利率较上一轮下调 5 至 15 个基点。"],
    note: "存款到期前复看这篇文章里的利率变化。",
    createdAt: "今天 09:45"
  }
];
```

- [ ] **Step 4: Update helpers in `lib/finance-data.ts`**

Keep `getVisibleNews` unchanged. Replace `filterNews`, `inferCategory`, `createCollectedNewsItem`, and the saved summary factory with:

```ts
export function filterNews(items: NewsItem[], filter: NewsFilter) {
  const query = filter.query.trim().toLowerCase();

  return items.filter((item) => {
    if (item.isStockRelated) {
      return false;
    }

    const matchesTopic = filter.topic === "全部" || item.category === filter.topic;
    const searchableText = [
      item.title,
      item.source,
      item.aiSummary,
      item.category,
      ...item.keyFacts,
      ...item.relatedTopics,
      ...item.originalExcerpts
    ]
      .join(" ")
      .toLowerCase();
    const matchesQuery = query.length === 0 || searchableText.includes(query);

    return matchesTopic && matchesQuery;
  });
}

function inferCategory(text: string): TopicName {
  if (text.includes("房贷") || text.includes("lpr")) return "房贷";
  if (text.includes("存款") || text.includes("现金")) return "存款";
  if (text.includes("基金") || text.includes("qdii") || text.includes("reit")) return "基金";
  if (text.includes("债") || text.includes("国债")) return "债券";
  if (text.includes("黄金")) return "黄金";
  if (text.includes("汇率") || text.includes("人民币") || text.includes("美元")) return "汇率";
  if (text.includes("保险") || text.includes("养老") || text.includes("医保") || text.includes("社保")) return "保险养老";
  if (text.includes("税")) return "税务";
  if (text.includes("海外") || text.includes("国际")) return "国际经济";
  return "宏观";
}

export function createCollectedNewsItem({
  url,
  note,
  category
}: {
  url: string;
  note: string;
  category?: TopicName | "";
}): NewsItem {
  const cleanNote = note.trim() || "手动补充链接";
  const textForClassification = `${url} ${cleanNote}`.toLowerCase();
  const inferred = category || inferCategory(textForClassification);

  return {
    id: `local-${Date.now()}`,
    title: `待分析：${cleanNote}`,
    source: "手动链接",
    sourceUrl: url.trim() || "https://example.com/manual-entry",
    publishedAt: "刚刚",
    aiSummary: "这条链接来自手动粘贴，等待系统抓取正文后生成文章摘要。",
    category: inferred,
    keyFacts: ["手动补充链接", "等待分析"],
    relatedTopics: [inferred],
    originalExcerpts: [cleanNote],
    isStockRelated: isStockRelated(textForClassification),
    status: "unread"
  };
}

export function createSavedSummary({
  item,
  note
}: {
  item: NewsItem;
  note: string;
}): SavedSummary {
  return {
    id: `summary-${Date.now()}`,
    newsItemId: item.id,
    title: item.title,
    summary: item.aiSummary,
    excerpts: item.originalExcerpts,
    note: note.trim() || "保存这篇文章摘要",
    createdAt: "刚刚"
  };
}
```

- [ ] **Step 5: Run data tests**

Run: `npm test -- __tests__/finance-data.test.ts`

Expected: PASS with 7 tests.

## Task 2: Rework UI Components to Speed-Reader Terminology

**Files:**
- Modify: `components/workspace/CollectionForm.tsx`
- Modify: `components/workspace/NewsFeed.tsx`
- Modify: `components/workspace/DetailPanel.tsx`
- Create: `components/workspace/SourceSummary.tsx`

- [ ] **Step 1: Run TypeScript to capture current breakage after data model change**

Run: `npm exec tsc -- --noEmit`

Expected: FAIL with errors in components that still reference `summary`, `impactTags`, `evidence`, `WatchTopic`, `SavedExcerpt`, `watchTopics`, or `savedExcerpts`.

- [ ] **Step 2: Update the link paste component**

Replace `components/workspace/CollectionForm.tsx` with:

```tsx
import { topicGroups, type TopicName } from "@/lib/finance-data";

export function CollectionForm({
  onCollect
}: {
  onCollect: (entry: { url: string; note: string; category?: TopicName | "" }) => void;
}) {
  return (
    <section className="reveal rounded-lg border border-[#E6E4DF] bg-white p-3" style={{ "--index": 2 } as React.CSSProperties}>
      <form
        className="grid gap-3 lg:grid-cols-[minmax(280px,1fr)_180px_220px_96px]"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          onCollect({
            url: String(formData.get("url") ?? ""),
            note: String(formData.get("note") ?? ""),
            category: String(formData.get("category") ?? "") as TopicName | ""
          });
          event.currentTarget.reset();
        }}
      >
        <label className="block min-w-0">
          <span className="mb-1 block text-xs font-medium text-[#62605C]">粘贴链接</span>
          <input
            name="url"
            placeholder="https://"
            className="h-10 w-full rounded-md border border-[#E6E4DF] bg-[#FBFBFA] px-3 text-sm text-[#111111] outline-none transition duration-200 placeholder:text-[#8A8782] focus:border-[#111111]"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-[#62605C]">分类</span>
          <select
            name="category"
            className="h-10 w-full rounded-md border border-[#E6E4DF] bg-[#FBFBFA] px-3 text-sm text-[#111111] outline-none transition duration-200 focus:border-[#111111]"
            defaultValue=""
          >
            <option value="">自动识别</option>
            {topicGroups.map((topic) => (
              <option key={topic.name} value={topic.name}>
                {topic.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="mb-1 block text-xs font-medium text-[#62605C]">备注</span>
          <input
            name="note"
            placeholder="可不填"
            className="h-10 w-full rounded-md border border-[#E6E4DF] bg-[#FBFBFA] px-3 text-sm text-[#111111] outline-none transition duration-200 placeholder:text-[#8A8782] focus:border-[#111111]"
          />
        </label>
        <button
          type="submit"
          className="mt-5 h-10 rounded-md bg-[#111111] px-4 text-sm font-medium text-white transition duration-200 hover:bg-[#333333] active:scale-[0.98] lg:mt-[21px]"
        >
          添加
        </button>
      </form>
    </section>
  );
}
```

- [ ] **Step 3: Update the article speed-read list**

Replace `components/workspace/NewsFeed.tsx` with:

```tsx
import type { NewsItem } from "@/lib/finance-data";
import { topicGroups } from "@/lib/finance-data";
import { Tag } from "./Tag";

export function NewsFeed({
  items,
  selectedId,
  onSelect,
  emptyMessage = "没有匹配的文章。"
}: {
  items: NewsItem[];
  selectedId: string;
  onSelect: (item: NewsItem) => void;
  emptyMessage?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-[#E6E4DF] bg-white p-10 text-center text-sm text-[#787774]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <section className="rounded-lg border border-[#E6E4DF] bg-white xl:max-h-[calc(100dvh-230px)] xl:overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-[#E6E4DF] bg-white px-4 py-3">
        <h2 className="text-sm font-semibold text-[#111111]">文章速读</h2>
        <p className="mt-1 text-xs text-[#787774]">{items.length} 篇文章</p>
      </div>
      {items.map((item, index) => {
        const topic = topicGroups.find((entry) => entry.name === item.category);

        return (
          <article
            key={item.id}
            className={`reveal cursor-pointer border-b border-[#E6E4DF] p-4 transition duration-200 last:border-b-0 hover:bg-[#FBFBFA] ${
              selectedId === item.id ? "bg-[#F7F6F3]" : ""
            }`}
            style={{ "--index": index + 3 } as React.CSSProperties}
            onClick={() => onSelect(item)}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone={topic?.tone ?? "gray"}>{item.category}</Tag>
              <span className="font-mono-ui text-[10px] text-[#787774]">{item.publishedAt}</span>
              <span className="text-xs text-[#787774]">{item.source}</span>
            </div>
            <h3 className="mt-3 text-[15px] font-semibold leading-snug text-[#111111]">{item.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#5F6364]">{item.aiSummary}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {item.keyFacts.slice(0, 2).map((fact) => (
                <span key={fact} className="rounded-md border border-[#E6E4DF] bg-[#F9F9F8] px-2 py-1 text-xs text-[#62605C]">
                  {fact}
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

- [ ] **Step 4: Update the article summary detail panel**

Replace `components/workspace/DetailPanel.tsx` with:

```tsx
import type { NewsItem } from "@/lib/finance-data";

export function DetailPanel({
  item,
  onSaveSummary
}: {
  item: NewsItem;
  onSaveSummary: () => void;
}) {
  return (
    <article
      className="reveal min-h-[620px] rounded-lg border border-[#E6E4DF] bg-white p-6 md:p-8 xl:min-h-[calc(100dvh-190px)]"
      style={{ "--index": 4 } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#787774]">文章摘要</p>
        <span className="rounded-md border border-[#E6E4DF] bg-[#F7F6F3] px-2 py-1 font-mono-ui text-[11px] text-[#787774]">
          {item.status}
        </span>
      </div>

      <h2 className="mt-5 text-3xl font-semibold leading-tight text-[#111111] md:text-4xl">{item.title}</h2>

      <div className="mt-4 flex flex-wrap gap-2 text-sm text-[#787774]">
        <span>{item.source}</span>
        <span className="text-[#B8B4AE]">/</span>
        <span className="font-mono-ui text-xs">{item.publishedAt}</span>
        <span className="text-[#B8B4AE]">/</span>
        <span>{item.category}</span>
      </div>

      <section className="mt-8">
        <h3 className="text-sm font-semibold text-[#111111]">AI 摘要</h3>
        <p className="mt-3 max-w-3xl text-lg leading-8 text-[#3F4446]">{item.aiSummary}</p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-[#E6E4DF] bg-[#FBFBFA] p-4">
          <h3 className="text-sm font-semibold text-[#111111]">关键数字和事实</h3>
          <div className="mt-4 space-y-3">
            {item.keyFacts.map((fact) => (
              <p key={fact} className="border-t border-[#E6E4DF] pt-3 text-sm leading-6 text-[#2F3437] first:border-t-0 first:pt-0">
                {fact}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#E6E4DF] bg-[#FBFBFA] p-4">
          <h3 className="text-sm font-semibold text-[#111111]">原文摘录</h3>
          <div className="mt-4 space-y-3">
            {item.originalExcerpts.map((excerpt) => (
              <blockquote key={excerpt} className="border-l-2 border-[#111111] pl-3 text-sm leading-6 text-[#2F3437]">
                {excerpt}
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-[#E6E4DF] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#111111]">涉及主题</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {item.relatedTopics.map((topic) => (
            <span key={topic} className="rounded-md border border-[#E6E4DF] bg-[#FBFBFA] px-2 py-1 text-xs text-[#62605C]">
              {topic}
            </span>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <a
          href={item.sourceUrl}
          className="inline-flex items-center justify-center rounded-md bg-[#111111] px-4 py-3 text-sm font-medium text-white transition duration-200 hover:bg-[#333333] active:scale-[0.98]"
        >
          打开原文
        </a>
        <button
          type="button"
          onClick={onSaveSummary}
          className="inline-flex items-center justify-center rounded-md border border-[#E6E4DF] bg-white px-4 py-3 text-sm font-medium text-[#111111] transition duration-200 hover:bg-[#F7F6F3] active:scale-[0.98]"
        >
          保存摘要
        </button>
      </div>
    </article>
  );
}
```

- [ ] **Step 5: Add the source status component**

Create `components/workspace/SourceSummary.tsx`:

```tsx
import type { SavedSummary, SourceSubscription } from "@/lib/finance-data";

export function SourceSummary({
  sources,
  saved
}: {
  sources: SourceSubscription[];
  saved: SavedSummary[];
}) {
  const articleCount = sources.reduce((total, source) => total + source.articleCount, 0);
  const latest = sources[0]?.latestAt ?? "暂无更新";

  return (
    <section className="reveal grid gap-3 md:grid-cols-3" style={{ "--index": 2 } as React.CSSProperties}>
      <div className="rounded-lg border border-[#E6E4DF] bg-white p-4">
        <p className="text-xs text-[#787774]">订阅源</p>
        <p className="mt-2 text-2xl font-semibold text-[#111111]">{sources.length}</p>
      </div>
      <div className="rounded-lg border border-[#E6E4DF] bg-white p-4">
        <p className="text-xs text-[#787774]">今日文章</p>
        <p className="mt-2 text-2xl font-semibold text-[#111111]">{articleCount}</p>
      </div>
      <div className="rounded-lg border border-[#E6E4DF] bg-white p-4">
        <p className="text-xs text-[#787774]">保存摘要</p>
        <p className="mt-2 text-2xl font-semibold text-[#111111]">{saved.length}</p>
        <p className="mt-1 text-xs text-[#787774]">最近更新 {latest}</p>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Run TypeScript to verify component signatures**

Run: `npm exec tsc -- --noEmit`

Expected: Still FAIL until `app/page.tsx` is rewired in Task 3, but errors should no longer come from `CollectionForm.tsx`, `NewsFeed.tsx`, `DetailPanel.tsx`, or `SourceSummary.tsx`.

## Task 3: Rewire the Page Into a Two-Column Speed Reader

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Replace page imports and state**

In `app/page.tsx`, update imports to remove old auxiliary components and use new data names:

```tsx
"use client";

import { useMemo, useState } from "react";
import { CollectionForm } from "@/components/workspace/CollectionForm";
import { DetailPanel } from "@/components/workspace/DetailPanel";
import { NewsFeed } from "@/components/workspace/NewsFeed";
import { SourceSummary } from "@/components/workspace/SourceSummary";
import { TopicRail } from "@/components/workspace/TopicRail";
import {
  createCollectedNewsItem,
  createSavedSummary,
  filterNews,
  financeNews,
  getVisibleNews,
  savedSummaries,
  sourceSubscriptions,
  type NewsItem,
  type SavedSummary,
  type TopicName
} from "@/lib/finance-data";
```

- [ ] **Step 2: Replace page component logic**

Inside `Home`, use this state and handlers:

```tsx
export default function Home() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>(financeNews);
  const [savedItems, setSavedItems] = useState<SavedSummary[]>(savedSummaries);
  const [searchQuery, setSearchQuery] = useState("");
  const visibleNews = useMemo(() => getVisibleNews(newsItems), [newsItems]);
  const [activeTopic, setActiveTopic] = useState<TopicName | "全部">("全部");
  const filteredNews = useMemo(
    () => filterNews(visibleNews, { query: searchQuery, topic: activeTopic }),
    [activeTopic, searchQuery, visibleNews]
  );
  const [selected, setSelected] = useState<NewsItem>(filteredNews[0] ?? visibleNews[0]);

  function handleSelectTopic(topic: TopicName | "全部") {
    setActiveTopic(topic);
    const next = topic === "全部" ? visibleNews[0] : visibleNews.find((item) => item.category === topic) ?? visibleNews[0];
    setSelected(next);
  }

  function handleCollect(entry: { url: string; note: string; category?: TopicName | "" }) {
    const item = createCollectedNewsItem(entry);
    setNewsItems((current) => [item, ...current]);
    if (!item.isStockRelated) {
      setSelected(item);
      setActiveTopic("全部");
      setSearchQuery("");
    }
  }

  function handleSaveSummary() {
    const saved = createSavedSummary({
      item: selected,
      note: "保存这篇文章摘要"
    });
    setSavedItems((current) => [saved, ...current]);
  }
```

- [ ] **Step 3: Replace page JSX**

Use this JSX return for the page:

```tsx
  return (
    <main className="min-h-[100dvh] px-4 py-6 text-[#2F3437] md:px-6 lg:px-8">
      <div className="mx-auto max-w-[1360px]">
        <header className="reveal border-b border-[#E6E4DF] pb-6" style={{ "--index": 0 } as React.CSSProperties}>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-semibold leading-tight text-[#111111] md:text-5xl">经济资讯速读</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#62605C]">
                收集经济和理财文章，按单篇文章生成摘要、关键事实和原文摘录。
              </p>
            </div>
            <div className="text-sm leading-6 text-[#787774]">
              <p>订阅源和手动链接进入同一套摘要流程。</p>
            </div>
          </div>
        </header>

        <div className="mt-5 space-y-4">
          <CollectionForm onCollect={handleCollect} />
          <TopicRail activeTopic={activeTopic} onSelectTopic={handleSelectTopic} />
          <SourceSummary sources={sourceSubscriptions} saved={savedItems} />

          <section className="grid min-w-0 gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
            <aside className="min-w-0 xl:sticky xl:top-5 xl:self-start">
              <div className="reveal mb-4 rounded-lg border border-[#E6E4DF] bg-white p-3" style={{ "--index": 1 } as React.CSSProperties}>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#62605C]">搜索文章</span>
                  <input
                    aria-label="搜索文章"
                    placeholder="搜索标题、来源、主题"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    className="h-10 w-full rounded-md border border-[#E6E4DF] bg-[#FBFBFA] px-3 text-sm outline-none transition duration-200 placeholder:text-[#8A8782] focus:border-[#111111]"
                  />
                </label>
              </div>
              <NewsFeed
                items={filteredNews}
                selectedId={selected.id}
                onSelect={setSelected}
                emptyMessage={searchQuery ? "没有找到匹配的文章，换个关键词试试。" : "这个分类下暂时没有文章。"}
              />
            </aside>

            <section className="min-w-0">
              <DetailPanel item={selected} onSaveSummary={handleSaveSummary} />
            </section>
          </section>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Update metadata**

In `app/layout.tsx`, set metadata to:

```ts
export const metadata: Metadata = {
  title: "经济资讯速读",
  description: "收集经济和理财资讯，并按单篇文章生成摘要、关键事实和原文摘录。"
};
```

- [ ] **Step 5: Run TypeScript**

Run: `npm exec tsc -- --noEmit`

Expected: PASS with no TypeScript errors.

## Task 4: Visual and Copy Cleanup

**Files:**
- Modify: `app/globals.css`
- Modify: `components/workspace/TopicRail.tsx`
- Modify: `components/workspace/Tag.tsx`

- [ ] **Step 1: Search for forbidden old positioning terms**

Run:

```bash
rg -n "今日结论|证据片段|关注主题|沉淀观点|影响主题|关键摘要|关键摘录|观察清单|待读收集" app components lib
```

Expected: Matches remain only in unused files `components/workspace/WatchPanel.tsx` or `components/workspace/ArchivePreview.tsx`, if those files still exist. No matches should appear in `app/page.tsx`, `CollectionForm.tsx`, `NewsFeed.tsx`, `DetailPanel.tsx`, `SourceSummary.tsx`, `TopicRail.tsx`, or `lib/finance-data.ts`.

- [ ] **Step 2: Tighten global visual tone**

In `app/globals.css`, keep the existing Tailwind import and font variables, but ensure the body uses a quiet neutral base:

```css
body {
  min-height: 100dvh;
  background:
    linear-gradient(180deg, #fbfbfa 0%, #f7f6f3 100%);
  color: #2f3437;
  font-family: var(--font-sans), Arial, Helvetica, sans-serif;
}
```

Keep existing `.reveal` animation only if it uses `opacity` and `transform`. If it animates layout properties, replace it with:

```css
.reveal {
  animation: reveal 520ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--index, 0) * 50ms);
}

@keyframes reveal {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal {
    animation: none;
  }
}
```

- [ ] **Step 3: Keep category rail compact**

In `components/workspace/TopicRail.tsx`, ensure buttons render only `全部` and topic names. The component should not render topic descriptions. The active button should use `bg-[#111111] text-white`; inactive buttons should use a subtle border.

- [ ] **Step 4: Keep tag colors low-saturation**

In `components/workspace/Tag.tsx`, verify the tones remain muted and do not introduce saturated red/green finance-market styling. Acceptable class map:

```tsx
const toneClass = {
  blue: "bg-[#E1EEF8] text-[#2F5F84]",
  yellow: "bg-[#F7F0D8] text-[#766229]",
  green: "bg-[#E8F1E7] text-[#3F6841]",
  red: "bg-[#F5E5E3] text-[#87443F]",
  gray: "bg-[#F1F0EE] text-[#62605C]"
};
```

- [ ] **Step 5: Run copy audit**

Run:

```bash
rg -n "今日结论|证据片段|关注主题|沉淀观点|影响主题|关键摘要|关键摘录|观察清单|待读收集|建议买入|建议卖出|应该配置|走势判断|AI 简报" app components lib
```

Expected: no matches in active files. If unused component files match, either leave them unused for a later cleanup or delete them in a separate cleanup task after confirming no imports.

## Task 5: Full Verification

**Files:**
- Verify all changed files.

- [ ] **Step 1: Run unit tests**

Run: `npm test`

Expected: PASS. `__tests__/finance-data.test.ts` should report 7 passing tests.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: PASS. `next lint` may print a deprecation warning, but there should be no ESLint warnings or errors.

- [ ] **Step 3: Run TypeScript**

Run: `npm exec tsc -- --noEmit`

Expected: PASS with no output.

- [ ] **Step 4: Run production build**

Run: `npm run build`

Expected: PASS. The `/` route should build as a static page.

- [ ] **Step 5: Run local smoke check**

Start or restart dev server:

```bash
npm run dev
```

Open or curl `http://localhost:3000`.

Expected visible strings:

- `经济资讯速读`
- `粘贴链接`
- `文章速读`
- `文章摘要`
- `AI 摘要`
- `关键数字和事实`
- `原文摘录`
- `涉及主题`
- `保存摘要`

Expected absent strings:

- `今日结论`
- `证据片段`
- `关注主题`
- `沉淀观点`
- `影响主题`
- `观察清单`
- `待读收集`

## Self-Review

Spec coverage:

- Product positioning as a single-article speed reader is covered by Tasks 1, 2, and 3.
- Link paste with optional category is covered by Tasks 1 and 2.
- Category filtering is preserved in Tasks 1 and 3.
- Article summary detail with AI summary, key facts, original excerpts, related topics, source link, and save summary is covered by Task 2.
- Subscription source status is covered by `SourceSummary` in Task 2.
- Removal of conclusion-oriented language is covered by Tasks 4 and 5.
- Verification is covered by Task 5.

Placeholder scan:

- The plan contains no `TBD`, no `TODO`, and no unspecified implementation steps.
- Code-changing steps include concrete target code or exact expected constraints.

Type consistency:

- `NewsItem.aiSummary`, `NewsItem.keyFacts`, `NewsItem.relatedTopics`, and `NewsItem.originalExcerpts` are defined in Task 1 and used consistently in Tasks 2 and 3.
- `SavedSummary` and `SourceSubscription` are defined in Task 1 and used consistently in Tasks 2 and 3.
- `createSavedSummary` replaces `createSavedExcerpt` throughout the plan.

Repository note:

- This workspace currently is not a git repository, so task-level commits are omitted. If a git repository is initialized before execution, commit after each task with a Lore-protocol message.
