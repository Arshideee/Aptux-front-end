import { DATE_RANGES, inputCls } from "../utils/constants";

// value = { range, fromDate, toDate }. onChange gets only the fields that changed.
export default function DateRangePicker({ value, onChange }) {
  const onRange = (range) => {
    if (range === "Custom") onChange({ range });
    else onChange({ range, fromDate: "", toDate: "" });
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="min-w-[160px] text-xs font-semibold text-[#111]/60">
        Date range
        <select value={value.range} onChange={(e) => onRange(e.target.value)} className={inputCls + " mt-1"}>
          {DATE_RANGES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>

      {value.range === "Custom" && (
        <>
          <label className="text-xs font-semibold text-[#111]/60">
            From
            <input
              type="date"
              value={value.fromDate}
              max={value.toDate || undefined}
              onChange={(e) => onChange({ fromDate: e.target.value })}
              className={inputCls + " mt-1"}
            />
          </label>
          <label className="text-xs font-semibold text-[#111]/60">
            To
            <input
              type="date"
              value={value.toDate}
              min={value.fromDate || undefined}
              onChange={(e) => onChange({ toDate: e.target.value })}
              className={inputCls + " mt-1"}
            />
          </label>
        </>
      )}
    </div>
  );
}
