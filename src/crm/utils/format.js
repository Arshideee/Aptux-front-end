// The API stores UTC but may send dates without a "Z". Treat them as UTC.
export const parseUtc = (value) => {
  if (!value) return null;
  const s = String(value);
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(s);
  const d = new Date(hasZone ? s : s + "Z");
  return isNaN(d.getTime()) ? null : d;
};

export const formatDate = (v) => {
  const d = parseUtc(v);
  return d ? d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
};

export const formatDateTime = (v) => {
  const d = parseUtc(v);
  return d
    ? d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "—";
};

export const fullName = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ") || u?.email || "—";

// 10-digit Indian numbers get the 91 prefix
export const waLink = (mobile) => {
  const d = String(mobile || "").replace(/\D/g, "");
  return `https://wa.me/${d.length === 10 ? "91" + d : d}`;
};

// A follow-up whose time has passed
export const isOverdue = (lead) => {
  if (lead?.status !== "FollowUp" || !lead.nextFollowUpAt) return false;
  const d = parseUtc(lead.nextFollowUpAt);
  return !!d && d.getTime() < Date.now();
};

// Value for <input type="datetime-local"> in the browser's own time zone
export const localInputValue = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
