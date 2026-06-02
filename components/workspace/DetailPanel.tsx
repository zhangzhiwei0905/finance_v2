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
      className="reveal min-h-[620px] rounded-lg border border-[#E6E4DF] bg-white p-5 md:p-6 xl:min-h-[calc(100dvh-190px)]"
      style={{ "--index": 4 } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-[#F1F0EE] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#62605C]">
            {item.category}
          </span>
          <span className="font-mono-ui text-[10px] text-[#787774]">{item.publishedAt}</span>
          <span className="text-xs text-[#787774]">{item.source}</span>
        </div>
      </div>

      <h2 className="mt-5 text-2xl font-semibold leading-tight text-[#111111] md:text-3xl">{item.title}</h2>

      <section className="mt-6 rounded-lg border border-[#E6E4DF] bg-[#FBFBFA] p-4">
        <h3 className="text-sm font-semibold text-[#111111]">文章摘要</h3>
        <p className="mt-3 text-base leading-7 text-[#2F3437]">{item.aiSummary}</p>
      </section>

      <section className="mt-4 rounded-lg border border-[#E6E4DF] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#111111]">关键数字和事实</h3>
        <div className="mt-3 grid gap-2">
          {item.keyFacts.map((fact) => (
            <div key={fact} className="rounded-md border border-[#E6E4DF] bg-[#F9F9F8] px-3 py-2 text-sm leading-6 text-[#3F4446]">
              {fact}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-[#E6E4DF] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#111111]">原文摘录</h3>
        <div className="mt-3 space-y-3">
          {item.originalExcerpts.map((excerpt) => (
            <blockquote key={excerpt} className="border-l-2 border-[#111111] pl-3 text-sm leading-6 text-[#2F3437]">
              {excerpt}
            </blockquote>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-[#E6E4DF] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#111111]">涉及主题</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {item.relatedTopics.map((relatedTopic) => (
            <span
              key={relatedTopic}
              className="inline-flex items-center rounded-full bg-[#F1F0EE] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#62605C]"
            >
              {relatedTopic}
            </span>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={item.sourceUrl}
          className="inline-flex h-11 items-center justify-center rounded-md border border-[#E6E4DF] bg-white px-4 text-sm font-medium text-[#111111] transition duration-200 hover:bg-[#F7F6F3] active:scale-[0.98]"
        >
          打开原文
        </a>
        <button
          type="button"
          className="inline-flex h-11 items-center justify-center rounded-md bg-[#111111] px-4 text-sm font-medium text-white transition duration-200 hover:bg-[#333333] active:scale-[0.98]"
          onClick={onSaveSummary}
        >
          保存摘要
        </button>
      </div>
    </article>
  );
}
