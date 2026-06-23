import { notifyUser } from "../common/uiFeedback";

export default function AdminToolbar({ placeholder }) {
  return (
    <section className="card admin-toolbar">
      <input placeholder={placeholder} />
      <select><option>전체 상태</option><option>정상</option><option>휴면</option></select>
      <select><option>최신순</option><option>이름순</option></select>
      <button className="primary" onClick={() => notifyUser("검색 조건을 적용했습니다.")}>검색</button>
    </section>
  );
}
