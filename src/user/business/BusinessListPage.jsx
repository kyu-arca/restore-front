import businessApi, { canUseBusinessApi } from "./businessApi";

export default function BusinessListScreen({ ctx }) {
  const {
    page,
    Screen,
    businesses = [],
    selectedBusinessId,
    selectBusiness,
    requestConfirm,
    refreshBusinesses,
    setBusinesses,
    go,
    showMessage,
  } = ctx;

  if (page !== "business-list") return null;

  const removeBusiness = (item) => {
    if (businesses.length <= 1) return;
    requestConfirm({
      title: "사업장 삭제",
      message: `${item.name} 사업장을 삭제하시겠습니까?`,
      confirmLabel: "삭제",
      tone: "danger",
      onConfirm: async () => {
        try {
          if (canUseBusinessApi() && /^\d+$/.test(String(item.id))) {
            await businessApi.remove(item.id);
            await refreshBusinesses?.(
              selectedBusinessId === item.id ? "" : selectedBusinessId,
              { resetScopedState: selectedBusinessId === item.id },
            );
          } else {
            const nextBusinesses = businesses.filter(
              (biz) => biz.id !== item.id,
            );
            setBusinesses(nextBusinesses);
            if (selectedBusinessId === item.id)
              selectBusiness(nextBusinesses[0]?.id);
          }
          showMessage("사업장이 삭제되었습니다.");
        } catch {
          showMessage("사업장 삭제에 실패했습니다.");
        }
      },
    });
  };

  return (
    <Screen
      title="사업장 관리"
      subtitle="사업장 목록과 등록을 마이페이지와 같은 탭·카드 구조로 관리합니다."
      className="business-account-screen"
    >
      <div className="account-page-wrap business-account-wrap">
        <div
          className="account-tabs business-account-tabs"
          role="tablist"
          aria-label="사업장 관리 탭"
        >
          <button
            className="active"
            type="button"
            onClick={() => go("business-list")}
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              storefront
            </span>
            사업장 목록
          </button>
          <button type="button" onClick={() => go("business-register")}>
            <span className="material-symbols-rounded" aria-hidden="true">
              add_business
            </span>
            사업장 등록
          </button>
        </div>

        <section className="account-sketch-card business-account-card">
          <div className="account-card-heading">
            <span className="material-symbols-rounded" aria-hidden="true">
              store
            </span>
            <div>
              <h3>내 사업장 목록</h3>
              <p>
                현재 등록된 사업장을 확인하고 대표 사업장, 수정, 삭제 흐름을 한
                화면에서 처리합니다.
              </p>
            </div>
          </div>

          <div className="business-account-list-grid">
            {businesses.map((item) => {
              const selected = selectedBusinessId === item.id;
              return (
                <article
                  className={`business-account-item ${selected ? "selected" : ""}`}
                  key={item.id}
                >
                  <div className="business-card-top">
                    <span className="tag green">{item.status}</span>
                    {item.representative && (
                      <span className="representative-badge">대표 사업장</span>
                    )}
                    {selected && (
                      <span className="business-current-badge">현재 선택</span>
                    )}
                  </div>
                  <div className="business-account-main-copy">
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                    <small>{item.address}</small>
                  </div>
                  <div className="business-account-meta-grid">
                    <div>
                      <span>사업자등록번호</span>
                      <b>{item.registrationNumber}</b>
                    </div>
                  </div>
                  {item.snsUrl ? (
                    <a
                      className="business-sns-link"
                      href={item.snsUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      홍보 SNS 열기 ↗
                    </a>
                  ) : (
                    <span className="business-sns-empty">
                      등록된 홍보 SNS가 없습니다.
                    </span>
                  )}
                  <div className="business-account-actions">
                    <button
                      className="account-stationery-button"
                      type="button"
                      onClick={() => {
                        selectBusiness(item.id);
                        go("business-detail");
                      }}
                    >
                      정보 수정
                    </button>
                    <button
                      className="danger-outline"
                      type="button"
                      disabled={businesses.length <= 1}
                      onClick={() => removeBusiness(item)}
                    >
                      사업장 삭제
                    </button>
                    <button
                      className="account-dark-button"
                      type="button"
                      disabled={selected}
                      onClick={() => selectBusiness(item.id)}
                    >
                      {selected ? "현재 사업장" : "현재 사업장으로 선택"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </Screen>
  );
}
