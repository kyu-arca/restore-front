import { getAddressMetadataReset } from "@/common/kakaoMapAddress";
import { BUSINESS_WEEKDAYS } from "./businessDays";
import {
  DEFAULT_BUSINESS_INDUSTRY_MAJOR,
  DEFAULT_BUSINESS_INDUSTRY_MINOR,
  normalizeBusinessIndustry,
} from "./businessIndustryOptions";

export function createEmptyBusinessForm() {
  return {
    name: "",
    registrationNumber: "",
    representativeName: "",
    openingDate: "",
    ...normalizeBusinessIndustry({
      industryMajor: DEFAULT_BUSINESS_INDUSTRY_MAJOR,
      industryMinor: DEFAULT_BUSINESS_INDUSTRY_MINOR,
    }),
    address: "",
    operationType: "오프라인 매장",
    operatingDays: [...BUSINESS_WEEKDAYS],
    openTime: "09:00",
    closeTime: "22:00",
    employeeCount: "",
    snsUrl: "",
    ...getAddressMetadataReset(),
  };
}
