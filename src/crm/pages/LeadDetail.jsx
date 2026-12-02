import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, MessageCircle, Phone } from "lucide-react";
import {
  fetchLeadById,
  fetchLeadHistory,
  fetchLeadAssignments,
  clearLead,
} from "../../store/slices/leadsSlice";
import { fetchUsers } from "../../store/slices/usersSlice";
import { selectIsAdmin } from "../../store/slices/authSlice";
import StatusBadge from "../components/StatusBadge";
import StatusUpdateForm from "../components/StatusUpdateForm";
import ReassignPanel from "../components/ReassignPanel";
import { StatusTimeline, AssignmentTimeline } from "../components/HistoryTimelines";
import { ROUTES, btnGhost } from "../utils/constants";
import { formatDateTime, isOverdue, waLink } from "../utils/format";

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5">
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#111]/50">{title}</h2>
      <dl>{children}</dl>
    </section>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 border-b border-black/5 py-2.5 text-sm last:border-0">
      <dt className="shrink-0 text-[#111]/50">{label}</dt>
      <dd className="break-words text-right font-semibold">{children || "—"}</dd>
    </div>
  );
}

export default function LeadDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const isAdmin = useSelector(selectIsAdmin);
  const { lead: l, leadLoading, leadError, history, historyLoading, assignments } = useSelector((s) => s.leads);

  useEffect(() => {
    dispatch(fetchLeadById(id));
    dispatch(fetchLeadHistory(id));
    if (isAdmin) {
      dispatch(fetchLeadAssignments(id));
      dispatch(fetchUsers()); // for the reassign list
    }
    return () => {
      dispatch(clearLead());
    };
  }, [dispatch, id, isAdmin]);

  const back = (
    <Link to={ROUTES.leads} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#111]/60 hover:text-[#111]">
      <ArrowLeft className="h-4 w-4" /> Back to leads
    </Link>
  );

  if (leadLoading || (!l && !leadError)) {
    return (
      <div>
        {back}
        <div className="grid place-items-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#E31919]" />
        </div>
      </div>
    );
  }

  if (leadError) {
    return (
      <div>
        {back}
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-[#B4121F]">{leadError}</p>
      </div>
    );
  }

  const late = isOverdue(l);

  return (
    <div>
      {back}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{l.fullName}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[#111]/60">
            <span>{l.leadCode}</span>
            <StatusBadge status={l.status} />
            {late && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-[#B4121F]">Follow-up overdue</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <a href={`tel:${l.mobileNumber}`} className={btnGhost}>
            <Phone className="h-4 w-4" /> Call
          </a>
          <a href={waLink(l.mobileNumber)} target="_blank" rel="noreferrer" className={btnGhost}>
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Left: the lead */}
        <div className="grid content-start gap-4">
          <Section title="Contact">
            <Row label="Mobile">{l.mobileNumber}</Row>
            <Row label="City">{l.city}</Row>
            <Row label="Qualification">{l.qualification}</Row>
            <Row label="Age group">{l.ageGroup}</Row>
          </Section>

          <Section title="Follow-up">
            <Row label="Status">
              <StatusBadge status={l.status} />
            </Row>
            <Row label="Latest remarks">{l.latestRemarks}</Row>
            <Row label="Next follow-up">
              {l.nextFollowUpAt ? (
                <span className={late ? "text-[#B4121F]" : ""}>{formatDateTime(l.nextFollowUpAt)}</span>
              ) : null}
            </Row>
            <Row label="Status updated">{l.statusUpdatedAt ? formatDateTime(l.statusUpdatedAt) : null}</Row>
          </Section>

          <Section title="Assignment">
            <Row label="Assigned to">{l.assignedToName}</Row>
            <Row label="Assigned on">{l.assignedAt ? formatDateTime(l.assignedAt) : null}</Row>
          </Section>

          <Section title="Marketing">
            <Row label="Platform">{l.platform}</Row>
            <Row label="Ad">{l.adName}</Row>
            <Row label="Campaign ID">{l.campaignId}</Row>
            <Row label="Source">{l.source}</Row>
            <Row label="Received">{formatDateTime(l.receivedAt)}</Row>
            <Row label="Imported">{formatDateTime(l.createdAt)}</Row>
          </Section>
        </div>

        {/* Right: actions and history */}
        <div className="grid content-start gap-4">
          {isAdmin ? <ReassignPanel lead={l} /> : <StatusUpdateForm lead={l} />}
          <StatusTimeline items={history} loading={historyLoading} />
          {isAdmin && <AssignmentTimeline items={assignments} />}
        </div>
      </div>
    </div>
  );
}
