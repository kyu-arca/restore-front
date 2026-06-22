export default function WasteRegisterScreen({ ctx }) {
  const {
    Screen,
    WasteEditor,
    go,
    page,
    setWasteHistory,
    wasteReasons = [],
    setWasteReasons,
    showMessage,
  } = ctx;

  return (
    <>
        {page === "waste-register" && (
          <Screen title="손실 등록" subtitle="폐기 수량과 원가를 입력하면 손실 금액을 계산합니다.">
            <WasteEditor reasons={wasteReasons} onAddReason={(value) => { setWasteReasons?.((prev) => prev.includes(value) ? prev : [...prev, value]); showMessage?.("손실 사유가 추가되었습니다."); }} onCancel={() => go("waste-list")} onSave={(item) => { setWasteHistory(prev => [{...item, id:`WASTE-${prev.length+1}`}, ...prev]); go("waste-list"); }} />
          </Screen>
        )}

    </>
  );
}
