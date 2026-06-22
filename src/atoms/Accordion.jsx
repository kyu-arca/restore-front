export default function Accordion({ title, open, onToggle, children }) {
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
