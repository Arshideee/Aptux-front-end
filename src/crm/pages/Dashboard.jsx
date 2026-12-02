import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { selectUser, selectIsAdmin } from "../../store/slices/authSlice";
import { fetchPerformance, setPerfRange } from "../../store/slices/performanceSlice";
import { fetchMyCounts, resetFilters, setFilters } from "../../store/slices/leadsSlice";
import DateRangePicker from "../components/DateRangePicker";
import { MY_VIEWS, ROUTES, btnGhost } from "../utils/constants";

export default function Dashboard() {
  const isAdmin = useSelector(selectIsAdmin);
  return isAdmin ? <AdminDashboard /> : <BdeDashboard />;
}

/* ------------------------------ Admin ------------------------------ */

const PERF_COLUMNS = [
  { key: "totalAssigned", label: "Assigned" },
  { key: "todaysAssigned", label: "Today" },
  { key: "newLeads", label: "New" },
  { key: "notConnected", label: "Not connected", status: "NotConnected" },
  { key: "followUp", label: "Follow up", status: "FollowUp" },
  { key: "disqualified", label: "Disqualified", status: "Disqualified" },
  { key: "notInterested", label: "Not interested", status: "NotInterested" },
  { key: "mayBuyLater", label: "May buy later", status: "MayBuyLater" },
  { key: "enrolled", label: "Enrolled", status: "Enrolled" },
  { key: "alreadyEnrolled", label: "Already enrolled", status: "AlreadyEnrolled" },
];

function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const { range, fromDate, toDate, report, loading, error } = useSelector((s) => s.performance);

  useEffect(() => {
    dispatch(fetchPerformance());
  }, [dispatch, range, fromDate, toDate]);

  // A click opens the Leads page with that filter applied
  const openLeads = (patch) => {
    dispatch(resetFilters());
    if (patch) dispatch(setFilters(patch));
    navigate(ROUTES.leads);
  };

  const totals = report?.totals;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome, {user?.firstName || user?.email}</h1>
          <p className="mt-1 text-[#111]/60">How your BDEs are doing.</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <DateRangePicker value={{ range, fromDate, toDate }} onChange={(patch) => dispatch(setPerfRange(patch))} />
          <button className={btnGhost} onClick={() => dispatch(fetchPerformance())} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
          </button>
        </div>
      </div>

      {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-[#B4121F]">{error}</p>}

      {!report && loading && (
        <div className="grid place-items-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#E31919]" />
        </div>
      )}

      {report && (
        <div className={"transition-opacity " + (loading ? "opacity-60" : "")}>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card index={0} label="Unassigned leads" value={report.unassignedLeads} accent big onClick={() => openLeads({ unassigned: true })} />
            <Card index={1} label="Assigned to BDEs" value={totals?.totalAssigned ?? 0} big />
            <Card index={2} label="Not called yet" value={totals?.newLeads ?? 0} big />
          </div>

          <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-[#111]/50">Team totals by status</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PERF_COLUMNS.filter((c) => c.status).map((c, i) => (
              <Card
                key={c.key}
                index={i + 3}
                label={c.label}
                value={totals?.[c.key] ?? 0}
                onClick={() => openLeads({ status: c.status })}
              />
            ))}
          </div>

          <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-[#111]/50">By BDE</h2>
          {report.bdes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/15 bg-white py-12 text-center text-[#111]/60">
              No BDEs yet. Add one on the Users page.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-black/10 bg-black/[0.02] text-xs uppercase tracking-wide text-[#111]/50">
                  <tr>
                    <th className="px-4 py-3 font-semibold">BDE</th>
                    {PERF_COLUMNS.map((c) => (
                      <th key={c.key} className="whitespace-nowrap px-3 py-3 text-right font-semibold">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.bdes.map((b) => (
                    <tr key={b.bdeUserId} className="border-b border-black/5 last:border-0 hover:bg-black/[0.02]">
                      <td className="whitespace-nowrap px-4 py-3">
                        <button
                          className="font-bold hover:text-[#E31919]"
                          onClick={() => openLeads({ assignedToUserId: b.bdeUserId })}
                        >
                          {b.bdeName}
                        </button>
                        {!b.isActive && <span className="ml-2 text-xs text-[#111]/40">deactivated</span>}
                      </td>
                      {PERF_COLUMNS.map((c) => (
                        <td key={c.key} className="px-3 py-3 text-right tabular-nums">
                          {b[c.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {totals && (
                  <tfoot className="border-t border-black/10 bg-black/[0.02] font-bold">
                    <tr>
                      <td className="px-4 py-3">Total</td>
                      {PERF_COLUMNS.map((c) => (
                        <td key={c.key} className="px-3 py-3 text-right tabular-nums">
                          {totals[c.key]}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------- BDE ------------------------------- */

function BdeDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const counts = useSelector((s) => s.leads.myCounts);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (showToast = false) => {
    setRefreshing(true);
    try {
      await dispatch(fetchMyCounts()).unwrap();
      if (showToast) toast.success("Dashboard refreshed");
    } catch (e) {
      // the axios interceptor shows the error toast
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (view) => navigate(`${ROUTES.leads}?view=${view}`);
  const overdue = counts?.overdueFollowUps || 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome, {user?.firstName || user?.email}</h1>
          <p className="mt-1 text-[#111]/60">Your leads at a glance.</p>
        </div>
        <button className={btnGhost} onClick={() => load(true)} disabled={refreshing}>
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
        </button>
      </div>

      {!counts && (
        <div className="grid place-items-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#E31919]" />
        </div>
      )}

      {counts && (
        <div className={"transition-opacity " + (refreshing ? "opacity-60" : "")}>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card index={0} big label="Today's leads" value={counts.todaysLeads} onClick={() => open("Today")} />
            <Card index={1} big label="Follow-ups" value={counts.followUp} onClick={() => open("FollowUp")} />
            <Card index={2} big accent={overdue > 0} label="Overdue follow-ups" value={overdue} onClick={() => open("FollowUp")} />
            <Card index={3} big label="My all leads" value={counts.myAllLeads} onClick={() => open("All")} />
          </div>

          <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-[#111]/50">By status</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MY_VIEWS.filter((v) => !["All", "Today", "FollowUp"].includes(v.value)).map((v, i) => (
              <Card key={v.value} index={i + 4} label={v.label} value={counts[v.count]} onClick={() => open(v.value)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Shared ------------------------------ */

function Card({ label, value, big, accent, onClick, index = 0 }) {
  const Tag = onClick ? motion.button : motion.div;
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 12) * 0.03, ease: [0.2, 0.9, 0.2, 1] }}
      className={
        "rounded-2xl border border-black/10 bg-white p-5 text-left " +
        (onClick ? "transition hover:border-[#E31919]/50 hover:shadow-sm" : "")
      }
    >
      <div className="text-sm font-semibold text-[#111]/60">{label}</div>
      <div className={(big ? "text-4xl " : "text-3xl ") + "mt-1 font-extrabold " + (accent ? "text-[#E31919]" : "")}>
        {value ?? 0}
      </div>
    </Tag>
  );
}