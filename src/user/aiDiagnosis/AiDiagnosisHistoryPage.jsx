import { useMemo, useState } from "react";
import { readJsonStorage } from "../../common/storage";
import { LAST_DIAGNOSIS_RESULT_STORAGE_KEY } from "./diagnosisStorage";
import { formatDiagnosisPurpose, formatDiagnosisPeriodType } from "./diagnosisDisplayUtils";

const PAGE_SIZE = 5;

function statusText(status = "") {
  if (status === "COMPLETED" || status === "DONE") return "저장 완료";
  if (status === "PROCESSING") return "진행 중";
  if (status === "FAILED") return "실패";
  return status || "저장 완료";
}

function formatPeriod(item = {}) {
  if (item.startDate && item.endDate) return `${item.startDate} ~ ${item.endDate}`;
  if (item.start_date && item.end_date) return `${item.start_date} ~ ${item.end_date}`;
  if (item.period) return item.period;
  return formatDiagnosisPeriodType(item.periodType || item.period_type);
}

function normalizeDiagnosisItem(item = {}, index = 0, source = "seed") {
  const diagnosisId = item.diagnosisId || item.diagnosis_id || item.id || index + 1;
  return {
    ...item,
    id: diagnosisId,
    diagnosisId,
    diagnosisName: item.diagnosisName || item.diagnosis_name || item.summary || "AI 진단 결과",
    oneLine: item.oneLine || item.one_line || item.description || item.summary || "진단 결과 요약을 확인하세요.",
    score: item.score ?? "-",
    status: statusText(item.status),
    purpose: formatDiagnosisPurpose(item.purpose || item.diagnosisPurpose),
    period: formatPeriod(item),
    createdAt: item.createdAt || item.created_at || item.requestedAt || "최근 진단",
    hasPlan: Array.isArray(item.plans) ? item.plans.length > 0 : Boolean(item.hasPlan || item.plan),
    source,
  };
}

function DiagnosisHistoryCard({ item, onOpen }) {
  return (
    <article className="seller-history-card diagnosis-history-clean-card">
      <div className="seller-history-card-main">
        <div className="seller-history-card-title-row">
          <div>
            <span className="tag green">{item.source === "latest" ? "최근 진단" : item.status}</span>
            {item.hasPlan && <span className="tag">실행계획 있음</span>}
          </div>
          <small>{item.createdAt}</small>
        </div>

        <h3 title={item.diagnosisName}>{item.diagnosisName}</h3>
        <p>{item.oneLine}</p>

        <div className="seller-history-meta-list">
          <span><b>분석 기간</b><em>{item.period}</em></span>
          <span><b>진단 목적</b><em>{item.purpose}</em></span>
          <span><b>진단 점수</b><em>{item.score}점</em></span>
        </div>
      </div>

      <div className="seller-history-card-side diagnosis-score-side">
        <small>진단 점수</small>
        <strong>{item.score}</strong>
        <button type="button" className="primary small" onClick={() => onOpen(item)}>상세 보기</button>
      </div>
    </article>
  );
}

export default function DiagnosisHistoryScreen({ ctx }) {
  const {
    Screen,
    diagnosisHistory,
    go,
    page,
    setSelectedHistoryDiagnosis,
  } = ctx;

  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const items = useMemo(() => {
    const latest = readJsonStorage(LAST_DIAGNOSIS_RESULT_STORAGE_KEY, null);
    const latestItem = latest?.diagnosisId ? [normalizeDiagnosisItem(latest, 0, "latest")] : [];
    const historyItems = (diagnosisHistory || []).map((item, index) => normalizeDiagnosisItem(item, index, "history"));

    const merged = [
      ...latestItem,
      ...historyItems.filter((item) => item.diagnosisId !== latest?.diagnosisId),
    ];

    const lowered = keyword.trim().toLowerCase();
    if (!lowered) return merged;

    return merged.filter((item) => [
      item.diagnosisName,
      item.oneLine,
      item.period,
      item.purpose,
      String(item.score),
    ].some((value) => String(value || "").toLowerCase().includes(lowered)));
  }, [diagnosisHistory, keyword]);

  const handleSearch = () => {
    setKeyword(searchInput.trim());
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setKeyword("");
    setCurrentPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pagedItems = items.slice((safeCurrentPage - 1) * PAGE_SIZE, safeCurrentPage * PAGE_SIZE);

  if (page !== "diagnosis-history") return null;

  return (
    <Screen title="진단 이력 조회" subtitle="과거에 실행한 AI 진단 결과를 최신순으로 확인하고 상세 결과로 이동합니다." className="seller-history-screen diagnosis-history-screen">
      <section className="history-intro seller-history-intro">
        <div>
          <span className="tag green">저장된 진단</span>
          <h2>이전에 진행한 AI 진단을 확인하세요.</h2>
          <p>진단 조건, 점수, 한줄평을 비교하고 필요한 결과의 상세 화면으로 이동할 수 있습니다.</p>
        </div>
        <button className="primary" onClick={() => go("diagnosis-start")}>새 AI 진단 요청</button>
      </section>

      <section className="card history-toolbar seller-history-toolbar fixed diagnosis-history-search">
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleSearch();
          }}
          placeholder="진단명, 한줄평, 기간 검색"
        />
        <button className="primary" type="button" onClick={handleSearch}>검색</button>
        <button className="ghost" type="button" onClick={handleReset}>초기화</button>
      </section>

      <section className="card seller-history-list-card">
        <div className="history-list-header">
          <b>진단 이력 {items.length}건</b>
          <span>{keyword ? `검색어: ${keyword}` : "최근 진단 우선"}</span>
        </div>

        <div className="seller-history-card-list">
          {items.length ? pagedItems.map((item) => (
            <DiagnosisHistoryCard
              item={item}
              key={`${item.source}-${item.diagnosisId}`}
              onOpen={(selected) => {
                setSelectedHistoryDiagnosis(selected);
                go("diagnosis-result");
              }}
            />
          )) : (
            <section className="empty-state inline">
              <h3>조회된 진단 이력이 없습니다.</h3>
              <p>검색어를 바꾸거나 새 AI 진단을 요청해 주세요.</p>
            </section>
          )}
        </div>

        {items.length > PAGE_SIZE && (
          <div className="seller-history-pagination">
            <button
              className="ghost"
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            >
              이전
            </button>
            <span>{safeCurrentPage} / {totalPages}</span>
            <button
              className="ghost"
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            >
              다음
            </button>
          </div>
        )}
      </section>
    </Screen>
  );
}
