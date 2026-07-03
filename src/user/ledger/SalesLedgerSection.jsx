import { useCallback, useEffect, useRef, useState } from "react";
import DateField from "../../atoms/DateField";
import { apiClient } from "../../common/apiClient.js";
import "./SalesLedgerSection.css"

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

// 실시간 날짜 문자열화
const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function SalesLedgerSection({ ctx, businessId }) {
  const {
    MiniStat,
    go,
    showMessage,
    setSelectedLedgerId,
  } = ctx;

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
 const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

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

      setSalesList(listData || []);
      setStatistics(statsData || null);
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
      });

      if (!Array.isArray(analyzedData)) {
      showMessage("파일 분석 결과 형식이 올바르지 않습니다.");
      return;
    }

    ctx.setUploadedFile?.(file);
    ctx.setParsedSalesData?.(analyzedData);

      showMessage(`"${file.name}" 파일 분석이 완료되었습니다.`);
      go("sales-mapping-review");
    } catch (error) {
      console.error("파일 분석 실패", error);
      showMessage("파일 분석에 실패했습니다.");
    }
  };

    return (
    <>
      <section className="sales-ledger-top-panel">
        <div className="card ledger-filter-bar unified-filter-row compact-filter-layout sales-date-filter-card">
          <div className="filter-date-field-wrapper">
            <DateField
              value={startDate}
              onChange={setStartDate}
              placeholder="조회 시작일"
            />
          </div>

          <span className="filter-separator">~</span>

          <div className="filter-date-field-wrapper">
            <DateField
              value={endDate}
              min={startDate}
              onChange={setEndDate}
              placeholder="조회 종료일"
            />
          </div>

          <button
            className="primary filter-btn fixed-wide-btn"
            onClick={fetchSalesData}
          >
            검색
          </button>
        </div>

        <div className="card sales-ledger-upload-card">
          <div className="sales-ledger-upload-guide">
            <strong>정산 파일 또는 직접 입력으로 매출 장부를 채울 수 있습니다.</strong>
            <p>
              POS 거래명세서와 배달 정산명세서 파일을 업로드할 수 있으며,<br/>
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
      </section>

      <section className="dashboard-kpis">
        <MiniStat label="기간 총 매출" value={formatLedgerWon(statistics?.totalSales)} />
        <MiniStat label="평균 객단가" value={formatLedgerWon(statistics?.averageOrderPrice)} />
        <MiniStat label="주문 건수" value={`${statistics?.totalOrderCount || 0}건`} />
        <MiniStat label="최대 매출" value={formatLedgerWon(statistics?.maxSaleAmount)} />
      </section>

      <section className="card sales-period-extreme-card">
        <div className="section-heading-row simple">
          <div>
            <h3>선택 기간 매출 최고·최저일</h3>
            <p>매출 추이 그래프는 장부 메인에서 확인하고, 이 페이지에서는 조회 기간의 극값을 바로 확인합니다.</p>
          </div>
        </div>

        {normalizedDailySales.length === 0 ? (
          <div className="empty-management-state">
            선택한 기간에 비교할 일별 매출 데이터가 없습니다.
          </div>
        ) : (
          <div className="sales-extreme-grid">
            <div className="sales-extreme-item high">
              <div className="sales-extreme-label-row">
                <span className="sales-extreme-badge">최대</span>
                <strong>가장 큰 매출</strong>
              </div>
              <p className="sales-extreme-date">{maxDailySale?.date || "-"}</p>
              <strong className="sales-extreme-amount">
                {formatLedgerWon(maxDailySale?.amount)}
              </strong>
            </div>

            <div className="sales-extreme-item low">
              <div className="sales-extreme-label-row">
                <span className="sales-extreme-badge">최소</span>
                <strong>가장 적은 매출</strong>
              </div>
              <p className="sales-extreme-date">{minDailySale?.date || "-"}</p>
              <strong className="sales-extreme-amount">
                {formatLedgerWon(minDailySale?.amount)}
              </strong>
            </div>
          </div>
        )}

        <div className="beautiful-summary-badge positive-badge wide-badge-box">
          <span className="badge-icon">📌</span>
          <p className="ledger-summary-line">
            선택 구간 <strong>{startDate} - {endDate}</strong> 안에서
            일별 매출을 비교한 결과입니다. 매출 흐름 전체 그래프는 장부 메인 화면에서 확인합니다.
          </p>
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
          <div className="data-row ledger-transaction-row data-head">
            <span className="cell-center">날짜</span>
            <span className="cell-center">채널</span>
            <span className="cell-center">결제수단</span>
            <span className="cell-center">금액</span>
            <span className="cell-left">상품</span>
            <span className="cell-center">관리</span>
          </div>

          {salesList.length === 0 ? (
            <div className="empty-management-state">
              선택한 기간에 조회되는 매출 내역이 없습니다.
            </div>
          ) : (
            salesList.slice(0, visibleCount).map((order) => (
              <div className="data-row ledger-transaction-row" key={order.id}>
                <span className="cell-center text-muted">
                  {order.orderPeriod?.substring(0, 10) || "-"}
                </span>

                <span className="cell-center">
                  {order.salesChannel || "직접 입력"}
                </span>

                <span className="cell-center">
                  {order.paymentMethod || "-"}
                </span>

                <span className="cell-center font-bold positive-text">
                  {formatLedgerWon(order.paidAmount)}
                </span>

                <span className="cell-left text-memo">
                  {order.items?.map((item) => item.productName).join(", ") ||
                    order.memo ||
                    "-"}
                </span>

                <span className="cell-center ledger-row-actions">
                  <button
                    className="ghost small"
                    onClick={() => {
                      setSelectedLedgerId(order.id);
                      go("ledger-factor-detail", {
                        type: "매출",
                        date: order.orderPeriod,
                      });
                    }}
                  >
                    상세
                  </button>
                </span>
              </div>
            ))
          )}
        </div>
        {salesList.length > visibleCount && (
          <div className="ledger-load-more">
            <button
              className="btn-unified btn-brown-secondary"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            >
              더보기 ({salesList.length - visibleCount}건 남음)
            </button>
          </div>
        )}
      </section>
    </>
  );
}
