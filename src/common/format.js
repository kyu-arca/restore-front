export const DEFAULT_LOCALE = "ko-KR";
export const DEFAULT_TIME_ZONE = "Asia/Seoul";
export const DEFAULT_FORMAT_FALLBACK = "-";
export const SEOUL_UTC_OFFSET_MINUTES = 9 * 60;

const PAYMENT_STATUS_LABELS = {
  CANCELLED: "결제 취소",
  FAILED: "결제 실패",
  PAID: "결제 완료",
  READY: "결제 대기",
  REFUNDED: "환불완료",
};

const PAYMENT_METHOD_LABELS = {
  PaymentMethodCard: "카드",
  PaymentMethodEasyPay: "간편결제",
};

const CARD_PUBLISHER_LABELS = {
  SAMSUNG_CARD: "삼성카드",
  VISA: "비자",
};

const formatterCache = new Map();

function normalizeNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const parsed =
    typeof value === "number"
      ? value
      : Number(String(value).trim().replaceAll(",", ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeDate(value) {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function normalizePhoneNumber(value) {
  return String(value || "").replace(/\D/g, "");
}

export function formatPhoneNumberInput(value) {
  const normalized = normalizePhoneNumber(value).slice(0, 11);
  if (normalized.length <= 3) return normalized;
  if (normalized.length <= 7) {
    return `${normalized.slice(0, 3)}-${normalized.slice(3)}`;
  }

  const middleEnd = normalized.length === 10 ? 6 : 7;
  return [
    normalized.slice(0, 3),
    normalized.slice(3, middleEnd),
    normalized.slice(middleEnd),
  ].join("-");
}

function resolveTwoDigitBirthYear(twoDigitYear) {
  const currentYear = new Date().getFullYear();
  const currentTwoDigitYear = currentYear % 100;
  const numericYear = Number(twoDigitYear);
  return numericYear > currentTwoDigitYear
    ? 1900 + numericYear
    : 2000 + numericYear;
}

export function toIsoBirthDateFromSixDigits(value) {
  const source = String(value || "").trim();
  if (!/^\d{6}$/.test(source)) {
    return null;
  }

  const year = resolveTwoDigitBirthYear(source.slice(0, 2));
  const month = Number(source.slice(2, 4));
  const day = Number(source.slice(4, 6));
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  const today = new Date();
  const todayUtc = new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  if (date >= todayUtc) {
    return null;
  }

  return `${year}-${source.slice(2, 4)}-${source.slice(4, 6)}`;
}

function padDatePart(value, size = 2) {
  return String(value).padStart(size, "0");
}

function parseLocalDateParts(value) {
  if (value === null || value === undefined || value === "") return null;
  const match = String(value)
    .trim()
    .match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})$/);
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function parseSeoulDateTimeParts(value) {
  if (value === null || value === undefined || value === "") return null;
  const match = String(value)
    .trim()
    .match(
      /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,3}))?)?)?$/,
    );
  if (!match) return null;

  const [, rawYear, rawMonth, rawDay, rawHour, rawMinute, rawSecond, rawMs] =
    match;
  const year = Number(rawYear);
  const month = Number(rawMonth);
  const day = Number(rawDay);
  const hour = Number(rawHour ?? 0);
  const minute = Number(rawMinute ?? 0);
  const second = Number(rawSecond ?? 0);
  const millisecond = Number((rawMs ?? "0").padEnd(3, "0"));
  const timestamp = Date.UTC(
    year,
    month - 1,
    day,
    hour,
    minute,
    second,
    millisecond,
  );
  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute ||
    date.getUTCSeconds() !== second ||
    date.getUTCMilliseconds() !== millisecond
  ) {
    return null;
  }

  return { year, month, day, hour, minute, second, millisecond };
}

function cacheKey(type, locale, options) {
  return JSON.stringify([
    type,
    locale,
    Object.keys(options)
      .sort()
      .map((key) => [key, options[key]]),
  ]);
}

function getFormatter(type, locale, options) {
  const key = cacheKey(type.name, locale, options);
  if (!formatterCache.has(key)) {
    formatterCache.set(key, new type(locale, options));
  }
  return formatterCache.get(key);
}

export function formatNumber(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    fallback = DEFAULT_FORMAT_FALLBACK,
    ...numberFormatOptions
  } = options;
  const normalized = normalizeNumber(value);
  if (normalized === null) return fallback;

  return getFormatter(Intl.NumberFormat, locale, {
    maximumFractionDigits: 2,
    ...numberFormatOptions,
  }).format(normalized);
}

export function formatCompactNumber(value, options = {}) {
  return formatNumber(value, {
    maximumFractionDigits: 1,
    notation: "compact",
    compactDisplay: "short",
    ...options,
  });
}

export function formatWon(value, options = {}) {
  const { fallback = DEFAULT_FORMAT_FALLBACK, ...numberOptions } = options;
  const formatted = formatNumber(value, { fallback, ...numberOptions });
  return formatted === fallback ? fallback : `${formatted}원`;
}

export function formatPoint(value, options = {}) {
  const { fallback = DEFAULT_FORMAT_FALLBACK, ...numberOptions } = options;
  const formatted = formatNumber(value, { fallback, ...numberOptions });
  return formatted === fallback ? fallback : `${formatted}P`;
}

export function formatSignedPoint(value, options = {}) {
  const { fallback = DEFAULT_FORMAT_FALLBACK } = options;
  const normalized = normalizeNumber(value);
  if (normalized === null) return fallback;

  const formatted = formatPoint(normalized, options);
  return normalized > 0 ? `+${formatted}` : formatted;
}

export function formatPaymentStatus(value, options = {}) {
  const { fallback = DEFAULT_FORMAT_FALLBACK } = options;
  const status = String(value || "").trim();
  if (!status) return fallback;

  return PAYMENT_STATUS_LABELS[status] || status;
}

export function formatPaymentMethod(value, options = {}) {
  const { fallback = DEFAULT_FORMAT_FALLBACK } = options;
  const source =
    value && typeof value === "object" ? value : { payMethod: value };
  const payMethod = String(source.payMethod || "").trim();
  const cardPublisher = String(source.cardPublisher || "").trim();
  const labels = [
    payMethod && (PAYMENT_METHOD_LABELS[payMethod] || payMethod),
    cardPublisher && (CARD_PUBLISHER_LABELS[cardPublisher] || cardPublisher),
  ].filter(Boolean);

  return labels.join(" · ") || fallback;
}

export function formatPercent(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    fallback = DEFAULT_FORMAT_FALLBACK,
    ratio = false,
    ...percentFormatOptions
  } = options;
  const normalized = normalizeNumber(value);
  if (normalized === null) return fallback;

  return getFormatter(Intl.NumberFormat, locale, {
    style: "percent",
    maximumFractionDigits: 1,
    ...percentFormatOptions,
  }).format(ratio ? normalized : normalized / 100);
}

export function formatDate(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    timeZone = DEFAULT_TIME_ZONE,
    fallback = DEFAULT_FORMAT_FALLBACK,
    ...dateFormatOptions
  } = options;
  const date = normalizeDate(value);
  if (!date) return fallback;

  return getFormatter(Intl.DateTimeFormat, locale, {
    dateStyle: "medium",
    timeZone,
    ...dateFormatOptions,
  }).format(date);
}

export function formatInstantDate(value, options = {}) {
  return formatDate(value, {
    timeZone: DEFAULT_TIME_ZONE,
    ...options,
  });
}

export function formatTime(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    timeZone = DEFAULT_TIME_ZONE,
    fallback = DEFAULT_FORMAT_FALLBACK,
    ...timeFormatOptions
  } = options;
  const date = normalizeDate(value);
  if (!date) return fallback;

  return getFormatter(Intl.DateTimeFormat, locale, {
    timeStyle: "short",
    timeZone,
    ...timeFormatOptions,
  }).format(date);
}

export function formatInstantTime(value, options = {}) {
  return formatTime(value, {
    timeZone: DEFAULT_TIME_ZONE,
    ...options,
  });
}

export function formatDateTime(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    timeZone = DEFAULT_TIME_ZONE,
    fallback = DEFAULT_FORMAT_FALLBACK,
    ...dateTimeFormatOptions
  } = options;
  const date = normalizeDate(value);
  if (!date) return fallback;

  return getFormatter(Intl.DateTimeFormat, locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
    ...dateTimeFormatOptions,
  }).format(date);
}

export function formatNumericDateTime(value, options = {}) {
  const { fallback = "", timeZone = DEFAULT_TIME_ZONE } = options;
  const date = normalizeDate(value);
  if (!date) return fallback;

  const parts = getFormatter(Intl.DateTimeFormat, DEFAULT_LOCALE, {
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  })
    .formatToParts(date)
    .reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});

  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
}

export function formatInstantDateTime(value, options = {}) {
  return formatDateTime(value, {
    timeZone: DEFAULT_TIME_ZONE,
    ...options,
  });
}

export function toLocalDate(value, options = {}) {
  const { fallback = null } = options;
  const parts = parseLocalDateParts(value);
  if (!parts) return fallback;

  return [
    padDatePart(parts.year, 4),
    padDatePart(parts.month),
    padDatePart(parts.day),
  ].join("-");
}

export function toInstant(value, options = {}) {
  const { fallback = null } = options;
  const parts = parseSeoulDateTimeParts(value);
  if (!parts) return fallback;

  const seoulWallClockTimestamp = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    parts.millisecond,
  );
  return new Date(
    seoulWallClockTimestamp - SEOUL_UTC_OFFSET_MINUTES * 60 * 1000,
  ).toISOString();
}

export function toStartInstant(value, options = {}) {
  const { fallback = null } = options;
  const localDate = toLocalDate(value, { fallback: null });
  if (!localDate) return fallback;

  return toInstant(`${localDate}T00:00:00`, {
    fallback,
  });
}

export function formatRelativeTime(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    fallback = DEFAULT_FORMAT_FALLBACK,
    now = new Date(),
    numeric = "auto",
    style = "long",
  } = options;
  const date = normalizeDate(value);
  const baseDate = normalizeDate(now);
  if (!date || !baseDate) return fallback;

  const diffSeconds = (date.getTime() - baseDate.getTime()) / 1000;
  const absSeconds = Math.abs(diffSeconds);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  const [unit, secondsPerUnit] =
    units.find(([, seconds]) => absSeconds >= seconds) ?? units.at(-1);
  const amount = Math.round(diffSeconds / secondsPerUnit);

  return getFormatter(Intl.RelativeTimeFormat, locale, {
    numeric,
    style,
  }).format(amount, unit);
}
