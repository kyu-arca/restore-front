export function resolveBusinessId(...values) {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;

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
