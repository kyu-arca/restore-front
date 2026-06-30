export const BUSINESS_INDUSTRY_GROUPS = [
  {
    major: "음식/외식",
    minors: ["카페", "음식점", "베이커리"],
  },
  {
    major: "소매/상품판매",
    minors: ["꽃집", "편의점", "의류·잡화"],
  },
  {
    major: "미용/개인서비스",
    minors: ["미용실", "네일샵", "피부관리"],
  },
  {
    major: "생활/기타서비스",
    minors: ["세탁소", "수리·정비", "기타"],
  },
];

export const DEFAULT_BUSINESS_INDUSTRY_MAJOR = BUSINESS_INDUSTRY_GROUPS[0].major;
export const DEFAULT_BUSINESS_INDUSTRY_MINOR = BUSINESS_INDUSTRY_GROUPS[0].minors[0];

export function getBusinessIndustryMinorOptions(major) {
  return (
    BUSINESS_INDUSTRY_GROUPS.find((group) => group.major === major)?.minors ||
    BUSINESS_INDUSTRY_GROUPS[0].minors
  );
}

export function getBusinessIndustryMajorForMinor(minor) {
  return (
    BUSINESS_INDUSTRY_GROUPS.find((group) => group.minors.includes(minor))?.major ||
    DEFAULT_BUSINESS_INDUSTRY_MAJOR
  );
}

export function normalizeBusinessIndustry(business = {}) {
  const candidateMinor = business.industryMinor || business.category;
  const industryMajor =
    business.industryMajor || getBusinessIndustryMajorForMinor(candidateMinor);
  const minorOptions = getBusinessIndustryMinorOptions(industryMajor);
  const industryMinor = minorOptions.includes(candidateMinor)
    ? candidateMinor
    : minorOptions[0] || DEFAULT_BUSINESS_INDUSTRY_MINOR;

  return {
    industryMajor,
    industryMinor,
    category: industryMinor,
  };
}
