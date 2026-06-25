import { useMemo } from "react";

export default function useLedgerSummaryData({ ledgerEntries, wasteHistory, ledgerPeriod, ledgerTab }) {
  const ledgerTransactions = useMemo(() => {
    const baseRows = ledgerEntries.flatMap((entry) => {
      const rows = [];
      if (entry.sales > 0) rows.push({ id: `${entry.id}-S`, entryId: entry.id, date: entry.date, type: "매출", category: "일일 매출", amount: entry.sales, memo: entry.memo, source: entry.source });
      if (entry.expense > 0) rows.push({ id: `${entry.id}-E`, entryId: entry.id, date: entry.date, type: "지출", category: "운영 지출", amount: entry.expense, memo: entry.memo, source: entry.source });
      return rows;
    });
    const lossRows = wasteHistory.map((waste) => ({
      id: `${waste.id}-LOSS`,
      entryId: waste.id,
      date: String(waste.date).replaceAll(".", "-").replace(/-$/, ""),
      type: "손실",
      category: `운영 손실 · ${waste.reason}`,
      amount: Number(waste.cost || 0),
      memo: `${waste.item} ${waste.quantity}${waste.unit} 손실`,
      source: "장부 손실",
    }));
    return [...baseRows, ...lossRows].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [ledgerEntries, wasteHistory]);

  const periodLedgerTransactions = useMemo(() => ledgerTransactions.filter((item) => {
    return (!ledgerPeriod.start || item.date >= ledgerPeriod.start) && (!ledgerPeriod.end || item.date <= ledgerPeriod.end);
  }), [ledgerTransactions, ledgerPeriod]);

  const filteredLedgerTransactions = useMemo(
    () => periodLedgerTransactions.filter((item) => item.type === ledgerTab),
    [periodLedgerTransactions, ledgerTab]
  );

  const ledgerPeriodTotals = useMemo(() => {
    const totals = {
      sales: periodLedgerTransactions.filter((item) => item.type === "매출").reduce((sum, item) => sum + item.amount, 0),
      expense: periodLedgerTransactions.filter((item) => item.type === "지출").reduce((sum, item) => sum + item.amount, 0),
      loss: periodLedgerTransactions.filter((item) => item.type === "손실").reduce((sum, item) => sum + item.amount, 0),
    };
    totals.managementProfit = totals.sales - totals.expense - totals.loss;
    return totals;
  }, [periodLedgerTransactions]);

  return {
    filteredLedgerTransactions,
    latestExpenseTransactions: periodLedgerTransactions.filter((item) => item.type === "지출").slice(0, 4),
    latestLossTransactions: periodLedgerTransactions.filter((item) => item.type === "손실").slice(0, 4),
    latestSalesTransactions: periodLedgerTransactions.filter((item) => item.type === "매출").slice(0, 4),
    ledgerPeriodTotals,
    ledgerTransactions,
    periodLedgerTransactions,
  };
}
