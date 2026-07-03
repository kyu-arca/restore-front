import { useState } from "react";
import KakaoAddressSearch from "./KakaoAddressSearch";
import businessApi, { canUseBusinessApi } from "./businessApi";
import {
  BUSINESS_INDUSTRY_GROUPS,
  getBusinessIndustryMinorOptions,
  normalizeBusinessIndustry,
} from "./businessIndustryOptions";
import {
  getAddressMetadataReset,
  hasKakaoPlaceNameSuggestion,
} from "@/common/kakaoMapAddress";
import {
  BUSINESS_WEEKDAYS,
  closedDaysFromOperatingDays,
  resolveBusinessOperatingDays,
  toggleBusinessOperatingDay,
} from "./businessDays";

const OPEN_TIME_OPTIONS = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const CLOSE_TIME_OPTIONS = ["15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "00:00", "01:00", "02:00"];

export default function BusinessDetailScreen({ ctx }) {
  const {
    page,
    Screen,
    InfoTable,
    FooterActions,
    businesses = [],
    selectedBusinessId,
    setBusinesses,
    refreshBusinesses,
    go,
    showMessage,
  } = ctx;
  const [saving, setSaving] = useState(false);

  if (page !== "business-detail") return null;

  const selected = businesses.find((item) => item.id === selectedBusinessId);
  const getPersistableBusinessId = (business) => {
    const businessId = Number(business?.businessId ?? business?.id);
    return Number.isInteger(businessId) && businessId > 0 ? businessId : null;
  };
  const updateSelected = (field, value) => {
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? { ...item, [field]: value } : item));
  };
  const updateSelectedAddressManually = (address) => {
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? {
      ...item,
      address,
      ...getAddressMetadataReset(),
    } : item));
  };
  const selectKakaoAddress = (addressResult) => {
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? {
      ...item,
      ...addressResult,
    } : item));
  };
  const applyKakaoPlaceName = () => {
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? {
      ...item,
      name: item.placeName,
    } : item));
    showMessage("카카오 장소명을 사업장명에 적용했습니다.");
  };
  const selectedIndustry = normalizeBusinessIndustry(selected);
  const selectedIndustryMinorOptions = getBusinessIndustryMinorOptions(selectedIndustry.industryMajor);
  const updateSelectedIndustryMajor = (industryMajor) => {
    const industryMinor = getBusinessIndustryMinorOptions(industryMajor)[0];
    const nextIndustry = normalizeBusinessIndustry({ industryMinor });
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? {
      ...item,
      ...nextIndustry,
    } : item));
  };
  const updateSelectedIndustryMinor = (industryMinor) => {
    const nextIndustry = normalizeBusinessIndustry({ industryMinor });
    setBusinesses((prev) => prev.map((item) => item.id === selectedBusinessId ? {
      ...item,
      ...nextIndustry,
    } : item));
  };
  const selectedOperatingDays = selected
    ? resolveBusinessOperatingDays(selected)
    : BUSINESS_WEEKDAYS;
  const showPlaceNameSuggestion = hasKakaoPlaceNameSuggestion(
    selected?.name,
    selected?.placeName,
  );
  const toggleOperatingDay = (day) => {
    setBusinesses((prev) => prev.map((item) => {
      if (item.id !== selectedBusinessId) return item;
      const next = toggleBusinessOperatingDay(item, day);
      return {
        ...item,
        operatingDays: next,
        closedDays: closedDaysFromOperatingDays(next),
      };
    }));
  };
  const saveSelectedBusiness = async () => {
    if (!selected) return;
    if (!selected.name?.trim()) {
      showMessage("사업장명을 입력하세요.");
      return;
    }

    setSaving(true);
    try {
      const businessId = getPersistableBusinessId(selected);
      if (canUseBusinessApi() && businessId) {
        const updatedBusiness = await businessApi.update(businessId, selected);
        if (refreshBusinesses) {
          await refreshBusinesses(updatedBusiness.id || String(businessId));
        } else {
          setBusinesses((prev) => prev.map((item) => (
            item.id === selectedBusinessId || Number(item.id) === businessId
              ? updatedBusiness
              : item
          )));
        }
      }
      showMessage("사업장 정보가 수정되었습니다.");
      go("business-list");
    } catch {
      showMessage("사업장 정보 수정에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title="사업장 정보 수정" subtitle="선택한 사업장의 기본 정보와 운영 정보를 마이페이지와 같은 카드 구조로 수정합니다." className="business-account-screen business-detail-page">
      <div className="account-page-wrap business-account-wrap business-detail-wrap">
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
          <section className="account-sketch-card business-account-card business-detail-empty-card"><p>사업장을 선택하세요.</p></section>
        ) : (
          <section className="account-sketch-card business-account-card business-detail-card">
            <div className="account-card-heading">
              <span className="material-symbols-rounded" aria-hidden="true">storefront</span>
              <div>
                <h3>{selected.name}</h3>
                <p>사업자등록번호는 조회용으로 고정하고, 업종·직원 수·주소·영업 요일·홍보 링크를 수정합니다.</p>
              </div>
            </div>
            <div className="business-detail-summary-panel">
              <InfoTable rows={[["사업장명", selected.name], ["사업자등록번호", selected.registrationNumber], ["업종 대분류", selectedIndustry.industryMajor], ["업종 소분류", selectedIndustry.industryMinor], ["직원 수", selected.employeeCount === undefined || selected.employeeCount === "" ? "미입력" : `${selected.employeeCount}명`], ["상태", selected.status]]} />
            </div>
            <div className="account-edit-form business-detail-edit-form">
              <div className="account-form-grid">
                <div className="account-field-block"><label className="account-field-label">업종 대분류</label><select value={selectedIndustry.industryMajor} onChange={(event) => updateSelectedIndustryMajor(event.target.value)}>{BUSINESS_INDUSTRY_GROUPS.map((group) => <option key={group.major}>{group.major}</option>)}</select></div>
                <div className="account-field-block"><label className="account-field-label">업종 소분류</label><select value={selectedIndustry.industryMinor} onChange={(event) => updateSelectedIndustryMinor(event.target.value)}>{selectedIndustryMinorOptions.map((minor) => <option key={minor}>{minor}</option>)}</select></div>
              </div>
              <div className="account-field-block"><label className="account-field-label">직원 수</label><input type="number" min="0" inputMode="numeric" value={selected.employeeCount ?? ""} onChange={(event) => updateSelected("employeeCount", event.target.value)} placeholder="예: 3" /></div>
              <div className="account-field-block">
                <label className="account-field-label">주소</label>
                <KakaoAddressSearch
                  value={selected.address}
                  onChange={updateSelectedAddressManually}
                  onSelect={selectKakaoAddress}
                  searchHint={selected.name}
                  showMessage={showMessage}
                />
              </div>
              {showPlaceNameSuggestion && (
                <div className="kakao-place-name-suggestion">
                  <span>
                    <small>카카오맵 장소명</small>
                    <b>{selected.placeName}</b>
                  </span>
                  <button className="account-soft-button compact" type="button" onClick={applyKakaoPlaceName}>
                    장소명 적용
                  </button>
                </div>
              )}
              <div className="account-field-block business-day-select-block">
                <label className="account-field-label">영업 요일</label>
                <div className="business-day-button-row">
                  {BUSINESS_WEEKDAYS.map((day) => {
                    const active = selectedOperatingDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        className={active ? "active" : ""}
                        onClick={() => toggleOperatingDay(day)}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                <small className="field-help">선택 해제한 요일은 휴무일로 저장되어 실행 계획 일정에서 제외됩니다.</small>
              </div>
              <div className="account-field-block"><label className="account-field-label">홍보용 SNS 링크 <span className="optional-label">선택</span></label><input type="url" value={selected.snsUrl || ""} onChange={(event) => updateSelected("snsUrl", event.target.value)} placeholder="https://restoreai.store/" /></div>
              <div className="account-form-grid">
                <div className="account-field-block">
                  <label className="account-field-label">영업 시작 시간</label>
                  <select
                    value={selected.openTime || "09:00"}
                    onChange={(event) => updateSelected("openTime", event.target.value)}
                  >
                    {OPEN_TIME_OPTIONS.map((time) => <option key={time}>{time}</option>)}
                  </select>
                </div>
                <div className="account-field-block">
                  <label className="account-field-label">영업 종료 시간</label>
                  <select
                    value={selected.closeTime || "22:00"}
                    onChange={(event) => updateSelected("closeTime", event.target.value)}
                  >
                    {CLOSE_TIME_OPTIONS.map((time) => <option key={time}>{time}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <FooterActions><button className="ghost" onClick={() => { setBusinesses((prev) => prev.map((item) => ({ ...item, representative: item.id === selectedBusinessId }))); showMessage("대표 사업장으로 지정되었습니다."); }}>대표 사업장 지정</button><button className="primary" disabled={saving} onClick={saveSelectedBusiness}>{saving ? "저장 중" : "저장"}</button></FooterActions>
          </section>
        )}
      </div>
    </Screen>
  );
}
