export default function SalesInputScreen({ ctx }) {
  const {
    SalesInputForm,
    Screen,
    activeBusiness,
    activeBusinessUsesPos,
    go,
    goLedger,
    goPosUpload,
    page,
    setLedgerEntries,
    setSelectedLedgerId,
  } = ctx;

  return (
    <>
        {page === "sales-input" && (
          activeBusinessUsesPos ? (
            <Screen title="매출 직접 입력 제한" subtitle={`${activeBusiness?.name || "현재 사업장"}은 POS 사용 사업장으로 설정되어 있습니다.`}>
              <section className="card route-block-card">
                <span className="tag green">POS 사용</span>
                <h3>이 사업장은 매출을 POS 파일 업로드로만 입력합니다.</h3>
                <p>사업장 정보에서 POS 사용 여부가 "사용함"으로 설정되어 있어 직접 매출 입력은 비활성화됩니다. POS에서 내려받은 매출 파일을 업로드해 장부에 반영해 주세요.</p>
                <div className="button-row"><button className="ghost" onClick={() => goLedger("ledger-sales", "매출")}>매출 내역으로</button><button className="primary" onClick={goPosUpload}>POS 매출 파일 업로드</button></div>
              </section>
            </Screen>
          ) : (
            <Screen title="매출 입력" subtitle="POS 미사용 사업장은 판매채널과 결제수단을 선택하고 일일 매출을 직접 입력합니다.">
              <SalesInputForm
                onCancel={() => goLedger("ledger-sales", "매출")}
                onNext={(data) => {
                  const id = `LED-${Date.now()}`;
                  setLedgerEntries((prev)=>[{id,date:data.date,sales:Number(data.totalSales),expense:0,memo:data.memo,source:"직접 입력"},...prev]);
                  setSelectedLedgerId(id);
                  go("expense-input");
                }}
                onSaveOnly={(data) => {
                  const id = `LED-${Date.now()}`;
                  setLedgerEntries((prev)=>[{id,date:data.date,sales:Number(data.totalSales),expense:0,memo:data.memo,source:"직접 입력"},...prev]);
                  setSelectedLedgerId(id);
                  goLedger("ledger-sales", "매출");
                }}
              />
            </Screen>
          )
        )}

    </>
  );
}
