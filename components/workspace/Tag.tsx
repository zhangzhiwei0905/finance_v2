import type { topicGroups } from "@/lib/finance-data";

type Tone = (typeof topicGroups)[number]["tone"];

const toneClass: Record<Tone, string> = {
  blue: "bg-[#E1EEF8] text-[#2F5F84]",
  yellow: "bg-[#F7F0D8] text-[#766229]",
  green: "bg-[#E8F1E7] text-[#3F6841]",
  red: "bg-[#F5E5E3] text-[#87443F]",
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
