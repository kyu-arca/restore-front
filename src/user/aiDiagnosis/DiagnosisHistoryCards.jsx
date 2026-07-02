import { formatDiagnosisPurpose } from "./diagnosisDisplayUtils";
export default function DiagnosisHistoryCards({ items, onOpen }) {
  return (
    <div className="diagnosis-history-cards">
      {items.map((item) => (
        <article className="diagnosis-history-card" key={item.id}>
          <div className="history-card-top">
            <div>
              <small className="history-created-label">생성일</small>
              <b>{item.createdAt}</b>
            </div>
            <span className="saved-status">{item.status}</span>
          </div>

          <div className="history-card-content">
            <div className="history-score-box">
              <small>종합 점수</small>
              <strong>{item.score}</strong>
              <span>100점 기준</span>
            </div>

            <div className="history-card-main">
              <div className="history-card-meta">
                <span className="tag green">{formatDiagnosisPurpose(item.purpose)}</span>
                <span>{item.period}</span>
              </div>
              <h3>{item.summary}</h3>
              <p>
                선택한 분석 기간과 진단 목적을 기준으로 생성된 AI 진단 결과입니다.
                상세 보기에서 주요 지표, 핵심 확인 포인트, 원인 분석 및 AI 추천 실행을 확인할 수 있습니다.
              </p>
            </div>

            <button className="ghost history-detail-button" onClick={() => onOpen(item)}>
              상세 보기 <span>›</span>
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
