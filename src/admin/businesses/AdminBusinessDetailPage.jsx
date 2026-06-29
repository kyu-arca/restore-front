export default function AdminBusinessDetailScreen({ ctx }) {
  const { InfoTable, Screen, page, selectedAdminBusiness } = ctx;

  return (
    <>
      {page === "admin-business-detail" && (
        <Screen
          title="사업장 상세 조회"
          subtitle="사업장 기본 정보, 운영 정보, 등록 회원을 확인합니다."
        >
          <section className="card">
            <InfoTable
              rows={[
                ["사업장 ID", selectedAdminBusiness.id],
                ["사업장명", selectedAdminBusiness.name],
                ["대표자", selectedAdminBusiness.owner],
                ["업종", selectedAdminBusiness.category],
                ["상태", selectedAdminBusiness.status],
              ]}
            />
          </section>
        </Screen>
      )}
    </>
  );
}
