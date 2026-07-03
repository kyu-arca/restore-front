const MOCK_BUSINESS_DB_ID = {
  "BIZ-001": 101,
  "BIZ-002": 102,
  "BIZ-003": 104,
  "BIZ-004": 105,
};

export function resolveBusinessId(...values) {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;

    const key = String(value).trim();
    if (MOCK_BUSINESS_DB_ID[key]) return MOCK_BUSINESS_DB_ID[key];

    const directNumber = Number(value);
    if (Number.isFinite(directNumber) && directNumber > 0) return directNumber;
  }

  return null;
}

export function sameBusinessId(left, right) {
  const leftId = resolveBusinessId(left);
  const rightId = resolveBusinessId(right);
  return Boolean(leftId && rightId && leftId === rightId);
}
