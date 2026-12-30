import { useEffect, useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import {
  jalaliToIso,
  jalMonthLength,
  isoToJalali,
  persianMonths,
  toJalali,
} from "../utils/jalali";

/*
 * انتخابگر تاریخ شمسی (جلالی)
 * - سه دراپ‌داون: سال / ماه / روز — کاملاً هماهنگ با دیزاین‌سیستم talar
 * - مقدار (value) همان ISO میلادی yyyy-mm-dd است که بک‌اند انتظار دارد
 * - سال‌های معقول تولد: ۱۲۹۰ تا ۱۳۸۵
 */

const START_YEAR = 1290;
const END_YEAR = 1385;

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function toFa(n: number): string {
  return String(n)
    .split("")
    .map((d) => FA_DIGITS[Number(d)] ?? d)
    .join("");
}

interface JalaliDatePickerProps {
  value: string; // ISO میلادی yyyy-mm-dd یا ""
  onChange: (iso: string) => void;
  id?: string;
}

export default function JalaliDatePicker({
  value,
  onChange,
  id,
}: JalaliDatePickerProps) {
  const parsed = value ? isoToJalali(value) : null;

  const currentYear = useMemo(() => {
    const today = new Date();
    return toJalali(
      today.getFullYear(),
      today.getMonth() + 1,
      today.getDate(),
    )[0];
  }, []);

  const [year, setYear] = useState<number>(parsed?.[0] ?? currentYear - 30);
  const [month, setMonth] = useState<number>(parsed?.[1] ?? 1);
  const [day, setDay] = useState<number>(parsed?.[2] ?? 1);

  // همگام‌سازی با مقدار بیرونی
  useEffect(() => {
    if (parsed) {
      setYear(parsed[0]);
      setMonth(parsed[1]);
      setDay(parsed[2]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const monthLen = jalMonthLength(year, month);

  useEffect(() => {
    if (day > monthLen) {
      setDay(monthLen);
    }
  }, [monthLen, day]);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = END_YEAR; y >= START_YEAR; y -= 1) list.push(y);
    return list;
  }, []);

  const days = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d <= monthLen; d += 1) list.push(d);
    return list;
  }, [monthLen]);

  const selectStyle: React.CSSProperties = {
    border: "none",
    outline: "none",
    background: "transparent",
    padding: "13px 12px",
    fontSize: 14,
    fontWeight: 700,
    color: "var(--ink)",
    flex: 1,
    minWidth: 0,
    cursor: "pointer",
    fontFamily: "inherit",
  };

  const wrapStyle = (hasValue: boolean): React.CSSProperties => ({
    display: "flex",
    alignItems: "center",
    gap: 4,
    borderRadius: 12,
    border: hasValue ? "1px solid var(--line2)" : "1px solid var(--orange-line)",
    background: hasValue ? "#fff" : "var(--orange-soft)",
    padding: 0,
  });

  const emit = (y: number, m: number, d: number) => {
    onChange(jalaliToIso(y, m, d));
  };

  return (
    <div className="auth-field" style={wrapStyle(Boolean(value))} id={id}>
      <select
        aria-label="سال تولد"
        value={year}
        onChange={(e) => {
          const y = Number(e.target.value);
          setYear(y);
          emit(y, month, Math.min(day, jalMonthLength(y, month)));
        }}
        style={selectStyle}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {toFa(y)}
          </option>
        ))}
      </select>

      <span style={{ color: "var(--line2)" }}>|</span>

      <select
        aria-label="ماه تولد"
        value={month}
        onChange={(e) => {
          const m = Number(e.target.value);
          setMonth(m);
          emit(year, m, Math.min(day, jalMonthLength(year, m)));
        }}
        style={selectStyle}
      >
        {persianMonths.map((m, i) => (
          <option key={m} value={i + 1}>
            {m}
          </option>
        ))}
      </select>

      <span style={{ color: "var(--line2)" }}>|</span>

      <select
        aria-label="روز تولد"
        value={day}
        onChange={(e) => {
          const d = Number(e.target.value);
          setDay(d);
          emit(year, month, d);
        }}
        style={selectStyle}
      >
        {days.map((d) => (
          <option key={d} value={d}>
            {toFa(d)}
          </option>
        ))}
      </select>

      <CalendarDays
        className="ic"
        style={{ marginInlineEnd: 10, color: "var(--ink3)", flexShrink: 0 }}
      />
    </div>
  );
}

