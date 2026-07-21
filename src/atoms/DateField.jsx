import DatePicker, { registerLocale } from "react-datepicker";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

registerLocale("ko", ko);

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

function CalendarHeader({
  date,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled,
  nextMonthButtonDisabled,
}) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return (
    <div className="restore-date-calendar-header">
      <button
        type="button"
        className="restore-date-calendar-nav"
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
        aria-label="이전 달"
      >
        ‹
      </button>
      <strong aria-live="polite">
        {year}.{month}
      </strong>
      <button
        type="button"
        className="restore-date-calendar-nav"
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
        aria-label="다음 달"
      >
        ›
      </button>
    </div>
  );
}

export default function DateField({
  label,
  value,
  onChange,
  min,
  max,
  placeholder = "날짜 선택",
  className = "",
  labelClassName = "",
  disabled = false,
  isClearable = false,
  required = false,
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
}) {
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
        aria-label={ariaLabel || label || placeholder}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        onChange={(date) => onChange?.(toDateValue(date))}
        minDate={toDate(min)}
        maxDate={toDate(max)}
        dateFormat="yyyy-MM-dd"
        locale="ko"
        renderCustomHeader={(headerProps) => (
          <CalendarHeader {...headerProps} />
        )}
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
