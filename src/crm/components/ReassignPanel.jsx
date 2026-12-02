import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { assignLeads } from "../../store/slices/assignmentsSlice";
import { fetchLeadAssignments, fetchLeadById } from "../../store/slices/leadsSlice";
import { inputCls, btnPrimary } from "../utils/constants";
import { fullName } from "../utils/format";

// Admin only: give this one lead to a BDE (or move it from one BDE to another)
export default function ReassignPanel({ lead }) {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.users.items);
  const bdes = useMemo(() => users.filter((u) => u.role === "BDE" && u.isActive), [users]);

  const [bdeId, setBdeId] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, text }

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!bdeId) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await dispatch(assignLeads({ leadIds: [lead.id], bdeUserId: bdeId })).unwrap();
      setMsg({ ok: res.assigned > 0, text: res.assigned > 0 ? "Lead assigned." : res.message });
      setBdeId("");
      dispatch(fetchLeadById(lead.id));
      dispatch(fetchLeadAssignments(lead.id));
    } catch (text) {
      setMsg({ ok: false, text: typeof text === "string" ? text : "Could not assign the lead." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="mb-1 text-sm font-bold uppercase tracking-wide text-[#111]/50">
        {lead.assignedToUserId ? "Reassign" : "Assign"}
      </h2>
      <p className="mb-3 text-sm text-[#111]/60">
        {lead.assignedToUserId ? (
          <>
            Currently with <b>{lead.assignedToName}</b>.
          </>
        ) : (
          "This lead is not assigned to anyone yet."
        )}
      </p>

      <form onSubmit={onSubmit} className="grid gap-3">
        <select className={inputCls} value={bdeId} onChange={(e) => setBdeId(e.target.value)} aria-label="BDE">
          <option value="">Choose a BDE…</option>
          {bdes.map((u) => (
            <option key={u.id} value={u.id} disabled={u.id === lead.assignedToUserId}>
              {fullName(u)}
              {u.id === lead.assignedToUserId ? " (current)" : ""}
            </option>
          ))}
        </select>

        {msg && (
          <p
            className={
              "rounded-lg px-3 py-2 text-sm " + (msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-[#B4121F]")
            }
          >
            {msg.text}
          </p>
        )}

        <button type="submit" disabled={saving || !bdeId} className={btnPrimary}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {lead.assignedToUserId ? "Reassign lead" : "Assign lead"}
        </button>
      </form>
    </section>
  );
}
