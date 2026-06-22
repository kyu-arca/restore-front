export default function StepCards({ steps }) {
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
