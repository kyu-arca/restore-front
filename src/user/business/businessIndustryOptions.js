export const BUSINESS_INDUSTRY_OPTIONS = [
  {
    major: "음식/외식",
    minor: "카페",
    enumName: "CAFE",
    code: "I21201",
    apiName: "카페",
    codeLevel: "소분류",
  },
  {
    major: "음식/외식",
    minor: "베이커리",
    enumName: "BAKERY",
    code: "I21001",
    apiName: "빵/도넛",
    codeLevel: "소분류",
  },
  {
    major: "음식/외식",
    minor: "한식",
    enumName: "KOREAN_RESTAURANT",
    code: "I201",
    apiName: "한식 음식점업",
    codeLevel: "중분류",
  },
  {
    major: "음식/외식",
    minor: "분식/간편식",
    enumName: "SNACK_FAST_FOOD",
    code: "I21007",
    apiName: "김밥/만두/분식",
    codeLevel: "소분류",
  },
  {
    major: "음식/외식",
    minor: "치킨",
    enumName: "CHICKEN",
    code: "I21006",
    apiName: "치킨",
    codeLevel: "소분류",
  },
  {
    major: "소매/상품판매",
    minor: "편의점",
    enumName: "CONVENIENCE_STORE",
    code: "G20405",
    apiName: "편의점",
    codeLevel: "소분류",
  },
  {
    major: "소매/상품판매",
    minor: "슈퍼마켓",
    enumName: "SUPERMARKET",
    code: "G20404",
    apiName: "슈퍼마켓",
    codeLevel: "소분류",
  },
  {
    major: "소매/상품판매",
    minor: "의류/패션",
    enumName: "FASHION_STORE",
    code: "G209",
    apiName: "섬유, 의복, 신발 및 가죽제품 소매업",
    codeLevel: "중분류",
  },
  {
    major: "소매/상품판매",
    minor: "꽃집",
    enumName: "FLOWER_SHOP",
    code: "G21901",
    apiName: "꽃집",
    codeLevel: "소분류",
  },
  {
    major: "소매/상품판매",
    minor: "화장품",
    enumName: "COSMETICS_STORE",
    code: "G21503",
    apiName: "화장품 소매업",
    codeLevel: "소분류",
  },
  {
    major: "미용/개인서비스",
    minor: "미용실",
    enumName: "BEAUTY_SALON",
    code: "S20701",
    apiName: "미용실",
    codeLevel: "소분류",
  },
  {
    major: "미용/개인서비스",
    minor: "피부관리실",
    enumName: "SKIN_CARE_SHOP",
    code: "S20702",
    apiName: "피부 관리실",
    codeLevel: "소분류",
  },
  {
    major: "미용/개인서비스",
    minor: "네일숍",
    enumName: "NAIL_SHOP",
    code: "S20703",
    apiName: "네일숍",
    codeLevel: "소분류",
  },
  {
    major: "미용/개인서비스",
    minor: "마사지/안마",
    enumName: "MASSAGE_SHOP",
    code: "S20802",
    apiName: "마사지/안마",
    codeLevel: "소분류",
  },
  {
    major: "미용/개인서비스",
    minor: "세탁소",
    enumName: "LAUNDRY",
    code: "S20901",
    apiName: "세탁소",
    codeLevel: "소분류",
  },
  {
    major: "교육/학원",
    minor: "입시/교과학원",
    enumName: "ACADEMY",
    code: "P10501",
    apiName: "입시·교과학원",
    codeLevel: "소분류",
  },
  {
    major: "교육/학원",
    minor: "외국어학원",
    enumName: "LANGUAGE_ACADEMY",
    code: "P10615",
    apiName: "외국어학원",
    codeLevel: "소분류",
  },
  {
    major: "교육/학원",
    minor: "음악학원",
    enumName: "MUSIC_ACADEMY",
    code: "P10609",
    apiName: "음악학원",
    codeLevel: "소분류",
  },
  {
    major: "교육/학원",
    minor: "미술학원",
    enumName: "ART_ACADEMY",
    code: "P10611",
    apiName: "미술학원",
    codeLevel: "소분류",
  },
  {
    major: "교육/학원",
    minor: "컴퓨터학원",
    enumName: "COMPUTER_ACADEMY",
    code: "P10627",
    apiName: "컴퓨터 학원",
    codeLevel: "소분류",
  },
  {
    major: "운동/건강관리",
    minor: "헬스장",
    enumName: "FITNESS_CENTER",
    code: "R10307",
    apiName: "헬스장",
    codeLevel: "소분류",
  },
  {
    major: "운동/건강관리",
    minor: "요가/필라테스",
    enumName: "YOGA_PILATES",
    code: "P10603",
    apiName: "요가/필라테스 학원",
    codeLevel: "소분류",
  },
  {
    major: "운동/건강관리",
    minor: "태권도/무술",
    enumName: "MARTIAL_ARTS",
    code: "P10601",
    apiName: "태권도/무술학원",
    codeLevel: "소분류",
  },
  {
    major: "운동/건강관리",
    minor: "골프연습장",
    enumName: "GOLF_PRACTICE",
    code: "R10311",
    apiName: "골프 연습장",
    codeLevel: "소분류",
  },
  {
    major: "운동/건강관리",
    minor: "체형/비만관리",
    enumName: "BODY_CARE",
    code: "S20803",
    apiName: "체형/비만 관리",
    codeLevel: "소분류",
  },
];

const LEGACY_MINOR_ALIASES = {
  음식점: "한식",
  "의류·잡화": "의류/패션",
  네일샵: "네일숍",
  피부관리: "피부관리실",
};

export const BUSINESS_INDUSTRY_GROUPS = Array.from(
  BUSINESS_INDUSTRY_OPTIONS.reduce((groups, option) => {
    const minors = groups.get(option.major) || [];
    minors.push(option.minor);
    groups.set(option.major, minors);
    return groups;
  }, new Map()),
  ([major, minors]) => ({ major, minors }),
);

export const DEFAULT_BUSINESS_INDUSTRY_MAJOR =
  BUSINESS_INDUSTRY_GROUPS[0].major;
export const DEFAULT_BUSINESS_INDUSTRY_MINOR =
  BUSINESS_INDUSTRY_GROUPS[0].minors[0];

function normalizeLookupValue(value) {
  return String(value || "").trim();
}

export function findBusinessIndustryOption(value) {
  const normalized = normalizeLookupValue(value);
  if (!normalized) return null;

  const aliased = LEGACY_MINOR_ALIASES[normalized] || normalized;
  return (
    BUSINESS_INDUSTRY_OPTIONS.find(
      (option) =>
        option.minor === aliased ||
        option.enumName === aliased ||
        option.code === aliased ||
        option.apiName === aliased,
    ) || null
  );
}

export function getBusinessIndustryMinorOptions(major) {
  return (
    BUSINESS_INDUSTRY_GROUPS.find((group) => group.major === major)?.minors ||
    BUSINESS_INDUSTRY_GROUPS[0].minors
  );
}

export function getBusinessIndustryMajorForMinor(minor) {
  return (
    findBusinessIndustryOption(minor)?.major || DEFAULT_BUSINESS_INDUSTRY_MAJOR
  );
}

export function getBusinessCategoryCode(value) {
  return findBusinessIndustryOption(value)?.code || BUSINESS_INDUSTRY_OPTIONS[0].code;
}

export function getBusinessCategoryEnumName(value) {
  return (
    findBusinessIndustryOption(value)?.enumName ||
    BUSINESS_INDUSTRY_OPTIONS[0].enumName
  );
}

export function normalizeBusinessIndustry(business = {}) {
  const option =
    findBusinessIndustryOption(business.businessCategoryCode) ||
    findBusinessIndustryOption(business.categoryCode) ||
    findBusinessIndustryOption(business.businessCategory) ||
    findBusinessIndustryOption(business.category) ||
    findBusinessIndustryOption(business.industryMinor) ||
    findBusinessIndustryOption(
      getBusinessIndustryMinorOptions(business.industryMajor)[0],
    ) ||
    BUSINESS_INDUSTRY_OPTIONS[0];

  return {
    industryMajor: option.major,
    industryMinor: option.minor,
    category: option.minor,
    businessCategory: option.enumName,
    businessCategoryCode: option.code,
    apiIndustryName: option.apiName,
    codeLevel: option.codeLevel,
  };
}
