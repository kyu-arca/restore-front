import { useMemo } from "react";
import { formatPercent, formatWon } from "../../common/format";

function getPeriodLabel(analysis) {
  if (!analysis) return "-";

  const start = `${analysis.startYear}년 ${analysis.startQuarter}분기`;
  const end = `${analysis.endYear}년 ${analysis.endQuarter}분기`;
  return start === end ? start : `${start} ~ ${end}`;
}

function getLatestDataBaseLabel(analysis) {
  const year = Number(analysis?.dataBaseYear);
  const quarter = Number(analysis?.dataBaseQuarter);
  if (!Number.isFinite(year) || !Number.isFinite(quarter)) {
    return "제공 기준 정보 없음";
  }
  return `${year}년 ${quarter}분기`;
}

function getQuarterCount(analysis) {
  const startYear = Number(analysis?.startYear);
  const startQuarter = Number(analysis?.startQuarter);
  const endYear = Number(analysis?.endYear);
  const endQuarter = Number(analysis?.endQuarter);

  if (
    !Number.isFinite(startYear) ||
    !Number.isFinite(startQuarter) ||
    !Number.isFinite(endYear) ||
    !Number.isFinite(endQuarter)
  ) {
    return 1;
  }

  const startIndex = startYear * 4 + startQuarter;
  const endIndex = endYear * 4 + endQuarter;
  return Math.max(1, endIndex - startIndex + 1);
}

function formatSignedPercent(value) {
  if (value === null || value === undefined || value === "") return "-";

  const number = Number(value);
  if (!Number.isFinite(number)) return "-";

  const sign = number > 0 ? "+" : "";
  return `${sign}${formatPercent(number)}`;
}

function formatCount(value, unit = "개") {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  return `${number.toLocaleString()}${unit}`;
}

function formatChange(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  if (number === 0) return "변화 없음";
  return `${number > 0 ? "+" : ""}${formatPercent(number)}`;
}

function getTone(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "neutral";
  if (number > 0) return "positive";
  if (number < 0) return "warning";
  return "neutral";
}

function normalizeItems(items) {
  return Array.isArray(items) ? items : [];
}

function findRankedRatioItem(items, rank = 0) {
  const validItems = normalizeItems(items)
    .filter((item) => Number.isFinite(Number(item?.ratio)))
    .sort((left, right) => Number(right.ratio) - Number(left.ratio));

  return validItems[rank] || null;
}

function calculateRateChange(startValue, endValue) {
  const start = Number(startValue);
  const end = Number(endValue);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start === 0)
    return null;
  return Math.round(((end - start) / start) * 100 * 10) / 10;
}

function buildHeroCards(analysis) {
  const quarterCount = getQuarterCount(analysis);
  const storeCountCaption =
    quarterCount > 1
      ? `${quarterCount}개 분기 평균 점포 수`
      : `${getPeriodLabel(analysis)} 기준`;

  return [
    {
      key: "mySales",
      label: quarterCount > 1 ? "내 가게 분석기간 매출" : "내 가게 분기 매출",
      value: formatWon(analysis?.mySales),
      caption: "같은 기간 내부 장부 합계",
    },
    {
      key: "areaSales",
      label:
        quarterCount > 1
          ? "분석기간 점포당 평균 매출"
          : "동일 업종 점포당 평균",
      value: formatWon(analysis?.areaSales),
      caption: "지역 전체 추정매출 ÷ 동일 업종 점포 수",
    },
    {
      key: "salesGapRate",
      label: quarterCount > 1 ? "분석기간 매출 차이" : "매출 차이",
      value: formatSignedPercent(analysis?.compare?.salesGapRate),
      caption: "지역 점포당 평균 대비 내 매출",
      tone: getTone(analysis?.compare?.salesGapRate),
    },
    {
      key: "similarStoreCount",
      label: "동일 업종 점포 수",
      value: formatCount(
        analysis?.compare?.areaSimilarStoreCount ??
          analysis?.summary?.similarStoreCount,
      ),
      caption: storeCountCaption,
    },
  ];
}

function buildContextCards(analysis) {
  const quarterCount = getQuarterCount(analysis);

  return [
    {
      key: "areaTotalSales",
      label:
        quarterCount > 1 ? "분석기간 지역 전체 추정매출" : "지역 전체 추정매출",
      value: formatWon(analysis?.compare?.areaTotalSales),
      caption: "동일 행정동·동일 업종 전체 합계",
    },
    {
      key: "myTicket",
      label: "내 객단가",
      value: formatWon(analysis?.myTicket),
      caption: "내 매출 ÷ 내 주문 건수",
    },
    {
      key: "areaTicket",
      label: "지역 평균 객단가",
      value: formatWon(analysis?.areaTicket),
      caption: "서울시 추정매출 ÷ 추정 주문 건수",
    },
    {
      key: "period",
      label: "분석 기준 기간",
      value: getPeriodLabel(analysis),
      caption: `${analysis?.startDate || "-"} ~ ${analysis?.endDate || "-"}`,
    },
  ];
}

function buildCompareRows(analysis) {
  return [
    {
      key: "sales",
      label: "분석기간 매출",
      mine: formatWon(analysis?.mySales),
      area: formatWon(analysis?.areaSales),
      diff: formatSignedPercent(analysis?.compare?.salesGapRate),
      tone: getTone(analysis?.compare?.salesGapRate),
      basis: "내부 장부 합계와 지역 전체 추정매출의 점포당 평균 비교",
    },
    {
      key: "ticket",
      label: "객단가",
      mine: formatWon(analysis?.myTicket),
      area: formatWon(analysis?.areaTicket),
      diff: formatSignedPercent(analysis?.compare?.ticketGapRate),
      tone: getTone(analysis?.compare?.ticketGapRate),
      basis: "각 매출 ÷ 각 주문 건수",
    },
  ];
}

function buildTrendItems(analysis) {
  const expectedCount = getQuarterCount(analysis);
  const savedItems = normalizeItems(analysis?.compare?.quarterlyTrend)
    .filter(
      (item) =>
        Number.isFinite(Number(item?.year)) &&
        Number.isFinite(Number(item?.quarter)),
    )
    .sort(
      (left, right) =>
        Number(left.year) * 4 +
        Number(left.quarter) -
        (Number(right.year) * 4 + Number(right.quarter)),
    );

  if (savedItems.length >= expectedCount) {
    return savedItems.slice(0, expectedCount);
  }

  if (expectedCount > 1) {
    return [];
  }

  if (savedItems.length === 1) return savedItems;
  if (!analysis?.startYear || !analysis?.startQuarter) return [];

  return [
    {
      year: analysis.startYear,
      quarter: analysis.startQuarter,
      label: getPeriodLabel(analysis),
      mySales: analysis?.mySales,
      orderCount: analysis?.internalData?.orderCount,
      myTicket: analysis?.myTicket,
      areaTotalSales: analysis?.compare?.areaTotalSales,
      similarStoreCount:
        analysis?.compare?.areaSimilarStoreCount ??
        analysis?.summary?.similarStoreCount,
      areaAvgSales: analysis?.areaSales,
      areaTicket: analysis?.areaTicket,
      salesGapRate: analysis?.compare?.salesGapRate,
      ticketGapRate: analysis?.compare?.ticketGapRate,
    },
  ];
}

function buildGapSentence(item) {
  const salesGap = Number(item?.salesGapRate);
  const ticketGap = Number(item?.ticketGapRate);
  const messages = [];

  if (Number.isFinite(salesGap)) {
    messages.push(
      salesGap >= 0
        ? `내 매출은 지역 점포당 평균보다 ${formatPercent(Math.abs(salesGap))} 높습니다.`
        : `내 매출은 지역 점포당 평균보다 ${formatPercent(Math.abs(salesGap))} 낮습니다.`,
    );
  }

  if (Number.isFinite(ticketGap)) {
    messages.push(
      ticketGap >= 0
        ? `객단가는 지역 평균보다 ${formatPercent(Math.abs(ticketGap))} 높습니다.`
        : `객단가는 지역 평균보다 ${formatPercent(Math.abs(ticketGap))} 낮습니다.`,
    );
  }

  return messages.join(" ");
}

function DistributionRows({ items }) {
  const normalized = normalizeItems(items);

  if (!normalized.length) {
    return (
      <div className="market-compact-empty">
        <b>데이터 없음</b>
        <small>표시할 데이터가 없습니다.</small>
      </div>
    );
  }

  return (
    <div className="market-distribution-list">
      {normalized.map((item) => {
        const ratio = Number(item.ratio) || 0;

        return (
          <div className="market-distribution-row" key={item.label}>
            <div className="market-distribution-main market-distribution-main-ratio-first">
              <b>{item.label}</b>
              <strong>{formatPercent(ratio)}</strong>
              <small>지역 전체 추정매출 {formatWon(item.amount)}</small>
            </div>
            <div className="market-distribution-bar" aria-hidden="true">
              <i style={{ width: `${Math.min(Math.max(ratio, 0), 100)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SingleQuarterSnapshot({ item }) {
  const mySales = Number(item?.mySales) || 0;
  const areaAvgSales = Number(item?.areaAvgSales) || 0;
  const maxSales = Math.max(mySales, areaAvgSales, 1);
  const comparisonMessage = buildGapSentence(item);

  return (
    <section className="card market-quarter-snapshot-card">
      <div className="section-heading-row">
        <div>
          <h3>선택 분기 핵심 비교</h3>
          <p className="muted">
            매출 규모와 객단가, 동일 업종 점포 수를 한 화면에서 비교합니다.
          </p>
        </div>
        <span className="tag green">{item?.label || "1개 분기"}</span>
      </div>

      <div className="market-quarter-snapshot-layout">
        <div className="market-quarter-snapshot-bars">
          <div>
            <div className="market-quarter-snapshot-label">
              <span>내 가게 매출</span>
              <b>{formatWon(mySales)}</b>
            </div>
            <span className="market-quarter-snapshot-track">
              <i
                className="mine"
                style={{ width: `${(mySales / maxSales) * 100}%` }}
              />
            </span>
          </div>
          <div>
            <div className="market-quarter-snapshot-label">
              <span>지역 점포당 평균</span>
              <b>{formatWon(areaAvgSales)}</b>
            </div>
            <span className="market-quarter-snapshot-track">
              <i
                className="area"
                style={{ width: `${(areaAvgSales / maxSales) * 100}%` }}
              />
            </span>
          </div>
          <p>{comparisonMessage || "선택 분기의 비교 결과를 확인합니다."}</p>
        </div>

        <div className="market-quarter-snapshot-facts">
          <article>
            <small>매출 격차</small>
            <b className={getTone(item?.salesGapRate)}>
              {formatSignedPercent(item?.salesGapRate)}
            </b>
            <span>지역 점포당 평균 대비</span>
          </article>
          <article>
            <small>객단가 격차</small>
            <b className={getTone(item?.ticketGapRate)}>
              {formatSignedPercent(item?.ticketGapRate)}
            </b>
            <span>지역 평균 객단가 대비</span>
          </article>
          <article>
            <small>비교 점포</small>
            <b>{formatCount(item?.similarStoreCount)}</b>
            <span>동일 행정동·동일 업종</span>
          </article>
        </div>
      </div>
    </section>
  );
}

function MultiQuarterTrendUnavailable({ expectedQuarterCount }) {
  return (
    <section className="card market-trend-unavailable-card">
      <div>
        <span className="tag">확인 필요</span>
        <h3>분기별 추이 데이터가 저장되지 않은 분석입니다.</h3>
        <p className="muted">
          누적 비교값은 정상적으로 확인할 수 있지만, {expectedQuarterCount}개
          분기의 개별 흐름은 새 분석을 생성하면 표시됩니다.
        </p>
      </div>
    </section>
  );
}

function QuarterlyTrend({ items, expectedQuarterCount }) {
  const trendItems = normalizeItems(items);

  if (expectedQuarterCount === 1) {
    return trendItems.length ? (
      <SingleQuarterSnapshot item={trendItems[0]} />
    ) : null;
  }

  if (!trendItems.length) {
    return (
      <MultiQuarterTrendUnavailable
        expectedQuarterCount={expectedQuarterCount}
      />
    );
  }

  const maxSales = trendItems.reduce(
    (max, item) =>
      Math.max(
        max,
        Number(item?.mySales) || 0,
        Number(item?.areaAvgSales) || 0,
      ),
    0,
  );
  const firstItem = trendItems[0];
  const latestItem = trendItems[trendItems.length - 1];
  const gapChange =
    Number.isFinite(Number(firstItem?.salesGapRate)) &&
    Number.isFinite(Number(latestItem?.salesGapRate))
      ? Math.round(
          (Number(latestItem.salesGapRate) - Number(firstItem.salesGapRate)) *
            10,
        ) / 10
      : null;
  const mySalesChange = calculateRateChange(
    firstItem?.mySales,
    latestItem?.mySales,
  );

  return (
    <section className="card market-quarterly-trend-card">
      <div className="section-heading-row">
        <div>
          <h3>분기별 매출 흐름</h3>
          <p className="muted">
            선택 기간의 누적값뿐 아니라 분기마다 내 매출과 지역 점포당 평균의
            변화를 확인합니다.
          </p>
        </div>
        <span className="tag green">{trendItems.length}개 분기</span>
      </div>

      <div className="market-trend-overview">
        <article>
          <small>최신 분기 매출 격차</small>
          <b className={getTone(latestItem?.salesGapRate)}>
            {formatSignedPercent(latestItem?.salesGapRate)}
          </b>
          <span>{latestItem?.label || "최신 분기"} 기준</span>
        </article>
        <article>
          <small>첫 분기 대비 격차 변화</small>
          <b className={getTone(gapChange)}>{formatChange(gapChange)}</b>
          <span>양수면 지역 평균 대비 격차 확대</span>
        </article>
        <article>
          <small>첫 분기 대비 내 매출 변화</small>
          <b className={getTone(mySalesChange)}>
            {formatChange(mySalesChange)}
          </b>
          <span>
            {firstItem?.label} → {latestItem?.label}
          </span>
        </article>
      </div>

      <div className="market-trend-legend" aria-hidden="true">
        <span>
          <i className="mine" />내 가게 매출
        </span>
        <span>
          <i className="area" />
          지역 점포당 평균
        </span>
      </div>

      <div className="market-quarterly-trend-list">
        {trendItems.map((item) => {
          const mySales = Number(item?.mySales) || 0;
          const areaAvgSales = Number(item?.areaAvgSales) || 0;
          const myWidth = maxSales > 0 ? (mySales / maxSales) * 100 : 0;
          const areaWidth = maxSales > 0 ? (areaAvgSales / maxSales) * 100 : 0;

          return (
            <article
              className="market-quarterly-trend-row"
              key={`${item.year}-${item.quarter}`}
            >
              <div className="market-quarterly-trend-head">
                <b>{item.label || `${item.year}년 ${item.quarter}분기`}</b>
                <small>
                  점포 {formatCount(item.similarStoreCount)} · 주문{" "}
                  {formatCount(item.orderCount, "건")}
                </small>
              </div>
              <div className="market-quarterly-trend-bars">
                <div>
                  <small>내 가게</small>
                  <span>
                    <i className="mine" style={{ width: `${myWidth}%` }} />
                  </span>
                  <b>{formatWon(mySales)}</b>
                </div>
                <div>
                  <small>지역 평균</small>
                  <span>
                    <i className="area" style={{ width: `${areaWidth}%` }} />
                  </span>
                  <b>{formatWon(areaAvgSales)}</b>
                </div>
              </div>
              <div className="market-quarterly-trend-gap">
                <small>매출 격차</small>
                <b className={getTone(item.salesGapRate)}>
                  {formatSignedPercent(item.salesGapRate)}
                </b>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function LedgerSummary({ analysis }) {
  const metrics = [
    ["주문 건수", formatCount(analysis?.internalData?.orderCount, "건")],
    ["내 가게 매출", formatWon(analysis?.internalData?.mySales)],
    ["내 객단가", formatWon(analysis?.internalData?.myTicket)],
  ];

  return (
    <section className="card market-ledger-summary-card">
      <div>
        <h3>내부 장부 요약</h3>
        <p className="muted">
          상권 데이터와 동일한 기간의 주문을 집계했습니다.
        </p>
      </div>
      <div className="market-ledger-summary-metrics">
        {metrics.map(([label, value]) => (
          <article key={label}>
            <small>{label}</small>
            <b>{value}</b>
          </article>
        ))}
      </div>
      <div className="market-ledger-period">
        <small>집계 기간</small>
        <b>
          {analysis?.internalData?.startDate || "-"} ~{" "}
          {analysis?.internalData?.endDate || "-"}
        </b>
      </div>
    </section>
  );
}

function PatternSection({ dayItems, timeItems, dayTopItem, timeTopItem }) {
  const topDay = dayTopItem || findRankedRatioItem(dayItems, 0);
  const topTime = timeTopItem || findRankedRatioItem(timeItems, 0);
  const secondTime = findRankedRatioItem(timeItems, 1);
  const cards = [
    ["지역 매출 비중 1위 요일", topDay],
    ["지역 매출 비중 1위 시간대", topTime],
    ["지역 매출 비중 2위 시간대", secondTime],
  ].filter(([, item]) => item);

  if (!cards.length && !dayItems.length && !timeItems.length) return null;

  return (
    <section className="card market-pattern-section">
      <div className="section-heading-row">
        <div>
          <h3>지역 소비 시간 패턴</h3>
          <p className="muted">
            동일 행정동·동일 업종의 추정매출이 어느 요일과 시간대에 집중되는지
            확인합니다.
          </p>
        </div>
        <span className="tag green">지역 전체 기준</span>
      </div>

      {cards.length > 0 && (
        <div className="market-pattern-summary-grid">
          {cards.map(([label, item]) => (
            <article className="market-pattern-summary-card" key={label}>
              <small>{label}</small>
              <div>
                <b>{item?.label || "-"}</b>
                <strong>{formatPercent(Number(item?.ratio) || 0)}</strong>
              </div>
              <span>지역 전체 추정매출 {formatWon(item?.amount)}</span>
            </article>
          ))}
        </div>
      )}

      <div className="market-pattern-distribution-grid">
        <article className="market-distribution-panel">
          <h4>요일별 매출 분포</h4>
          <p>비중을 먼저 확인하고 금액은 지역 전체 추정매출 합계로 봅니다.</p>
          <DistributionRows items={dayItems} />
        </article>
        <article className="market-distribution-panel">
          <h4>시간대별 매출 분포</h4>
          <p>비중을 먼저 확인하고 금액은 지역 전체 추정매출 합계로 봅니다.</p>
          <DistributionRows items={timeItems} />
        </article>
      </div>
    </section>
  );
}

export default function MarketAnalysisResultView({ analysis, businessName }) {
  const quarterCount = getQuarterCount(analysis);
  const heroCards = useMemo(() => buildHeroCards(analysis), [analysis]);
  const contextCards = useMemo(() => buildContextCards(analysis), [analysis]);
  const compareRows = useMemo(() => buildCompareRows(analysis), [analysis]);
  const dayItems = normalizeItems(analysis?.day?.items);
  const timeItems = normalizeItems(analysis?.time?.items);
  const quarterlyTrend = useMemo(() => buildTrendItems(analysis), [analysis]);
  const areaLabel = [analysis?.sido, analysis?.sigungu, analysis?.dong]
    .filter(Boolean)
    .join(" ");
  const industryLabel =
    analysis?.summary?.salesServiceIndustryName ||
    analysis?.category ||
    "동일 업종";
  const displayBusinessName =
    businessName || analysis?.summary?.businessName || "현재 사업장";

  return (
    <>
      <section className="card market-single-compare-hero market-analysis-hero">
        <div className="market-analysis-hero-copy">
          <span className="tag green">내 가게 비교</span>
          <h2>
            {displayBusinessName}와 {analysis?.dong || "내 지역"}{" "}
            {industryLabel} 평균을 비교합니다.
          </h2>
          <p className="muted">
            같은 기간의 내부 장부와 서울시 행정동·업종별 추정매출 및 점포
            데이터를 비교했습니다.
          </p>
          <div className="market-basis-list">
            <span>
              <b>분석 지역</b>
              {areaLabel || "서울특별시"}
            </span>
            <span>
              <b>업종 기준</b>
              {industryLabel}
            </span>
            <span>
              <b>분석 기간</b>
              {getPeriodLabel(analysis)}
            </span>
            <span>
              <b>최신 제공 기준</b>
              {getLatestDataBaseLabel(analysis)}
            </span>
          </div>
        </div>
        <div className="dashboard-kpis compact market-hero-kpis market-hero-kpis-four">
          {heroCards.map((card) => (
            <article
              className={`mini-stat ${card.tone || "neutral"}`}
              key={card.key}
            >
              <small>{card.label}</small>
              <b>{card.value}</b>
              <span>{card.caption}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="market-analysis-context-grid">
        {contextCards.map((card) => (
          <article className="card market-analysis-summary-card" key={card.key}>
            <small>{card.label}</small>
            <b>{card.value}</b>
            <span>{card.caption}</span>
          </article>
        ))}
      </section>

      <QuarterlyTrend
        items={quarterlyTrend}
        expectedQuarterCount={quarterCount}
      />

      <div className="market-analysis-detail-grid">
        <section className="card market-compare-table-card">
          <div className="section-heading-row">
            <div>
              <h3>비교 지표 상세</h3>
              <p className="muted">
                차이가 큰 항목은 확인 대상으로 표시하며 원인을 단정하지
                않습니다.
              </p>
            </div>
            <span className="tag green">{analysis?.periodLabel}</span>
          </div>
          <div className="market-compare-table">
            <div className="market-compare-row head">
              <span>항목</span>
              <span>내 가게</span>
              <span>지역 동일 업종</span>
              <span>차이</span>
              <span>기준</span>
            </div>
            {compareRows.map((row) => (
              <div className="market-compare-row" key={row.key}>
                <span>
                  <b>{row.label}</b>
                </span>
                <span>{row.mine}</span>
                <span>{row.area}</span>
                <span className={row.tone}>{row.diff}</span>
                <span className="basis">{row.basis}</span>
              </div>
            ))}
          </div>
          <p className="muted market-compare-message">
            {analysis?.compare?.message}
          </p>
        </section>

        <LedgerSummary analysis={analysis} />
      </div>

      <PatternSection
        dayItems={dayItems}
        timeItems={timeItems}
        dayTopItem={analysis?.day?.topItem}
        timeTopItem={analysis?.time?.topItem}
      />
    </>
  );
}
