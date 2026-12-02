import { statusMeta } from "../utils/constants";

export default function StatusBadge({ status }) {
  const m = statusMeta(status);
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${m.tone}`}>
      {m.label}
    </span>
  );
}
