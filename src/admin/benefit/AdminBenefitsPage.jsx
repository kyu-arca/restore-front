export default function AdminBenefitsScreen({ ctx }) {
  const {
    AdminSimpleTable,
    Screen,
    benefits,
    page,
    setBenefits,
  } = ctx;

  return (
    <>
        {page === "admin-benefits" && (
          <Screen title="정부 지원 혜택 관리" subtitle="지원 혜택 정보를 등록하고 노출 상태를 관리합니다.">
            <section className="card">
              <div className="section-heading-row"><h3>지원 혜택 목록</h3><button className="primary" onClick={() => setBenefits((prev) => [...prev, { id: `BEN-${prev.length+1}`, title: "신규 지원 혜택", category: "전 업종", region: "전국", period: "2025.06.01 ~ 2025.07.31", status: "예정" }])}>혜택 등록</button></div>
              <AdminSimpleTable rows={benefits.map((b) => [b.title, b.category, b.region, b.period, b.status])} />
            </section>
          </Screen>
        )}

    </>
  );
}
