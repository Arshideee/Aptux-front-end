import { MY_VIEWS } from "../utils/constants";

// BDE menu with live counts. counts = response of GET /Leads/my/counts
export default function MyLeadsMenu({ counts, view, onSelect }) {
  return (
    <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="My leads">
      {MY_VIEWS.map((v) => {
        const active = v.value === view;
        const n = counts ? counts[v.count] : undefined;
        const overdue = v.value === "FollowUp" ? counts?.overdueFollowUps || 0 : 0;

        return (
          <button
            key={v.value}
            type="button"
            onClick={() => onSelect(v.value)}
            className={
              "flex shrink-0 items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors " +
              (active
                ? "border-[#E31919] bg-[#E31919] text-white"
                : "border-black/10 bg-white text-[#111]/80 hover:bg-black/5")
            }
          >
            <span className="whitespace-nowrap">{v.label}</span>
            <span className="flex items-center gap-1.5">
              {overdue > 0 && (
                <span
                  className={
                    "rounded-full px-2 py-0.5 text-xs font-bold " + (active ? "bg-white text-[#B4121F]" : "bg-red-100 text-[#B4121F]")
                  }
                  title="Overdue follow-ups"
                >
                  {overdue} overdue
                </span>
              )}
              <span className={"rounded-full px-2 py-0.5 text-xs font-bold " + (active ? "bg-white/20" : "bg-black/5")}>
                {n ?? "–"}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
