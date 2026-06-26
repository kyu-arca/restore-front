import TiptapEditor from "../TiptapEditor";

export default function CollaborationWriteForm({
  form,
  update,
}) {
  return (
    <>
      {/* 제목 */}
      <div className="form-group">
        <label>제목</label>
        <input
          value={form.title}
          onChange={(e) =>
            update("title", e.target.value)
          }
          placeholder="예) SNS 공동 마케팅 참여하실 사장님을 모집합니다."
        />
      </div>

      {/* 모집 내용 */}
      <div className="form-group">
        <label>모집 내용</label>

        <textarea
          className="recruit-content"
          value={form.recruitContent}
          onChange={(e) =>
            update("recruitContent", e.target.value)
          }
          placeholder={`예) 
            
      참여 매장의 대표 메뉴 지도를 제작하여 SNS를 통해 공동 홍보를 진행하려고 합니다.
      
      - 진행 방식
      - 참여 조건
      - 기대 효과 등을 자유롭게 작성해주세요.`}
        />

      </div>

      {/* 모집 역할 */}
      <div className="form-group">
        <label>모집 역할</label>
        <input
          value={form.recruitRole}
          onChange={(e) =>
            update("recruitRole", e.target.value)
          }
          placeholder="예) 카페 운영자, 디자이너 등"
        />
      </div>

      {/* 마감일 / 진행기간 */}
      <div className="write-category-row">
        <div className="form-group">
          <label>모집 마감일</label>
          <input
            type="date"
            value={form.deadline}
            onChange={(e) =>
              update("deadline", e.target.value)
            }
          />
        </div>

        <div className="form-group">
          <label>진행 기간</label>
          <input
            type="text"
            value={form.period}
            onChange={(e) =>
              update("period", e.target.value)
            }
            placeholder="예) 2026.07 ~ 2026.08"
          />
        </div>
      </div>

      {/* 업종 / 지역 */}
      <div className="write-category-row">
        <div className="form-group">
          <label>업종</label>
          <input
            value={form.businessType}
            onChange={(e) =>
              update("businessType", e.target.value)
            }
            placeholder="예) 카페"
          />
        </div>

        <div className="form-group">
          <label>지역</label>
          <input
            value={form.region}
            onChange={(e) =>
              update("region", e.target.value)
            }
            placeholder="예) 수원시 영통구"
          />
        </div>
      </div>

      {/* 진행 상태 */}
      <div className="form-group">
        <label>진행 상태</label>
        <select
          value={form.status}
          onChange={(e) =>
            update("status", e.target.value)
          }
        >
          <option value="모집중">모집중</option>
          <option value="진행중">진행중</option>
          <option value="완료">완료</option>
        </select>
      </div>

      {/* 안내 */}
      <div className="write-form-notice">
        <p>🤝 협업 모집 작성 안내</p>
        <ul>
          <li>모집 목적과 진행 방식을 구체적으로 작성해주세요.</li>
          <li>참여 대상과 역할을 명확하게 작성하면 모집에 도움이 됩니다.</li>
          <li>협업 게시판은 이미지 등록을 지원하지 않습니다.</li>
        </ul>
      </div>
    </>
  );
}
