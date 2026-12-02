import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { updateLeadStatus, clearStatusError } from "../../store/slices/leadsSlice";
import { SELECTABLE_STATUSES, inputCls, btnPrimary } from "../utils/constants";
import { localInputValue } from "../utils/format";

// BDE only: change the status of one of their own leads.
// Remarks are required, and a follow-up date and time is required (and must be in the future) for "Follow up".
export default function StatusUpdateForm({ lead }) {
  const dispatch = useDispatch();
  const { statusSaving, statusError } = useSelector((s) => s.leads);

  const [status, setStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [localErr, setLocalErr] = useState("");
  const [done, setDone] = useState("");

  const isFollowUp = status === "FollowUp";

  const onSubmit = async (e) => {
    e.preventDefault();
    setDone("");
    dispatch(clearStatusError());

    if (!status) return setLocalErr("Choose a status.");
    if (!remarks.trim()) return setLocalErr("Remarks are required.");
    if (isFollowUp) {
      if (!followUp) return setLocalErr("Pick a follow-up date and time.");
      if (new Date(followUp).getTime() <= Date.now()) return setLocalErr("Follow-up time must be in the future.");
    }
    setLocalErr("");

    const res = await dispatch(
      updateLeadStatus({
        id: lead.id,
        status,
        remarks: remarks.trim(),
        // datetime-local is in the browser's time zone, toISOString() converts it to UTC
        nextFollowUpAt: isFollowUp ? new Date(followUp).toISOString() : null,
      })
    );
    if (updateLeadStatus.fulfilled.match(res)) {
      setStatus("");
      setRemarks("");
      setFollowUp("");
      setDone("Status updated.");
    }
  };

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#111]/50">Update status</h2>

      <form onSubmit={onSubmit} className="grid gap-3" noValidate>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setDone("");
          }}
          className={inputCls}
          aria-label="Status"
        >
          <option value="">Choose a status…</option>
          {SELECTABLE_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        {isFollowUp && (
          <label className="text-xs font-semibold text-[#111]/60">
            Next follow-up
            <input
              type="datetime-local"
              value={followUp}
              min={localInputValue()}
              onChange={(e) => setFollowUp(e.target.value)}
              className={inputCls + " mt-1"}
            />
          </label>
        )}

        <textarea
          rows={3}
          maxLength={1000}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Remarks (what happened on the call?)"
          className={inputCls}
        />

        {(localErr || statusError) && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-[#B4121F]">{localErr || statusError}</p>
        )}
        {done && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{done}</p>}

        <button type="submit" disabled={statusSaving} className={btnPrimary}>
          {statusSaving && <Loader2 className="h-4 w-4 animate-spin" />} Save status
        </button>
      </form>
    </section>
  );
}
