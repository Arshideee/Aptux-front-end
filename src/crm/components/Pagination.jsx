import { ChevronLeft, ChevronRight } from "lucide-react";
import { btnGhost } from "../utils/constants";

export default function Pagination({ page, pageSize, total, totalPages, onPage }) {
  if (!total) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-[#111]/60">
        Showing {from}–{to} of {total}
      </span>
      <div className="flex items-center gap-2">
        <button className={btnGhost} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <span className="px-1 font-semibold">
          {page} / {Math.max(totalPages, 1)}
        </span>
        <button className={btnGhost} disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
