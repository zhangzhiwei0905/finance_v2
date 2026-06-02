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
            className="reveal border-b border-[#E6E4DF] last:border-b-0"
            style={{ "--index": index + 3 } as React.CSSProperties}
          >
            <button
              type="button"
              className={`block w-full cursor-pointer p-4 text-left transition duration-200 hover:bg-[#FBFBFA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#111111] ${
                selectedId === item.id ? "bg-[#F7F6F3]" : ""
              }`}
              aria-current={selectedId === item.id ? "true" : undefined}
              onClick={() => onSelect(item)}
            >
              <span className="flex flex-wrap items-center gap-2">
                <Tag tone={topic?.tone ?? "gray"}>{item.category}</Tag>
                <span className="font-mono-ui text-[10px] text-[#787774]">{item.publishedAt}</span>
                <span className="text-xs text-[#787774]">{item.source}</span>
              </span>
              <span className="mt-3 block text-[15px] font-semibold leading-snug text-[#111111]">{item.title}</span>
              <span className="mt-2 block line-clamp-3 text-sm leading-6 text-[#5F6364]">{item.aiSummary}</span>
              <span className="mt-3 flex flex-wrap gap-2">
                {item.keyFacts.slice(0, 2).map((fact) => (
                  <span key={fact} className="rounded-md border border-[#E6E4DF] bg-[#F9F9F8] px-2 py-1 text-xs text-[#62605C]">
                    {fact}
                  </span>
                ))}
              </span>
            </button>
          </article>
        );
      })}
    </section>
  );
}
