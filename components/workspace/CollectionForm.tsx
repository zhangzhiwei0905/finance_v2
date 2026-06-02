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
