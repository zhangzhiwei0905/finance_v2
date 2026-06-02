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
    expect(isStockRelated("某公司发布财报，股价大涨，券商点评")).toBe(true);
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
