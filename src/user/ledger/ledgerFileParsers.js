import * as XLSX from "xlsx";

const buildProductCategoryMap = (dbProducts = {}) => {
  const productCategoryMap = {};

  Object.keys(dbProducts || {}).forEach((category) => {
    if (!Array.isArray(dbProducts[category])) return;

    dbProducts[category].forEach((product) => {
      if (product?.name) {
        productCategoryMap[product.name.trim()] = category;
      }
    });
  });

  return productCategoryMap;
};

export function parseXlsxToLedger(fileData, dbProducts = {}) {
  const workbook = XLSX.read(fileData, { type: "binary" });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  const productCategoryMap = buildProductCategoryMap(dbProducts);
  const mappedResults = [];
  let targetId = 1;

  for (let i = 2; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || row.length === 0) continue;
    if (String(row[0]).trim() === "번호" || String(row[1]).trim() === "상호명")
      continue;

    const originalItem = String(row[4] || "").trim();
    if (!originalItem) continue;

    const extraMenuStr = String(row[5] || "").trim();
    const qty = parseInt(row[8], 10) || 1;
    const rawSalesAmount = parseInt(row[18], 10) || parseInt(row[13], 10) || 0;
    const deductionFees = parseInt(row[26], 10) || 0;
    const netAmount = rawSalesAmount - deductionFees;
    const mainCategory = productCategoryMap[originalItem] || "미분류";
    const mainStatus = productCategoryMap[originalItem] ? "success" : "warning";

    mappedResults.push({
      id: targetId++,
      originalText: originalItem,
      mappedCategory: mainCategory,
      mappedProduct: originalItem,
      qty,
      amount: netAmount,
      status: mainStatus,
      isOption: false,
    });

    if (extraMenuStr) {
      extraMenuStr
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean)
        .forEach((optionName) => {
          const optionCategory = productCategoryMap[optionName] || "옵션/소스";
          const optionStatus = productCategoryMap[optionName]
            ? "success"
            : "warning";

          mappedResults.push({
            id: targetId++,
            originalText: `  ↳ [추가] ${optionName}`,
            mappedCategory: optionCategory,
            mappedProduct: optionName,
            qty,
            amount: 0,
            status: optionStatus,
            isOption: true,
          });
        });
    }
  }

  return mappedResults;
}

export function parseCsvToLedger(csvText, dbProducts = {}) {
  const lines = csvText.split(/\r?\n/);
  const productCategoryMap = buildProductCategoryMap(dbProducts);
  const mappedResults = [];
  let targetId = 1;

  for (let i = 2; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;

    const row = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(",");
    if (!row || row.length === 0) continue;
    if (String(row[0]).trim() === "번호" || String(row[1]).trim() === "상호명")
      continue;

    const originalItem = String(row[4] || "")
      .replace(/"/g, "")
      .trim();
    if (!originalItem) continue;

    const extraMenuStr = String(row[5] || "")
      .replace(/"/g, "")
      .trim();
    const qty = parseInt(row[8], 10) || 1;
    const paymentAmount =
      parseInt(row[18], 10) ||
      parseInt(row[17], 10) ||
      parseInt(row[13], 10) ||
      0;
    const extraCharge = parseInt(row[19], 10) || 0;
    const deductionFee = parseInt(row[20], 10) || 0;
    const finalNetAmount = paymentAmount + extraCharge - deductionFee;
    const mainCategory = productCategoryMap[originalItem] || "미분류";
    const mainStatus = productCategoryMap[originalItem] ? "success" : "warning";

    mappedResults.push({
      id: targetId++,
      originalText: originalItem,
      mappedCategory: mainCategory,
      mappedProduct: originalItem,
      qty,
      amount: finalNetAmount,
      status: mainStatus,
      isOption: false,
    });

    if (extraMenuStr) {
      extraMenuStr
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean)
        .forEach((optionName) => {
          const optionCategory = productCategoryMap[optionName] || "옵션/소스";
          const optionStatus = productCategoryMap[optionName]
            ? "success"
            : "warning";

          mappedResults.push({
            id: targetId++,
            originalText: optionName,
            mappedCategory: optionCategory,
            mappedProduct: optionName,
            qty,
            amount: 0,
            status: optionStatus,
            isOption: true,
          });
        });
    }
  }

  return mappedResults;
}
