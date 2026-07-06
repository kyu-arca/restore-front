import clsx from "clsx";

export default function Screen({ title, subtitle, actions, className = "", children }) {
  const openHelp = (event) => {
    if (typeof window !== "undefined") {
      const rect = event.currentTarget.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("restore:toggle-page-help", {
        detail: {
          anchor: {
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          },
        },
      }));
    }
  };

  return (
    <div className={clsx("screen", className)}>
      <div className="screen-title-row">
        <div className="screen-title">
          <div className="screen-title-heading">
            <h1>{title}</h1>
            <button
              type="button"
              className="screen-help-button"
              onClick={openHelp}
              aria-label={`${title} 도움말 열기`}
              title={`${title} 도움말`}
            >
              <span aria-hidden="true">?</span>
            </button>
          </div>
          <p>{subtitle}</p>
        </div>
        {actions && <div className="screen-title-actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
