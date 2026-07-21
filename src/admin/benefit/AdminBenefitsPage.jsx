import { useState } from "react";
import DateField from "../../atoms/DateField";
import { Panel, PageTitle } from "../common/AdminPageComponents";

const styles = {
  tabContainer: {
    display: "flex",
    gap: "4px",
    marginBottom: "24px",
    borderBottom: "2px solid #e2e8f0",
    paddingBottom: "0px",
  },
  tabButton: {
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    border: "none",
    background: "none",
    color: "#64748b",
    cursor: "pointer",
    borderBottom: "3px solid transparent",
    transition: "all 0.2s",
    marginBottom: "-2px",
  },
  activeTab: {
    color: "#2e7d32",
    fontWeight: "700",
    borderBottom: "3px solid #2e7d32",
  },
  noticeCard: {
    padding: "20px",
    borderBottom: "1px solid #94a3b8",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    position: "relative",
  },
  // 상태별 아이콘/태그 스타일 정의 (가시성 확보)
  tagActive: {
    display: "inline-block",
    padding: "4px 10px",
    backgroundColor: "#e8f5e9",
    color: "#2e7d32",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "8px",
    width: "fit-content",
    border: "1px solid #c8e6c9",
  },
  tagPending: {
    display: "inline-block",
    padding: "4px 10px",
    backgroundColor: "#e3f2fd",
    color: "#1565c0",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "8px",
    width: "fit-content",
    border: "1px solid #bbdefb",
  },
  tagClosed: {
    display: "inline-block",
    padding: "4px 10px",
    backgroundColor: "#f5f5f5",
    color: "#616161",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "8px",
    width: "fit-content",
    border: "1px solid #e0e0e0",
  },
  noticeMeta: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#64748b",
    fontSize: "13px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "600",
    color: "#1e293b",
    cursor: "pointer",
  },
  cardContent: {
    margin: 0,
    fontSize: "14px",
    color: "#475569",
    lineHeight: "1.6",
    whiteSpace: "pre-wrap",
  },
  cardActions: {
    display: "flex",
    gap: "8px",
    alignSelf: "flex-end",
    marginTop: "8px",
  },
  actionTextBtn: {
    background: "none",
    border: "none",
    fontSize: "13px",
    color: "#2e7d32",
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: "4px",
    fontWeight: "600",
  },
  deleteTextBtn: {
    background: "none",
    border: "none",
    fontSize: "13px",
    color: "#ef4444",
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: "4px",
    fontWeight: "600",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  modalContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    width: "100%",
    maxWidth: "800px",
    minHeight: "550px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
  },
  modalHeader: {
    padding: "20px 24px",
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalBody: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    overflowY: "auto",
    maxHeight: "calc(100vh - 240px)",
  },
  modalFooter: {
    padding: "16px 24px",
    borderTop: "1px solid #e2e8f0",
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    textAlign: "left",
  },
  label: { fontSize: "14px", fontWeight: "600", color: "#334155" },
  input: {
    padding: "12px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    fontSize: "14px",
    outline: "none",
  },
  textarea: {
    padding: "14px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    fontSize: "14px",
    height: "240px",
    resize: "vertical",
    outline: "none",
    fontFamily: "inherit",
    lineHeight: "1.6",
  },
};

// 대한민국 행정구역 데이터 정의 (시/도 및 시/군/구 매핑)
const REGION_DATA = {
  전국: ["전체"],
  서울특별시: [
    "전체",
    "강남구",
    "강동구",
    "강북구",
    "강서구",
    "관악구",
    "광진구",
    "구로구",
    "금천구",
    "노원구",
    "도봉구",
    "동대문구",
    "동작구",
    "마포구",
    "서대문구",
    "서초구",
    "성동구",
    "성북구",
    "송파구",
    "양천구",
    "영등포구",
    "용산구",
    "은평구",
    "종로구",
    "중구",
    "중랑구",
  ],
  경기도: [
    "전체",
    "수원시",
    "고양시",
    "용인시",
    "성남시",
    "부천시",
    "화성시",
    "안산시",
    "남양주시",
    "안양시",
    "평택시",
    "시흥시",
    "파주시",
    "의정부시",
    "김포시",
    "광주시",
    "광명시",
    "군포시",
    "하남시",
    "오산시",
    "양주시",
    "이천시",
    "구리시",
    "안성시",
    "포천시",
    "의왕시",
    "양평군",
    "여주시",
    "동두천시",
    "가평군",
    "연천군",
  ],
  부산광역시: [
    "전체",
    "중구",
    "서구",
    "동구",
    "영도구",
    "부산진구",
    "동래구",
    "남구",
    "북구",
    "해운대구",
    "사하구",
    "금정구",
    "강서구",
    "연제구",
    "수영구",
    "사상구",
    "기장군",
  ],
  대구광역시: [
    "전체",
    "중구",
    "동구",
    "서구",
    "남구",
    "북구",
    "수성구",
    "달서구",
    "달성군",
    "군위군",
  ],
  인천광역시: [
    "전체",
    "중구",
    "동구",
    "미추홀구",
    "연수구",
    "남동구",
    "부평구",
    "계양구",
    "서구",
    "강화군",
    "옹진군",
  ],
  광주광역시: ["전체", "동구", "서구", "남구", "북구", "광산구"],
  대전광역시: ["전체", "동구", "중구", "서구", "유성구", "대덕구"],
  울산광역시: ["전체", "중구", "남구", "동구", "북구", "울주군"],
  세종특별자치시: ["전체"],
  강원특별자치도: [
    "전체",
    "춘천시",
    "원주시",
    "강릉시",
    "동해시",
    "태백시",
    "속초시",
    "삼척시",
    "홍천군",
    "횡성군",
    "영월군",
    "평창군",
    "정선군",
    "철원군",
    "화천군",
    "양구군",
    "인제군",
    "고성군",
    "양양군",
  ],
  충청북도: ["전체"],
  충청남도: ["전체"],
  전북특별자치도: ["전체"],
  전라남도: ["전체"],
  경상북도: ["전체"],
  경상남도: ["전체"],
  제주특별자치도: ["전체"],
};

// 업종 카테고리 정의
const CATEGORY_OPTIONS = [
  "전 업종",
  "소상공인",
  "중소기업",
  "제조업",
  "IT/정보통신",
  "서비스업",
  "음식점업",
  "청년창업",
  "전통시장",
];

export default function AdminBenefitsPage(props) {
  const ctx = props.ctx || {};
  const page = ctx.page || props.page;
  const Screen = ctx.Screen;

  const benefits = props.benefits || ctx.benefits || [];
  const saveBenefit = props.saveBenefit || ctx.saveBenefit;
  const deleteBenefit = props.deleteBenefit || ctx.deleteBenefit;

  const [activeTab, setActiveTab] = useState("전체");
  const [contentModal, setContentModal] = useState(null);

  if (page !== "admin-benefits" && page !== "benefits") return null;

  // 🛠️ 3. 탭 필터링 완전 해결: 데이터 상태 기반 필터링 적용
  // 기존 DB 데이터에 '접수중'이 섞여있을 수 있으므로 하위 호환 처리도 포함
  const normalizeStatus = (status) => {
    const normalized = String(status || "").trim();
    if (
      normalized === "접수중" ||
      normalized === "접수 중" ||
      normalized === "진행 중"
    )
      return "진행중";
    if (normalized === "마감임박" || normalized === "마감 임박") return "마감";
    return normalized;
  };

  const filteredBenefits = benefits.filter((b) => {
    const currentStatus = normalizeStatus(b.status);
    return activeTab === "전체" || currentStatus === activeTab;
  });

  const handleSave = (form) => {
    if (saveBenefit) {
      saveBenefit(form);
    } else {
      const setBenefits = props.setBenefits || ctx.setBenefits;
      if (form.id) {
        setBenefits?.((prev) =>
          prev.map((item) => (item.id === form.id ? form : item)),
        );
      } else {
        setBenefits?.((prev) => [
          { ...form, id: `BEN-${Date.now()}` },
          ...prev,
        ]);
      }
    }
    setContentModal(null);
  };

  const handleDelete = (id) => {
    if (deleteBenefit) {
      deleteBenefit(id);
    } else {
      const setBenefits = props.setBenefits || ctx.setBenefits;
      if (window.confirm("선택한 정부 지원 혜택 정보를 삭제하시겠습니까?")) {
        setBenefits?.((prev) => prev.filter((item) => item.id !== id));
      }
    }
  };

  // 개별 카드 내 태그 스타일 분기 헬퍼 함수
  const getTagStyleAndLabel = (rawStatus) => {
    const status = normalizeStatus(rawStatus);
    if (status === "진행중")
      return { style: styles.tagActive, label: "🟢 진행중" };
    if (status === "예정")
      return { style: styles.tagPending, label: "🔵 예정" };
    return { style: styles.tagClosed, label: "⚪ 마감" };
  };

  const renderContent = () => (
    <>
      <div style={styles.tabContainer}>
        {["전체", "진행중", "예정", "마감"].map((status) => {
          const count =
            status === "전체"
              ? benefits.length
              : benefits.filter((b) => normalizeStatus(b.status) === status)
                  .length;

          return (
            <button
              key={status}
              style={{
                ...styles.tabButton,
                ...(activeTab === status ? styles.activeTab : {}),
              }}
              onClick={() => setActiveTab(status)}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      <Panel
        title={`정부 지원 혜택 목록 (${filteredBenefits.length}건)`}
        action={
          <button
            className="admin-primary"
            style={{
              padding: "8px 16px",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              backgroundColor: "#2e7d32",
              color: "#fff",
              border: "none",
            }}
            onClick={() => setContentModal({ item: null })}
          >
            혜택 신규 등록
          </button>
        }
      >
        <div className="admin-content-list">
          {filteredBenefits.length === 0 ? (
            <div
              style={{ padding: "40px", textAlign: "center", color: "#64748b" }}
            >
              등록된 지원 혜택 정보가 없습니다.
            </div>
          ) : (
            filteredBenefits.map((benefit) => {
              const tagConfig = getTagStyleAndLabel(benefit.status);
              return (
                <div
                  key={benefit.id}
                  style={styles.noticeCard}
                  className="notice-card"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* 🛠️ 2. 리스트 화면의 상태 아이콘 다변화 적용 */}
                    <span style={tagConfig.style}>{tagConfig.label}</span>
                    <div style={styles.noticeMeta} className="notice-meta">
                      <span>
                        ID: <strong>{benefit.id}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        지역: <strong>{benefit.region || "전국"}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        대상: <strong>{benefit.category || "전 업종"}</strong>
                      </span>
                    </div>
                  </div>

                  <h4
                    style={styles.cardTitle}
                    onClick={() => setContentModal({ item: benefit })}
                  >
                    {benefit.title}
                  </h4>

                  <div
                    style={{
                      fontSize: "13px",
                      color: "#64748b",
                      margin: "-2px 0 4px 0",
                    }}
                  >
                    🗓️ <strong>신청 기간:</strong>{" "}
                    {benefit.period || "상시 접수"}
                  </div>

                  <p style={styles.cardContent}>{benefit.summary}</p>

                  <div style={styles.cardActions}>
                    <button
                      style={styles.actionTextBtn}
                      onClick={() => setContentModal({ item: benefit })}
                    >
                      수정
                    </button>
                    <button
                      style={styles.deleteTextBtn}
                      onClick={() => handleDelete(benefit.id)}
                    >
                      삭제
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Panel>
    </>
  );

  return (
    <>
      {Screen ? (
        <Screen
          title="정부 지원 혜택 관리"
          subtitle="지원 혜택 정보를 등록하고 노출 상태를 관리합니다."
        >
          {renderContent()}
        </Screen>
      ) : (
        <div style={{ textAlign: "left" }}>
          <PageTitle
            title="정부 지원 혜택 관리"
            subtitle="지원 혜택 정보를 등록하고 노출 상태를 관리합니다."
          />
          {renderContent()}
        </div>
      )}

      {contentModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContainer}>
            <div style={styles.modalHeader}>
              <h2 style={{ margin: 0, fontSize: "18px", color: "#1e293b" }}>
                {contentModal.item
                  ? "정부 지원 혜택 정보 수정"
                  : "새 정부 지원 혜택 등록"}
              </h2>
              <button
                onClick={() => setContentModal(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  color: "#94a3b8",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <LocalBenefitFormBody
              item={contentModal.item}
              onClose={() => setContentModal(null)}
              onSave={handleSave}
              normalizeStatus={normalizeStatus}
            />
          </div>
        </div>
      )}
    </>
  );
}

function LocalBenefitFormBody({ item, onClose, onSave, normalizeStatus }) {
  const periodParts = item?.period?.includes("~")
    ? item.period.split("~").map((p) => p.trim().replace(/\./g, "-"))
    : [];
  const regionParts = item?.region ? item.region.split(" ") : [];
  const initialSido = REGION_DATA[regionParts[0]] ? regionParts[0] : "전국";

  const [title, setTitle] = useState(item?.title || "");
  const [summary, setSummary] = useState(item?.summary || "");
  const [category, setCategory] = useState(item?.category || "전 업종");
  const [url, setUrl] = useState(item?.url || "");

  // 🛠️ 1. '접수중' / '마감임박' 텍스트를 기획 사양('진행중', '마감')에 맞춰 정규화 바인딩
  const [status, setStatus] = useState(
    normalizeStatus(item?.status || "진행중"),
  );

  const [startDate, setStartDate] = useState(periodParts[0] || "");
  const [endDate, setEndDate] = useState(periodParts[1] || "");
  const [sido, setSido] = useState(initialSido);
  const [sigungu, setSigungu] = useState(
    initialSido === "전국" ? "전체" : regionParts[1] || "전체",
  );

  const handleSidoChange = (e) => {
    const selectedSido = e.target.value;
    setSido(selectedSido);
    setSigungu("전체");
  };

  const handleSubmit = () => {
    if (!title.trim() || !summary.trim())
      return alert("혜택 사업명과 상세 요약 내용을 입력해주세요.");

    const formattedStart = startDate ? startDate.replace(/-/g, ".") : "";
    const formattedEnd = endDate ? endDate.replace(/-/g, ".") : "";
    const period =
      formattedStart && formattedEnd
        ? `${formattedStart} ~ ${formattedEnd}`
        : "상시 접수";
    const region =
      sido === "전국"
        ? "전국"
        : sigungu === "전체"
          ? sido
          : `${sido} ${sigungu}`;

    onSave({
      id: item?.id,
      title,
      summary,
      category,
      region,
      period,
      status,
      url,
    });
  };

  return (
    <>
      <div style={styles.modalBody}>
        <div style={{ display: "flex", gap: "16px" }}>
          {/* 🛠️ 1. 셀렉트 박스 노출 옵션 변경 */}
          <div style={{ ...styles.formGroup, flex: 1 }}>
            <label style={styles.label}>노출 상태 관리</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ ...styles.input, backgroundColor: "#fff" }}
            >
              <option value="진행중">진행중</option>
              <option value="예정">예정</option>
              <option value="마감">마감</option>
            </select>
          </div>

          <div style={{ ...styles.formGroup, flex: 2 }}>
            <label style={styles.label}>공고 신청 기간 (시작일 ~ 종료일)</label>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ flex: 1 }}>
                <DateField
                  value={startDate}
                  onChange={setStartDate}
                  max={endDate || undefined}
                  ariaLabel="공고 신청 시작일"
                />
              </div>
              <span style={{ color: "#64748b", fontWeight: "600" }}>~</span>
              <div style={{ flex: 1 }}>
                <DateField
                  value={endDate}
                  onChange={setEndDate}
                  min={startDate || undefined}
                  ariaLabel="공고 신청 종료일"
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          <div style={{ ...styles.formGroup, flex: 1 }}>
            <label style={styles.label}>지원 대상 업종 분류</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ ...styles.input, backgroundColor: "#fff" }}
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div style={{ ...styles.formGroup, flex: 2 }}>
            <label style={styles.label}>수혜 대상 지역 범위</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <select
                value={sido}
                onChange={handleSidoChange}
                style={{ ...styles.input, flex: 1, backgroundColor: "#fff" }}
              >
                {Object.keys(REGION_DATA).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                list="benefit-sigungu-options"
                value={sigungu === "전체" ? "" : sigungu}
                onChange={(e) => setSigungu(e.target.value || "전체")}
                disabled={sido === "전국"}
                placeholder="전체 지역 또는 시·군·구 입력"
                style={{
                  ...styles.input,
                  flex: 1,
                  backgroundColor: sido === "전국" ? "#f1f5f9" : "#fff",
                }}
              />
              <datalist id="benefit-sigungu-options">
                {(REGION_DATA[sido] || [])
                  .filter((name) => name !== "전체")
                  .map((name) => (
                    <option key={name} value={name} />
                  ))}
              </datalist>
            </div>
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>정부 지원 혜택 사업 공고명</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="핵심 공고 사업명을 입력하세요"
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>관련 공고 URL (선택)</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>세부 자격 요건 및 지원 혜택 요약</label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="지원 금액, 한도 및 상세 신청 제한 조건을 여유롭게 채워주세요."
            style={styles.textarea}
          />
        </div>
      </div>

      <div style={styles.modalFooter}>
        <button
          onClick={onClose}
          style={{
            padding: "10px 18px",
            border: "1px solid #cbd5e1",
            background: "#fff",
            borderRadius: "6px",
            cursor: "pointer",
            color: "#475569",
          }}
        >
          취소
        </button>
        <button
          onClick={handleSubmit}
          style={{
            padding: "10px 20px",
            border: "none",
            background: "#2e7d32",
            color: "#fff",
            borderRadius: "6px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          저장하기
        </button>
      </div>
    </>
  );
}
