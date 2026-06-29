export default function ProductMarginScreen({ ctx }) {
  const {
    Screen,
    page,
    products,
    setTargetMarginRate,
    showMessage,
    targetMarginRate,
  } = ctx;

  if (page !== "product-margin") return null;

  return (
    <>
    <Screen 
      title="목표 마진 관리" 
      subtitle="현재 마진을 점검하고, 목표 마진율에 따른 권장 판매가를 시뮬레이션합니다."
    >
      
      {/* STEP 1: 현재 상품 마진 현황 현황 */}
      <section className="card section-card">
        <div className="card-header">
          <span className="step-badge">STEP 1</span>
          <h3 className="card-title">현재 상품 및 마진 현황</h3>
          <p className="card-description">현재 등록된 상품의 원가와 판매가, 마진율입니다.</p>
        </div>
        
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th className="text-left" style={{ width: '40%' }}>상품명</th>
                <th>원가</th>
                <th>현재 판매가</th>
                <th>현재 마진율</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td className="text-left font-medium color-dark">{p.name}</td>
                  <td>{p.costPrice.toLocaleString()}원</td>
                  <td>{p.salePrice.toLocaleString()}원</td>
                  <td>
                    <span className={`badge ${p.marginRate < targetMarginRate ? 'badge-low' : 'badge-good'}`}>
                      {p.marginRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* STEP 2: 사업장 목표 마진율 설정 */}
      <section className="card section-card highlight-card horizontal-layout">
        <div className="card-header-left">
          <span className="step-badge-accent">STEP 2</span>
          <h3 className="card-title">사업장 목표 마진율 조정</h3>
          <p className="card-description">원하는 목표 마진율을 입력하면 아래 권장 판매가가 실시간으로 계산됩니다.</p>
        </div>
        
        <div className="card-body-right">
          <div className="input-group">
            <div className="input-wrapper">
              <input 
                type="number" 
                min="0" 
                max="90" 
                value={targetMarginRate} 
                onChange={e => setTargetMarginRate(Math.min(90, Math.max(0, Number(e.target.value) || 0)))}
                placeholder="0"
              />
              <span className="input-suffix">%</span>
            </div>
            <button className="btn btn-primary" onClick={() => {
              if (targetMarginRate < 0 || targetMarginRate > 90) {
                showMessage("목표 마진율은 0% 이상 90% 이하로 입력하세요.");
                return;
              }
              showMessage("목표 마진율이 저장되었습니다.");
            }}>
              목표 반영하기
            </button>
          </div>
          <p className="help-text">
            * 현실적인 계산을 위해 목표 마진율은 최대 90%까지만 설정할 수 있습니다.
          </p>
        </div>
      </section>

      {/* STEP 3: 목표 마진율 기준 권장 판매가 제안 */}
      <section className="card section-card">
        <div className="card-header">
          <span className="step-badge-success">STEP 3</span>
          <h3 className="card-title">목표 기준 권장 판매가 제안</h3>
          <p className="card-description">설정하신 목표 마진율({targetMarginRate}%)을 달성하기 위한 추천 가격입니다.</p>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th className="text-left" style={{ width: '50%' }}>상품명</th>
                <th>현재 판매가</th>
                <th className="highlight-cell text-center">목표 기준 권장 판매가</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => {
                const recommend = Math.ceil(p.costPrice / (1 - targetMarginRate / 100) / 100) * 100;
                return (
                  <tr key={p.id}>
                    <td className="text-left font-medium color-dark">{p.name}</td>
                    <td className="color-muted">{p.salePrice.toLocaleString()}원</td>
                    <td className="highlight-cell text-center font-bold text-accent">
                      {recommend.toLocaleString()}원
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </Screen>

    <style>{`
  /* 기본 카드 구성 및 숲/흙 톤 베이스 */
.section-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(43, 39, 35, 0.04); /* 브라운 기운이 도는 부드러운 그림자 */
  padding: 24px;
  margin-bottom: 28px;
  border: 1px solid #eae7e4; /* 연한 베이지 빛 도는 테두리 */
}

/* 중간 단계 강조용 카드 (Step 2) */
.highlight-card {
  background: #fbf9f6; /* 부드러운 웜베이지 배경 */
  border: 1px solid #dfd9d2;
}

/* 상단 타이틀 구성 */
.card-header {
  margin-bottom: 20px;
}
.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #2b2723; /* 짙은 브라운 블랙 */
  margin: 6px 0 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-description {
  font-size: 14px;
  color: #70675f; /* 웜 그레이 브라운 */
}

/* 순서 표시 배지 */
.step-badge, 
.step-badge-accent,
.step-badge-success {
  display: inline-block; /* 마진이 정상 작동하도록 변경 */
  font-size: 11px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 6px;
  letter-spacing: 0.8px;
  margin-bottom: 10px; /* 타이틀과의 세로 간격을 넓혔습니다 */
}

.step-badge {
  color: #634832; 
  background: #f3ece6;
  border: 1px solid #e6dad0;
}

.step-badge-accent {
  color: #ffffff;
  background: #2e5a44;
}

.step-badge-success {
  color: #1e4620;
  background: #e2f0d9;
  border: 1px solid #cddfca;
}

/* 입력 창 그룹 */
.input-group {
  display: flex;
  gap: 12px;
  align-items: center;
  max-width: 400px;
}
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
}
.input-wrapper input {
  width: 100%;
  padding: 12px 40px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #2b2723;
  border: 1px solid #ccd0cb; /* 올리브빛이 살짝 도는 그레이 테두리 */
  border-radius: 8px;
  background: #ffffff;
  transition: all 0.2s;
}
.input-wrapper input:focus {
  border-color: #2e5a44; /* 초록색 포커스 */
  outline: none;
  box-shadow: 0 0 0 3px rgba(46, 90, 68, 0.12);
}
.input-suffix {
  position: absolute;
  right: 16px;
  font-weight: 600;
  color: #70675f;
}

/* 버튼 스타일 (딥 그린) */
.btn {
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  border: none;
  transition: background 0.2s;
}
.btn-primary {
  background: #2e5a44; /* 포레스트 그린 */
  color: #ffffff;
}
.btn-primary:hover {
  background: #224433;
}

.help-text {
  font-size: 13px;
  color: #a35d43; /* 따뜻한 벽돌색/테라코타 브라운 (경고음 음영) */
  margin-top: 10px;
  font-weight: 500;
}

/* 테이블 공통 스타일 */
.table-responsive {
  overflow-x: auto;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: right;
  font-size: 15px;
}
.data-table th, .data-table td {
  padding: 16px 20px;
  border-bottom: 1px solid #f3f1ee;
}
.data-table th {
  background: #fcfbfa;
  color: #5c554e;
  font-weight: 600;
  font-size: 14px;
}
.data-table td.text-left, .data-table th.text-left { text-align: left; }
.data-table td.text-center, .data-table th.text-center { text-align: center; }

/* STEP 3 전용 결과 강조 열 */
.highlight-cell {
  background-color: #f4f7f5; /* 아주 연한 그린 스킨 */
}
.text-accent {
  color: #1e4631; /* 묵직한 다크 그린 */
}

/* 텍스트 유틸리티 */
.color-dark { color: #2b2723; }
.color-muted { color: #9c928a; }
.font-medium { font-weight: 500; }
.font-bold { font-weight: 700; }

/* 마진율 상태 배지 */
.badge {
  padding: 4px 10px;
  border-radius: 20px; /* 라운드 처리로 부드럽게 */
  font-size: 13px;
  font-weight: 600;
}
.badge-good { background: #e3ede7; color: #204d35; } /* 그린 */
.badge-low { background: #fbeee9; color: #a65132; }  /* 브라운/오렌지 */

/* 가로 배치용 레이아웃 스타일 */
.horizontal-layout {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
}

.horizontal-layout .card-header-left {
  flex: 1;
  margin-bottom: 0; /* 기존 하단 여백 제거 */
}

.horizontal-layout .card-body-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end; /* 입력창과 안내 메시지를 오른쪽으로 정렬 */
}

/* 반응형 처리: 화면이 작아지면 다시 세로로 자연스럽게 떨어지도록 설정 */
@media (max-width: 768px) {
  .horizontal-layout {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  .horizontal-layout .card-body-right {
    width: 100%;
    align-items: flex-start;
  }
}
    `}</style>
    </>
  );
}
