import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate, formatDateTime, isOverdue } from "../utils/format";

const th = "px-4 py-3 font-semibold";
const td = "px-4 py-3 align-top";

function FollowUp({ lead }) {
  if (!lead.nextFollowUpAt) return <span className="text-[#111]/40">—</span>;
  const late = isOverdue(lead);
  return (
    <span className={late ? "font-bold text-[#B4121F]" : ""}>
      {formatDateTime(lead.nextFollowUpAt)}
      {late && <span className="ml-1 text-xs">(overdue)</span>}
    </span>
  );
}

// variant="admin": shows who the lead is assigned to, optional checkboxes
// variant="bde":   shows the next follow-up and when the lead was assigned
export default function LeadsTable({
  items,
  loading,
  emptyText,
  variant = "admin",
  selectable = false,
  selectedIds = [],
  onToggle,
  onTogglePage,
}) {
  if (loading && items.length === 0) {
    return (
      <div className="grid place-items-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-[#E31919]" />
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-black/15 bg-white py-14 text-center text-[#111]/60">
        {emptyText}
      </div>
    );
  }

  const admin = variant === "admin";
  const allOnPage = items.length > 0 && items.every((l) => selectedIds.includes(l.id));

  return (
    <div className={"transition-opacity " + (loading ? "opacity-60" : "opacity-100")}>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-black/10 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/10 bg-black/[0.02] text-xs uppercase tracking-wide text-[#111]/50">
            <tr>
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all leads on this page"
                    checked={allOnPage}
                    onChange={(e) => onTogglePage(items.map((l) => l.id), e.target.checked)}
                    className="h-4 w-4 accent-[#E31919]"
                  />
                </th>
              )}
              <th className={th}>Lead</th>
              <th className={th}>Mobile</th>
              <th className={th}>City</th>
              {admin && <th className={th}>Ad</th>}
              <th className={th}>Status</th>
              {admin ? <th className={th}>Assigned to</th> : <th className={th}>Next follow-up</th>}
              <th className={th}>{admin ? "Received" : "Assigned"}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((l) => (
              <tr
                key={l.id}
                className={
                  "border-b border-black/5 last:border-0 hover:bg-black/[0.02] " +
                  (selectedIds.includes(l.id) ? "bg-red-50/50" : "")
                }
              >
                {selectable && (
                  <td className="px-4 py-3 align-top">
                    <input
                      type="checkbox"
                      aria-label={`Select ${l.fullName}`}
                      checked={selectedIds.includes(l.id)}
                      onChange={() => onToggle(l.id)}
                      className="h-4 w-4 accent-[#E31919]"
                    />
                  </td>
                )}
                <td className={td}>
                  <Link to={`/crm/leads/${l.id}`} className="font-bold hover:text-[#E31919]">
                    {l.fullName}
                  </Link>
                  <div className="text-xs text-[#111]/50">{l.leadCode}</div>
                </td>
                <td className={td}>{l.mobileNumber}</td>
                <td className={td}>{l.city || "—"}</td>
                {admin && (
                  <td className={td + " max-w-[220px] truncate"} title={l.adName || ""}>
                    {l.adName || "—"}
                  </td>
                )}
                <td className={td}>
                  <StatusBadge status={l.status} />
                </td>
                {admin ? (
                  <td className={td}>{l.assignedToName || <span className="text-[#111]/40">Unassigned</span>}</td>
                ) : (
                  <td className={td + " whitespace-nowrap"}>
                    <FollowUp lead={l} />
                  </td>
                )}
                <td className={td + " whitespace-nowrap"}>
                  {admin ? formatDate(l.receivedAt || l.createdAt) : formatDate(l.assignedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="grid gap-3 md:hidden">
        {items.map((l) => (
          <div
            key={l.id}
            className={
              "flex gap-3 rounded-2xl border border-black/10 bg-white p-4 " +
              (selectedIds.includes(l.id) ? "bg-red-50/50" : "")
            }
          >
            {selectable && (
              <input
                type="checkbox"
                aria-label={`Select ${l.fullName}`}
                checked={selectedIds.includes(l.id)}
                onChange={() => onToggle(l.id)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#E31919]"
              />
            )}
            <Link to={`/crm/leads/${l.id}`} className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-bold">{l.fullName}</div>
                  <div className="text-xs text-[#111]/50">{l.leadCode}</div>
                </div>
                <StatusBadge status={l.status} />
              </div>
              <div className="mt-3 text-sm text-[#111]/70">
                {l.mobileNumber}
                {l.city ? ` · ${l.city}` : ""}
              </div>
              <div className="mt-1 text-xs text-[#111]/50">
                {admin ? (
                  <>
                    {l.assignedToName || "Unassigned"} · {formatDate(l.receivedAt || l.createdAt)}
                  </>
                ) : (
                  <>
                    Assigned {formatDate(l.assignedAt)}
                    {l.nextFollowUpAt && (
                      <>
                        {" · Follow-up "}
                        <FollowUp lead={l} />
                      </>
                    )}
                  </>
                )}
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
