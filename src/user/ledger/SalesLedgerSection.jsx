import { useEffect, useRef, useState } from "react";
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

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
  const [endDate, setEndDate] = useState(getFormattedDate(now));

      // 실제 장부 반영할 매출 내역 상태
  const [salesList, setSalesList] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);


  // 매출 그래프
  const salesChart = statistics?.dailySales || [];
  const maxChartAmount = Math.max(...salesChart.map((item) => Number(item.amount || 0)), 1);

  // 조회 함수
  const fetchSalesData = async () => {
    if (startDate > endDate) {
      showMessage("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }

    try {
      setLoading(true);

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
      showMessage("매출 데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSalesData();
    }, 0);

    return () => clearTimeout(timer);
  }, [businessId]);

    const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

   const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

        const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      const analyzedData = await apiClient.post("analyze", {
        body: formData,
      });

      if (typeof ctx.setUploadedFile === "function") {
        ctx.setUploadedFile(file);
      }

      if (typeof ctx.setParsedSalesData === "function") {
        ctx.setParsedSalesData(analyzedData || []);
      }

      showMessage(`"${file.name}" 파일 분석이 완료되었습니다.`);
      go("sales-mapping-review");
    } catch (error) {
      console.error("파일 분석 실패", error);
      showMessage("파일 분석에 실패했습니다.");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

    return (
    <>
      <section className="card ledger-filter-bar unified-filter-row compact-filter-layout">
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
          disabled={loading}
        >
          {loading ? "조회 중" : "검색"}
        </button>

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
          disabled={loading}
        >
          매출 파일 업로드
        </button>

        <button
          className="btn-unified btn-brown-secondary"
          onClick={() => go("sales-input")}
        >
          매출 직접 입력
        </button>
      </section>

      <section className="dashboard-kpis">
        <MiniStat label="기간 총 매출" value={formatLedgerWon(statistics?.totalSales)} />
        <MiniStat label="평균 객단가" value={formatLedgerWon(statistics?.averageOrderPrice)} />
        <MiniStat label="주문 건수" value={`${statistics?.totalOrderCount || 0}건`} />
        <MiniStat label="최대 매출" value={formatLedgerWon(statistics?.maxSaleAmount)} />
      </section>

      <section className="card full-width-chart-card">
        <div className="section-heading-row simple">
          <h3>매출 추이 ({startDate} - {endDate})</h3>
        </div>

        <div className="thirty-days-scroll-chart flexible-range-chart-container">
          {salesChart.length === 0 ? (
            <div className="empty-management-state">
              조회된 매출 그래프 데이터가 없습니다.
            </div>
          ) : (
            salesChart.map((item, index) => {
              const amount = Number(item.amount || 0);
              const height = (amount / maxChartAmount) * 100;

              return (
                <div
                  className="bar-wrapper"
                  key={`${item.name}-${index}`}
                  title={`${item.name} 매출: ${amount.toLocaleString()}원`}
                >
                  <div className="bar-value-bubble">
                    {amount > 0 ? `${Math.round(amount / 1000)}k` : "0"}
                  </div>
                  <span
                    className="bar-pillar"
                    style={{ height: `${height}%` }}
                  />
                  <small className="bar-label">{item.name}</small>
                </div>
              );
            })
          )}
        </div>

        <div className="beautiful-summary-badge positive-badge wide-badge-box">
          <span className="badge-icon">📈</span>
          <p className="ledger-summary-line">
            선택 구간 내 조회 일수는 <strong>{salesChart.length}일</strong>이며,
            일별 최고 매출은{" "}
            <strong>
              {formatLedgerWon(
                Math.max(...salesChart.map((item) => Number(item.amount || 0)), 0)
              )}
            </strong>
            입니다.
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
            salesList.map((order) => (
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
      </section>
    </>
  );
}
