import clsx from "clsx";
import AppIcon from "./AppIcon";

export default function SidebarGroup({ icon, label, open, active, onToggle, children }) {
  return (
    <div className={clsx("sidebar-group", active && "active")}>
      <button
        type="button"
        className={clsx("nav-item", "nav-parent", active && "active")}
        onClick={onToggle}
        aria-expanded={open}
      >
        <AppIcon name={icon} className="nav-icon" />
        <span className="nav-label">{label}</span>
        <AppIcon name="expand_more" className={clsx("nav-chevron", open && "open")} />
      </button>
      {open && <div className="sidebar-submenu">{children}</div>}
    </div>
  );
}
