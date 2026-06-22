export function Pagination({ page, onChange }) {
  return (
    <div className="pagination-buttons">
      {[1, 2, 3].map((number) => <button key={number} className={page === number ? "active" : ""} onClick={() => onChange(number)}>{number}</button>)}
    </div>
  );
}

export function SidebarGroup({ icon, label, open, active, onToggle, children }) {
  return (
    <div className={`sidebar-group ${active ? "active" : ""}`}>
      <button
        type="button"
        className={`nav-item nav-parent ${active ? "active" : ""}`}
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="nav-icon material-symbols-rounded" aria-hidden="true">{icon}</span>
        <span className="nav-label">{label}</span>
        <span className={`nav-chevron material-symbols-rounded ${open ? "open" : ""}`} aria-hidden="true">expand_more</span>
      </button>
      {open && <div className="sidebar-submenu">{children}</div>}
    </div>
  );
}

export function SidebarSubItem({ active, disabled = false, onClick, children }) {
  return (
    <button
      type="button"
      className={`sidebar-subitem ${active ? "active" : ""} ${disabled ? "disabled" : ""}`}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-disabled={disabled}
    >
      {children}
    </button>
  );
}

export function SidebarSectionLabel({ children }) {
  return <div className="sidebar-section-label">{children}</div>;
}

export function AdminToolbar({ placeholder }) {
  return (
    <section className="card admin-toolbar">
      <input placeholder={placeholder} />
      <select><option>전체 상태</option><option>정상</option><option>휴면</option></select>
      <select><option>최신순</option><option>이름순</option></select>
      <button className="primary" onClick={() => window.alert("검색 조건을 적용했습니다.")}>검색</button>
    </section>
  );
}

export function AdminSimpleTable({ rows }) {
  return (
    <div className="simple-admin-table">
      {rows.length === 0 ? (
        <div className="empty-state small">조회 결과가 없습니다.</div>
      ) : (
        rows.map((row, index) => (
          <div className="simple-admin-row" key={index}>
            {row.map((cell, cellIndex) => <span key={cellIndex}>{cell}</span>)}
          </div>
        ))
      )}
    </div>
  );
}

export function DashboardOptionGroup({ title, description, maxCount, selected, options, onToggle }) {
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
            <label key={key} className={`${isSelected ? "selected" : ""} ${isLocked ? "disabled locked" : ""}`} aria-disabled={isLocked} title={isLocked ? `${title}는 최대 ${maxCount}개까지 선택할 수 있습니다.` : undefined}>
              <input type="checkbox" checked={isSelected} disabled={isLocked} onChange={() => onToggle(key)} />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

export function Screen({ title, subtitle, actions, className = "", children }) {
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
    <div className={`screen ${className}`.trim()}>
      <div className="screen-title-row">
        <div className="screen-title">
          <div className="screen-title-heading">
            <h1>{title}</h1>
            <button type="button" className="screen-help-button" onClick={openHelp} aria-label={`${title} 도움말 열기`}>?</button>
          </div>
          <p>{subtitle}</p>
        </div>
        {actions && <div className="screen-title-actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function StepCards({ steps }) {
  return (
    <section className="step-cards">
      {steps.map(([title, value], index) => (
        <div className="step-card" key={title}>
          <span>{index + 1}</span>
          <div>
            <b>{title}</b>
            <small>{value}</small>
          </div>
        </div>
      ))}
    </section>
  );
}

export function PlanStepper({ active }) {
  const steps = [
    ["생성 조건", "기간과 방향 선택"],
    ["추천 항목 선택", "실제로 수행할 항목 선택"],
    ["주간 계획 다듬기", "목표·완료 기준 확인"],
    ["미리보기·저장", "체크리스트 저장"],
  ];
  return (
    <section className="plan-stepper">
      {steps.map(([title, desc], index) => {
        const num = index + 1;
        return (
          <div key={title} className={`plan-step ${active === num ? "active" : ""} ${active > num ? "done" : ""}`}>
            <span>{active > num ? "✓" : num}</span>
            <div>
              <b>{title}</b>
              <small>{active > num ? "완료" : desc}</small>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function MetricGrid({ metrics }) {
  return (
    <div className="metric-grid">
      {metrics.map((metric) => (
        <div className={`metric ${metric.tone || ""}`} key={metric.label}>
          <small>{metric.label}</small>
          <strong>{metric.value}</strong>
          <span>{metric.change}</span>
        </div>
      ))}
    </div>
  );
}

export function Chip({ active, children }) {
  return <span className={`chip ${active ? "active" : ""}`}>{children}</span>;
}

export function InfoTable({ rows }) {
  return (
    <div className="info-table">
      {rows.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

export function MiniStat({ label, value }) {
  return (
    <div className="mini-stat">
      <small>{label}</small>
      <b>{value}</b>
    </div>
  );
}

export function FooterActions({ children }) {
  return <div className="footer-actions">{children}</div>;
}

export function Accordion({ title, open, onToggle, children }) {
  return (
    <section className="accordion">
      <button className="accordion-title" onClick={onToggle}>
        <b>{title}</b>
        <span>{open ? "접기 ▲" : "펼치기 ▼"}</span>
      </button>
      {open && <div className="accordion-content">{children}</div>}
    </section>
  );
}

export function HistoryList({ items, onOpen }) {
  return (
    <div className="table">
      <div className="tr th">
        <span>생성일</span>
        <span>분석 기간</span>
        <span>진단 목적</span>
        <span>점수</span>
        <span>요약</span>
        <span></span>
      </div>
      {items.map((item) => (
        <div className="tr" key={item.id}>
          <span>{item.createdAt}</span>
          <span>{item.period}</span>
          <span>{item.purpose}</span>
          <span>{item.score}점</span>
          <span>{item.summary}</span>
          <button className="ghost small" onClick={onOpen}>상세 보기</button>
        </div>
      ))}
    </div>
  );
}

export function PlanHistoryList({ items, onOpen }) {
  return (
    <div className="table">
      <div className="tr th">
        <span>계획명</span>
        <span>생성일</span>
        <span>형식</span>
        <span>상태</span>
        <span>완료율</span>
        <span></span>
      </div>
      {items.map((item) => (
        <div className="tr" key={item.id}>
          <span>{item.title}</span>
          <span>{item.createdAt}</span>
          <span>{item.format}</span>
          <span>{item.status}</span>
          <span>{item.progress}%</span>
          <button className="ghost small" onClick={() => onOpen(item)}>상세 보기</button>
        </div>
      ))}
    </div>
  );
}

