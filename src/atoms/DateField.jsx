import DatePicker from "react-datepicker";
import { format } from "date-fns";

function toDate(value) {
  if (!value) return null;
  const [year, month, day] = String(value).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function toDateValue(date) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default function DateField({ label, value, onChange, min, max, placeholder = "날짜 선택", className = "", labelClassName = "", disabled = false, isClearable = false, required = false }) {
  return (
    <label className={`restore-date-field ${className}`.trim()}>
      {label && (
        <span className={labelClassName}>
          {label}
          {required && (
            <>
              {" "}
              <span className="required-mark" aria-label="필수">
                *
              </span>
            </>
          )}
        </span>
      )}
      <DatePicker
        selected={toDate(value)}
        onChange={(date) => onChange?.(toDateValue(date))}
        minDate={toDate(min)}
        maxDate={toDate(max)}
        dateFormat="yyyy-MM-dd"
        placeholderText={placeholder}
        className="restore-date-input"
        calendarClassName="restore-date-calendar"
        wrapperClassName="restore-date-picker-wrapper"
        popperClassName="restore-date-popper"
        popperPlacement="bottom-start"
        showPopperArrow={false}
        disabled={disabled}
        isClearable={isClearable}
        autoComplete="off"
        portalId="root"
      />
    </label>
  );
}
