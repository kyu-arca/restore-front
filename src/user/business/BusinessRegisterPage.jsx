import { useState } from "react";
import DateField from "../../atoms/DateField";
import BusinessTimeSelect from "./BusinessTimeSelect";
import KakaoAddressSearch from "./KakaoAddressSearch";
import businessApi, {
  canUseBusinessApi,
  normalizeRegistrationNumber,
} from "./businessApi";
import {
  BUSINESS_INDUSTRY_GROUPS,
  getBusinessIndustryMinorOptions,
  normalizeBusinessIndustry,
} from "./businessIndustryOptions";
import {
  getAddressMetadataReset,
  hasKakaoPlaceNameSuggestion,
  shouldAutoApplyKakaoPlaceName,
} from "@/common/kakaoMapAddress";
import { BUSINESS_WEEKDAYS } from "./businessDays";
import { createEmptyBusinessForm } from "./businessFormDefaults";

function RequiredMark() {
  return (
    <span className="required-mark" aria-label="필수">
      *
    </span>
  );
}

export default function BusinessRegisterScreen({ ctx }) {
  const {
    page,
    Screen,
    InfoTable,
    FooterActions,
    businessVerification,
    newBusinessForm,
    setNewBusinessForm,
    setBusinessVerification,
    verifyBusinessRegistration,
    businesses = [],
    setBusinesses,
    setSelectedBusinessId,
    refreshBusinesses,
    go,
    showMessage,
  } = ctx;
  const [saving, setSaving] = useState(false);

  if (page !== "business-register") return null;

  const resetVerification = () =>
    setBusinessVerification({ status: "idle", result: null });
  const industry = normalizeBusinessIndustry(newBusinessForm);
  const industryMinorOptions = getBusinessIndustryMinorOptions(
    industry.industryMajor,
  );
  const updateIndustryMajor = (industryMajor) => {
    const industryMinor = getBusinessIndustryMinorOptions(industryMajor)[0];
    const nextIndustry = normalizeBusinessIndustry({ industryMinor });
    setNewBusinessForm((prev) => ({
      ...prev,
      ...nextIndustry,
    }));
  };
  const updateIndustryMinor = (industryMinor) => {
    const nextIndustry = normalizeBusinessIndustry({ industryMinor });
    setNewBusinessForm((prev) => ({
      ...prev,
      ...nextIndustry,
    }));
  };
  const resetNewBusinessForm = () =>
    setNewBusinessForm(createEmptyBusinessForm());
  const updateAddressManually = (address) => {
    setNewBusinessForm((prev) => ({
      ...prev,
      address,
      ...getAddressMetadataReset(),
    }));
  };
  const selectKakaoAddress = (addressResult) => {
    setNewBusinessForm((prev) => ({
      ...prev,
      ...addressResult,
      name: shouldAutoApplyKakaoPlaceName(prev.name, addressResult.placeName)
        ? addressResult.placeName
        : prev.name,
    }));
  };
  const applyKakaoPlaceName = () => {
    setNewBusinessForm((prev) => ({
      ...prev,
      name: prev.placeName,
    }));
    showMessage("카카오 장소명을 사업장명에 적용했습니다.");
  };
  const showPlaceNameSuggestion = hasKakaoPlaceNameSuggestion(
    newBusinessForm.name,
    newBusinessForm.placeName,
  );
  const registerBusiness = async () => {
    const registrationNumber = normalizeRegistrationNumber(
      newBusinessForm.registrationNumber,
    );
    if (!newBusinessForm.name.trim() || registrationNumber.length !== 10) {
      showMessage("사업장명과 사업자등록번호 10자리를 입력하세요.");
      return;
    }
    if (!newBusinessForm.openingDate) {
      showMessage("개업일을 입력하세요.");
      return;
    }
    if (businessVerification.status !== "verified") {
      showMessage("국세청 사업자 확인을 먼저 완료하세요.");
      return;
    }

    setSaving(true);
    try {
      if (canUseBusinessApi()) {
        const createdBusiness = await businessApi.create({
          ...newBusinessForm,
          registrationNumber,
        });
        if (refreshBusinesses) {
          await refreshBusinesses(createdBusiness.id, {
            resetScopedState: true,
          });
        } else {
          setBusinesses((prev) => [...prev, createdBusiness]);
          setSelectedBusinessId(createdBusiness.id);
        }
      } else {
        const normalizedIndustry = normalizeBusinessIndustry(newBusinessForm);
        const newBusiness = {
          id: `BIZ-${String(businesses.length + 1).padStart(3, "0")}`,
          ...newBusinessForm,
          registrationNumber,
          ...normalizedIndustry,
          employeeCount: Number(newBusinessForm.employeeCount || 0),
          status: "운영 중",
          representative: false,
        };
        setBusinesses((prev) => [...prev, newBusiness]);
        setSelectedBusinessId(newBusiness.id);
      }

      resetNewBusinessForm();
      setBusinessVerification({ status: "idle", result: null });
      showMessage("사업장이 등록되었습니다.");
      go("business-list");
    } catch {
      showMessage("사업장 등록에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="사업장 등록"
      subtitle="국세청 사업자 확인 후 기본 정보와 운영 정보를 등록합니다."
      className="business-account-screen"
    >
      <div className="account-page-wrap business-account-wrap">
        <div
          className="account-tabs business-account-tabs"
          role="tablist"
          aria-label="사업장 관리 탭"
        >
          <button type="button" onClick={() => go("business-list")}>
            <span className="material-symbols-rounded" aria-hidden="true">
              storefront
            </span>
            사업장 목록
          </button>
          <button
            className="active"
            type="button"
            onClick={() => go("business-register")}
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              add_business
            </span>
            사업장 등록
          </button>
        </div>

        <div className="business-account-form-grid">
          <section className="account-sketch-card business-account-card business-verification-card">
            <div className="business-verification-card-head">
              <div className="account-card-heading business-verification-heading">
                <span className="material-symbols-rounded" aria-hidden="true">
                  verified
                </span>
                <div>
                  <h3>사업자 확인</h3>
                  <p>
                    사업자등록번호 기준으로 국세청 사업자 상태를 확인합니다.
                  </p>
                </div>
              </div>
              <span
                className={`verification-state ${businessVerification.status}`}
              >
                {businessVerification.status === "verified"
                  ? "확인 완료"
                  : businessVerification.status === "error"
                    ? "확인 필요"
                    : "확인 전"}
              </span>
            </div>
            <div className="business-verification-input-panel">
              <div className="account-field-block business-registration-number-field">
                <label className="account-field-label">
                  사업자등록번호 <RequiredMark />
                </label>
                <div className="account-inline-field business-number-row">
                  <input
                    value={newBusinessForm.registrationNumber}
                    onChange={(event) => {
                      setNewBusinessForm((prev) => ({
                        ...prev,
                        registrationNumber: event.target.value,
                      }));
                      resetVerification();
                    }}
                    placeholder="000-00-00000"
                  />
                </div>
              </div>
              <div className="account-form-grid business-verification-meta-grid">
                <div className="account-field-block">
                  <label className="account-field-label">
                    대표자명 <small>선택</small>
                  </label>
                  <input
                    value={newBusinessForm.representativeName}
                    onChange={(event) => {
                      setNewBusinessForm((prev) => ({
                        ...prev,
                        representativeName: event.target.value,
                      }));
                      resetVerification();
                    }}
                    placeholder="선택 입력"
                  />
                </div>
                <DateField
                  label="개업일"
                  className="account-field-block"
                  labelClassName="account-field-label"
                  required
                  value={newBusinessForm.openingDate}
                  onChange={(value) => {
                    setNewBusinessForm((prev) => ({
                      ...prev,
                      openingDate: value,
                    }));
                    resetVerification();
                  }}
                />
              </div>
              <button
                className="business-registration-lookup-button full-width-button"
                type="button"
                onClick={verifyBusinessRegistration}
              >
                <span className="material-symbols-rounded" aria-hidden="true">
                  manage_search
                </span>
                <span>사업자번호 확인</span>
              </button>
            </div>
            {businessVerification.result ? (
              <div className="business-verification-result success">
                <div>
                  <span>✓</span>
                  <b>국세청 등록정보와 일치합니다.</b>
                </div>
                <InfoTable
                  rows={[
                    ["사업자 상태", businessVerification.result.businessStatus],
                    ["과세 유형", businessVerification.result.taxType],
                    ["폐업일", businessVerification.result.closingDate],
                    ["확인 시각", businessVerification.result.checkedAt],
                  ]}
                />
              </div>
            ) : (
              <div className="business-verification-guide">
                <b>왜 먼저 확인하나요?</b>
                <p>
                  휴·폐업 사업자의 등록을 제한하고 사업자등록번호의 현재 상태를
                  확인합니다.
                </p>
              </div>
            )}
          </section>

          <section className="account-sketch-card business-account-card">
            <div className="account-card-heading">
              <span className="material-symbols-rounded" aria-hidden="true">
                edit_location_alt
              </span>
              <div>
                <h3>사업장 정보</h3>
                <p>등록 주소와 업종은 상권 분석 기준값으로 함께 사용됩니다.</p>
              </div>
            </div>
            <div className="account-field-block">
              <label className="account-field-label">
                사업장명 <RequiredMark />
              </label>
              <input
                value={newBusinessForm.name}
                onChange={(event) =>
                  setNewBusinessForm((prev) => ({
                    ...prev,
                    name: event.target.value,
                  }))
                }
              />
            </div>
            {showPlaceNameSuggestion && (
              <div className="kakao-place-name-suggestion">
                <span>
                  <small>카카오맵 장소명</small>
                  <b>{newBusinessForm.placeName}</b>
                </span>
                <button
                  className="account-soft-button compact"
                  type="button"
                  onClick={applyKakaoPlaceName}
                >
                  장소명 적용
                </button>
              </div>
            )}
            <div className="account-form-grid">
              <div className="account-field-block">
                <label className="account-field-label">
                  업종 대분류 <RequiredMark />
                </label>
                <select
                  value={industry.industryMajor}
                  onChange={(event) => updateIndustryMajor(event.target.value)}
                >
                  {BUSINESS_INDUSTRY_GROUPS.map((group) => (
                    <option key={group.major}>{group.major}</option>
                  ))}
                </select>
              </div>
              <div className="account-field-block">
                <label className="account-field-label">
                  업종 소분류 <RequiredMark />
                </label>
                <select
                  value={industry.industryMinor}
                  onChange={(event) => updateIndustryMinor(event.target.value)}
                >
                  {industryMinorOptions.map((minor) => (
                    <option key={minor}>{minor}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="account-field-block">
              <label className="account-field-label">
                주소 <RequiredMark />
              </label>
              <KakaoAddressSearch
                value={newBusinessForm.address}
                onChange={updateAddressManually}
                onSelect={selectKakaoAddress}
                searchHint={newBusinessForm.name}
                showMessage={showMessage}
              />
            </div>
            <div className="account-form-grid">
              <div className="account-field-block">
                <label className="account-field-label">
                  운영 방식 <RequiredMark />
                </label>
                <select
                  value={newBusinessForm.operationType || "오프라인 매장"}
                  onChange={(event) =>
                    setNewBusinessForm((prev) => ({
                      ...prev,
                      operationType: event.target.value,
                    }))
                  }
                >
                  <option>오프라인 매장</option>
                  <option>온라인 병행</option>
                  <option>배달 중심</option>
                  <option>예약제 운영</option>
                </select>
              </div>
              <div className="account-field-block">
                <label className="account-field-label">직원 수</label>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={newBusinessForm.employeeCount ?? ""}
                  onChange={(event) =>
                    setNewBusinessForm((prev) => ({
                      ...prev,
                      employeeCount: event.target.value,
                    }))
                  }
                  placeholder="예: 3"
                />
              </div>
            </div>
            <div className="account-field-block business-day-select-block">
              <label className="account-field-label">
                영업 요일 <RequiredMark />
              </label>
              <div className="business-day-button-row">
                {BUSINESS_WEEKDAYS.map((day) => {
                  const selectedDays =
                    newBusinessForm.operatingDays || BUSINESS_WEEKDAYS;
                  const selected = selectedDays.includes(day);
                  return (
                    <button
                      type="button"
                      key={day}
                      className={selected ? "active" : ""}
                      onClick={() =>
                        setNewBusinessForm((prev) => {
                          const current =
                            prev.operatingDays || BUSINESS_WEEKDAYS;
                          const next = current.includes(day)
                            ? current.filter((item) => item !== day)
                            : [...current, day];
                          return {
                            ...prev,
                            operatingDays: next.length ? next : current,
                          };
                        })
                      }
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="account-form-grid business-time-select-grid">
              <BusinessTimeSelect
                label="영업 시작 시간"
                required
                value={newBusinessForm.openTime || "09:00"}
                onChange={(openTime) =>
                  setNewBusinessForm((prev) => ({ ...prev, openTime }))
                }
              />
              <BusinessTimeSelect
                label="영업 종료 시간"
                required
                value={newBusinessForm.closeTime || "22:00"}
                onChange={(closeTime) =>
                  setNewBusinessForm((prev) => ({ ...prev, closeTime }))
                }
              />
            </div>
            <div className="account-field-block">
              <label className="account-field-label">
                홍보용 SNS 링크 <span className="optional-label">선택</span>
              </label>
              <input
                type="url"
                value={newBusinessForm.snsUrl}
                onChange={(event) =>
                  setNewBusinessForm((prev) => ({
                    ...prev,
                    snsUrl: event.target.value,
                  }))
                }
                placeholder="https://restoreai.store/"
              />
            </div>
          </section>
        </div>
      </div>
      <FooterActions>
        <button className="ghost" onClick={() => go("business-list")}>
          취소
        </button>
        <button
          className="primary"
          disabled={saving || businessVerification.status !== "verified"}
          onClick={registerBusiness}
        >
          {saving ? "등록 중" : "사업장 등록"}
        </button>
      </FooterActions>
    </Screen>
  );
}
