import apiClient, { isApiConnected } from "../../common/apiClient.js";
import { formatNumericDateTime } from "../../common/format.js";
import { normalizeBusinessIndustry } from "./businessIndustryOptions.js";

const BASE_PATH = "/businesses";

export function canUseBusinessApi() {
  return isApiConnected();
}

export function normalizeRegistrationNumber(registrationNumber = "") {
  return String(registrationNumber).replace(/\D/g, "");
}

function normalizeEmployeeCount(employeeCount) {
  if (
    employeeCount === "" ||
    employeeCount === null ||
    employeeCount === undefined
  ) {
    return null;
  }

  const count = Number(employeeCount);
  return Number.isFinite(count) ? count : null;
}

function normalizeCoordinates(form = {}) {
  const latitude = Number(form.latitude ?? form.coordinates?.lat);
  const longitude = Number(form.longitude ?? form.coordinates?.lng);

  return {
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
  };
}

function normalizeOperatingDays(operatingDays) {
  if (Array.isArray(operatingDays)) return operatingDays.join(", ");
  return operatingDays || "";
}

function normalizeTimeValue(value, fallback) {
  if (!value) return fallback;
  const text = String(value);
  return /^\d{2}:\d{2}/.test(text) ? text.slice(0, 5) : fallback;
}

function formatClosingDate(value) {
  if (!value) return "-";
  const text = String(value).trim();
  if (/^\d{8}$/.test(text)) {
    return `${text.slice(0, 4)}.${text.slice(4, 6)}.${text.slice(6, 8)}`;
  }
  return text || "-";
}

export function toBusinessVerificationViewModel(response) {
  if (typeof response === "boolean") {
    return {
      active: response,
      businessStatus: response ? "계속사업자" : "확인 불가",
      checkedAt: formatNumericDateTime(new Date()),
      closingDate: "-",
      matched: response,
      taxType: "-",
      valid: response,
    };
  }

  return {
    active: Boolean(response?.active),
    businessStatus: response?.businessStatus || "확인 불가",
    checkedAt: formatNumericDateTime(response?.checkedAt),
    closingDate: formatClosingDate(response?.closingDate),
    matched: Boolean(response?.matched),
    taxType: response?.taxType || "-",
    valid: Boolean(response?.valid),
  };
}

export function toBusinessCreatePayload(form) {
  const industry = normalizeBusinessIndustry(form);
  const { latitude, longitude } = normalizeCoordinates(form);

  return {
    name: form.name?.trim(),
    registrationNumber: normalizeRegistrationNumber(form.registrationNumber),
    representativeName: form.representativeName?.trim(),
    openingDate: form.openingDate,
    category: industry.businessCategoryCode,
    representative: Boolean(form.representative),
    operationType: form.operationType || "오프라인 매장",
    employeeCount: normalizeEmployeeCount(form.employeeCount),
    address: form.address || "",
    legalDongCode: form.legalDongCode || "",
    adminDongCode: form.adminDongCode || form.administrativeDongCode || "",
    latitude,
    longitude,
    openTime: form.openTime || null,
    closeTime: form.closeTime || null,
    operatingDays: normalizeOperatingDays(form.operatingDays),
    snsUrl: form.snsUrl || "",
  };
}

export function toBusinessUpdatePayload(business) {
  const industry = normalizeBusinessIndustry(business);
  const { latitude, longitude } = normalizeCoordinates(business);

  return {
    name: business.name?.trim(),
    category: industry.businessCategoryCode,
    representative: Boolean(business.representative),
    operationType: business.operationType || "오프라인 매장",
    employeeCount: normalizeEmployeeCount(business.employeeCount),
    address: business.address || "",
    legalDongCode: business.legalDongCode || "",
    adminDongCode:
      business.adminDongCode || business.administrativeDongCode || "",
    latitude,
    longitude,
    openTime: business.openTime || null,
    closeTime: business.closeTime || null,
    operatingDays: normalizeOperatingDays(business.operatingDays),
    snsUrl: business.snsUrl || "",
  };
}

export function toBusinessViewModel(response) {
  const businessId = response.businessId ?? response.id;
  const industry = normalizeBusinessIndustry({
    businessCategoryCode: response.category ?? response.businessCategoryCode,
  });
  const operatingDays = response.operatingDays
    ? String(response.operatingDays)
        .split(",")
        .map((day) => day.trim())
        .filter(Boolean)
    : [];

  return {
    id: businessId == null ? "" : String(businessId),
    name: response.name,
    registrationNumber: response.registrationNumber,
    openingDate: response.openingDate,
    category: industry.industryMinor,
    industryMajor: industry.industryMajor,
    industryMinor: industry.industryMinor,
    businessCategory: industry.businessCategory,
    businessCategoryCode: industry.businessCategoryCode,
    apiIndustryName: industry.apiIndustryName,
    codeLevel: industry.codeLevel,
    representative: Boolean(response.representative),
    current: Boolean(response.current),
    operationType: response.operationType || "오프라인 매장",
    employeeCount: response.employeeCount ?? "",
    address: response.address || "",
    legalDongCode: response.legalDongCode || "",
    administrativeDongCode: response.adminDongCode || "",
    coordinates: {
      lat: response.latitude,
      lng: response.longitude,
    },
    openTime: normalizeTimeValue(response.openTime, "09:00"),
    closeTime: normalizeTimeValue(response.closeTime, "22:00"),
    operatingDays,
    snsUrl: response.snsUrl || "",
    status: "운영 중",
  };
}

const businessApi = {
  list: async () => {
    const responses = await apiClient.get(BASE_PATH);
    return Array.isArray(responses) ? responses.map(toBusinessViewModel) : [];
  },
  create: async (form) =>
    toBusinessViewModel(
      await apiClient.post(BASE_PATH, toBusinessCreatePayload(form)),
    ),
  update: async (businessId, business) =>
    toBusinessViewModel(
      await apiClient.put(
        `${BASE_PATH}/${businessId}`,
        toBusinessUpdatePayload(business),
      ),
    ),
  remove: (businessId) => apiClient.delete(`${BASE_PATH}/${businessId}`),
  verifyRegistration: (form) =>
    apiClient
      .post(`${BASE_PATH}/registration/verify`, {
        name: form.representativeName?.trim() || undefined,
        registrationNumber: normalizeRegistrationNumber(
          form.registrationNumber,
        ),
        openingDate: form.openingDate,
      })
      .then(toBusinessVerificationViewModel),
};

export default businessApi;
