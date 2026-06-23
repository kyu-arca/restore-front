export default function AccountWithdrawScreen({ ctx }) {
  const { Screen, page, requestConfirm,
  } = ctx;

  return (
    <>
        {page === "account-withdraw" && (
          <Screen title="회원 탈퇴" subtitle="탈퇴 전 데이터 보관 및 제한 조건을 확인하세요.">
            <section className="card danger-zone">
              <h3>회원 탈퇴 안내</h3>
              <p>탈퇴하면 등록한 사업장, 진단 이력, 실행 계획을 더 이상 조회할 수 없습니다.</p>
              <label className="label">탈퇴 사유</label><select><option>서비스를 사용하지 않음</option><option>기능이 부족함</option><option>기타</option></select>
              <label className="label">비밀번호 확인</label><input type="password" />
              <button className="danger-button" onClick={() => requestConfirm({ title: "회원 탈퇴", message: "회원 탈퇴는 본인 확인 후 진행됩니다.", confirmLabel: "확인", onConfirm: () => {} })}>회원 탈퇴</button>
            </section>
          </Screen>
        )}

    </>
  );
}
