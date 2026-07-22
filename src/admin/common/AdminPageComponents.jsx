import { useState } from "react";

export function PageTitle({ title, subtitle }) {
  return (
    <div className="admin-page-title">
      <h1>{title}</h1>
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  );
}

export function Kpi({ label, value, note }) {
  return (
    <article className="admin-kpi">
      <small>{label}</small>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

export function Panel({ title, action, children }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Toolbar({ value, onChange, placeholder }) {
  return (
    <section className="admin-toolbar">
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      <select>
        <option>전체 상태</option>
        <option>정상</option>
        <option>휴면</option>
      </select>
      <select>
        <option>최신순</option>
        <option>이름순</option>
      </select>
      <button onClick={() => onChange(value.trim())}>검색</button>
    </section>
  );
}

export function SimpleRows({ rows }) {
  return (
    <div className="simple-rows">
      {rows.map((row, index) => (
        <div key={index}>
          {row.map((cell, i) => (
            <span key={i}>{cell}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function DataTable({ headers, rows, className = "" }) {
  return (
    <div className={`admin-table ${className}`.trim()}>
      <div className="admin-table-row head">
        {headers.map((header) => (
          <span key={header}>{header}</span>
        ))}
      </div>
      {rows.map((row, index) => (
        <div className="admin-table-row" key={index}>
          {row.map((cell, i) => (
            <span key={i}>{cell}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Modal({ title, rows, onClose }) {
  return (
    <div className="admin-modal-backdrop" onMouseDown={onClose}>
      <section
        className="admin-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div>
          <h2>{title}</h2>
          <button onClick={onClose}>×</button>
        </div>
        {rows.map(([label, value]) => (
          <p key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </p>
        ))}
        <button className="admin-primary" onClick={onClose}>
          확인
        </button>
      </section>
    </div>
  );
}

export function NoticeEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(
    item || {
      id: "",
      title: "",
      scope: "전체",
      pinned: false,
      createdAt: "2026.06.11",
      period: "상시",
      content: "",
    },
  );
  return (
    <EditorShell
      title={item ? "공지사항 수정" : "공지사항 등록"}
      onClose={onClose}
      onSubmit={() => {
        if (!form.title.trim() || !form.content.trim())
          return alert("제목과 내용을 입력하세요.");
        onSave(form);
      }}
    >
      <label>
        제목
        <input
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
      </label>
      <div className="admin-editor-grid">
        <label>
          노출 범위
          <select
            value={form.scope}
            onChange={(event) =>
              setForm({ ...form, scope: event.target.value })
            }
          >
            <option>전체</option>
            <option>회원</option>
            <option>사장님</option>
          </select>
        </label>
        <label>
          노출 기간
          <input
            value={form.period}
            onChange={(event) =>
              setForm({ ...form, period: event.target.value })
            }
          />
        </label>
      </div>
      <label className="admin-check">
        <input
          type="checkbox"
          checked={form.pinned}
          onChange={(event) =>
            setForm({ ...form, pinned: event.target.checked })
          }
        />
        상단 고정
      </label>
      <label>
        내용
        <textarea
          value={form.content}
          onChange={(event) =>
            setForm({ ...form, content: event.target.value })
          }
        />
      </label>
    </EditorShell>
  );
}

export function BenefitEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(
    item || {
      id: "",
      title: "",
      category: "전 업종",
      region: "전국",
      period: "",
      status: "예정",
      link: "",
      summary: "",
    },
  );
  return (
    <EditorShell
      title={item ? "정부 지원 혜택 수정" : "정부 지원 혜택 등록"}
      onClose={onClose}
      onSubmit={() => {
        if (!form.title.trim() || !form.summary.trim())
          return alert("혜택명과 요약을 입력하세요.");
        onSave(form);
      }}
    >
      <label>
        혜택명
        <input
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
      </label>
      <div className="admin-editor-grid">
        <label>
          대상 업종
          <input
            value={form.category}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value })
            }
          />
        </label>
        <label>
          지역
          <input
            value={form.region}
            onChange={(event) =>
              setForm({ ...form, region: event.target.value })
            }
          />
        </label>
        <label>
          신청 기간
          <input
            value={form.period}
            onChange={(event) =>
              setForm({ ...form, period: event.target.value })
            }
          />
        </label>
        <label>
          상태
          <select
            value={form.status}
            onChange={(event) =>
              setForm({ ...form, status: event.target.value })
            }
          >
            <option>예정</option>
            <option>접수 중</option>
            <option>마감 임박</option>
            <option>마감</option>
          </select>
        </label>
      </div>
      <label>
        공고 링크
        <input
          value={form.link}
          onChange={(event) => setForm({ ...form, link: event.target.value })}
          placeholder="https://"
        />
      </label>
      <label>
        요약
        <textarea
          value={form.summary}
          onChange={(event) =>
            setForm({ ...form, summary: event.target.value })
          }
        />
      </label>
    </EditorShell>
  );
}

export function InquiryEditor({ item, onClose, onSave }) {
  const answered = item.status === "답변 완료" && item.answer;
  const [status, setStatus] = useState(
    item.status === "처리 중" ? "처리 중" : "답변 완료",
  );
  const [answer, setAnswer] = useState(item.answer || "");

  if (answered) {
    return (
      <div className="admin-modal-backdrop" onMouseDown={onClose}>
        <section
          className="admin-modal admin-editor"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div>
            <div>
              <small>
                {item.id} · {item.type}
              </small>
              <h2>{item.title}</h2>
            </div>
            <button onClick={onClose}>×</button>
          </div>
          <div className="inquiry-detail">
            <span>{item.writer}</span>
            <span>{item.email}</span>
            <span>{item.createdAt}</span>
          </div>
          <p className="inquiry-body">{item.content}</p>
          <div className="answered-box">
            <b>답변 내용</b>
            <p>{item.answer}</p>
            <small>
              등록일 {item.answeredAt || "-"} · 등록 관리자 admin · 처리 상태{" "}
              {item.status}
            </small>
          </div>
          <div className="admin-editor-actions">
            <button className="admin-primary" onClick={onClose}>
              확인
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-modal-backdrop" onMouseDown={onClose}>
      <section
        className="admin-modal admin-editor"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div>
          <div>
            <small>
              {item.id} · {item.type}
            </small>
            <h2>{item.title}</h2>
          </div>
          <button onClick={onClose}>×</button>
        </div>
        <div className="inquiry-detail">
          <span>{item.writer}</span>
          <span>{item.email}</span>
          <span>{item.createdAt}</span>
        </div>
        <p className="inquiry-body">{item.content}</p>
        <label>
          처리 상태
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>접수</option>
            <option>처리 중</option>
            <option>답변 완료</option>
          </select>
        </label>
        <label>
          관리자 답변
          <textarea
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="사용자에게 표시할 답변을 입력하세요."
          />
        </label>
        <div className="admin-editor-actions">
          <button onClick={onClose}>취소</button>
          <button
            className="admin-primary"
            onClick={() => {
              if (status === "답변 완료" && !answer.trim())
                return alert("답변 완료 시 답변 내용을 입력하세요.");
              onSave(item.id, status, answer);
            }}
          >
            답변 등록
          </button>
        </div>
      </section>
    </div>
  );
}

function EditorShell({ title, onClose, onSubmit, children }) {
  return (
    <div className="admin-modal-backdrop" onMouseDown={onClose}>
      <section
        className="admin-modal admin-editor admin-editor-shell"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-editor-head">
          <h2>{title}</h2>
          <button onClick={onClose}>×</button>
        </div>
        <div className="admin-editor-body">{children}</div>
        <div className="admin-editor-actions">
          <button onClick={onClose}>취소</button>
          <button className="admin-primary" onClick={onSubmit}>
            저장
          </button>
        </div>
      </section>
    </div>
  );
}
