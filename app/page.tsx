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
  const selectedArticle = filteredNews.find((item) => item.id === selected?.id) ?? filteredNews[0] ?? visibleNews[0];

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
    if (!selectedArticle) {
      return;
    }

    const saved = createSavedSummary({
      item: selectedArticle,
      note: "保存这篇文章摘要"
    });
    setSavedItems((current) => [saved, ...current]);
  }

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
                selectedId={selectedArticle?.id ?? ""}
                onSelect={setSelected}
                emptyMessage={searchQuery ? "没有找到匹配的文章，换个关键词试试。" : "这个分类下暂时没有文章。"}
              />
            </aside>

            <section className="min-w-0">
              {filteredNews.length > 0 && selectedArticle ? (
                <DetailPanel item={selectedArticle} onSaveSummary={handleSaveSummary} />
              ) : (
                <div className="reveal rounded-lg border border-[#E6E4DF] bg-white p-10 text-center" style={{ "--index": 4 } as React.CSSProperties}>
                  <h2 className="text-lg font-semibold text-[#111111]">没有可显示的文章</h2>
                  <p className="mt-2 text-sm leading-6 text-[#787774]">调整搜索或分类后继续阅读。</p>
                </div>
              )}
            </section>
          </section>
        </div>
      </div>
    </main>
  );
}
