import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, X } from "lucide-react";
import { setFilters, resetFilters } from "../../store/slices/leadsSlice";
import { LEAD_STATUSES, inputCls, btnGhost } from "../utils/constants";
import { fullName } from "../utils/format";
import useDebounce from "../hooks/useDebounce";
import DateRangePicker from "./DateRangePicker";

// Admin filters for the full lead list
export default function LeadFilters() {
  const dispatch = useDispatch();
  const filters = useSelector((s) => s.leads.filters);
  const users = useSelector((s) => s.users.items);

  const [search, setSearch] = useState(filters.search);
  const debounced = useDebounce(search, 400);

  // Send the search to the store 400 ms after the user stops typing
  useEffect(() => {
    if (debounced !== filters.search) dispatch(setFilters({ search: debounced }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const bdes = users.filter((u) => u.role === "BDE");

  const assignee = filters.unassigned ? "__unassigned" : filters.assignedToUserId || "";
  const onAssignee = (v) => {
    if (v === "__unassigned") dispatch(setFilters({ unassigned: true, assignedToUserId: "" }));
    else dispatch(setFilters({ unassigned: false, assignedToUserId: v }));
  };

  const hasFilters =
    search ||
    filters.status ||
    filters.assignedToUserId ||
    filters.unassigned ||
    filters.range !== "AllTime";

  const onReset = () => {
    setSearch("");
    dispatch(resetFilters());
  };

  return (
    <div className="mb-4 rounded-2xl border border-black/10 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-3 h-[18px] w-[18px] text-[#111]/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, mobile or lead code"
            className={inputCls + " pl-10"}
          />
        </div>

        <select value={filters.status} onChange={(e) => dispatch(setFilters({ status: e.target.value }))} className={inputCls}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <select value={assignee} onChange={(e) => onAssignee(e.target.value)} className={inputCls}>
          <option value="">Everyone</option>
          <option value="__unassigned">Unassigned only</option>
          {bdes.map((u) => (
            <option key={u.id} value={u.id}>
              {fullName(u)}
              {u.isActive ? "" : " (deactivated)"}
            </option>
          ))}
        </select>

        <div className="sm:col-span-2 lg:col-span-3">
          <DateRangePicker value={filters} onChange={(patch) => dispatch(setFilters(patch))} />
        </div>

        {hasFilters && (
          <div className="flex items-end">
            <button onClick={onReset} className={btnGhost}>
              <X className="h-4 w-4" /> Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
