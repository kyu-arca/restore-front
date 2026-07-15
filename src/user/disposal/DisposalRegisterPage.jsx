import disposalApi, { canUseDisposalApi } from "./disposalApi";

export default function WasteRegisterScreen({ ctx }) {
  const {
    Screen,
    WasteEditor,
    go,
    page,
    selectedBusinessId,
    setWasteHistory,
    showMessage,
    wasteReasons = [],
  } = ctx;

  if (page !== "waste-register") return null;

  return (
    <Screen
      title="손실 등록"
      subtitle="손실 수량과 원가를 입력하면 손실 금액을 계산합니다."
    >
      <WasteEditor
        reasons={wasteReasons}
        onAddReason={() =>
          showMessage?.(
            "손실 사유 관리 API가 연결되지 않아 현재 이용할 수 없습니다.",
          )
        }
        onCancel={() => go("waste-list")}
        onSave={async (item) => {
          if (!canUseDisposalApi() || !selectedBusinessId) {
            showMessage?.("손실 등록 기능을 현재 사용할 수 없습니다.");
            return;
          }
          try {
            const saved = await disposalApi.create({
              ...item,
              businessId: selectedBusinessId,
            });
            setWasteHistory((prev) => [saved, ...prev]);
            showMessage?.("손실 내역이 등록되었습니다.");
            go("waste-list");
          } catch {
            showMessage?.("손실 등록에 실패했습니다.");
          }
        }}
      />
    </Screen>
  );
}
