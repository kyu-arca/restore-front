export default function AdminBusinessesScreen({ ctx }) {
  const {
    AdminToolbar,
    Screen,
    adminBusinessesSeed,
    go,
    page,
    setSelectedAdminBusiness,
  } = ctx;

  return (
    <>
      {page === "admin-businesses" && (
        <Screen
          title="사업장 관리"
          subtitle="등록된 사업장을 조건별로 조회합니다."
        >
          <AdminToolbar placeholder="사업장명 또는 대표자 검색" />
          <section className="card admin-list">
            {adminBusinessesSeed.map((item) => (
              <div className="admin-list-row" key={item.id}>
                <div>
                  <b>{item.name}</b>
                  <small>{item.id}</small>
                </div>
                <span>{item.owner}</span>
                <span>{item.category}</span>
                <span>{item.status}</span>
                <button
                  className="ghost small"
                  onClick={() => {
                    setSelectedAdminBusiness(item);
                    go("admin-business-detail");
                  }}
                >
                  상세 조회
                </button>
              </div>
            ))}
          </section>
        </Screen>
      )}
    </>
  );
}
