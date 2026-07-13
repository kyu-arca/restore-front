import { useCallback, useEffect, useState } from "react";
import PublicHeader from "../PublicHeader";
import "../../styles/landing/SupportPage.css";
import { useAuth } from "@/auth/auth-context";
import apiClient from "../../common/apiClient";

const SIDO_OPTIONS = [
  "서울",
  "부산",
  "대구",
  "인천",
  "광주",
  "대전",
  "울산",
  "세종",
  "경기",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
];

const REGION_OPTIONS = {
  서울: [
    "종로구",
    "중구",
    "용산구",
    "성동구",
    "광진구",
    "동대문구",
    "중랑구",
    "성북구",
    "강북구",
    "도봉구",
    "노원구",
    "은평구",
    "서대문구",
    "마포구",
    "양천구",
    "강서구",
    "구로구",
    "금천구",
    "영등포구",
    "동작구",
    "관악구",
    "서초구",
    "강남구",
    "송파구",
    "강동구",
  ],
  경기: [
    "수원시",
    "성남시",
    "고양시",
    "용인시",
    "부천시",
    "안산시",
    "안양시",
    "남양주시",
    "화성시",
    "평택시",
  ],
  전북: ["전주시", "군산시", "익산시", "정읍시", "남원시", "김제시", "완주군"],
  전남: ["목포시", "여수시", "순천시", "나주시", "광양시"],
};

export default function PublicBoardPage({ type = "notices" }) {
  const isBenefit = type === "benefits";

  const { hasRole, isAuthenticated: loggedIn } = useAuth();
  const canViewBenefits = !isBenefit || (loggedIn && hasRole("user"));

  const [benefits, setBenefits] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const [selectedSido, setSelectedSido] = useState("");
  const [selectedSigungu, setSelectedSigungu] = useState("");
  const [currentRegion, setCurrentRegion] = useState("");
  const [isCustomRegion, setIsCustomRegion] = useState(false);

  const businessId =
    localStorage.getItem("restore-business-id") ||
    localStorage.getItem("businessId");

  const handleToggle = (id) => {
    setExpandedId((prevId) => (prevId === id ? null : id));
  };

  const applyBenefits = useCallback((data) => {
    const result = Array.isArray(data) ? data : [];

    setBenefits(result);
    setExpandedId(null);

    if (result.length > 0) {
      setCurrentRegion(
        result[0].region ||
          [result[0].sido, result[0].sigungu].filter(Boolean).join(" "),
      );
    }
  }, []);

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

  // 사업장 추천 조회
  const fetchRecommendedBenefits = useCallback(async () => {
    if (!businessId) {
      setBenefits([]);
      setCurrentRegion("");
      setError("로그인한 사업장 정보를 확인할 수 없습니다.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiClient.get("/government-benefits/recommend", {
        params: { businessId: Number(businessId) },
      });

      applyBenefits(data);
      setIsCustomRegion(false);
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
        serverMessage || "사업장 지역의 정부지원 혜택을 불러오지 못했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }, [applyBenefits, businessId]);

  // 사용자 선택 지역 조회
  const fetchBenefitsByRegion = async () => {
    if (!selectedSido || !selectedSigungu) {
      setError("시·도와 시·군·구를 모두 선택해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiClient.get("/government-benefits/region", {
        params: {
          sido: selectedSido,
          sigungu: selectedSigungu,
        },
      });

      applyBenefits(data);
      setCurrentRegion(`${selectedSido} ${selectedSigungu}`);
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
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      fetchRecommendedBenefits();
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [canViewBenefits, fetchRecommendedBenefits, isBenefit]);

  useEffect(() => {
    if (isBenefit) return undefined;
    let ignore = false;
    const timerId = window.setTimeout(() => {
      setLoading(true);
      setError("");
      apiClient
        .get("/notices")
        .then((items) => {
          if (ignore) return;
          setNotices(Array.isArray(items) ? items : []);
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
      window.clearTimeout(timerId);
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
                      <option value="">시·군·구 선택</option>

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
                    disabled={!selectedSido || !selectedSigungu || loading}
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
                    {isCustomRegion
                      ? "선택 지역 지원 정보"
                      : "내 사업장 맞춤 정보"}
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
                      <option key={sido} value={sido}>
                        {sido}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="benefit-filter-field">
                  <label>시·군·구</label>
                  {(REGION_OPTIONS[selectedSido] || []).length > 0 ? (
                    <select
                      value={selectedSigungu}
                      onChange={(event) =>
                        setSelectedSigungu(event.target.value)
                      }
                      disabled={!selectedSido || loading}
                    >
                      <option value="">시·군·구 선택</option>
                      {(REGION_OPTIONS[selectedSido] || []).map((sigungu) => (
                        <option key={sigungu} value={sigungu}>
                          {sigungu}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={selectedSigungu}
                      onChange={(event) =>
                        setSelectedSigungu(event.target.value)
                      }
                      disabled={!selectedSido || loading}
                      placeholder="시·군·구 입력"
                    />
                  )}
                </div>

                <button
                  type="button"
                  className="benefit-search-btn"
                  onClick={fetchBenefitsByRegion}
                  disabled={!selectedSido || !selectedSigungu || loading}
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

              {loading && (
                <p className="muted">정부지원 혜택을 불러오는 중입니다.</p>
              )}
              {error && <p className="muted">{error}</p>}

              {!loading && !error && benefits.length === 0 && (
                <div className="benefit-empty-state">
                  <b>
                    {currentRegion || "선택 지역"}에 표시할 지원 혜택이
                    없습니다.
                  </b>

                  <p className="muted">
                    다른 지역을 선택하거나 잠시 후 다시 조회해주세요.
                  </p>
                </div>
              )}

              <div className="benefit-support-list public-board-list-accordion">
                {benefits.map((benefit) => {
                  const isOpen = expandedId === benefit.id;

                  return (
                    <div
                      key={benefit.id}
                      className={`accordion-item ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        className="accordion-trigger"
                        onClick={() => handleToggle(benefit.id)}
                      >
                        <span
                          className={`benefit-status status-${benefit.status?.toLowerCase()}`}
                        >
                          {getStatusLabel(benefit.status)}
                        </span>

                        <div className="accordion-title-block">
                          <b>{benefit.title || "제목 없음"}</b>

                          <div className="benefit-card-meta">
                            <span>{benefit.region || "지역 정보 없음"}</span>
                            <span>{benefit.target || "대상 정보 없음"}</span>
                            <span>
                              {benefit.source === "ADMIN"
                                ? "관리자 등록"
                                : "공공 API"}
                            </span>
                          </div>
                        </div>

                        <em className="accordion-arrow">
                          {isOpen ? "접기 ∧" : "상세 보기 ∨"}
                        </em>
                      </button>

                      {isOpen && (
                        <div className="accordion-content benefit-content-layout">
                          <p className="benefit-summary-text">
                            {benefit.content || "지원 내용이 없습니다."}
                          </p>

                          {benefit.url && (
                            <div className="benefit-action-area">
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
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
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
              {loading && (
                <p className="muted">공지사항을 불러오는 중입니다.</p>
              )}
              {error && <p className="muted">{error}</p>}
              {!loading && !error && notices.length === 0 && (
                <p className="muted">등록된 공지사항이 없습니다.</p>
              )}
              <div className="public-board-list-accordion">
                {notices.map((notice) => {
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
                        {notice.pinned && (
                          <span className="benefit-status">중요</span>
                        )}
                        <div className="accordion-title-block">
                          <b>{notice.title}</b>
                          <small>{formatNoticeDate(notice.createdAt)}</small>
                        </div>
                        <em className="accordion-arrow">
                          {isOpen ? "접기 ∧" : "상세 보기 ∨"}
                        </em>
                      </button>
                      {isOpen && (
                        <div className="accordion-content">
                          <p className="benefit-summary-text">
                            {notice.content}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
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

        .accordion-item {
          border: 1px solid #e5e5e0;
          border-radius: 8px;
          background-color: #ffffff;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        .accordion-trigger {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 16px;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
          gap: 16px;
        }

        .accordion-title-block {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .accordion-title-block b {
          font-size: 16px;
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
          font-style: normal;
          font-size: 14px;
          color: #a8a096;
          white-space: nowrap;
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
