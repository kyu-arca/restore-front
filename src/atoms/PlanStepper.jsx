import clsx from "clsx";
import { planStepperSteps } from "../common/restoreCommonUiData";

export default function PlanStepper({ active }) {
  const steps = planStepperSteps;
  return (
    <section className="plan-stepper">
      {steps.map(([title, desc], index) => {
        const num = index + 1;
        return (
          <div key={title} className={clsx("plan-step", active === num && "active", active > num && "done")}>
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
