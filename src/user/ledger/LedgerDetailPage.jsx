export default function LedgerDetailScreen({ ctx }) {
  const {
    AdminSimpleTable,
    FooterActions,
    Screen,
    go,
    goLedger,
    goSalesInput,
    ledgerEntries,
    page,
    requestConfirm,
    selectedLedgerId,
    showMessage,
  } = ctx;

  return (
    <>
        {page === "ledger-detail" && (() => {
          const entry = ledgerEntries.find((item)=>item.id===selectedLedgerId) || ledgerEntries[0];
          return (
            <Screen title="장부 상세" subtitle="입력한 매출과 지출 데이터를 상세 조회하고 수정·삭제합니다.">
              <section className="card ledger-detail-summary">
                <div><small>장부 날짜</small><b>{entry?.date || "-"}</b></div>
                <div><small>총 매출</small><b>{(entry?.sales || 0).toLocaleString()}원</b></div>
                <div><small>총지출</small><b>{(entry?.expense || 0).toLocaleString()}원</b></div>
                <div><small>순이익</small><b>{((entry?.sales || 0)-(entry?.expense || 0)).toLocaleString()}원</b></div>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>매출 상세</h3><div className="button-row"><button className="ghost" onClick={goSalesInput}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유 입력 후 선택 매출이 삭제됩니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 판매채널</option><option>오프라인</option><option>배달앱</option></select><select><option>전체 결제수단</option><option>카드</option><option>현금</option></select><input placeholder="상품 또는 카테고리 검색"/></div>
                <AdminSimpleTable rows={[["오프라인","아메리카노","커피","카드","765,000원"],["배달앱","카페라떼","커피","플랫폼 정산","580,000원"],["스마트스토어","원두 500g","상품","카드","500,000원"]]}/>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>지출 상세</h3><div className="button-row"><button className="ghost" onClick={()=>go("expense-input")}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유 입력 후 선택 지출이 삭제됩니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 카테고리</option><option>재료비</option><option>광고비</option></select><select><option>전체 유형</option><option>고정비</option><option>변동비</option></select></div>
                <AdminSimpleTable rows={[["재료비","변동비","원두 및 우유 입고","486,000원"],["광고비","변동비","배달앱 프로모션","150,000원"],["인건비","고정비","일일 인건비","150,000원"]]}/>
              </section>
              <FooterActions><button className="ghost" onClick={()=>goLedger("ledger-sales", "매출")}>매출 입력·내역으로</button><button className="danger-button" onClick={() => requestConfirm({ title: "장부 전체 삭제", message: "장부 전체를 삭제하면 AI 진단에 혼선이 생길 수 있습니다. 삭제하시겠습니까?", confirmLabel: "삭제", onConfirm: () => showMessage("삭제 사유 입력 후 삭제됩니다.") })}>장부 전체 삭제</button></FooterActions>
            </Screen>
          );
        })()}

    </>
  );
}
