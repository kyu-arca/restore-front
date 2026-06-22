export default function AdminLoginScreen({ ctx }) {
  const { Screen, go, page, setAdminLoggedIn,
  } = ctx;

  return (
    <>
        {page === "admin-login" && (
          <Screen title="관리자 로그인" subtitle="관리자 권한을 확인한 뒤 운영 페이지에 접속합니다.">
            <section className="card narrow-form">
              <label className="label">관리자 ID</label><input defaultValue="admin" />
              <label className="label">비밀번호</label><input type="password" defaultValue="admin1234!" />
              <button className="primary" onClick={() => { setAdminLoggedIn(true); go("admin-dashboard"); }}>관리자 로그인</button>
            </section>
          </Screen>
        )}

    </>
  );
}
