export default function WasteStatsScreen({ ctx }) {
  const { Screen, page,
  } = ctx;

  return (
    <>
        {page === "waste-stats" && (
          <Screen title="손실 통계 및 분석" subtitle="반복 손실 품목과 기간별 추이를 확인합니다.">
            <div className="grid two">
              <section className="card">
                <h3>품목별 손실 현황</h3>
                {[["우유","52,200원","72%"],["딸기","60,000원","85%"],["케이크","23,400원","45%"]].map(([n,c,w]) => <div className="stat-bar-row" key={n}><span>{n}</span><div><i style={{width:w}}/></div><b>{c}</b></div>)}
              </section>
              <section className="card">
                <h3>AI 손실 분석</h3>
                <div className="analysis-alert high"><b>고위험 품목: 딸기</b><p>최근 4주 연속 손실되었으며 판매량 대비 발주량이 높습니다.</p></div>
                <div className="analysis-alert"><b>재고 거래 추천</b><p>손실 가능성이 높은 바닐라 시럽을 거래 게시글로 등록해 보세요.</p><button className="ghost" onClick={() => { window.location.href = "/community"; }}>재고 거래 커뮤니티로 이동</button></div>
              </section>
            </div>
          </Screen>
        )}

    </>
  );
}
