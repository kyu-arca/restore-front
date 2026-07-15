import DateField from "../../atoms/DateField";
import disposalApi, { canUseDisposalApi } from "./disposalApi";
export default function WasteListScreen({ ctx }) {
  const {
    MiniStat,
    Pagination,
    Screen,
    filteredWasteHistory,
    page,
    requestConfirm,
    setWasteEndDate,
    setWasteHistory,
    setWasteKeyword,
    setWasteModal,
    setWastePage,
    setWasteReasonFilter,
    setWasteStartDate,
    showMessage,
    wasteEndDate,
    wasteHistory,
    wasteKeyword,
    wastePage,
    wasteReasonFilter,
    wasteReasons,
    wasteStartDate,
  } = ctx;

  return (
    <>
      {page === "waste-list" && (
        <Screen
          title="장부 손실 관리"
          subtitle="운영 중 발생한 손실을 장부의 손실 내역으로 관리합니다."
        >
          <div className="page-action-header">
            <div />
            <div className="button-row">
              <button
                className="ghost"
                onClick={() =>
                  showMessage(
                    "손실 사유 관리 API가 연결되지 않아 현재 이용할 수 없습니다.",
                  )
                }
              >
                손실 사유 관리
              </button>
              <button
                className="primary"
                onClick={() =>
                  setWasteModal({ open: true, mode: "create", wasteId: null })
                }
              >
                손실 등록
              </button>
            </div>
          </div>

          <section className="summary-card-grid three-cards">
            <MiniStat label="총 손실 건수" value={`${wasteHistory.length}건`} />
            <MiniStat
              label="총 손실 수량"
              value={`${wasteHistory.reduce((sum, waste) => sum + Number(waste.quantity || 0), 0).toLocaleString()}`}
            />
            <MiniStat
              label="총 손실 금액"
              value={`${wasteHistory.reduce((sum, waste) => sum + Number(waste.cost || 0), 0).toLocaleString()}원`}
            />
          </section>

          <section className="card management-filter-row waste-filter-row">
            <DateField
              value={wasteStartDate}
              onChange={(value) => {
                setWasteStartDate(value);
                setWastePage(1);
              }}
              placeholder="시작일"
            />
            <DateField
              value={wasteEndDate}
              min={wasteStartDate}
              onChange={(value) => {
                setWasteEndDate(value);
                setWastePage(1);
              }}
              placeholder="종료일"
            />
            <select
              value={wasteReasonFilter}
              onChange={(e) => {
                setWasteReasonFilter(e.target.value);
                setWastePage(1);
              }}
            >
              <option>전체</option>
              {wasteReasons.map((reason) => (
                <option key={reason}>{reason}</option>
              ))}
            </select>
            <input
              value={wasteKeyword}
              onChange={(e) => {
                setWasteKeyword(e.target.value);
                setWastePage(1);
              }}
              placeholder="품목명 검색"
            />
          </section>

          <section className="card responsive-data-table">
            <div className="management-table waste-management-table table-head">
              <span>일자</span>
              <span>품목명</span>
              <span>수량</span>
              <span>단위 원가</span>
              <span>손실 금액</span>
              <span>사유</span>
              <span>관리</span>
            </div>
            {filteredWasteHistory.length === 0 ? (
              <div className="empty-management-state">
                조회된 손실 내역이 없습니다.
              </div>
            ) : (
              filteredWasteHistory.map((waste) => (
                <div
                  className="management-table waste-management-table"
                  key={waste.id}
                >
                  <span>{waste.date}</span>
                  <span>
                    <b>{waste.item}</b>
                  </span>
                  <span>
                    {waste.quantity}
                    {waste.unit}
                  </span>
                  <span>
                    {Math.round(
                      waste.cost / Math.max(1, waste.quantity),
                    ).toLocaleString()}
                    원
                  </span>
                  <span>{waste.cost.toLocaleString()}원</span>
                  <span>{waste.reason}</span>
                  <span className="table-actions">
                    <button
                      className="ghost small"
                      onClick={() =>
                        waste.status === "승인 완료"
                          ? showMessage(
                              "승인된 손실 내역은 수정할 수 없습니다.",
                            )
                          : setWasteModal({
                              open: true,
                              mode: "edit",
                              wasteId: waste.id,
                            })
                      }
                    >
                      수정
                    </button>
                    <button
                      className="danger-text-button"
                      onClick={() =>
                        requestConfirm({
                          title: "손실 내역 삭제",
                          message: `${waste.item} 손실 내역을 삭제하시겠습니까?`,
                          confirmLabel: "삭제",
                          onConfirm: async () => {
                            if (!canUseDisposalApi()) {
                              showMessage(
                                "손실 삭제 기능을 현재 사용할 수 없습니다.",
                              );
                              return;
                            }
                            try {
                              await disposalApi.remove(waste.id);
                              setWasteHistory((prev) =>
                                prev.filter((item) => item.id !== waste.id),
                              );
                              showMessage("손실 내역이 삭제되었습니다.");
                            } catch {
                              showMessage("손실 내역 삭제에 실패했습니다.");
                            }
                          },
                        })
                      }
                    >
                      삭제
                    </button>
                  </span>
                </div>
              ))
            )}
            <Pagination page={wastePage} onChange={setWastePage} />
          </section>
        </Screen>
      )}
    </>
  );
}
