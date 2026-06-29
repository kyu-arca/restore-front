import { useState } from "react";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";

export default function CategoryManager({ categories = [], products = [], onChange, onClose }) {
  const [newCategory, setNewCategory] = useState("");
  const addCategory = () => {
    const value = newCategory.trim();
    if (!value) return notifyUser("추가할 카테고리를 입력하세요.");
    if (categories.includes(value)) return notifyUser("이미 등록된 카테고리입니다.");
    onChange?.([...categories, value]);
    setNewCategory("");
  };
  const removeCategory = (category) => {
    const used = products.some((product) => product.category === category);
    if (used) return notifyUser("사용 중인 카테고리는 삭제할 수 없습니다.");
    onChange?.(categories.filter((item) => item !== category));
  };

  return (
    <section className="crud-modal category-manager" onMouseDown={(event) => event.stopPropagation()} style={{ padding: '28px', boxSizing: 'border-box' }}>
      <div className="crud-modal-header">
        <div>
          <h2 style={{ fontSize: '18px', color: '#2b2524', margin: '4px 0 16px 0', borderBottom: '2px solid #8B4513', paddingBottom: '8px' }}>카테고리 관리</h2>
        </div>
      </div>
      
      <div className="crud-modal-body">
        {/* 카테고리 칩 목록 영역 */}
        <div className="chip-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          {categories.map((category) => (
            <span className="chip active" key={category} style={{ display: 'inline-flex', alignItems: 'center', backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' }}>
              {category}
              {/* 1. Chrome 브라우저 기본 버튼 속성을 완전히 투명화하고 순수 초록색 X 버튼 구현 */}
              <button 
                type="button" 
                onClick={() => removeCategory(category)}
                style={{
                  background: 'none',
                  backgroundColor: 'transparent',
                  border: 'none',
                  outline: 'none',
                  boxShadow: 'none',
                  color: '#2e7d32',
                  fontSize: '14px',
                  fontWeight: '700',
                  marginLeft: '8px',
                  cursor: 'pointer',
                  padding: '0 2px',
                  lineHeight: '1',
                  display: 'inline-block'
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        
        {/* 카테고리 입력 및 추가 버튼 영역 */}
        <div className="inline-form" style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '20px' }}>
          <input 
            value={newCategory} 
            onChange={(event) => setNewCategory(event.target.value)} 
            placeholder="예: 시즌 메뉴" 
            style={{ flex: '1', height: '38px', border: '1px solid #c8beaa', borderRadius: '6px', padding: '0 10px', boxSizing: 'border-box' }}
          />
          {/* 2. 공간 협소로 인한 "추가" 글씨 세로 나열 현상 전면 방지 */}
          <button 
            type="button" 
            className="ghost" 
            onClick={addCategory}
            style={{
              height: '38px',
              minWidth: '55px',
              padding: '0 10px',
              fontSize: '13px',
              fontWeight: '600',
              backgroundColor: '#fcfbfa',
              border: '1px solid #e6dec9',
              color: '#4a3b32',
              borderRadius: '6px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box'
            }}
          >
            추가
          </button>
        </div>
      </div>
      
      {/* 3. 우측 하단 모서리에 딱 붙어 처박히지 않도록 내부 여백 구조 배치 보강 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', paddingBottom: '4px' }}>
        <button 
          type="button" 
          className="primary" 
          onClick={onClose}
          style={{
            height: '38px',
            padding: '0 20px',
            fontSize: '14px',
            fontWeight: '600',
            backgroundColor: '#8B4513',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          닫기
        </button>
      </div>
    </section>
  );
}