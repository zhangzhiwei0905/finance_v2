import { topicGroups, type TopicName } from "@/lib/finance-data";

export function TopicRail({
  activeTopic,
  onSelectTopic
}: {
  activeTopic: TopicName | "全部";
  onSelectTopic: (topic: TopicName | "全部") => void;
}) {
  return (
    <nav
      className="reveal rounded-xl border border-[#EAEAEA] bg-white px-3 py-3"
      style={{ "--index": 1 } as React.CSSProperties}
      aria-label="信息分类"
    >
      <div className="flex items-center gap-2 overflow-x-auto">
        <span className="shrink-0 px-2 text-sm font-semibold text-[#111111]">分类</span>
        <button
          onClick={() => onSelectTopic("全部")}
          className={`min-w-max cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
            activeTopic === "全部" ? "bg-[#111111] text-white" : "border border-[#EAEAEA] bg-[#FBFBFA] text-[#2F3437] hover:bg-[#F7F6F3]"
          }`}
        >
          全部
        </button>
        {topicGroups.map((topic) => (
          <button
            key={topic.name}
            onClick={() => onSelectTopic(topic.name)}
            className={`min-w-max cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
              activeTopic === topic.name ? "bg-[#111111] text-white" : "border border-[#EAEAEA] bg-[#FBFBFA] text-[#2F3437] hover:bg-[#F7F6F3]"
            }`}
          >
            {topic.name}
          </button>
        ))}
      </div>
    </nav>
  );
}
