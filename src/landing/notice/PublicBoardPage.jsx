import { useEffect, useMemo, useState } from "react";
import PublicHeader from "../PublicHeader";
import "../../styles/landing/SupportPage.css";
import { useAuth } from "@/auth/auth-context";
import apiClient from "../../common/apiClient";
import useCurrentBusiness from "@/user/business/useCurrentBusiness";

const SIDO_OPTIONS = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원특별자치도", "충청북도", "충청남도", "전북특별자치도", "전남광주통합특별시",  "경상북도", "경상남도", "제주특별자치도",
];

const REGION_OPTIONS = {
  강원특별자치도: [
    "강릉시", "고성군", "동해시", "삼척시", "속초시", "양구군", "양양군", "영월군", "원주시", "인제군", "정선군", "철원군", "춘천시", "태백시", "평창군", "홍천군", "화천군", "횡성군"
  ],
  경기도: [
    "가평군", "고양시", "과천시", "광명시", "광주시", "구리시", "군포시", "김포시", "남양주시", "동두천시", "부천시", "성남시", "수원시", "시흥시", "안산시", "안성시", "안양시", "양주시", "양평군", 
    "여주시", "연천군", "오산시", "용인시", "의왕시", "의정부시", "이천시", "파주시", "평택시", "포천시", "하남시", "화성시"
  ],
  경상남도: [
    "거제시", "거창군", "고성군", "김해시", "남해군", "밀양시", "사천시", "산청군", "양산시", "의령군", "진주시", "창녕군", "창원시", "통영시", "하동군", "함안군", "함양군", "합천군"
  ],
  경상북도: [
    "경산시", "경주시", "고령군", "구미시", "김천시", "문경시", "봉화군", "상주시", "성주군", "안동시", "영덕군", "영양군", "영주시", "영천시", "예천군", "울릉군", "울진군", "의성군", "청도군", "청송군", "칠곡군", "포항시"
  ],
  대구광역시: [
    "군위군", "남구", "달서구", "달성군", "동구", "북구", "서구", "수성구", "중구"
  ],
  대전광역시: [
    "대덕구", "동구", "서구", "유성구", "중구"
  ],
  부산광역시: [
    "강서구", "금정구", "기장군", "남구", "동구", "동래구", "부산진구", "북구", "사상구", "사하구", "서구", "수영구", "연제구", "영도구", "중구", "해운대구"
  ],
  서울특별시: [
    "강남구", "강동구", "강북구", "강서구", "관악구", "광진구", "구로구", "금천구", "노원구", "도봉구", "동대문구", "동작구", "마포구", "서대문구", "서초구", "성동구", "성북구", "송파구",
     "양천구", "영등포구", "용산구", "은평구", "종로구", "중구", "중랑구"
  ],
  울산광역시: [
    "남구", "동구", "북구", "울주군", "중구"
  ],
  인천광역시: [
    "강화군", "계양구", "남동구", "미추홀구", "부평구", "서구", "연수구", "영종구", "옹진군", "제물포구"
  ],
  전남광주통합특별시: [
    "강진군", "고흥군", "곡성군", "광산구", "광양시", "구례군", "나주시", "남구", "담양군", "동구", "목포시", "무안군", "보성군", "북구", "서구", "순천시", "신안군", "여수시", "영광군", "영암군", "완도군", "장성군",
     "장흥군", "진도군", "함평군", "해남군", "화순군"
  ],
  전북특별자치도: [
    "고창군", "군산시", "김제시", "남원시", "무주군", "부안군", "순창군", "완주군", "익산시", "임실군", "장수군", "전주시", "정읍시", "진안군"
  ],
  충청남도: [
    "계룡시", "공주시", "금산군", "논산시", "당진시", "보령시", "부여군", "서산시", "서천군", "아산시", "예산군", "천안시", "청양군", "태안군", "홍성군"
  ],
  충청북도: [
    "괴산군", "단양군", "보은군", "영동군", "옥천군", "음성군", "제천시", "증평군", "진천군", "청주시", "충주시"
  ],
};

const BENEFITS_PER_PAGE = 10;
const NOTICES_PER_PAGE = 10;

const isAlwaysBenefit = (benefit) =>
  /상시|수시/.test(String(benefit.applicationDeadline || ""));

const normalizeDeadlineOrder = (timestamp) => {
  if (timestamp < Date.now() - 86400000) return Number.MAX_SAFE_INTEGER - 2;
  return timestamp;
};

const resolveBenefitDeadline = (benefit) => {
  if (benefit.endAt) {
    const endAt = new Date(benefit.endAt).getTime();
    if (!Number.isNaN(endAt)) return normalizeDeadlineOrder(endAt);
  }
  if (isAlwaysBenefit(benefit)) return Number.MAX_SAFE_INTEGER;

  const text = String(benefit.applicationDeadline || "");
  const matches = [...text.matchAll(/(?:(\d{4})[.\-/년]\s*)?(\d{1,2})[.\-/월]\s*(\d{1,2})/g)];
  if (!matches.length) return Number.MAX_SAFE_INTEGER - 1;

  const last = matches[matches.length - 1];
  const now = new Date();
  let year = Number(last[1] || now.getFullYear());
  const month = Number(last[2]);
  const day = Number(last[3]);
  let deadline = new Date(year, month - 1, day, 23, 59, 59).getTime();
  if (!last[1] && deadline < now.getTime() - 86400000 * 30) {
    deadline = new Date(year + 1, month - 1, day, 23, 59, 59).getTime();
  }
  return normalizeDeadlineOrder(deadline);
};

export default function PublicBoardPage({ type = "notices" }) {
  const isBenefit = type === "benefits";

  const { hasRole, isAuthenticated: loggedIn } = useAuth();
  const { businessId: selectedBusinessId } = useCurrentBusiness();
  const canViewBenefits = !isBenefit || (loggedIn && hasRole("user"));

  const [benefits, setBenefits] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [benefitDetails, setBenefitDetails] = useState({});
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [deadlineFilter, setDeadlineFilter] = useState("ALL");
  const [benefitSearchQuery, setBenefitSearchQuery] = useState("");
  const [benefitPage, setBenefitPage] = useState(1);
  const [noticePage, setNoticePage] = useState(1);

const [selectedSido, setSelectedSido] = useState("");
const [selectedSigungu, setSelectedSigungu] = useState("");
const [currentRegion, setCurrentRegion] = useState("");
const [isCustomRegion, setIsCustomRegion] = useState(false);

  // 실제 회원은 인증 컨텍스트에 포함된 현재 사업장을 우선 사용한다.
  // mock/이전 세션 데이터는 기존 저장 키를 하위 호환용으로만 사용한다.
  const businessId = selectedBusinessId ||
    localStorage.getItem("restore-business-id") || localStorage.getItem("businessId");

  const filteredBenefits = useMemo(() => {
    const normalizedQuery = benefitSearchQuery.trim().toLocaleLowerCase("ko-KR");
    const filtered = benefits.filter((benefit) => {
      if (deadlineFilter === "ALWAYS" && !isAlwaysBenefit(benefit)) return false;
      if (deadlineFilter === "LIMITED" && isAlwaysBenefit(benefit)) return false;
      if (!normalizedQuery) return true;

      const benefitKey = benefit.serviceId || benefit.id;
      const detail = benefitDetails[benefitKey];
      const searchableText = [
        benefit.title,
        benefit.content,
        benefit.target,
        benefit.region,
        benefit.department,
        benefit.organization,
        detail?.content,
        detail?.target,
        detail?.selectionCriteria,
        detail?.applicationMethod,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("ko-KR");

      return searchableText.includes(normalizedQuery);
    });
    return [...filtered].sort((left, right) => {
      const leftAlways = isAlwaysBenefit(left);
      const rightAlways = isAlwaysBenefit(right);
      if (leftAlways !== rightAlways) return leftAlways ? 1 : -1;
      return resolveBenefitDeadline(left) - resolveBenefitDeadline(right);
    });
  }, [benefits, benefitDetails, benefitSearchQuery, deadlineFilter]);

  const totalBenefitPages = Math.max(
    1,
    Math.ceil(filteredBenefits.length / BENEFITS_PER_PAGE),
  );
  const pagedBenefits = filteredBenefits.slice(
    (benefitPage - 1) * BENEFITS_PER_PAGE,
    benefitPage * BENEFITS_PER_PAGE,
  );

  const totalNoticePages = Math.max(
    1,
    Math.ceil(notices.length / NOTICES_PER_PAGE),
  );
  const pagedNotices = notices.slice(
    (noticePage - 1) * NOTICES_PER_PAGE,
    noticePage * NOTICES_PER_PAGE,
  );

  const handleToggle = (id) => {
    setExpandedId((prevId) => (prevId === id ? null : id));
  };

  const handleBenefitToggle = async (benefit) => {
    const benefitKey = benefit.serviceId || benefit.id;
    if (expandedId === benefitKey) {
      setExpandedId(null);
      return;
    }
    setExpandedId(benefitKey);
    if (!benefit.serviceId || benefitDetails[benefitKey]) return;

    setDetailLoadingId(benefitKey);
    try {
      const detail = await apiClient.get(
        `/government-benefits/${encodeURIComponent(benefit.serviceId)}/detail`,
      );
      setBenefitDetails((previous) => ({ ...previous, [benefitKey]: detail }));
    } catch (requestError) {
      console.error("혜택 상세정보 조회 실패", requestError);
      setBenefitDetails((previous) => ({
        ...previous,
        [benefitKey]: { detailError: "상세정보를 불러오지 못했습니다. 공고 링크를 열어 확인해주세요." },
      }));
    } finally {
      setDetailLoadingId(null);
    }
  };

  const applyBenefits = (data) => {
  const result = Array.isArray(data) ? data : [];

  setBenefits(result);
  setBenefitPage(1);
  setExpandedId(null);

  if (result.length > 0) {
    setCurrentRegion(
      result[0].region ||
        [result[0].sido, result[0].sigungu]
          .filter(Boolean)
          .join(" ")
    );
  }
};

// 게시글 상태 변수
const getStatusLabel = (status) => {
  switch (status) {
    case "ACTIVE":
      return "모집 중";
    case "CLOSED":
      return "마감";
    case "UPCOMING":
      return "모집 예정";
    default:
      return "지원 정보";
  }
};

const formatNoticeDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).substring(0, 10);
  return date.toLocaleDateString("ko-KR");
};

const formatBenefitDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).substring(0, 10);
  return date.toLocaleDateString("ko-KR");
};

const formatBenefitPeriod = (benefit, detail) => {
  const apiDeadline = detail?.applicationDeadline || benefit.applicationDeadline;
  if (apiDeadline) return apiDeadline;

  const start = formatBenefitDate(benefit.startAt);
  const end = formatBenefitDate(benefit.endAt);
  if (start && end) return `${start} ~ ${end}`;
  if (start) return `${start}부터`;
  if (end) return `${end}까지`;
  return "신청 기간 정보 없음";
};

// 사업장 추천 조회
const fetchRecommendedBenefits = async () => {
    if (!businessId) {
    setBenefits([]);
    setCurrentRegion("");
    setError("로그인한 사업장 정보를 확인할 수 없습니다.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    const data = await apiClient.get(
      "/government-benefits/recommend",
      {
        params: { businessId : Number(businessId)},
      }
    );

    applyBenefits(data);
    setIsCustomRegion(false);
    setSelectedSido("");
    setSelectedSigungu("");
  } catch (err) {
  let serverMessage = "";

  try {
    serverMessage = await err.response?.text();
  } catch (parseError) {
    console.error("에러 응답 읽기 실패:", parseError);
  }

  console.error("사업장 지역 혜택 조회 실패:", {
    status: err.response?.status,
    statusText: err.response?.statusText,
    serverMessage,
    error: err,
  });

  setBenefits([]);
  setCurrentRegion("");
  setError(
    serverMessage ||
      "사업장 지역의 정부지원 혜택을 불러오지 못했습니다."
  );
} finally {
    setLoading(false);
  }
};

// 사용자 선택 지역 조회
const fetchBenefitsByRegion = async () => {
  if (!selectedSido) {
    setError("시·도를 선택해주세요.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    const data = await apiClient.get(
      "/government-benefits/region",
      {
        params: {
          sido: selectedSido,
          ...(selectedSigungu ? { sigungu: selectedSigungu } : {}),
        },
      }
    );

    applyBenefits(data);
    setCurrentRegion([selectedSido, selectedSigungu].filter(Boolean).join(" "));
    setIsCustomRegion(true);
  } catch (err) {
    console.error("선택 지역 혜택 조회 실패:", err);
    setBenefits([]);
    setError("선택한 지역의 정부지원 혜택을 불러오지 못했습니다.");
  } finally {
    setLoading(false);
  }
};

// 초기 조회
  useEffect(() => {
  if (!isBenefit || !canViewBenefits) {
    return;
  }

  const timer = window.setTimeout(fetchRecommendedBenefits, 0);
  return () => window.clearTimeout(timer);
}, [isBenefit, canViewBenefits, businessId]);

  useEffect(() => {
    if (isBenefit) return undefined;
    let ignore = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      apiClient.get("/notices")
      .then((items) => {
        if (ignore) return;
        setNotices(Array.isArray(items) ? items : []);
        setNoticePage(1);
      })
      .catch((requestError) => {
        if (ignore) return;
        console.error("공지사항 조회 실패", requestError);
        setNotices([]);
        setError("공지사항을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    }, 0);
    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [isBenefit]);

  return (
    <>
      <div className="support-page public-board-page">
        <PublicHeader activePage={isBenefit ? "benefits" : "notices"} />

        <main className="support-main public-board-main">
          <section className="support-hero public-board-hero">
            <span>{isBenefit ? "정부 지원 혜택" : "공지사항"}</span>
            <h1>
              {isBenefit
                ? "소상공인에게 필요한 지원 정보를 확인하세요."
                : "re:store 운영 소식을 확인하세요."}
            </h1>
            <p>
              {isBenefit
                ? "사업장 지역 기준으로 받을 수 있는 정부지원 혜택을 확인할 수 있습니다."
                : "서비스 운영 안내, 업데이트, 커뮤니티 정책을 따로 모아 제공합니다."}
            </p>
          </section>

          {isBenefit && !canViewBenefits ? (
            <section className="support-card public-board-card benefit-login-required-card">
              <div className="support-card-title">
                <div className="benefit-region-summary">
                      <div>
                        <small>현재 조회 지역</small>
                        <strong>{currentRegion || "사업장 주소 확인 중"}</strong>
                      </div>

                      {isCustomRegion && (
                        <button
                          type="button"
                          className="benefit-my-region-btn"
                          onClick={fetchRecommendedBenefits}
                          disabled={loading}
                        >
                          내 사업장 지역으로 돌아가기
                        </button>
                      )}
                    </div>

                    <div className="benefit-filter-panel">
                      <div className="benefit-filter-field">
                        <label>시·도</label>

                        <select
                          value={selectedSido}
                          onChange={(event) => {
                            setSelectedSido(event.target.value);
                            setSelectedSigungu("");
                          }}
                          disabled={loading}
                        >
                          <option value="">시·도 선택</option>

                          {SIDO_OPTIONS.map((sido) => (
                            <option key={sido} value={sido}>
                              {sido}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="benefit-filter-field">
                        <label>시·군·구</label>

                        <select
                          value={selectedSigungu}
                          onChange={(event) =>
                            setSelectedSigungu(event.target.value)
                          }
                          disabled={!selectedSido || loading}
                        >
                          <option value="">전체 시·군·구 (선택)</option>

                          {(REGION_OPTIONS[selectedSido] || []).map((sigungu) => (
                            <option key={sigungu} value={sigungu}>
                              {sigungu}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        className="benefit-search-btn"
                        onClick={fetchBenefitsByRegion}
                        disabled={
                          !selectedSido || loading
                        }
                      >
                        {loading ? "조회 중" : "지역 조회"}
                      </button>
                    </div>

                <div>
                  <small>회원 전용</small>
                  <h2>정부 지원 혜택은 로그인 후 확인할 수 있습니다.</h2>
                </div>
                <span>사장님 전용</span>
              </div>

              <p className="muted">
                사업장 주소를 기준으로 맞춤형 정부지원 혜택을 보여주기 때문에
                로그인 후 이용할 수 있습니다.
              </p>

              <div className="public-board-action-row">
                <button
                  className="support-modal-confirm"
                  onClick={() => {
                    window.location.href = "/login";
                  }}
                >
                  로그인하기
                </button>
                <button
                  onClick={() => {
                    window.location.href = "/signup";
                  }}
                >
                  회원가입
                </button>
              </div>
            </section>
          ) : isBenefit ? (
            <section className="support-card benefit-board public-board-card">
              <div className="support-card-title">
                <div>
                  <small>
                    {isCustomRegion ? "선택 지역 지원 정보" : "내 사업장 맞춤 정보"}
                  </small>

                  <h2>
                    {currentRegion
                      ? `${currentRegion} 정부 지원 혜택`
                      : "정부 지원 혜택"}
                  </h2>
                </div>

                <span>{benefits.length}건</span>
              </div>

              <div className="benefit-filter-panel">
                <div className="benefit-filter-field">
                  <label>시·도</label>
                  <select
                    value={selectedSido}
                    onChange={(event) => {
                      setSelectedSido(event.target.value);
                      setSelectedSigungu("");
                    }}
                    disabled={loading}
                  >
                    <option value="">시·도 선택</option>
                    {SIDO_OPTIONS.map((sido) => (
                      <option key={sido} value={sido}>{sido}</option>
                    ))}
                  </select>
                </div>

                <div className="benefit-filter-field">
                  <label>시·군·구</label>
                  {(REGION_OPTIONS[selectedSido] || []).length > 0 ? (
                    <select
                      value={selectedSigungu}
                      onChange={(event) => setSelectedSigungu(event.target.value)}
                      disabled={!selectedSido || loading}
                    >
                      <option value="">전체 시·군·구 (선택)</option>
                      {(REGION_OPTIONS[selectedSido] || []).map((sigungu) => (
                        <option key={sigungu} value={sigungu}>{sigungu}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={selectedSigungu}
                      onChange={(event) => setSelectedSigungu(event.target.value)}
                      disabled={!selectedSido || loading}
                      placeholder="시·군·구 입력 (선택)"
                    />
                  )}
                </div>

                <div className="benefit-filter-actions">
                  <button
                    type="button"
                    className="benefit-search-btn"
                    onClick={fetchBenefitsByRegion}
                  disabled={!selectedSido || loading}
                  >
                    {loading ? "조회 중" : "지역 조회"}
                  </button>
                  {isCustomRegion && (
                    <button
                      type="button"
                      className="benefit-my-region-btn"
                      onClick={fetchRecommendedBenefits}
                      disabled={loading}
                    >
                      내 사업장 지역
                    </button>
                  )}
                </div>
              </div>

              <div className="benefit-keyword-search">
                <label htmlFor="benefit-keyword">제목·내용 검색</label>
                <div>
                  <input
                    id="benefit-keyword"
                    type="search"
                    value={benefitSearchQuery}
                    onChange={(event) => {
                      setBenefitSearchQuery(event.target.value);
                      setBenefitPage(1);
                    }}
                    placeholder="혜택 제목이나 지원 내용을 입력하세요"
                    disabled={loading}
                  />
                  {benefitSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setBenefitSearchQuery("");
                        setBenefitPage(1);
                      }}
                    >
                      초기화
                    </button>
                  )}
                </div>
              </div>

              {loading && <p className="muted">정부지원 혜택을 불러오는 중입니다.</p>}
              {error && <p className="muted">{error}</p>}

              {!loading && !error && benefits.length === 0 && (
                  <div className="benefit-empty-state">
                    <b>
                      {currentRegion || "선택 지역"}에 표시할 지원 혜택이 없습니다.
                    </b>

                    <p className="muted">
                      다른 지역을 선택하거나 잠시 후 다시 조회해주세요.
                    </p>
                  </div>
                )}

              {!loading && benefits.length > 0 && (
                <div className="benefit-list-toolbar">
                  <div className="benefit-deadline-filter" role="group" aria-label="신청 기간 필터">
                    {[
                      ["ALL", "전체"],
                      ["LIMITED", "기간 제한"],
                      ["ALWAYS", "상시신청"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={deadlineFilter === value ? "is-active" : ""}
                        onClick={() => {
                          setDeadlineFilter(value);
                          setBenefitPage(1);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <span>{filteredBenefits.length}건 · 마감 임박순</span>
                </div>
              )}

              <div className="benefit-support-list public-board-list-accordion">
                {pagedBenefits.map((benefit) => {
                  const benefitKey = benefit.serviceId || benefit.id;
                  const isOpen = expandedId === benefitKey;
                  const detail = benefitDetails[benefitKey];

                  return (
                    <div
                      key={benefitKey}
                      className={`accordion-item ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        className="accordion-trigger"
                        onClick={() => handleBenefitToggle(benefit)}
                      >
                        <div className="accordion-title-block">
                          <b>{benefit.title || "제목 없음"}</b>

                          <div className="benefit-title-meta">
                            <span className="benefit-region-badge">
                              {benefit.region || "지역 정보 없음"}
                            </span>
                            <span className="benefit-period">
                              {formatBenefitPeriod(benefit, detail)}
                            </span>
                            <em className="accordion-arrow">
                              {isOpen ? "접기 ∧" : "상세 보기 ∨"}
                            </em>
                          </div>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="accordion-content benefit-content-layout">
                          {detailLoadingId === benefitKey && (
                            <p className="muted">상세정보와 지원조건을 불러오는 중입니다.</p>
                          )}
                          {detail?.detailError && <p className="muted">{detail.detailError}</p>}
                          <p className="benefit-summary-text">
                            {detail?.content || benefit.content || "지원 내용이 없습니다."}
                          </p>

                          {detail?.target && <section className="benefit-detail-section">
                            <b>지원 대상</b><p>{detail.target}</p>
                          </section>}
                          {detail?.selectionCriteria && <section className="benefit-detail-section">
                            <b>선정 기준 및 지원 조건</b><p>{detail.selectionCriteria}</p>
                          </section>}
                          {detail?.supportConditions && Object.keys(detail.supportConditions).length > 0 && (
                            <section className="benefit-detail-section">
                              <b>구조화된 지원 조건</b>
                              <ul>
                                {Object.entries(detail.supportConditions).map(([label, value]) => (
                                  <li key={label}>{label}: {value === "Y" ? "해당" : value}</li>
                                ))}
                              </ul>
                            </section>
                          )}
                          {detail?.applicationMethod && <section className="benefit-detail-section">
                            <b>신청 방법</b><p>{detail.applicationMethod}</p>
                          </section>}
                          {detail?.requiredDocuments && <section className="benefit-detail-section">
                            <b>구비 서류</b><p>{detail.requiredDocuments}</p>
                          </section>}
                          {detail?.contact && <section className="benefit-detail-section">
                            <b>문의처</b><p>{detail.contact}</p>
                          </section>}

                          {benefit.url && <div className="benefit-action-area">
                            <button
                              className="benefit-link-btn"
                              onClick={() =>
                                window.open(
                                  benefit.url,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                            >
                              공고 링크 열기
                            </button>
                          </div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!loading && benefits.length > 0 && filteredBenefits.length === 0 && (
                <p className="muted benefit-filter-empty">
                  {benefitSearchQuery.trim()
                    ? "검색 조건에 맞는 정부 지원 혜택이 없습니다."
                    : "선택한 신청 기간 유형의 혜택이 없습니다."}
                </p>
              )}

              {!loading && filteredBenefits.length > 0 && totalBenefitPages > 1 && (
                <nav className="benefit-pagination" aria-label="혜택 목록 페이지">
                  <button
                    type="button"
                    onClick={() => setBenefitPage((page) => Math.max(1, page - 1))}
                    disabled={benefitPage === 1}
                  >
                    이전
                  </button>
                  <span>{benefitPage} / {totalBenefitPages}</span>
                  <button
                    type="button"
                    onClick={() => setBenefitPage((page) => Math.min(totalBenefitPages, page + 1))}
                    disabled={benefitPage === totalBenefitPages}
                  >
                    다음
                  </button>
                </nav>
              )}
            </section>
          ) : (
            <section className="support-card notice-board public-board-card">
              <div className="support-card-title">
                <div>
                  <small>운영 소식</small>
                  <h2>공지사항</h2>
                </div>
                <span>{notices.length}건</span>
              </div>
              {loading && <p className="muted">공지사항을 불러오는 중입니다.</p>}
              {error && <p className="muted">{error}</p>}
              {!loading && !error && notices.length === 0 && (
                <p className="muted">등록된 공지사항이 없습니다.</p>
              )}
              <div className="public-board-list-accordion">
                {pagedNotices.map((notice) => {
                  const isOpen = expandedId === `notice-${notice.id}`;
                  return (
                    <div
                      key={notice.id}
                      className={`accordion-item ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        className="accordion-trigger"
                        onClick={() => handleToggle(`notice-${notice.id}`)}
                      >
                        {notice.pinned && <span className="benefit-status">중요</span>}
                        <div className="accordion-title-block">
                          <b>{notice.title}</b>
                          <small>{formatNoticeDate(notice.createdAt)}</small>
                        </div>
                        <em className="accordion-arrow">{isOpen ? "접기 ∧" : "상세 보기 ∨"}</em>
                      </button>
                      {isOpen && (
                        <div className="accordion-content">
                          <p className="benefit-summary-text">{notice.content}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!loading && !error && totalNoticePages > 1 && (
                <nav className="notice-pagination" aria-label="공지사항 목록 페이지">
                  <button
                    type="button"
                    onClick={() => setNoticePage((page) => Math.max(1, page - 1))}
                    disabled={noticePage === 1}
                    aria-label="이전 페이지"
                  >
                    이전
                  </button>
                  {Array.from({ length: totalNoticePages }, (_, index) => index + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={noticePage === page ? "is-active" : ""}
                      onClick={() => setNoticePage(page)}
                      aria-current={noticePage === page ? "page" : undefined}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setNoticePage((page) => Math.min(totalNoticePages, page + 1))}
                    disabled={noticePage === totalNoticePages}
                    aria-label="다음 페이지"
                  >
                    다음
                  </button>
                </nav>
              )}
            </section>
          )}
        </main>
      </div>

      <style>{`
        .public-board-list-accordion {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .benefit-list-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin: 4px 0 14px;
        }

        .benefit-keyword-search {
          display: grid;
          gap: 8px;
          margin: -6px 0 22px;
        }

        .benefit-keyword-search > label {
          color: #526057;
          font-size: 13px;
          font-weight: 800;
        }

        .benefit-keyword-search > div {
          display: flex;
          gap: 8px;
        }

        .benefit-keyword-search input {
          box-sizing: border-box;
          width: 100%;
          height: 46px;
          padding: 0 14px;
          border: 1px solid #d7ded9;
          border-radius: 10px;
          background: #fff;
        }

        .benefit-keyword-search button {
          min-width: 72px;
          border: 1px solid #d8d0c7;
          border-radius: 10px;
          background: #fff;
          color: #51483f;
          font-weight: 700;
          cursor: pointer;
        }

        .benefit-filter-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }

        .benefit-filter-actions .benefit-search-btn,
        .benefit-filter-actions .benefit-my-region-btn {
          height: 46px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 800;
          white-space: nowrap;
          cursor: pointer;
        }

        .benefit-filter-actions .benefit-search-btn {
          min-width: 112px;
        }

        .benefit-filter-actions .benefit-my-region-btn {
          min-width: 148px;
          padding: 0 18px;
          border: 1px solid #b9cbbf;
          background: #f3f8f4;
          color: #2e5a44;
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        .benefit-filter-actions .benefit-my-region-btn:hover:not(:disabled) {
          border-color: #779786;
          background: #e6f0e9;
        }

        .benefit-filter-actions .benefit-my-region-btn:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }

        .benefit-list-toolbar > span {
          color: #746b61;
          font-size: 14px;
          white-space: nowrap;
        }

        .benefit-deadline-filter {
          display: inline-flex;
          gap: 6px;
          padding: 4px;
          border-radius: 10px;
          background: #f3f0ec;
        }

        .benefit-deadline-filter button {
          padding: 7px 13px;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: #696158;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .benefit-deadline-filter button.is-active {
          background: #ffffff;
          color: #44372d;
          box-shadow: 0 1px 4px rgba(52, 43, 35, 0.12);
        }

        .benefit-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-top: 18px;
        }

        .benefit-pagination button {
          min-width: 72px;
          padding: 8px 14px;
          border: 1px solid #d8d0c7;
          border-radius: 8px;
          background: #fff;
          color: #51483f;
          cursor: pointer;
        }

        .benefit-pagination button:disabled {
          cursor: default;
          opacity: 0.4;
        }

        .benefit-pagination span {
          min-width: 64px;
          text-align: center;
          font-weight: 700;
        }

        .notice-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 20px;
        }

        .notice-pagination button {
          min-width: 38px;
          height: 38px;
          padding: 0 11px;
          border: 1px solid #d8d0c7;
          border-radius: 8px;
          background: #fff;
          color: #51483f;
          font-weight: 700;
          cursor: pointer;
        }

        .notice-pagination button.is-active {
          border-color: #2e5a44;
          background: #2e5a44;
          color: #fff;
        }

        .notice-pagination button:disabled {
          cursor: default;
          opacity: 0.4;
        }

        .benefit-filter-empty {
          padding: 24px 0;
          text-align: center;
        }

        .accordion-item {
          border: 1px solid #e5e5e0;
          border-radius: 8px;
          background-color: #ffffff;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        .benefit-detail-section {
          width: 100%;
          padding-top: 12px;
          border-top: 1px solid #eeeeea;
        }

        .benefit-detail-section p,
        .benefit-summary-text {
          white-space: pre-line;
        }

        .benefit-period {
          display: inline-flex;
          align-items: center;
          min-height: 32px;
          padding: 6px 12px;
          border: 1px solid #c9ddd1;
          border-radius: 999px;
          background: #edf7f0;
          color: #315b40;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.2;
        }

        .benefit-title-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px 16px;
          margin-top: 8px;
          width: 100%;
        }

        .benefit-region-badge {
          display: inline-flex;
          align-items: center;
          min-height: 32px;
          padding: 6px 12px;
          border-radius: 999px;
          background: #ede5dc;
          color: #5b4635;
          font-size: 15px;
          font-weight: 700;
          line-height: 1.2;
        }

        .accordion-trigger {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 20px 22px;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
          gap: 20px;
        }

        .benefit-board .accordion-trigger {
          display: block;
        }

        .accordion-title-block {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .accordion-title-block b {
          font-size: 18px;
          line-height: 1.45;
          color: #2b2621;
        }

        .accordion-title-block small {
          color: #7a7267;
        }

        .benefit-status {
          background-color: #8c7662;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
        }

        .accordion-arrow {
          margin-left: auto;
          font-style: normal;
          font-size: 14px;
          color: #a8a096;
          white-space: nowrap;
        }

        @media (max-width: 640px) {
          .benefit-filter-actions {
            width: 100%;
          }

          .benefit-filter-actions .benefit-search-btn,
          .benefit-filter-actions .benefit-my-region-btn {
            flex: 1;
            min-width: 0;
          }

          .benefit-list-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .benefit-deadline-filter {
            width: 100%;
          }

          .benefit-deadline-filter button {
            flex: 1;
          }

          .accordion-trigger {
            align-items: flex-start;
            padding: 18px;
            gap: 12px;
          }

          .benefit-board .accordion-trigger {
            display: block;
          }

          .benefit-title-meta {
            gap: 8px;
          }

          .accordion-arrow {
            padding-top: 0;
          }
        }

        .accordion-content {
          padding: 16px;
          background-color: #fcfbfa;
          border-top: 1px solid #f2eee9;
          font-size: 15px;
          line-height: 1.6;
          color: #443e38;
        }

        .benefit-content-layout {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .benefit-summary-text {
          margin: 0;
          flex: 1;
          white-space: pre-wrap;
        }

        .benefit-action-area {
          display: flex;
          justify-content: flex-end;
          width: 100% !important;
        }

        .benefit-link-btn {
          background-color: #8c7662 !important;
          color: #ffffff;
          border: none;
          border-radius: 4px;
          padding: 6px 14px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          width: auto !important;
          max-width: max-content !important;
          display: inline-block !important;
        }

        .benefit-link-btn:hover {
          background-color: #736050 !important;
        }
      `}</style>
    </>
  );
}
