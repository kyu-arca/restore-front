import { useEffect, useId, useRef, useState } from "react";
import { BUSINESS_TIME_OPTIONS } from "./businessTimeOptions";

export default function BusinessTimeSelect({
  defaultValue = BUSINESS_TIME_OPTIONS[0],
  label,
  onChange,
  required = false,
  value,
}) {
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const buttonId = `${baseId}-button`;
  const listboxId = `${baseId}-listbox`;
  const rootRef = useRef(null);
  const optionRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const selectedValue = value || defaultValue;
  const selectedIndex = Math.max(0, BUSINESS_TIME_OPTIONS.indexOf(selectedValue));

  useEffect(() => {
    if (!open) return undefined;

    const closeOnOutsidePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointerDown);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointerDown);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[selectedIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, selectedIndex]);

  const focusOption = (index) => {
    const nextIndex = (index + BUSINESS_TIME_OPTIONS.length) % BUSINESS_TIME_OPTIONS.length;
    optionRefs.current[nextIndex]?.focus();
  };

  const openAndFocusSelected = () => {
    setOpen(true);
    requestAnimationFrame(() => focusOption(selectedIndex));
  };

  const selectTime = (time) => {
    onChange(time);
    setOpen(false);
    requestAnimationFrame(() => rootRef.current?.querySelector(".business-time-select-trigger")?.focus());
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAndFocusSelected();
    }
  };

  const handleOptionKeyDown = (event, index, time) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOption(index + 1);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOption(index - 1);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectTime(time);
    }
  };

  return (
    <div className={`account-field-block business-time-picker ${open ? "open" : ""}`} ref={rootRef}>
      <label className="account-field-label" id={labelId}>
        {label}
        {required && (
          <>
            {" "}
            <span className="required-mark" aria-label="필수">
              *
            </span>
          </>
        )}
      </label>
      <button
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-labelledby={`${labelId} ${buttonId}`}
        className="business-time-select-trigger"
        id={buttonId}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        type="button"
      >
        <span className="business-time-select-value">{selectedValue}</span>
        <span className="material-symbols-rounded business-time-select-chevron" aria-hidden="true">
          expand_more
        </span>
      </button>
      {open && (
        <div
          aria-labelledby={labelId}
          className="business-time-listbox"
          id={listboxId}
          role="listbox"
          tabIndex={-1}
        >
          {BUSINESS_TIME_OPTIONS.map((time, index) => {
            const selected = time === selectedValue;
            return (
              <button
                aria-selected={selected}
                className={selected ? "business-time-option active" : "business-time-option"}
                key={time}
                onClick={() => selectTime(time)}
                onKeyDown={(event) => handleOptionKeyDown(event, index, time)}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                role="option"
                type="button"
              >
                <span>{time}</span>
                {selected && (
                  <span className="material-symbols-rounded" aria-hidden="true">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
