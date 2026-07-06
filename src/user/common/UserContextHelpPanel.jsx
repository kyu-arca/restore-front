export default function UserContextHelpPanel({ currentPageHelp, helpPanelPosition, onClose }) {
  return (
    <section
      className="screen-context-help-panel context-help-popover"
      role="dialog"
      aria-modal="false"
      aria-label="현재 화면 도움말"
      style={{
        "--help-panel-top": `${helpPanelPosition.top}px`,
        "--help-panel-left": helpPanelPosition.left === null ? "auto" : `${helpPanelPosition.left}px`,
      }}
    >
      <div className="context-help-head">
        <span>화면 도움말</span>
        <button type="button" onClick={onClose} aria-label="도움말 닫기">×</button>
      </div>
      <div className="context-help-title">
        <b>{currentPageHelp.title}</b>
        <p>{currentPageHelp.summary}</p>
      </div>
      <ol className="context-help-steps">
        {currentPageHelp.steps.map((step, index) => (
          <li key={step}>
            <em>{index + 1}</em>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <div className="context-help-note">
        <b>확인할 점</b>
        <p>{currentPageHelp.note}</p>
      </div>
      <div className="context-help-actions">
        <button
          type="button"
          onClick={() => {
            onClose();
            window.location.href = "/support";
          }}
        >
          고객센터 문의하기
        </button>
      </div>
    </section>
  );
}
