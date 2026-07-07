import { useState } from "react";
import mypageApi, { canUseMypageApi } from "./mypageApi";

export default function AccountWithdrawScreen({ ctx }) {
  const { Screen, page, requestConfirm, logout, showMessage } = ctx;
  const [reason, setReason] = useState("서비스를 사용하지 않음");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const submitWithdrawal = () => {
    if (!password.trim()) {
      setErrorMessage("비밀번호를 입력해 주세요.");
      return;
    }
    if (!canUseMypageApi()) {
      setErrorMessage("API 연결 후 회원 탈퇴를 진행할 수 있습니다.");
      return;
    }

    requestConfirm({
      title: "회원 탈퇴",
      message:
        "탈퇴하면 계정과 사업장 데이터 조회가 제한됩니다. 계속 진행하시겠습니까?",
      confirmLabel: "탈퇴",
      tone: "danger",
      onConfirm: async () => {
        setSubmitting(true);
        setErrorMessage("");
        try {
          await mypageApi.withdraw(password, reason);
          showMessage?.("회원 탈퇴가 완료되었습니다.");
          logout?.();
        } catch {
          setErrorMessage(
            "회원 탈퇴에 실패했습니다. 비밀번호를 확인해 주세요.",
          );
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  return (
    <>
      {page === "account-withdraw" && (
        <Screen
          title="회원 탈퇴"
          subtitle="탈퇴 전 데이터 보관 및 제한 조건을 확인하세요."
        >
          <section className="card danger-zone">
            <h3>회원 탈퇴 안내</h3>
            <p>
              탈퇴하면 등록한 사업장, 진단 이력, 실행 계획을 더 이상 조회할 수
              없습니다.
            </p>
            <label className="label">탈퇴 사유</label>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              <option>서비스를 사용하지 않음</option>
              <option>기능이 부족함</option>
              <option>기타</option>
            </select>
            <label className="label">비밀번호 확인</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
            {errorMessage && (
              <p className="account-form-message error">{errorMessage}</p>
            )}
            <button
              className="danger-button"
              type="button"
              disabled={submitting}
              onClick={submitWithdrawal}
            >
              {submitting ? "탈퇴 처리 중" : "회원 탈퇴"}
            </button>
          </section>
        </Screen>
      )}
    </>
  );
}
