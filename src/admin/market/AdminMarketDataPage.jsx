import { useCallback, useEffect, useMemo, useState } from "react";
import adminMarketDataApi, {
  canUseAdminMarketDataApi,
} from "./adminMarketDataApi";

const STATUS_LABELS = {
  READY: "사용 가능",
  INCOMPLETE: "일부 누락",
  NOT_READY: "미수집",
  PROCESSING: "진행 중",
  COMPLETED: "완료",
  FAILED: "실패",
  ERROR: "확인 오류",
};

const SYNC_POLL_DELAY = 5000;
const SYNC_POLL_RETRY_DELAY = 10000;

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function pageText(api) {
  const saved = Number(api?.savedPageCount) || 0;
  const expected = Number(api?.expectedPageCount) || 0;
  if (!expected) return saved ? `${saved}페이지 저장` : "저장 내역 없음";
  return `${saved} / ${expected}페이지`;
}

async function readApiError(error) {
  const status = Number(error?.response?.status) || null;
  let message = "";

  try {
    const response = error?.response?.clone?.();
    if (response) {
      const body = await response.json();
      message = body?.message || body?.detail || body?.error || "";
    }
  } catch {
    // JSON 오류 본문이 아니면 화면의 기본 안내 문구를 사용합니다.
  }

  return { status, message };
}

function mergeLatestSync(previous, latestSync) {
  return {
    ...(previous || {}),
    latestSync: latestSync || null,
  };
}

function SyncProgress({ sync }) {
  if (!sync) return null;
  const total = Math.max(Number(sync.totalApiCount) || 0, 1);
  const completed = Math.min(Number(sync.completedApiCount) || 0, total);
  const ratio = Math.round((completed / total) * 100);

  return (
    <section
      className={`admin-market-sync-banner ${String(sync.status || "").toLowerCase()}`}
    >
      <div>
        <span>{STATUS_LABELS[sync.status] || sync.status}</span>
        <b>{sync.message || "상권 데이터 작업 상태를 확인하고 있습니다."}</b>
        <small>
          {sync.year && sync.quarter
            ? `${sync.year}년 ${sync.quarter}분기 · `
            : ""}
          {sync.currentApiName || "대기"}
        </small>
      </div>
      <div className="admin-market-progress" aria-label={`진행률 ${ratio}%`}>
        <i style={{ width: `${ratio}%` }} />
      </div>
      {sync.errorMessage && <p>{sync.errorMessage}</p>}
    </section>
  );
}

export default function AdminMarketDataPage() {
  const apiEnabled = canUseAdminMarketDataApi();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const initialYear = new Date().getFullYear() - 1;
  const [year, setYear] = useState(initialYear);
  const [quarter, setQuarter] = useState(4);

  const processing = status?.latestSync?.status === "PROCESSING";
  const yearOptions = useMemo(() => {
    const base =
      Number(status?.latestProvidedQuarter?.year) || new Date().getFullYear();
    return [base + 1, base, base - 1, base - 2].filter(
      (value, index, values) => values.indexOf(value) === index,
    );
  }, [status?.latestProvidedQuarter?.year]);

  const loadStatus = useCallback(
    async ({ silent = false } = {}) => {
      if (!apiEnabled) {
        setError(
          "상권 데이터 관리 기능을 이용할 수 없습니다. 환경 설정을 확인해 주세요.",
        );
        setLoading(false);
        return null;
      }

      if (!silent) setLoading(true);
      try {
        const result = await adminMarketDataApi.getStatus();
        setStatus(result || null);
        setError("");
        const target =
          result?.latestProvidedQuarter || result?.latestReadyQuarter;
        if (target?.year) setYear(Number(target.year));
        if (target?.quarter) setQuarter(Number(target.quarter));
        return result || null;
      } catch (requestError) {
        console.error("[re:store] admin market status failed", requestError);
        if (!silent) {
          setError(
            "상권 데이터 상태를 불러오지 못했습니다. 잠시 후 상태 새로고침을 눌러 주세요.",
          );
        }
        return null;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [apiEnabled],
  );

  const loadSyncStatus = useCallback(async () => {
    if (!apiEnabled) return null;
    const latestSync = await adminMarketDataApi.getSyncStatus();
    setStatus((previous) => mergeLatestSync(previous, latestSync));
    return latestSync;
  }, [apiEnabled]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void loadStatus();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [loadStatus]);

  useEffect(() => {
    if (!processing || !apiEnabled) return undefined;

    let cancelled = false;
    let timerId = null;

    const schedule = (delay) => {
      timerId = window.setTimeout(poll, delay);
    };

    const poll = async () => {
      try {
        const latestSync = await adminMarketDataApi.getSyncStatus();
        if (cancelled) return;

        setStatus((previous) => mergeLatestSync(previous, latestSync));
        if (latestSync?.status === "PROCESSING") {
          schedule(SYNC_POLL_DELAY);
          return;
        }

        await loadStatus({ silent: true });
      } catch (requestError) {
        if (cancelled) return;
        console.error(
          "[re:store] admin market sync status failed",
          requestError,
        );
        schedule(SYNC_POLL_RETRY_DELAY);
      }
    };

    schedule(3000);
    return () => {
      cancelled = true;
      if (timerId) window.clearTimeout(timerId);
    };
  }, [apiEnabled, loadStatus, processing]);

  const runSync = async (type, apiName = null) => {
    setActionLoading(true);
    setError("");
    try {
      let latestSync;
      if (type === "latest") {
        latestSync = await adminMarketDataApi.syncLatest();
      } else if (type === "api") {
        latestSync = await adminMarketDataApi.syncApi({
          apiName,
          year,
          quarter,
        });
      } else {
        latestSync = await adminMarketDataApi.syncQuarter({ year, quarter });
      }

      setStatus((previous) => mergeLatestSync(previous, latestSync));
    } catch (requestError) {
      console.error("[re:store] admin market sync failed", requestError);
      const apiError = await readApiError(requestError);

      if (apiError.status === 409) {
        try {
          await loadSyncStatus();
        } catch (statusError) {
          console.error(
            "[re:store] current market sync lookup failed",
            statusError,
          );
        }
        setError(
          apiError.message ||
            "이미 상권 데이터 저장 작업이 진행 중입니다. 현재 작업 상태를 표시합니다.",
        );
      } else {
        setError(
          apiError.message ||
            "상권 데이터 저장 요청에 실패했습니다. 이전에 저장된 페이지는 유지되므로 잠시 후 다시 실행해 주세요.",
        );
      }
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <div className="admin-page-title">
        <h1>상권분석 데이터 관리</h1>
        <p>
          사용자 분석에 필요한 서울시 상권 API 데이터를 관리자가 먼저 저장하고
          검증합니다.
        </p>
      </div>

      {error && <div className="admin-market-alert">{error}</div>}
      <SyncProgress sync={status?.latestSync} />

      <section className="admin-kpis admin-market-kpis">
        <article className="admin-kpi">
          <small>서울시 최신 제공 분기</small>
          <strong>{status?.latestProvidedQuarter?.label || "확인 필요"}</strong>
          <span>외부 API에서 확인한 최신 기준</span>
        </article>
        <article className="admin-kpi">
          <small>사용자 이용 가능 최신 분기</small>
          <strong>
            {status?.latestReadyQuarter?.label || "준비된 분기 없음"}
          </strong>
          <span>필수 API가 모두 저장된 기준</span>
        </article>
        <article className="admin-kpi">
          <small>현재 표시 기준</small>
          <strong>{status?.displayQuarter?.label || "-"}</strong>
          <span>아래 API 상태의 기준 분기</span>
        </article>
        <article className="admin-kpi">
          <small>최근 작업</small>
          <strong>
            {STATUS_LABELS[status?.latestSync?.status] || "작업 없음"}
          </strong>
          <span>{formatDateTime(status?.latestSync?.startedAt)}</span>
        </article>
      </section>

      <section className="admin-panel admin-market-actions-panel">
        <div className="admin-panel-head">
          <div>
            <h3>상권 데이터 DB 저장</h3>
            <p>
              서울시 최신 제공 분기를 기준으로 최근 4개 분기의 필수 API 데이터를
              준비합니다. 기존 페이지는 재사용하고 누락된 페이지만 저장합니다.
            </p>
          </div>
          <button
            className="admin-primary"
            type="button"
            disabled={loading || actionLoading || processing}
            onClick={() => runSync("latest")}
          >
            사용자 분석용 최근 4분기 준비
          </button>
        </div>

        <div className="admin-market-quarter-sync">
          <label>
            <span>기준 연도</span>
            <select
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            >
              {yearOptions.map((option) => (
                <option key={option} value={option}>
                  {option}년
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>기준 분기</span>
            <select
              value={quarter}
              onChange={(event) => setQuarter(Number(event.target.value))}
            >
              {[1, 2, 3, 4].map((option) => (
                <option key={option} value={option}>
                  {option}분기
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={loading || actionLoading || processing}
            onClick={() => runSync("quarter")}
          >
            선택 분기 누락 데이터 저장
          </button>
        </div>
        <p className="admin-market-action-note">
          최근 4분기 준비는 백그라운드에서 오래 걸릴 수 있습니다. 중간에 외부
          API가 실패해도 성공한 분기와 페이지는 DB에 유지되며, 다시 실행하면
          누락된 범위부터 이어서 저장합니다.
        </p>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h3>상권분석 사용 API</h3>
            <p>현재 사용자 상권분석 계산에 연결된 서울시 API 목록입니다.</p>
          </div>
          <button type="button" disabled={loading} onClick={() => loadStatus()}>
            상태 새로고침
          </button>
        </div>

        {loading ? (
          <div className="admin-market-empty">
            상권 데이터 상태를 불러오는 중입니다.
          </div>
        ) : (
          <div className="admin-market-api-list">
            {(status?.apis || []).map((api) => (
              <article
                key={api.apiName}
                className={`admin-market-api-card ${String(api.status || "").toLowerCase()}`}
              >
                <div className="admin-market-api-head">
                  <div>
                    <span className="admin-market-api-code">{api.apiName}</span>
                    <h4>{api.displayName}</h4>
                  </div>
                  <em>{STATUS_LABELS[api.status] || api.status}</em>
                </div>
                <p>{api.description}</p>
                <dl>
                  <div>
                    <dt>저장 페이지</dt>
                    <dd>{pageText(api)}</dd>
                  </div>
                  <div>
                    <dt>전체 데이터</dt>
                    <dd>
                      {api.totalCount
                        ? `${Number(api.totalCount).toLocaleString()}건`
                        : "-"}
                    </dd>
                  </div>
                  <div>
                    <dt>저장 범위</dt>
                    <dd>
                      {api.minStartIndex
                        ? `${api.minStartIndex.toLocaleString()} ~ ${(api.maxEndIndex || 0).toLocaleString()}`
                        : "-"}
                    </dd>
                  </div>
                  <div>
                    <dt>최근 저장</dt>
                    <dd>{formatDateTime(api.lastFetchedAt)}</dd>
                  </div>
                </dl>
                <small>{api.message}</small>
                <div className="admin-market-api-actions">
                  <button
                    type="button"
                    disabled={loading || actionLoading || processing}
                    onClick={() => runSync("api", api.apiName)}
                  >
                    {year}년 {quarter}분기 이 API 누락 데이터 저장
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h3>사용자 이용 가능 분기</h3>
            <p>필수 API의 모든 페이지 검증이 완료된 분기입니다.</p>
          </div>
        </div>
        <div className="admin-market-ready-quarters">
          {(status?.availableQuarters || []).length ? (
            status.availableQuarters.map((item) => (
              <span key={`${item.year}-${item.quarter}`}>{item.label}</span>
            ))
          ) : (
            <p>아직 사용자에게 제공할 수 있는 분기가 없습니다.</p>
          )}
        </div>
      </section>
    </>
  );
}
