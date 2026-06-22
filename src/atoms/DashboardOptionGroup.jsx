import clsx from "clsx";

export default function DashboardOptionGroup({ title, description, maxCount, selected, options, onToggle }) {
  const selectedCount = selected.length;

  return (
    <section className="dashboard-option-group">
      <div className="dashboard-option-group-head">
        <div><b>{title}</b><small>{description}</small></div>
        <span>{selectedCount}/{maxCount}</span>
      </div>
      <div className="dashboard-option-list">
        {options.map(([key, label]) => {
          const isSelected = selected.includes(key);
          const isLocked = !isSelected && selectedCount >= maxCount;

          return (
            <label key={key} className={clsx(isSelected && "selected", isLocked && "disabled locked")} aria-disabled={isLocked} title={isLocked ? `${title}는 최대 ${maxCount}개까지 선택할 수 있습니다.` : undefined}>
              <input type="checkbox" checked={isSelected} disabled={isLocked} onChange={() => onToggle(key)} />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
