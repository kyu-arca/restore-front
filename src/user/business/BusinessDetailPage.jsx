import { DEFAULT_BUSINESS_DAYS, getBusinessOperatingDays, getClosedDaysFromOperatingDays, toggleBusinessDay } from "./businessDays";

export default function BusinessDetailScreen({ ctx }) {
  const {
    page,
    Screen,
    InfoTable,
    FooterActions,
    businesses = [],
    selectedBusinessId,
    setBusinesses,
    go,
    showMessage,
  } = ctx;

  if (page !== "business-detail") return null;

  const selected = businesses.find((item) => item.id === selectedBusinessId);
  const updateSelected = (field, value) => {
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? { ...item, [field]: value } : item));
  };
  const updateOperatingDays = (day) => {
    const operatingDays = toggleBusinessDay(getBusinessOperatingDays(selected), day);
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? { ...item, operatingDays, closedDays: getClosedDaysFromOperatingDays(operatingDays) } : item));
  };

  return (
    <Screen title="사업장 정보 수정" subtitle="선택한 사업장의 기본 정보와 운영 정보를 마이페이지와 같은 카드 구조로 수정합니다." className="business-account-screen">
      <div className="account-page-wrap business-account-wrap">
        <div className="account-tabs business-account-tabs" role="tablist" aria-label="사업장 관리 탭">
          <button type="button" onClick={() => go("business-list")}>
            <span className="material-symbols-rounded" aria-hidden="true">storefront</span>
            사업장 목록
          </button>
          <button type="button" onClick={() => go("business-register")}>
            <span className="material-symbols-rounded" aria-hidden="true">add_business</span>
            사업장 등록
          </button>
          <button className="active" type="button" onClick={() => go("business-detail")}>
            <span className="material-symbols-rounded" aria-hidden="true">edit_square</span>
            사업장 정보 수정
          </button>
        </div>

        {!selected ? (
          <section className="account-sketch-card business-account-card"><p>사업장을 선택하세요.</p></section>
        ) : (
          <section className="account-sketch-card business-account-card">
            <div className="account-card-heading">
              <span className="material-symbols-rounded" aria-hidden="true">storefront</span>
              <div>
                <h3>{selected.name}</h3>
                <p>사업자등록번호와 업종은 조회용으로 고정하고, 주소·POS·홍보 링크를 수정합니다.</p>
              </div>
            </div>
            <InfoTable rows={[["사업장명", selected.name], ["사업자등록번호", selected.registrationNumber], ["업종", selected.category], ["상태", selected.status], ["POS 사용 여부", selected.usesPos ? "사용함 · 매출은 POS 파일 업로드" : "미사용 · 매출은 직접 입력"]]} />
            <div className="account-edit-form business-detail-edit-form">
              <div className="account-field-block"><label className="account-field-label">주소</label><input value={selected.address || ""} onChange={(event) => updateSelected("address", event.target.value)} /></div>
              <div className="account-field-block"><label className="account-field-label">POS 사용 여부</label><select value={selected.usesPos ? "yes" : "no"} onChange={(event) => updateSelected("usesPos", event.target.value === "yes")}><option value="yes">사용함 - 매출은 POS 파일 업로드로만 입력</option><option value="no">사용하지 않음 - 매출은 직접 입력만 허용</option></select><small className="field-help">이 설정을 바꾸면 매출 입력 화면과 POS 파일 업로드 접근 권한이 함께 변경됩니다.</small></div>
              <div className="account-field-block business-day-select-block">
                <label className="account-field-label">영업 요일</label>
                <div className="business-day-button-row">
                  {DEFAULT_BUSINESS_DAYS.map((day) => {
                    const selectedDays = getBusinessOperatingDays(selected);
                    return (
                      <button
                        type="button"
                        key={day}
                        className={selectedDays.includes(day) ? "active" : ""}
                        onClick={() => updateOperatingDays(day)}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="account-field-block"><label className="account-field-label">홍보용 SNS 링크 <span className="optional-label">선택</span></label><input type="url" value={selected.snsUrl || ""} onChange={(event) => updateSelected("snsUrl", event.target.value)} placeholder="https://restoreai.store/" />{selected.snsUrl && <a className="business-sns-link preview" href={selected.snsUrl} target="_blank" rel="noreferrer">등록 링크 미리보기 ↗</a>}</div>
              <div className="account-field-block"><label className="account-field-label">영업 시간</label><input defaultValue="09:00 ~ 22:00" /></div>
            </div>
            <FooterActions><button className="ghost" onClick={() => { setBusinesses((prev) => prev.map((item) => ({ ...item, representative: item.id === selectedBusinessId }))); showMessage("대표 사업장으로 지정되었습니다."); }}>대표 사업장 지정</button><button className="primary" onClick={() => { showMessage("사업장 정보가 수정되었습니다."); go("business-list"); }}>저장</button></FooterActions>
          </section>
        )}
      </div>
    </Screen>
  );
}
