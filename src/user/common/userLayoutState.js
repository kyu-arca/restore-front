import { readStorage, removeStorage } from "../../common/storage";
import { getOwnerWorkspaceDataset } from "./ownerWorkspaceMockData";

export function consumeRequestedPage() {
  const requested = readStorage("restore-open-page");
  if (requested) removeStorage("restore-open-page");
  return requested || "dashboard";
}

export function getInitialWorkflow(businessId) {
  const dataset = getOwnerWorkspaceDataset(businessId);
  return dataset.workflow || {
    diagnosisReady: false,
    diagnosisRequested: false,
    tasksGenerated: false,
    savedPlan: false,
    selectedTaskIds: [],
    completedTaskIds: [],
  };
}
