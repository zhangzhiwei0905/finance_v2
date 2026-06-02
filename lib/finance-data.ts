export type NewsStatus = "unread" | "read" | "saved" | "excluded";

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
    aiSummary:
      "多家银行下调中长期定期存款挂牌利率，文章重点说明不同期限的利率变化，以及存款到期后需要比较现金管理、货币基金和短债产品。",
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
    status: "excluded"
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
    summary:
      "多家银行下调中长期定期存款挂牌利率，文章重点说明不同期限的利率变化，以及存款到期后需要比较现金管理、货币基金和短债产品。",
    excerpts: ["部分期限挂牌利率较上一轮下调 5 至 15 个基点。"],
    note: "存款到期前复看这篇文章里的利率变化。",
    createdAt: "今天 09:45"
  }
];

export function getVisibleNews(items: NewsItem[]) {
  return items.filter((item) => !item.isStockRelated);
}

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
