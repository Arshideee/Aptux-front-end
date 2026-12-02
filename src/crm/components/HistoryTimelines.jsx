import { Loader2 } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDateTime } from "../utils/format";

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#111]/50">{title}</h2>
      {children}
    </section>
  );
}

const Dot = () => <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#E31919]" />;

// items = GET /Leads/{id}/history: { id, status, remarks, nextFollowUpAt, changedByName, changedAt }
export function StatusTimeline({ items, loading }) {
  return (
    <Card title="Status history">
      {loading && items.length === 0 ? (
        <Loader2 className="h-5 w-5 animate-spin text-[#E31919]" />
      ) : items.length === 0 ? (
        <p className="text-sm text-[#111]/50">No status updates yet.</p>
      ) : (
        <ol className="ml-1 border-l border-black/10">
          {items.map((h) => (
            <li key={h.id} className="relative pb-5 pl-5 last:pb-0">
              <Dot />
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={h.status} />
                <span className="text-xs text-[#111]/50">{formatDateTime(h.changedAt)}</span>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap break-words text-sm">{h.remarks}</p>
              {h.nextFollowUpAt && (
                <p className="mt-1 text-xs text-[#111]/60">Next follow-up: {formatDateTime(h.nextFollowUpAt)}</p>
              )}
              <p className="mt-1 text-xs text-[#111]/50">by {h.changedByName || "—"}</p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

// items = GET /Leads/{id}/assignments: { id, fromName, toName, assignedByName, assignedAt }
export function AssignmentTimeline({ items }) {
  return (
    <Card title="Assignment history">
      {items.length === 0 ? (
        <p className="text-sm text-[#111]/50">This lead has never been assigned.</p>
      ) : (
        <ol className="ml-1 border-l border-black/10">
          {items.map((h) => (
            <li key={h.id} className="relative pb-5 pl-5 last:pb-0">
              <Dot />
              <p className="text-sm">
                {h.fromName ? (
                  <>
                    <b>{h.fromName}</b> → <b>{h.toName}</b>
                  </>
                ) : (
                  <>
                    Assigned to <b>{h.toName}</b>
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-[#111]/50">
                by {h.assignedByName || "—"} · {formatDateTime(h.assignedAt)}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
