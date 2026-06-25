import { useState } from "react";

export default function MarketHistoryScreen({ ctx }) {
  const {
    page,
    Screen,
    activeBusiness,
    marketQuarterOptions,
    marketLatestQuarterLabel,
    formatKoreanCurrency,
  } = ctx;

  const [selectedHistoryId, setSelectedHistoryId] = useState(null);

  if (page !== "market-history") return null;

  const latestQuarter = marketLatestQuarterLabel || "2025년 4분기";
  const historyRows = [
    {
      id: "MKT-2025-Q4-002",
      requestedAt: "2026.06.22 14:20",
      period: "최근 2분기",
      periodLabel: "2025년 3분기 ~ 2025년 4분기",
      latestQuarter,
      storeSales: 18200000,
      marketSales: 16500000,
      floatingPopulation: "주말 +7.3%",
      competitorStores: "42개",
      status: "완료",
      storeName: activeBusiness?.name || "현재 사업장",
      industry: "카페/디저트",
      area: "서울시 마포구 서교동",
      requestedBy: "사장님 계정",
      salesChange: "+8.4%",
      marketSalesChange: "+4.9%",
      footTrafficChange: "+7.3%",
      competitorChange: "+3개",
      topInsight: "주말 유동인구 대비 내 가게 매출 비중이 높아, 주말 메뉴 집중 전략을 유지할 수 있습니다.",
      comparePoints: ["내 가게 매출이 상권 평균보다 10.3% 높음", "주말 유동인구 증가폭이 평일보다 큼", "동일 업종 점포 수는 증가했지만 매출 방어 중"],
      actionNotes: ["주말 대표 메뉴 노출 유지", "평일 점심 시간대 세트 구성 테스트", "경쟁 점포 증가 구간은 가격보다 후기/사진 관리 우선"],
    },
    {
      id: "MKT-2025-Q4-001",
      requestedAt: "2026.06.18 10:12",
      period: "최근 1분기",
      periodLabel: "2025년 4분기",
      latestQuarter,
      storeSales: 17600000,
      marketSales: 16400000,
      floatingPopulation: "평일 +2.1%",
      competitorStores: "42개",
      status: "완료",
      storeName: activeBusiness?.name || "현재 사업장",
      industry: "카페/디저트",
      area: "서울시 마포구 서교동",
      requestedBy: "사장님 계정",
      salesChange: "+5.2%",
      marketSalesChange: "+3.1%",
      footTrafficChange: "+2.1%",
      competitorChange: "+1개",
      topInsight: "최신 분기 기준으로는 평일 유입이 완만하게 늘었지만 객단가 상승폭은 제한적입니다.",
      comparePoints: ["내 가게 매출이 상권 평균보다 높음", "평일 방문 비중이 소폭 상승", "경쟁 점포 변화는 크지 않음"],
      actionNotes: ["평일 오후 재방문 쿠폰 테스트", "단품보다 세트 메뉴 노출 강화", "신규 경쟁점 리뷰/메뉴 사진 점검"],
    },
    {
      id: "MKT-2025-Q3-001",
      requestedAt: "2026.05.29 16:45",
      period: "최근 3분기",
      periodLabel: "2025년 1분기 ~ 2025년 3분기",
      latestQuarter: "2025년 3분기",
      storeSales: 16900000,
      marketSales: 15800000,
      floatingPopulation: "점심 +4.8%",
      competitorStores: "39개",
      status: "완료",
      storeName: activeBusiness?.name || "현재 사업장",
      industry: "카페/디저트",
      area: "서울시 마포구 서교동",
      requestedBy: "사장님 계정",
      salesChange: "+6.8%",
      marketSalesChange: "+4.0%",
      footTrafficChange: "+4.8%",
      competitorChange: "+2개",
      topInsight: "점심 시간대 상권 유입이 늘어났고 내 가게 매출도 함께 상승했습니다.",
      comparePoints: ["점심 시간대 유동인구 증가", "내 가게 매출 상승폭이 상권 평균보다 큼", "경쟁 점포 수는 완만히 증가"],
      actionNotes: ["점심 세트 구성을 유지", "오후 시간대 전환율 확인", "신규 점포 대비 메뉴 설명 보강"],
    },
    {
      id: "MKT-2025-Q2-001",
      requestedAt: "2026.04.11 09:34",
      period: "최근 4분기",
      periodLabel: "2024년 3분기 ~ 2025년 2분기",
      latestQuarter: "2025년 2분기",
      storeSales: 15400000,
      marketSales: 15100000,
      floatingPopulation: "저녁 -1.5%",
      competitorStores: "37개",
      status: "완료",
      storeName: activeBusiness?.name || "현재 사업장",
      industry: "카페/디저트",
      area: "서울시 마포구 서교동",
      requestedBy: "사장님 계정",
      salesChange: "+2.4%",
      marketSalesChange: "+1.9%",
      footTrafficChange: "-1.5%",
      competitorChange: "변동 없음",
      topInsight: "저녁 유동인구가 줄어든 구간이 있어 마감 전 매출 보완 전략이 필요했습니다.",
      comparePoints: ["저녁 시간대 유입 감소", "내 가게 매출은 소폭 상승", "경쟁 점포 수는 안정적"],
      actionNotes: ["마감 전 할인보다 묶음 판매 테스트", "저녁 대표 메뉴 노출 점검", "유동인구가 높은 요일 중심으로 운영 시간 검토"],
    },
  ];

  const selectedHistory = historyRows.find((row) => row.id === selectedHistoryId);
  const summary = {
    total: historyRows.length,
    latest: historyRows[0],
    lastPeriod: marketQuarterOptions?.find((item) => item.label === historyRows[0].period)?.periodLabel || historyRows[0].periodLabel,
  };

  const toggleDetail = (rowId) => {
    setSelectedHistoryId((current) => (current === rowId ? null : rowId));
  };

  return (
    <Screen title="상권분석 이력 조회" subtitle="이전에 실행한 상권 분석 기준 기간과 주요 비교 결과를 확인합니다.">
      <section className="card market-history-summary-card">
        <div>
          <span className="tag green">이력 조회</span>
          <h3>{activeBusiness?.name || "현재 사업장"} 상권 분석 이력</h3>
          <p className="muted">외부 상권 데이터는 최신 완료 분기 기준으로 저장되며, 분석 당시 기준 기간을 함께 보관합니다.</p>
        </div>
        <div className="market-history-summary-stats">
          <article>
            <small>전체 분석 이력</small>
            <b>{summary.total}건</b>
          </article>
          <article>
            <small>최근 분석 기준</small>
            <b>{summary.lastPeriod}</b>
          </article>
          <article>
            <small>최신 제공 분기</small>
            <b>{summary.latest.latestQuarter}</b>
          </article>
        </div>
      </section>

      <section className="card market-history-table-card">
        <div className="section-heading-row">
          <div>
            <h3>상권 분석 이력</h3>
            <p className="muted">상세보기를 눌러 분석 당시 기준, 비교 결과, 주요 확인 포인트를 함께 확인합니다.</p>
          </div>
          <span className="tag">최근 분석순</span>
        </div>

        <div className="market-history-list">
          <div className="market-history-row head">
            <span>분석일</span>
            <span>선택 기간</span>
            <span>분석 기준 기간</span>
            <span>내 가게 매출</span>
            <span>상권 평균</span>
            <span>유동인구</span>
            <span>경쟁 점포</span>
            <span>상태</span>
            <span>상세</span>
          </div>
          {historyRows.map((row) => (
            <div className="market-history-row" key={row.id}>
              <span>
                <b>{row.requestedAt}</b>
                <small>{row.id}</small>
              </span>
              <span>{row.period}</span>
              <span>{row.periodLabel}</span>
              <span>{formatKoreanCurrency(row.storeSales)}</span>
              <span>{formatKoreanCurrency(row.marketSales)}</span>
              <span>{row.floatingPopulation}</span>
              <span>{row.competitorStores}</span>
              <span><em>{row.status}</em></span>
              <span>
                <button className="btn ghost tiny" type="button" onClick={() => toggleDetail(row.id)}>
                  {selectedHistoryId === row.id ? "닫기" : "상세보기"}
                </button>
              </span>
            </div>
          ))}
        </div>
      </section>

      {selectedHistory && (
        <section className="card market-history-detail-card">
          <div className="section-heading-row">
            <div>
              <span className="tag green">상세 분석</span>
              <h3>{selectedHistory.period} 상권 분석 상세</h3>
              <p className="muted">분석 당시 저장된 기준 기간과 주요 비교 지표입니다.</p>
            </div>
            <button className="btn ghost" type="button" onClick={() => setSelectedHistoryId(null)}>상세 닫기</button>
          </div>

          <div className="market-history-detail-grid">
            <article>
              <small>사업장</small>
              <b>{selectedHistory.storeName}</b>
              <span>{selectedHistory.area} · {selectedHistory.industry}</span>
            </article>
            <article>
              <small>분석 기준 기간</small>
              <b>{selectedHistory.periodLabel}</b>
              <span>최신 제공 분기 {selectedHistory.latestQuarter} 기준</span>
            </article>
            <article>
              <small>분석 요청</small>
              <b>{selectedHistory.requestedAt}</b>
              <span>{selectedHistory.requestedBy}</span>
            </article>
            <article>
              <small>상태</small>
              <b>{selectedHistory.status}</b>
              <span>분기 기준 비교 결과 저장 완료</span>
            </article>
          </div>

          <div className="market-history-detail-metrics">
            <article>
              <small>내 가게 매출</small>
              <b>{formatKoreanCurrency(selectedHistory.storeSales)}</b>
              <span>{selectedHistory.salesChange}</span>
            </article>
            <article>
              <small>상권 평균 매출</small>
              <b>{formatKoreanCurrency(selectedHistory.marketSales)}</b>
              <span>{selectedHistory.marketSalesChange}</span>
            </article>
            <article>
              <small>유동인구</small>
              <b>{selectedHistory.footTrafficChange}</b>
              <span>{selectedHistory.floatingPopulation}</span>
            </article>
            <article>
              <small>경쟁 점포</small>
              <b>{selectedHistory.competitorStores}</b>
              <span>{selectedHistory.competitorChange}</span>
            </article>
          </div>

          <div className="market-history-detail-columns">
            <div>
              <h4>주요 해석</h4>
              <p>{selectedHistory.topInsight}</p>
            </div>
            <div>
              <h4>비교 포인트</h4>
              <ul>
                {selectedHistory.comparePoints.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h4>확인 필요 항목</h4>
              <ul>
                {selectedHistory.actionNotes.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="card market-history-guide-card">
        <h3>이력 저장 기준</h3>
        <div className="structure-list">
          <div>
            <b>분석 기준 기간</b>
            <span>선택한 최근 N개 분기와 분석 당시 최신 제공 분기를 함께 저장합니다.</span>
          </div>
          <div>
            <b>비교 기준</b>
            <span>내 가게 장부 데이터와 외부 상권 데이터를 동일한 분기 범위 기준으로 비교합니다.</span>
          </div>
          <div>
            <b>활용 방식</b>
            <span>추후 같은 사업장에서 재분석할 때 이전 결과와 비교하거나 AI 진단 근거로 활용할 수 있습니다.</span>
          </div>
        </div>
      </section>
    </Screen>
  );
}
