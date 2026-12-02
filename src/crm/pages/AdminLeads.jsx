import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Download, Loader2, RefreshCw, Shuffle, UserPlus, X } from "lucide-react";
import {
  fetchLeads,
  setPage,
  syncLeads,
  exportLeads,
  toggleSelected,
  setPageSelection,
  clearSelection,
  clearSyncMessage,
  clearExportError,
} from "../../store/slices/leadsSlice";
import { fetchUsers } from "../../store/slices/usersSlice";
import LeadFilters from "../components/LeadFilters";
import LeadsTable from "../components/LeadsTable";
import Pagination from "../components/Pagination";
import AssignModal from "../components/AssignModal";
import { MAX_ASSIGN, btnGhost, btnPrimary } from "../utils/constants";

function Banner({ ok, children, onClose }) {
  return (
    <div
      className={
        "mb-4 flex items-start justify-between gap-3 rounded-lg px-4 py-3 text-sm " +
        (ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-[#B4121F]")
      }
    >
      <span>{children}</span>
      <button onClick={onClose} aria-label="Dismiss">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function AdminLeads() {
  const dispatch = useDispatch();
  const {
    items, total, totalPages, page, pageSize, filters, loading, error,
    selectedIds, syncing, syncMessage, syncOk, exporting, exportError,
  } = useSelector((s) => s.leads);

  const [modal, setModal] = useState({ open: false, tab: "one" });
  const [assignMsg, setAssignMsg] = useState("");

  // The assign dialog and the "assigned to" filter both need the user list
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  // Reload whenever a filter or the page changes
  useEffect(() => {
    dispatch(fetchLeads());
  }, [dispatch, filters, page, pageSize]);

  const filtered =
    filters.search || filters.status || filters.assignedToUserId || filters.unassigned || filters.range !== "AllTime";

  const openAssign = (tab) => {
    setAssignMsg("");
    setModal({ open: true, tab });
  };

  const onAssigned = (message) => {
    setAssignMsg(message);
    dispatch(clearSelection());
    dispatch(fetchLeads());
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Leads</h1>
          <p className="text-sm text-[#111]/60">
            {total} {total === 1 ? "lead" : "leads"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => openAssign("quantity")} className={btnGhost}>
            <Shuffle className="h-4 w-4" /> Distribute by quantity
          </button>
          <button onClick={() => dispatch(exportLeads())} disabled={exporting} className={btnGhost}>
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export CSV
          </button>
          <button onClick={() => dispatch(syncLeads())} disabled={syncing} className={btnPrimary}>
            {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {syncing ? "Syncing…" : "Sync from Google Sheet"}
          </button>
        </div>
      </div>

      {syncMessage && (
        <Banner ok={syncOk} onClose={() => dispatch(clearSyncMessage())}>
          {syncMessage}
        </Banner>
      )}
      {assignMsg && (
        <Banner ok onClose={() => setAssignMsg("")}>
          {assignMsg}
        </Banner>
      )}
      {exportError && (
        <Banner ok={false} onClose={() => dispatch(clearExportError())}>
          {exportError}
        </Banner>
      )}

      <LeadFilters />

      {/* Selection bar */}
      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E31919]/30 bg-red-50/60 px-4 py-3">
          <div className="text-sm font-semibold">
            {selectedIds.length} selected
            {selectedIds.length > MAX_ASSIGN && (
              <span className="ml-2 font-normal text-[#B4121F]">(max {MAX_ASSIGN} per assignment)</span>
            )}
          </div>
          <div className="flex gap-2">
            <button className={btnPrimary} onClick={() => openAssign("one")}>
              <UserPlus className="h-4 w-4" /> Assign to a BDE
            </button>
            <button className={btnGhost} onClick={() => openAssign("split")}>
              <Shuffle className="h-4 w-4" /> Split equally
            </button>
            <button className={btnGhost} onClick={() => dispatch(clearSelection())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-[#B4121F]">{error}</p>}

      <LeadsTable
        variant="admin"
        items={items}
        loading={loading}
        selectable
        selectedIds={selectedIds}
        onToggle={(id) => dispatch(toggleSelected(id))}
        onTogglePage={(ids, selected) => dispatch(setPageSelection({ ids, selected }))}
        emptyText={
          filtered
            ? "No leads match your filters."
            : "No leads yet. Click “Sync from Google Sheet” to import them."
        }
      />

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        totalPages={totalPages}
        onPage={(p) => {
          dispatch(setPage(p));
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <AssignModal
        open={modal.open}
        initialTab={modal.tab}
        selectedIds={selectedIds}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
        onDone={onAssigned}
      />
    </div>
  );
}
