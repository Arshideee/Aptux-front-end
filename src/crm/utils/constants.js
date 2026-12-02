export const ROUTES = {
  login: "/login",
  crm: "/crm",
  leads: "/crm/leads",
  users: "/crm/users",
  changePassword: "/crm/change-password",
};

// Values match the LeadStatus enum in the API exactly
export const LEAD_STATUSES = [
  { value: "New", label: "New", tone: "bg-black/5 text-[#111]" },
  { value: "NotConnected", label: "Not connected", tone: "bg-amber-50 text-amber-700" },
  { value: "FollowUp", label: "Follow up", tone: "bg-blue-50 text-blue-700" },
  { value: "Disqualified", label: "Disqualified", tone: "bg-zinc-100 text-zinc-600" },
  { value: "NotInterested", label: "Not interested", tone: "bg-red-50 text-[#B4121F]" },
  { value: "MayBuyLater", label: "May buy later", tone: "bg-violet-50 text-violet-700" },
  { value: "Enrolled", label: "Enrolled", tone: "bg-emerald-50 text-emerald-700" },
  { value: "AlreadyEnrolled", label: "Already enrolled", tone: "bg-teal-50 text-teal-700" },
];

export const statusMeta = (value) =>
  LEAD_STATUSES.find((s) => s.value === value) || { value, label: value || "—", tone: "bg-black/5 text-[#111]" };

// "New" is set by the system only, so a BDE cannot pick it
export const SELECTABLE_STATUSES = LEAD_STATUSES.filter((s) => s.value !== "New");

// Matches DateRangePreset in the API
export const DATE_RANGES = [
  { value: "AllTime", label: "All time" },
  { value: "Today", label: "Today" },
  { value: "Yesterday", label: "Yesterday" },
  { value: "ThisMonth", label: "This month" },
  { value: "Custom", label: "Custom range" },
];

// BDE menu: `value` is the LeadView sent to /Leads/my, `count` is the key in /Leads/my/counts
export const MY_VIEWS = [
  { value: "All", label: "My all leads", count: "myAllLeads" },
  { value: "Today", label: "Today's leads", count: "todaysLeads" },
  { value: "NotConnected", label: "Not connected", count: "notConnected" },
  { value: "FollowUp", label: "Follow up", count: "followUp" },
  { value: "Disqualified", label: "Disqualified", count: "disqualified" },
  { value: "NotInterested", label: "Not interested", count: "notInterested" },
  { value: "MayBuyLater", label: "May buy later", count: "mayBuyLater" },
  { value: "Enrolled", label: "Enrolled", count: "enrolled" },
  { value: "AlreadyEnrolled", label: "Already enrolled", count: "alreadyEnrolled" },
];

export const ROLES = ["Admin", "BDE"];

export const MAX_ASSIGN = 1000; // the API accepts at most 1000 leads per request

// Shared Tailwind class strings
export const inputCls =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-[#E31919] focus:ring-2 focus:ring-[#E31919]/20";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#E31919] px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-semibold transition hover:bg-black/5 disabled:opacity-50";
