import { useState } from "react";
import clsx from "clsx";
import { AppIcon, MiniLineChart } from "../../atoms";
import {
  DASHBOARD_SUMMARY_OPTIONS,
  DASHBOARD_WIDGET_OPTIONS,
  WIDGET_CONFIG,
} from "./dashboardConfig";
import { getWidgetSlotCount, togglePreferenceItem } from "./dashboardViewModel";
import useDashboardData from "./useDashboardData";

const DIAGNOSIS_PURPOSE_LABELS = {
  GENERAL: "전체",
  SALES: "매출",
  PROFIT: "이익",
  COST: "비용",
  LOSS: "손실",
};

function formatDiagnosisPurpose(purpose) {
  return DIAGNOSIS_PURPOSE_LABELS[purpose] || purpose || "-";
}

function checklistLabel(item) {
  return [item.label || (item.dayNo ? `${item.dayNo}일차` : ""), item.content]
    .filter(Boolean)
    .join(" ");
}

function getWidgetCard(widget, dashboard) {
  const config = WIDGET_CONFIG[widget.key] || widget;

  switch (widget.key) {
    case "DIAGNOSIS": {
      const diagnosis = dashboard.latestDiagnosis;
      return {
        ...config,
        key: widget.key,
        badge: diagnosis?.score != null ? `${diagnosis.score}점` : "결과 없음",
        title: diagnosis?.oneLine || "완료된 진단 결과가 없습니다.",
        description: diagnosis
          ? `${diagnosis.status || "상태 확인 필요"} · ${diagnosis.periodLabel}`
          : "진단이 완료되면 최신 결과가 표시됩니다.",
      };
    }
    case "WEEKLY_PLAN": {
      const plan = dashboard.weeklyPlan;
      const task = plan?.tasks?.[0];
      const progress = task?.progress;
      return {
        ...config,
        key: widget.key,
        badge: progress
          ? `${progress.completed}/${progress.total} 완료`
          : plan?.availability || "계획 없음",
        title: task
          ? `${plan.currentWeekNo || task.weekNo}주차 · ${task.title}`
          : "이번 주 실행 항목이 없습니다.",
        description:
          task?.description ||
          "실행 계획이 생성되면 이번 주 항목이 표시됩니다.",
        checklist: task?.checklist || [],
      };
    }
    case "CASHFLOW": {
      const cashflow = dashboard.cashflow;
      return {
        ...config,
        key: widget.key,
        badge: cashflow?.comparisonLabel || "비교 데이터 없음",
        title: cashflow
          ? `추정 이익 ${cashflow.estimatedProfitAmountLabel}`
          : "손익 데이터가 없습니다.",
        description: cashflow
          ? `매출 ${cashflow.salesAmountLabel} · 지출 ${cashflow.expenseAmountLabel}`
          : "매출과 지출이 집계되면 손익이 표시됩니다.",
      };
    }
    case "WASTE": {
      const loss = dashboard.loss;
      return {
        ...config,
        key: widget.key,
        badge: loss?.comparisonLabel || "비교 데이터 없음",
        title: loss
          ? `${loss.count}건 · ${loss.amountLabel}`
          : "손실 데이터가 없습니다.",
        description: "이번 달 등록된 손실 내역을 기준으로 집계합니다.",
      };
    }
    case "TOP_PRODUCTS": {
      const products = dashboard.topProducts;
      return {
        ...config,
        key: widget.key,
        badge:
          products.length > 0 ? `TOP ${products.length}` : "판매 내역 없음",
        title:
          products.length > 0
            ? products.map((product) => product.productName).join(" · ")
            : "판매 상품 데이터가 없습니다.",
        description: "이번 달 판매액 기준 상위 상품입니다.",
      };
    }
    case "TRACKING": {
      const tracking = dashboard.performanceTracking;
      return {
        ...config,
        key: widget.key,
        badge: tracking?.status || "추적 결과 없음",
        title: tracking
          ? `${tracking.planName} 성과`
          : "완료된 성과 추적 결과가 없습니다.",
        description: tracking
          ? `${tracking.startMonth} ~ ${tracking.endMonth} · 매출 ${tracking.salesChangeLabel} · 손실 ${tracking.lossChangeLabel}`
          : "성과 추적이 완료되면 관련 지표가 표시됩니다.",
      };
    }
    default:
      return null;
  }
}

function getDetailConfig(key, dashboard) {
  switch (key) {
    case "DIAGNOSIS": {
      const diagnosis = dashboard.latestDiagnosis;
      return {
        actionLabel: diagnosis ? "진단 결과 보기" : "AI 진단 시작하기",
        destination: diagnosis ? "diagnosis-result" : "diagnosis-start",
        description: diagnosis
          ? "가장 최근에 완료된 AI 진단 결과입니다."
          : "완료된 AI 진단 결과가 없습니다.",
        rows: diagnosis
          ? [
              ["진단 기간", diagnosis.periodLabel],
              ["진단 목적", formatDiagnosisPurpose(diagnosis.purpose)],
              ["상태", diagnosis.status || "-"],
              ["점수", diagnosis.score != null ? `${diagnosis.score}점` : "-"],
            ]
          : [],
      };
    }
    case "WEEKLY_PLAN":
      return {
        actionLabel: dashboard.weeklyPlan
          ? "실행 계획 전체 보기"
          : "실행 계획 만들기",
        destination: dashboard.weeklyPlan ? "plan-detail" : "plan-generate",
        description: "현재 주차의 실행 항목과 체크리스트입니다.",
      };
    case "CASHFLOW":
      return {
        actionLabel: "장부 요약 보기",
        destination: "ledger-main",
        description: "이번 달 매출과 지출을 기준으로 계산한 손익입니다.",
        rows: dashboard.cashflow?.rows || [],
        chartData: dashboard.cashflow?.chartData || [],
      };
    case "WASTE":
      return {
        actionLabel: "손실 내역 보기",
        ledgerDestination: ["ledger-loss", "손실"],
        description: "이번 달에 등록된 손실 건수와 금액입니다.",
        rows: dashboard.loss
          ? [
              ["손실 건수", `${dashboard.loss.count}건`],
              ["손실 금액", dashboard.loss.amountLabel],
              ["비교", dashboard.loss.comparisonLabel],
            ]
          : [],
      };
    case "TOP_PRODUCTS":
      return {
        actionLabel: "상품 관리 보기",
        destination: "product-list",
        description: "이번 달 판매액 기준 상위 상품입니다.",
        rows: dashboard.topProducts.map((product) => [
          `${product.rank}위 ${product.productName}`,
          product.salesAmountLabel,
        ]),
      };
    case "TRACKING": {
      const tracking = dashboard.performanceTracking;
      return {
        actionLabel: "성과 추적 보기",
        destination: "plan-result",
        description:
          "여러 실행이 함께 진행되었을 수 있어 특정 계획의 단독 효과로 단정하지 않습니다.",
        rows: tracking
          ? [
              ["추적 기간", `${tracking.startMonth} ~ ${tracking.endMonth}`],
              ["상태", tracking.status || "-"],
              ["매출 변화", tracking.salesChangeLabel],
              ["손실 변화", tracking.lossChangeLabel],
            ]
          : [],
        chartData: tracking?.chartData || [],
      };
    }
    default:
      return null;
  }
}

function DashboardState({ children }) {
  return <div className="empty-state">{children}</div>;
}

export default function DashboardPage({ ctx }) {
  const {
    DashboardOptionGroup,
    InfoTable,
    Screen,
    go,
    goLedger,
    selectedBusinessId,
    showMessage,
  } = ctx;
  const {
    dashboard,
    loading,
    error,
    retry,
    preferenceDraft,
    setPreferenceDraft,
    savingPreferences,
    preferenceError,
    savePreferences,
  } = useDashboardData(selectedBusinessId);
  const [detailWidgetKey, setDetailWidgetKey] = useState(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const widgets = dashboard
    ? dashboard.widgets
        .map((widget) => getWidgetCard(widget, dashboard))
        .filter(Boolean)
    : [];
  const detailWidget = widgets.find((widget) => widget.key === detailWidgetKey);
  const detailConfig =
    dashboard && detailWidgetKey
      ? getDetailConfig(detailWidgetKey, dashboard)
      : null;
  const summaryCards = preferenceDraft?.summaryCards || [];
  const selectedWidgets = preferenceDraft?.widgets || [];
  const usedWidgetSlots = getWidgetSlotCount(selectedWidgets);

  const openCustomize = () => {
    setPreferenceDraft(
      dashboard?.preferences || {
        summaryCards: [],
        widgets: [],
      },
    );
    setCustomizeOpen(true);
  };

  const toggleSummaryCard = (key) => {
    setPreferenceDraft((current) => ({
      ...current,
      summaryCards: togglePreferenceItem(current.summaryCards, key, {
        maxItems: 4,
      }),
    }));
  };

  const toggleWidget = (key) => {
    setPreferenceDraft((current) => ({
      ...current,
      widgets: togglePreferenceItem(current.widgets, key, { maxSlots: 4 }),
    }));
  };

  const applyPreferences = async () => {
    if (await savePreferences()) {
      setCustomizeOpen(false);
      showMessage?.("대시보드 구성을 저장했습니다.");
    }
  };

  const openDetailDestination = () => {
    if (!detailConfig) return;
    setDetailWidgetKey(null);
    if (detailConfig.ledgerDestination) {
      goLedger?.(...detailConfig.ledgerDestination);
      return;
    }
    go?.(detailConfig.destination);
  };

  return (
    <>
      <Screen
        title="대시보드"
        subtitle="오늘의 운영 지표와 이번 주 실행 항목을 한눈에 확인합니다."
        className="dashboard-reference-screen dashboard-compact-cards-screen"
        actions={
          dashboard ? (
            <button
              className="ghost dashboard-customize-button stationery-dashboard-edit"
              onClick={openCustomize}
            >
              편집
            </button>
          ) : null
        }
      >
        {!selectedBusinessId ? (
          <DashboardState>대시보드를 볼 사업장을 선택해 주세요.</DashboardState>
        ) : loading ? (
          <DashboardState>대시보드를 불러오는 중입니다.</DashboardState>
        ) : error ? (
          <DashboardState>
            <p>{error}</p>
            <button className="ghost" onClick={retry}>
              다시 시도
            </button>
          </DashboardState>
        ) : !dashboard ? (
          <DashboardState>표시할 대시보드 데이터가 없습니다.</DashboardState>
        ) : (
          <>
            <div
              className="dashboard-kpis dashboard-summary-grid"
              style={{
                "--summary-count": Math.max(1, dashboard.summaryCards.length),
              }}
            >
              {dashboard.summaryCards.map((item) => (
                <div
                  className={clsx(
                    "mini-stat",
                    "dashboard-summary-stat",
                    item.tone,
                  )}
                  key={item.key}
                >
                  <div className="dashboard-summary-copy">
                    <small>{item.label}</small>
                    <b>{item.value}</b>
                    <span>{item.change}</span>
                  </div>
                  <AppIcon
                    name={item.icon}
                    className={clsx(
                      "dashboard-summary-icon",
                      item.tone || "none",
                    )}
                    size={24}
                  />
                </div>
              ))}
            </div>

            <div className="dashboard-widget-grid dashboard-main-2x2-grid">
              {widgets.map((widget) => (
                <section
                  className={clsx(
                    "card",
                    "dashboard-widget-card",
                    "dashboard-main-summary-card",
                    `dashboard-card-${widget.key.toLowerCase()}`,
                    widget.weight === 2
                      ? "dashboard-card-wide"
                      : "dashboard-card-compact",
                    widget.tone,
                  )}
                  key={widget.key}
                >
                  <div className="dashboard-card-summary-top">
                    <div className="dashboard-card-label-group">
                      <AppIcon
                        name={widget.icon}
                        className={clsx("dashboard-card-icon", widget.tone)}
                        size={23}
                      />
                      <small>{widget.label}</small>
                    </div>
                    <div className="dashboard-card-meta-group">
                      <span className="dashboard-card-meta-text">
                        {widget.description}
                      </span>
                      <span className="dashboard-card-badge">
                        {widget.badge}
                      </span>
                    </div>
                  </div>
                  <div className="dashboard-card-summary-body">
                    <h3>{widget.title}</h3>
                    {widget.key === "WEEKLY_PLAN" &&
                      widget.checklist.length > 0 && (
                        <div
                          className="dashboard-card-inline-checklist"
                          aria-label="이번 주 체크리스트"
                        >
                          {widget.checklist.slice(0, 4).map((item) => (
                            <label
                              key={`${item.dayNo}-${item.content}`}
                              className={clsx(
                                "dashboard-card-checklist-item",
                                item.completed && "is-done",
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={item.completed}
                                disabled
                                readOnly
                                aria-label={checklistLabel(item)}
                              />
                              <span className="dashboard-card-checklist-day">
                                {item.label || `${item.dayNo}일차`}
                              </span>
                              <span className="dashboard-card-checklist-text">
                                {item.content}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                  </div>
                  <button
                    className="ghost dashboard-card-detail-button"
                    onClick={() => setDetailWidgetKey(widget.key)}
                  >
                    자세히 보기
                  </button>
                </section>
              ))}
            </div>
          </>
        )}
      </Screen>

      {customizeOpen && dashboard && (
        <div
          className="dashboard-detail-modal-backdrop dashboard-customize-modal-backdrop"
          role="presentation"
          onMouseDown={() => setCustomizeOpen(false)}
        >
          <section
            className="dashboard-detail-modal-card dashboard-customize-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-customize-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="dashboard-detail-modal-header dashboard-customize-modal-header">
              <div>
                <small>화면 구성 설정</small>
                <h2 id="dashboard-customize-modal-title">
                  대시보드에 표시할 카드를 골라 주세요.
                </h2>
              </div>
              <button
                className="dashboard-detail-modal-close dashboard-modal-x"
                onClick={() => setCustomizeOpen(false)}
                aria-label="닫기"
              >
                ×
              </button>
            </div>
            <p className="dashboard-detail-modal-description dashboard-customize-modal-description">
              요약 카드는 최대 4개까지 선택할 수 있습니다. 메인 카드는 총 4칸
              기준이며, 넓은 카드는 2칸으로 계산됩니다.
            </p>
            <div className="dashboard-customize-slot-summary">
              <span>
                요약 카드 <b>{summaryCards.length}/4개</b>
              </span>
              <span>
                메인 카드 <b>{usedWidgetSlots}/4칸</b>
              </span>
            </div>
            <div className="dashboard-customize-groups dashboard-customize-modal-groups">
              <DashboardOptionGroup
                title="요약 카드"
                description="백엔드 대시보드가 제공하는 핵심 수치"
                maxCount={4}
                selected={summaryCards}
                options={DASHBOARD_SUMMARY_OPTIONS}
                onToggle={toggleSummaryCard}
              />
              <section className="dashboard-option-group dashboard-main-slot-option-group">
                <div className="dashboard-option-group-head">
                  <div>
                    <b>메인 카드</b>
                    <small>카드 폭에 따라 1칸 또는 2칸으로 계산됩니다.</small>
                  </div>
                  <span>{usedWidgetSlots}/4칸</span>
                </div>
                <div className="dashboard-option-list dashboard-main-slot-option-list">
                  {DASHBOARD_WIDGET_OPTIONS.map(([key, label]) => {
                    const weight = WIDGET_CONFIG[key].weight;
                    const selected = selectedWidgets.includes(key);
                    const disabled = !selected && usedWidgetSlots + weight > 4;
                    return (
                      <label
                        key={key}
                        className={clsx(
                          selected && "selected",
                          disabled && "disabled",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          disabled={disabled}
                          onChange={() => toggleWidget(key)}
                        />
                        <span className="dashboard-main-slot-label">
                          {label}
                        </span>
                        <em>{weight}칸</em>
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>
            {preferenceError && (
              <p className="dashboard-detail-modal-description" role="alert">
                {preferenceError}
              </p>
            )}
            <div className="dashboard-detail-modal-actions dashboard-customize-modal-actions">
              <button className="ghost" onClick={() => setCustomizeOpen(false)}>
                닫기
              </button>
              <button
                className="primary"
                onClick={applyPreferences}
                disabled={savingPreferences}
              >
                {savingPreferences ? "저장 중" : "적용하기"}
              </button>
            </div>
          </section>
        </div>
      )}

      {detailWidget && detailConfig && (
        <div
          className="dashboard-detail-modal-backdrop"
          role="presentation"
          onMouseDown={() => setDetailWidgetKey(null)}
        >
          <section
            className="dashboard-detail-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-detail-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="dashboard-detail-modal-header">
              <div>
                <small>{detailWidget.label}</small>
                <h2 id="dashboard-detail-modal-title">{detailWidget.title}</h2>
              </div>
              <button
                className="dashboard-detail-modal-close dashboard-modal-x"
                onClick={() => setDetailWidgetKey(null)}
                aria-label="닫기"
              >
                ×
              </button>
            </div>
            <p className="dashboard-detail-modal-description">
              {detailConfig.description}
            </p>

            {detailWidgetKey === "WEEKLY_PLAN" &&
              dashboard.weeklyPlan?.tasks?.length > 0 && (
                <div className="dashboard-detail-modal-plan">
                  {dashboard.weeklyPlan.tasks.map((task) => (
                    <section className="card" key={task.taskId}>
                      <h4>{`${task.weekNo}주차 · ${task.title}`}</h4>
                      <p>{task.description}</p>
                      <div className="visual-checklist-list structured-checklist-list">
                        {task.checklist.map((item) => (
                          <label
                            key={`${task.taskId}-${item.dayNo}-${item.content}`}
                            className={clsx(
                              "structured-checklist-item",
                              item.completed && "checklist-item-done",
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={item.completed}
                              disabled
                              readOnly
                              aria-label={checklistLabel(item)}
                            />
                            <span className="checklist-day-label">
                              {item.label || `${item.dayNo}일차`}
                            </span>
                            <span className="checklist-content-text">
                              {item.content}
                            </span>
                          </label>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}

            {detailConfig.chartData?.length > 0 && (
              <MiniLineChart data={detailConfig.chartData} />
            )}
            {detailConfig.rows?.length > 0 && (
              <InfoTable rows={detailConfig.rows} />
            )}

            <div className="dashboard-detail-modal-actions">
              <button
                className="ghost"
                onClick={() => setDetailWidgetKey(null)}
              >
                닫기
              </button>
              <button className="primary" onClick={openDetailDestination}>
                {detailConfig.actionLabel}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
