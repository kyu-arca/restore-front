import { readStorage, removeStorage } from "../../common/storage";

export function consumeRequestedPage() {
  const requested = readStorage("restore-open-page");
  if (requested) removeStorage("restore-open-page");
  return requested || "dashboard";
}

export function getInitialWorkflow(businessId) {
  void businessId;
  return {
    diagnosisReady: false,
    diagnosisRequested: false,
    tasksGenerated: false,
    savedPlan: false,
    selectedTaskIds: [],
    completedTaskIds: [],
  };
}
