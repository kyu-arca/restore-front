import { useState } from "react";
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
  pinnedTag: {
    display: "inline-block",
    padding: "3px 8px",
    backgroundColor: "#fef2f2",
    color: "#ef4444",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "8px",
  },
  normalTag: {
    display: "inline-block",
    padding: "3px 8px",
    backgroundColor: "#f1f5f9",
    color: "#64748b",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "500",
    marginBottom: "8px",
  },
  noticeCard: {
    padding: "20px",
    borderBottom: "1px solid #94a3b8",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    position: "relative",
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
    color: "#64748b",
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: "4px",
  },
  deleteTextBtn: {
    background: "none",
    border: "none",
    fontSize: "13px",
    color: "#ef4444",
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: "4px",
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

  // 🚨 [요구사항] 팝업 자체의 세로/가로 한계치를 적당히 더 크게 키움 (maxWidth 640px -> 800px / minHeight 지정)
  modalContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    width: "100%",
    maxWidth: "800px",
    minHeight: "520px",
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
  formGroup: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontSize: "14px", fontWeight: "600", color: "#334155" },
  input: {
    padding: "12px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    fontSize: "14px",
    outline: "none",
  },

  // 🚨 [요구사항] 내용 입력란 세로 크기 대폭 확장 (160px -> 320px)
  textarea: {
    padding: "14px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    fontSize: "14px",
    height: "320px",
    resize: "vertical",
    outline: "none",
    fontFamily: "inherit",
    lineHeight: "1.6",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    color: "#334155",
    cursor: "pointer",
    userSelect: "none",
  },

  // 🚨 [요구사항] 테두리 투명화 유지하되 확실한 체크 형태(☑)가 나타나도록 수정
  checkboxCustom: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "20px",
    height: "20px",
    fontSize: "20px",
    lineHeight: "1",
  },
};

export default function AdminNoticesScreen(props) {
  const ctx = props.ctx || {};
  const page = ctx.page || props.page;
  const Screen = ctx.Screen;

  const notices = props.notices || ctx.notices || [];
  const faqs = props.faqs || ctx.faqs || [];
  const saveNotice = props.saveNotice || ctx.saveNotice;
  const deleteNotice = props.deleteNotice || ctx.deleteNotice;
  const saveFaq = props.saveFaq || ctx.saveFaq;
  const deleteFaq = props.deleteFaq || ctx.deleteFaq;

  const [activeTab, setActiveTab] = useState("notice");
  const [contentModal, setContentModal] = useState(null);

  const isMyPage =
    page === "admin-notices" || page === "notices" || page === "adminNotices";
  if (!isMyPage) return null;

  const renderTabs = () => (
    <div style={styles.tabContainer}>
      <button
        style={{
          ...styles.tabButton,
          ...(activeTab === "notice" ? styles.activeTab : {}),
        }}
        onClick={() => setActiveTab("notice")}
      >
        📌 공지사항 관리
      </button>
      <button
        style={{
          ...styles.tabButton,
          ...(activeTab === "faq" ? styles.activeTab : {}),
        }}
        onClick={() => setActiveTab("faq")}
      >
        ❓ 자주 묻는 질문 (FAQ)
      </button>
    </div>
  );

  return (
    <>
      {Screen ? (
        <Screen
          title="공지사항 & FAQ 관리"
          subtitle="공지사항 게시판과 사용자용 자주 묻는 질문(FAQ) 리스트를 관리합니다."
        >
          {renderTabs()}
          {activeTab === "notice" && (
            <Panel
              title={`공지사항 ${notices.length}건`}
              action={
                <button
                  className="admin-primary"
                  style={{
                    backgroundColor: "#2e7d32",
                    color: "#fff",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    setContentModal({ type: "notice", item: null })
                  }
                >
                  공지 등록
                </button>
              }
            >
              <div className="admin-content-list">
                {notices.length === 0 ? (
                  <div
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#64748b",
                    }}
                  >
                    등록된 공지사항이 없습니다.
                  </div>
                ) : (
                  notices.map((notice) => (
                    <div key={notice.id} style={styles.noticeCard}>
                      <div style={styles.noticeMeta}>
                        <span
                          style={{
                            fontWeight: "600",
                            color: notice.pinned ? "#ef4444" : "#64748b",
                          }}
                        >
                          {notice.id}
                        </span>
                        <span>•</span>
                        <span>{notice.createdAt || "방금 전"}</span>
                      </div>
                      {notice.pinned && (
                        <span style={styles.pinnedTag}>📌 중요 공지</span>
                      )}
                      <h4
                        style={styles.cardTitle}
                        onClick={() =>
                          setContentModal({ type: "notice", item: notice })
                        }
                      >
                        {notice.title}
                      </h4>
                      <p style={styles.cardContent}>{notice.content}</p>
                      <div style={styles.cardActions}>
                        <button
                          style={styles.actionTextBtn}
                          onClick={() =>
                            setContentModal({ type: "notice", item: notice })
                          }
                        >
                          수정
                        </button>
                        <button
                          style={styles.deleteTextBtn}
                          onClick={() => deleteNotice?.(notice.id)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          )}

          {activeTab === "faq" && (
            <Panel
              title={`자주 묻는 질문 ${faqs.length}건`}
              action={
                <button
                  className="admin-primary"
                  style={{
                    backgroundColor: "#2e7d32",
                    color: "#fff",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                  onClick={() => setContentModal({ type: "faq", item: null })}
                >
                  FAQ 등록
                </button>
              }
            >
              <div className="admin-content-list">
                {faqs.length === 0 ? (
                  <div
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#64748b",
                    }}
                  >
                    등록된 FAQ가 없습니다.
                  </div>
                ) : (
                  faqs.map((faq) => (
                    <div key={faq.id} style={styles.noticeCard}>
                      <div style={styles.noticeMeta}>
                        <span style={{ fontWeight: "600", color: "#2e7d32" }}>
                          {faq.id}
                        </span>
                        <span>•</span>
                        <span style={styles.normalTag}>고객센터 FAQ</span>
                      </div>
                      <h4
                        style={styles.cardTitle}
                        onClick={() =>
                          setContentModal({ type: "faq", item: faq })
                        }
                      >
                        Q. {faq.title}
                      </h4>
                      <p
                        style={{
                          ...styles.cardContent,
                          color: "#475569",
                          backgroundColor: "#f8fafc",
                          padding: "16px",
                          borderRadius: "8px",
                          marginTop: "4px",
                        }}
                      >
                        <strong>A.</strong> {faq.content}
                      </p>
                      <div style={styles.cardActions}>
                        <button
                          style={styles.actionTextBtn}
                          onClick={() =>
                            setContentModal({ type: "faq", item: faq })
                          }
                        >
                          수정
                        </button>
                        <button
                          style={styles.deleteTextBtn}
                          onClick={() => deleteFaq?.(faq.id)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          )}
        </Screen>
      ) : (
        <div>
          <PageTitle
            title="공지사항 & FAQ 관리"
            subtitle="공지사항 게시판과 사용자용 자주 묻는 질문(FAQ) 리스트를 관리합니다."
          />
          {renderTabs()}
          {activeTab === "notice" && (
            <Panel
              title={`공지사항 ${notices.length}건`}
              action={
                <button
                  className="admin-primary"
                  style={{
                    backgroundColor: "#2e7d32",
                    color: "#fff",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    setContentModal({ type: "notice", item: null })
                  }
                >
                  공지 등록
                </button>
              }
            >
              <div className="admin-content-list">
                {notices.length === 0 ? (
                  <div
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#64748b",
                    }}
                  >
                    등록된 공지사항이 없습니다.
                  </div>
                ) : (
                  notices.map((notice) => (
                    <div key={notice.id} style={styles.noticeCard}>
                      {notice.pinned && (
                        <span style={styles.pinnedTag}>📌 중요 공지</span>
                      )}
                      <h4
                        style={styles.cardTitle}
                        onClick={() =>
                          setContentModal({ type: "notice", item: notice })
                        }
                      >
                        {notice.title}
                      </h4>
                      <p style={styles.cardContent}>{notice.content}</p>
                      <div style={styles.cardActions}>
                        <button
                          style={styles.actionTextBtn}
                          onClick={() =>
                            setContentModal({ type: "notice", item: notice })
                          }
                        >
                          수정
                        </button>
                        <button
                          style={styles.deleteTextBtn}
                          onClick={() => deleteNotice?.(notice.id)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          )}
          {activeTab === "faq" && (
            <Panel
              title={`자주 묻는 질문 ${faqs.length}건`}
              action={
                <button
                  className="admin-primary"
                  style={{
                    backgroundColor: "#2e7d32",
                    color: "#fff",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                  onClick={() => setContentModal({ type: "faq", item: null })}
                >
                  FAQ 등록
                </button>
              }
            >
              <div className="admin-content-list">
                {faqs.length === 0 ? (
                  <div
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#64748b",
                    }}
                  >
                    등록된 FAQ가 없습니다.
                  </div>
                ) : (
                  faqs.map((faq) => (
                    <div key={faq.id} style={styles.noticeCard}>
                      <h4
                        style={styles.cardTitle}
                        onClick={() =>
                          setContentModal({ type: "faq", item: faq })
                        }
                      >
                        Q. {faq.title}
                      </h4>
                      <p
                        style={{
                          ...styles.cardContent,
                          backgroundColor: "#f8fafc",
                          padding: "16px",
                          borderRadius: "8px",
                        }}
                      >
                        <strong>A.</strong> {faq.content}
                      </p>
                      <div style={styles.cardActions}>
                        <button
                          style={styles.actionTextBtn}
                          onClick={() =>
                            setContentModal({ type: "faq", item: faq })
                          }
                        >
                          수정
                        </button>
                        <button
                          style={styles.deleteTextBtn}
                          onClick={() => deleteFaq?.(faq.id)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          )}
        </div>
      )}

      {contentModal?.type === "notice" && (
        <LocalNoticeEditor
          item={contentModal.item}
          onClose={() => setContentModal(null)}
          onSave={(data) => {
            saveNotice?.(data);
            setContentModal(null);
          }}
        />
      )}
      {contentModal?.type === "faq" && (
        <LocalFaqEditor
          item={contentModal.item}
          onClose={() => setContentModal(null)}
          onSave={(data) => {
            saveFaq?.(data);
            setContentModal(null);
          }}
        />
      )}
    </>
  );
}

function LocalNoticeEditor({ item, onClose, onSave }) {
  const [title, setTitle] = useState(item?.title || "");
  const [content, setContent] = useState(item?.content || "");
  const [pinned, setPinned] = useState(item?.pinned || false);

  const handleSubmit = () => {
    if (!title.trim() || !content.trim())
      return alert("제목과 내용을 모두 입력해주세요.");
    onSave({
      id: item?.id,
      title,
      content,
      pinned,
      type: item?.type || "GENERAL",
      startedAt: item?.startedAt || null,
      endedAt: item?.endedAt || null,
    });
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalContainer}>
        <div style={styles.modalHeader}>
          <h2 style={{ margin: 0, fontSize: "18px", color: "#1e293b" }}>
            {item ? "공지사항 수정" : "새 공지사항 등록"}
          </h2>
          <button
            onClick={onClose}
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
        <div style={styles.modalBody}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              style={{ display: "none" }}
            />
            {/* 원래 체크박스는 가리되, 투명 테두리 내부에 ☑ 와 ☐ 문자를 동적으로 띄워 가시성을 확보 */}
            <span
              style={{
                ...styles.checkboxCustom,
                color: pinned ? "#2e7d32" : "#94a3b8",
              }}
            >
              {pinned ? "☑" : "☐"}
            </span>
            <span style={{ fontWeight: pinned ? "600" : "normal" }}>
              최상단 중요 공지로 고정 (📌)
            </span>
          </label>
          <div style={styles.formGroup}>
            <label style={styles.label}>공지 제목</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="공지사항 제목을 입력하세요"
              style={styles.input}
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>공지 내용</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="공지사항 상세 내용을 입력하세요"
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
      </div>
    </div>
  );
}

function LocalFaqEditor({ item, onClose, onSave }) {
  const [title, setTitle] = useState(item?.title || "");
  const [content, setContent] = useState(item?.content || "");
  const [displayOrder, setDisplayOrder] = useState(item?.displayOrder ?? 0);
  const [active, setActive] = useState(item?.active ?? true);

  const handleSubmit = () => {
    if (!title.trim() || !content.trim())
      return alert("질문과 답변을 모두 입력해주세요.");
    onSave({
      id: item?.id,
      title,
      content,
      displayOrder: Number(displayOrder),
      active,
    });
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalContainer}>
        <div style={styles.modalHeader}>
          <h2 style={{ margin: 0, fontSize: "18px", color: "#1e293b" }}>
            {item ? "자주 묻는 질문(FAQ) 수정" : "새 FAQ 등록"}
          </h2>
          <button
            onClick={onClose}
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
        <div style={styles.modalBody}>
          <div style={{ display: "flex", gap: "16px" }}>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>노출 순서</label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                style={styles.input}
              />
            </div>
            <label
              style={{
                ...styles.checkboxLabel,
                flex: 1,
                alignSelf: "flex-end",
              }}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              공개 FAQ로 노출
            </label>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>질문 (Question)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="사용자들이 자주 묻는 질문을 입력하세요"
              style={styles.input}
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>답변 (Answer)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="이해하기 쉬운 친절한 답변을 입력하세요"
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
      </div>
    </div>
  );
}
