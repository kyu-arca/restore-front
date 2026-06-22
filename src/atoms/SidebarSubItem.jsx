import clsx from "clsx";

export default function SidebarSubItem({ active, disabled = false, onClick, children }) {
  return (
    <button
      type="button"
      className={clsx("sidebar-subitem", active && "active", disabled && "disabled")}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-disabled={disabled}
    >
      {children}
    </button>
  );
}
