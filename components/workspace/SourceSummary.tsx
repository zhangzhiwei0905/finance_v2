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
