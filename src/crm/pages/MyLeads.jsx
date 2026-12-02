import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { fetchMyLeads, fetchMyCounts } from "../../store/slices/leadsSlice";
import LeadsTable from "../components/LeadsTable";
import MyLeadsMenu from "../components/MyLeadsMenu";
import Pagination from "../components/Pagination";
import useDebounce from "../hooks/useDebounce";
import { MY_VIEWS, inputCls } from "../utils/constants";

// BDE: the menu with live counts on the left, the leads of the chosen view on the right.
// The view lives in the address (?view=FollowUp), so the dashboard can link straight to it.
export default function MyLeads() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { items, total, totalPages, pageSize, loading, error, myCounts } = useSelector((s) => s.leads);

  const wanted = params.get("view");
  const view = MY_VIEWS.some((v) => v.value === wanted) ? wanted : "All";
  const label = MY_VIEWS.find((v) => v.value === view)?.label ?? "My leads";

  const [search, setSearch] = useState("");
  const debounced = useDebounce(search, 400);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchMyCounts());
  }, [dispatch]);

  // Back to page 1 when the view or the search changes
  useEffect(() => {
    setPage(1);
  }, [view, debounced]);

  useEffect(() => {
    dispatch(fetchMyLeads({ view, search: debounced.trim(), page }));
  }, [dispatch, view, debounced, page]);

  const onView = (v) => setParams(v === "All" ? {} : { view: v });

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight">{label}</h1>
        <p className="text-sm text-[#111]/60">
          {total} {total === 1 ? "lead" : "leads"}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[250px_1fr]">
        <MyLeadsMenu counts={myCounts} view={view} onSelect={onView} />

        <div className="min-w-0">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 h-[18px] w-[18px] text-[#111]/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, mobile or lead code"
              className={inputCls + " bg-white pl-10"}
            />
          </div>

          {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-[#B4121F]">{error}</p>}

          <LeadsTable
            variant="bde"
            items={items}
            loading={loading}
            emptyText={
              debounced
                ? "No leads match your search."
                : view === "All"
                ? "No leads are assigned to you yet."
                : `No leads in “${label}”.`
            }
          />

          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            totalPages={totalPages}
            onPage={(p) => {
              setPage(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>
    </div>
  );
}
