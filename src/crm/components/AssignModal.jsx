import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";
import { assignLeads, distributeLeads, distributeQuantities } from "../../store/slices/assignmentsSlice";
import { MAX_ASSIGN, inputCls, btnPrimary, btnGhost } from "../utils/constants";
import { fullName } from "../utils/format";

const TABS = [
  { id: "one", label: "One BDE" },
  { id: "split", label: "Split equally" },
  { id: "quantity", label: "By quantity" },
];

function AssignForm({ selectedIds, initialTab, onClose, onDone }) {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.users.items);
  const bdes = useMemo(() => users.filter((u) => u.role === "BDE" && u.isActive), [users]);

  const [tab, setTab] = useState(initialTab);
  const [bdeId, setBdeId] = useState("");
  const [picked, setPicked] = useState([]); // split: chosen BDE ids
  const [qty, setQty] = useState({}); // quantity: bdeId -> text
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const count = selectedIds.length;
  const needsSelection = tab !== "quantity";
  const tooMany = needsSelection && count > MAX_ASSIGN;

  const allocations = bdes
    .map((u) => ({ bdeUserId: u.id, count: Math.floor(Number(qty[u.id]) || 0) }))
    .filter((a) => a.count > 0);
  const totalQty = allocations.reduce((n, a) => n + a.count, 0);
  const qtyInvalid = allocations.some((a) => a.count > 1000);

  let canSubmit = false;
  if (tab === "one") canSubmit = !!bdeId && count > 0 && !tooMany;
  if (tab === "split") canSubmit = picked.length > 0 && count > 0 && !tooMany;
  if (tab === "quantity") canSubmit = allocations.length > 0 && !qtyInvalid;

  const togglePicked = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      let res;
      if (tab === "one") res = await dispatch(assignLeads({ leadIds: selectedIds, bdeUserId: bdeId })).unwrap();
      else if (tab === "split") res = await dispatch(distributeLeads({ leadIds: selectedIds, bdeUserIds: picked })).unwrap();
      else res = await dispatch(distributeQuantities({ allocations })).unwrap();
      onDone(res.message);
      onClose();
    } catch (msg) {
      setError(typeof msg === "string" ? msg : "Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="flex rounded-lg bg-black/5 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setError("");
            }}
            className={
              "flex-1 rounded-md px-3 py-2 text-sm font-semibold transition " +
              (tab === t.id ? "bg-white shadow-sm" : "text-[#111]/60 hover:text-[#111]")
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {needsSelection ? (
        <p className={"text-sm " + (count === 0 || tooMany ? "text-[#B4121F]" : "text-[#111]/70")}>
          {count === 0
            ? "Select leads in the table first."
            : tooMany
            ? `You selected ${count} leads. The limit is ${MAX_ASSIGN} per assignment.`
            : `${count} selected ${count === 1 ? "lead" : "leads"}.`}
        </p>
      ) : (
        <p className="text-sm text-[#111]/70">
          Each BDE gets the number you enter, taken from the unassigned leads, oldest first. Your table selection is not used.
        </p>
      )}

      {bdes.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          There are no active BDEs. Add one on the Users page first.
        </p>
      ) : (
        <>
          {tab === "one" && (
            <select className={inputCls} value={bdeId} onChange={(e) => setBdeId(e.target.value)}>
              <option value="">Choose a BDE…</option>
              {bdes.map((u) => (
                <option key={u.id} value={u.id}>
                  {fullName(u)}
                </option>
              ))}
            </select>
          )}

          {tab === "split" && (
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold">Choose the BDEs</span>
                <button
                  type="button"
                  className="text-[#E31919] hover:underline"
                  onClick={() => setPicked(picked.length === bdes.length ? [] : bdes.map((u) => u.id))}
                >
                  {picked.length === bdes.length ? "Clear" : "Select all"}
                </button>
              </div>
              <div className="grid max-h-56 gap-1 overflow-y-auto rounded-lg border border-black/10 p-2">
                {bdes.map((u) => (
                  <label key={u.id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-black/5">
                    <input
                      type="checkbox"
                      checked={picked.includes(u.id)}
                      onChange={() => togglePicked(u.id)}
                      className="h-4 w-4 accent-[#E31919]"
                    />
                    <span className="text-sm font-semibold">{fullName(u)}</span>
                  </label>
                ))}
              </div>
              {picked.length > 0 && count > 0 && (
                <p className="mt-2 text-xs text-[#111]/60">
                  About {Math.floor(count / picked.length)}
                  {count % picked.length ? `–${Math.ceil(count / picked.length)}` : ""} leads each.
                </p>
              )}
            </div>
          )}

          {tab === "quantity" && (
            <div>
              <div className="grid max-h-60 gap-2 overflow-y-auto rounded-lg border border-black/10 p-3">
                {bdes.map((u) => (
                  <label key={u.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{fullName(u)}</span>
                    <input
                      type="number"
                      min="0"
                      max="1000"
                      inputMode="numeric"
                      placeholder="0"
                      value={qty[u.id] ?? ""}
                      onChange={(e) => setQty((q) => ({ ...q, [u.id]: e.target.value }))}
                      className={inputCls + " w-24 text-right"}
                    />
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#111]/60">
                Total: <b>{totalQty}</b> leads{qtyInvalid ? " (max 1000 per BDE)" : ""}
              </p>
            </div>
          )}
        </>
      )}

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-[#B4121F]">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className={btnGhost}>
          Cancel
        </button>
        <button type="submit" disabled={saving || !canSubmit} className={btnPrimary}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {tab === "one" ? "Assign" : tab === "split" ? "Split and assign" : "Assign quantities"}
        </button>
      </div>
    </form>
  );
}

// The form lives inside the Modal, so it starts fresh every time the modal opens
export default function AssignModal({ open, onClose, selectedIds, initialTab = "one", onDone }) {
  return (
    <Modal open={open} onClose={onClose} title="Assign leads" width="max-w-lg">
      <AssignForm selectedIds={selectedIds} initialTab={initialTab} onClose={onClose} onDone={onDone} />
    </Modal>
  );
}
