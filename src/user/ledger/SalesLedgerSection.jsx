import { useCallback, useEffect, useRef, useMemo, useState } from "react";
import DateField from "../../atoms/DateField";
import { apiClient } from "../../common/apiClient.js";
import "./SalesLedgerSection.css";

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

// 실시간 날짜 문자열화
const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toSeoulDateKey = (value) => {
  if (!value) return "-";
  const text = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text.slice(0, 10);

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
};

export default function SalesLedgerSection({ ctx, businessId }) {
  const { MiniStat, go, goFactor, showMessage, setSelectedLedgerId } = ctx;

  const fileInputRef = useRef(null);
  const showMessageRef = useRef(showMessage);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
  const [endDate, setEndDate] = useState(getFormattedDate(now));

  // 실제 장부 반영할 매출 내역 상태
  const [salesList, setSalesList] = useState([]);
  const [statistics, setStatistics] = useState(null);

  // 페이징
  const PAGE_SIZE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  // 선택 기간의 일별 매출 요약
  // 장부 메인에는 매출 추이 그래프를 두고, 매출 입력 및 내역 페이지에서는
  // 같은 dailySales 데이터를 이용해 최고/최저 매출일만 보여줍니다.
  const dailySales = statistics?.dailySales || [];

  const normalizedDailySales = dailySales
    .map((item) => ({
      date: item.name || item.date || item.label || "-",
      amount: Number(item.amount || item.value || 0),
    }))
    .filter((item) => item.date !== "-");

  const maxDailySale = normalizedDailySales.reduce((max, item) => {
    if (!max) return item;
    return item.amount > max.amount ? item : max;
  }, null);

  const minDailySale = normalizedDailySales.reduce((min, item) => {
    if (!min) return item;
    return item.amount < min.amount ? item : min;
  }, null);

  const formatMonthDay = (date) => {
    if (!date) return "-";

    const text = String(date).trim();

    if (text.includes("월") && text.includes("일")) {
      return text;
    }

    if (text.endsWith("일")) {
      const month = Number(startDate.split("-")[1]);
      return `${month}월 ${text}`;
    }

    const parts = text.split("-");

    if (parts.length >= 3) {
      return `${Number(parts[1])}월 ${Number(parts[2])}일`;
    }

    return text;
  };

  const resolveSummaryDate = (value) => {
    if (!value) return null;
    const text = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;

    const year = startDate.slice(0, 4);
    const defaultMonth = startDate.slice(5, 7);
    const monthDayMatch = text.match(/(\d{1,2})월\s*(\d{1,2})일/);
    if (monthDayMatch) {
      return `${year}-${monthDayMatch[1].padStart(2, "0")}-${monthDayMatch[2].padStart(2, "0")}`;
    }
    const dayMatch = text.match(/^(\d{1,2})일$/);
    if (dayMatch) {
      return `${year}-${defaultMonth}-${dayMatch[1].padStart(2, "0")}`;
    }
    const parsed = toSeoulDateKey(text);
    return /^\d{4}-\d{2}-\d{2}$/.test(parsed) ? parsed : null;
  };

  // 조회 함수
  const fetchSalesData = useCallback(async () => {
    if (startDate > endDate) {
      showMessageRef.current?.("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }

    try {
      const listData = await apiClient.get("sales", {
        searchParams: { businessId, startDate, endDate },
      });

      const statsData = await apiClient.get("sales/statistics", {
        searchParams: { businessId, startDate, endDate },
      });

      setSalesList(Array.isArray(listData) ? listData : []);
      setStatistics(statsData || null);
      setCurrentPage(1);
    } catch (error) {
      console.error("매출 조회 실패", error);
      showMessageRef.current?.("매출 데이터를 불러오지 못했습니다.");
    }
  }, [businessId, endDate, startDate]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchSalesData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchSalesData]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const analyzedData = await apiClient.post("upload", {
        body: formData,
        searchParams: { businessId },
      });

      if (!Array.isArray(analyzedData)) {
        showMessage("파일 분석 결과 형식이 올바르지 않습니다.");
        return;
      }

      ctx.setUploadedFile?.(file);
      ctx.setParsedSalesData?.(analyzedData);

      go("sales-mapping-review");
    } catch (error) {
      console.error("파일 분석 실패", error);
      showMessage("파일 분석에 실패했습니다.");
    } finally {
      e.target.value = "";
    }
  };

  const getSalesDate = (order) => {
    const rawDate =
      order.orderPeriod ||
      order.salesDate ||
      order.date ||
      order.createdDate ||
      order.createdAt;

    if (!rawDate) return "-";

    return toSeoulDateKey(rawDate);
  };

  const normalizeSalesChannel = (channel) => {
    if (!channel || channel === "-") {
      return "매장판매";
    }

    if (channel === "매장") {
      return "매장판매";
    }

    if (channel === "배달앱") {
      return "배달앱";
    }

    return channel;
  };

  const formatSalesChannels = (rows) => {
    const channels = [
      ...new Set(
        rows.map((order) => normalizeSalesChannel(order.salesChannel)),
      ),
    ];

    if (channels.length <= 2) {
      return channels.join(", ") || "매장판매";
    }

    return `${channels[0]}, ${channels[1]} 등`;
  };

  const groupedSalesEntries = useMemo(() => {
    const grouped = salesList.reduce((acc, order) => {
      const date = getSalesDate(order);

      if (!acc[date]) {
        acc[date] = [];
      }

      acc[date].push(order);
      return acc;
    }, {});

    return Object.entries(grouped).sort(
      ([dateA], [dateB]) => new Date(dateB) - new Date(dateA),
    );
  }, [salesList]);

  const totalPages = Math.ceil(groupedSalesEntries.length / PAGE_SIZE);
  const pagedSalesEntries = groupedSalesEntries.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openSalesFactorDetail = useCallback(
    (order) => {
      const rawDate = order.orderPeriod || order.date || order.createdAt;
      const detailDate = rawDate ? toSeoulDateKey(rawDate) : startDate;

      const detailParams = {
        type: "매출",
        ledgerTab: "매출",
        businessId,
        date: detailDate,
        startDate: detailDate,
        endDate: detailDate,
      };

      setSelectedLedgerId?.(order.id);
      ctx.setLedgerTab?.("매출");
      ctx.setPageParams?.(detailParams);

      if (goFactor) {
        goFactor("ledger-factor-detail", "매출", detailParams);
        return;
      }

      go("ledger-factor-detail");
    },
    [businessId, ctx, endDate, go, goFactor, setSelectedLedgerId, startDate],
  );

  // 버튼 넘기기
  const openSalesFactorDetailByDate = useCallback(
    (date) => {
      const detailParams = {
        type: "매출",
        ledgerTab: "매출",
        businessId,
        date,
        startDate: date,
        endDate: date,
      };

      setSelectedLedgerId?.(`sales-${date}`);
      ctx.setLedgerTab?.("매출");
      ctx.setPageParams?.(detailParams);

      goFactor("ledger-factor-detail", "매출", detailParams);
    },
    [businessId, ctx, goFactor, setSelectedLedgerId],
  );

  // 차감비용 보여주기
  const adjustmentSummary = useMemo(() => {
    const summary = {};

    salesList.forEach((order) => {
      (order.adjustments || []).forEach((adj) => {
        const name = adj.name || "기타 차감";
        summary[name] = (summary[name] || 0) + Number(adj.amount || 0);
      });
    });

    const items = Object.entries(summary).map(([name, amount]) => ({
      name,
      amount,
    }));

    const total = items.reduce((sum, item) => sum + item.amount, 0);

    return { items, total };
  }, [salesList]);

  return (
    <>
      <section className="sales-ledger-top-panel">
        <div className="card sales-ledger-upload-card">
          <div className="sales-ledger-upload-guide">
            <strong>
              정산 파일 또는 직접 입력으로 매출 장부를 채울 수 있습니다.
            </strong>
            <p>
              Excel(.xls, .xlsx) 및 CSV(.csv) 파일만 업로드할 수 있으며,
              <br />
              업로드 이후 누락된 매출은 직접 입력으로 추가 등록할 수 있습니다.
            </p>
          </div>

          <div className="sales-ledger-action-buttons">
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept=".xls,.xlsx,.csv"
              onChange={handleFileChange}
            />

            <button
              className="btn-unified btn-brown-primary"
              onClick={handleUploadClick}
            >
              매출 파일 업로드
            </button>

            <button
              className="btn-unified btn-brown-secondary"
              onClick={() => go("sales-input")}
            >
              매출 직접 입력
            </button>
          </div>
        </div>
        <div className="ledger-filter-summary-row">
          <div className="card ledger-filter-bar unified-filter-row compact-filter-layout sales-date-filter-card">
            <div className="filter-date-field-wrapper">
              <DateField value={startDate} onChange={setStartDate} placeholder="조회 시작일" />
            </div>
            <span className="filter-separator">~</span>
            <div className="filter-date-field-wrapper">
              <DateField value={endDate} min={startDate} onChange={setEndDate} placeholder="조회 종료일" />
            </div>
            <button className="primary filter-btn fixed-wide-btn" onClick={fetchSalesData}>검색</button>
          </div>

          <section className="compact-ledger-summary" aria-label="매출 요약">
            <div><span>기간 총 매출</span><strong>{formatLedgerWon(statistics?.totalSales)}</strong></div>
            <div><span>매출 건수</span><strong>{statistics?.totalOrderCount || 0}건</strong></div>
            <div className="metric-high metric-detail-link" role="button" tabIndex={0} onClick={() => { const date = resolveSummaryDate(maxDailySale?.date); if (date) openSalesFactorDetailByDate(date); }} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); const date = resolveSummaryDate(maxDailySale?.date); if (date) openSalesFactorDetailByDate(date); } }}><span>최대 매출</span><strong>{formatLedgerWon(maxDailySale?.amount)}</strong><small>{formatMonthDay(maxDailySale?.date) || "-"} · 상세 보기</small></div>
            <div className="metric-low metric-detail-link" role="button" tabIndex={0} onClick={() => { const date = resolveSummaryDate(minDailySale?.date); if (date) openSalesFactorDetailByDate(date); }} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); const date = resolveSummaryDate(minDailySale?.date); if (date) openSalesFactorDetailByDate(date); } }}><span>최소 매출</span><strong>{formatLedgerWon(minDailySale?.amount)}</strong><small>{formatMonthDay(minDailySale?.date) || "-"} · 상세 보기</small></div>
          </section>
        </div>
      </section>

      <section className="card ledger-entry-card">
        <div className="section-heading-row ledger-list-heading">
          <div>
            <h3>매출 내역</h3>
            <p>선택한 기간의 매출 주문 내역입니다.</p>
          </div>
        </div>

        <div className="responsive-data-table">
          <div className="data-row ledger-transaction-row sales-ledger-row data-head">
            <span className="cell-center">날짜</span>
            <span className="cell-center">추가 판매 채널</span>
            <span className="cell-left">상품 건수</span>
            <span className="cell-center">객단가</span>
            <span className="cell-center deduction-head">
              차감비용
              <span className="deduction-sub-head">
                <small>배달대행료</small>
                <small>중계이용료</small>
                <small>프로모션</small>
              </span>
            </span>
            <span className="cell-center">차감총액</span>
            <span className="cell-center">실매출</span>
            <span className="cell-center">비고</span>
          </div>

          {groupedSalesEntries.length === 0 ? (
            <div className="empty-management-state">
              선택한 기간에 조회되는 매출 내역이 없습니다.
            </div>
          ) : (
            pagedSalesEntries.map(([date, rows]) => {
              const totalAmount = rows.reduce(
                (sum, order) => {
                  const itemTotal = Array.isArray(order.items)
                    ? order.items.reduce(
                        (itemSum, item) =>
                          itemSum + Number(item.amount || 0),
                        0,
                      )
                    : null;

                  return (
                    sum +
                    (itemTotal !== null
                      ? itemTotal
                      : Number(order.paidAmount || order.amount || 0))
                  );
                },
                0,
              );

              const channels = formatSalesChannels(rows);

              const productCount = rows.reduce(
                (sum, order) => sum + Number((order.items || []).length || 0),
                0,
              );

              const deductionMap = rows.reduce(
                (acc, order) => {
                  (order.adjustments || []).forEach((adj) => {
                    const name = adj.name || "";

                    if (name.includes("배달대행료")) {
                      acc.deliveryFee += Number(adj.amount || 0);
                    }

                    if (name.includes("중계")) {
                      acc.platformFee += Number(adj.amount || 0);
                    }

                    if (name.includes("프로모션")) {
                      acc.promotion += Number(adj.amount || 0);
                    }
                  });

                  return acc;
                },
                {
                  deliveryFee: 0,
                  platformFee: 0,
                  promotion: 0,
                },
              );

              const deductionTotal =
                deductionMap.deliveryFee +
                deductionMap.platformFee +
                deductionMap.promotion;

              const averageOrderPrice =
                rows.length > 0 ? Math.round(totalAmount / rows.length) : 0;

              return (
                <div
                  className="data-row ledger-transaction-row sales-ledger-row"
                  key={date}
                >
                  <span className="cell-center text-muted">{date}</span>

                  <span className="cell-center">{channels}</span>

                  <span className="cell-left text-memo">
                    {productCount > 0
                      ? `${productCount}건`
                      : `${rows.length}건`}
                  </span>

                  <span className="cell-center">
                    {formatLedgerWon(averageOrderPrice)}
                  </span>

                  <span className="cell-center deduction-cell">
                    <span>
                      {deductionMap.deliveryFee > 0
                        ? `-${formatLedgerWon(deductionMap.deliveryFee)}`
                        : "-"}
                    </span>

                    <span>
                      {deductionMap.platformFee > 0
                        ? `-${formatLedgerWon(deductionMap.platformFee)}`
                        : "-"}
                    </span>

                    <span>
                      {deductionMap.promotion > 0
                        ? `-${formatLedgerWon(deductionMap.promotion)}`
                        : "-"}
                    </span>
                  </span>

                  <span className="cell-center deduction-total">
                    {deductionTotal > 0
                      ? `-${formatLedgerWon(deductionTotal)}`
                      : "-"}
                  </span>

                  <span className="cell-center font-bold positive-text">
                    {formatLedgerWon(totalAmount)}
                  </span>

                  <span className="cell-center ledger-row-actions">
                    <button
                      className="ghost small"
                      onClick={() => openSalesFactorDetailByDate(date)}
                    >
                      상세
                    </button>
                  </span>
                </div>
              );
            })
          )}
        </div>
        {totalPages > 1 && (
          <div className="ledger-pagination">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNo) => (
                <button
                  key={pageNo}
                  type="button"
                  className={`ghost small ${currentPage === pageNo ? "active" : ""}`}
                  onClick={() => setCurrentPage(pageNo)}
                >
                  {pageNo}
                </button>
              ),
            )}
          </div>
        )}
      </section>
    </>
  );
}
