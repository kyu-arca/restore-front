import { writeStorage } from "./storage";

export const BUSINESS_ID_STORAGE_KEY = "restore-business-id";

export function setSelectedBusinessId(businessId) {
  writeStorage(BUSINESS_ID_STORAGE_KEY, businessId);
}
