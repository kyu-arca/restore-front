export default function DiagnosisHistoryScreen({ ctx }) {
  const {
    DiagnosisHistoryCards,
    Screen,
    diagnosisHistory,
    go,
    page,
    setSelectedHistoryDiagnosis,
  } = ctx;

  return (
    <>
        {page === "diagnosis-history" && (
          <Screen title="진단 이력 조회" subtitle="과거에 실행한 AI 진단 결과를 최신순으로 확인하고 상세 결과로 이동합니다.">
            <section className="card history-toolbar">
              <div className="history-filter-row">
                <input placeholder="진단 제목 또는 한줄평 검색" />
                <select>
                  <option>전체 진단 목적</option>
                  <option>매출 감소</option>
                  <option>원가 부담</option>
                  <option>전체 진단</option>
                </select>
                <select>
                  <option>전체 기간</option>
                  <option>최근 3개월</option>
                  <option>최근 6개월</option>
                </select>
                <select>
                  <option>최신순</option>
                  <option>점수 높은 순</option>
                  <option>점수 낮은 순</option>
                </select>
              </div>
            </section>

            <section className="history-intro">
              <div>
                <span className="tag green">저장된 진단</span>
                <h2>이전에 진행한 AI 진단을 확인하세요.</h2>
                <p>진단 조건, 점수, 한줄평을 비교하고 필요한 결과의 상세 화면으로 이동할 수 있습니다.</p>
              </div>
              <button className="primary" onClick={() => go("diagnosis-start")}>새 AI 진단 요청</button>
            </section>

            <section className="card history-main-card">
              <div className="history-list-header">
                <b>전체 {diagnosisHistory.length}건</b>
                <span>최신순</span>
              </div>
              <DiagnosisHistoryCards
                items={diagnosisHistory.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))}
                onOpen={(item) => {
                  setSelectedHistoryDiagnosis(item);
                  go("diagnosis-result");
                }}
              />
            </section>
          </Screen>
        )}

    </>
  );
}
