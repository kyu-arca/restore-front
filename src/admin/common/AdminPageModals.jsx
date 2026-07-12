import {
  BenefitEditor,
  InquiryEditor,
  Modal,
  NoticeEditor,
} from "./AdminPageComponents";

export default function AdminPageModals({
  answerInquiry,
  contentModal,
  saveBenefit,
  saveNotice,
  selectedBusiness,
  selectedInquiry,
  setContentModal,
  setSelectedBusiness,
  setSelectedInquiry,
}) {
  return (
    <>
      {selectedBusiness && (
        <Modal
          title="사업장 상세"
          onClose={() => setSelectedBusiness(null)}
          rows={[
            ["사업장 ID", selectedBusiness.id],
            ["사업장명", selectedBusiness.name],
            ["대표자", selectedBusiness.owner],
            ["업종", selectedBusiness.category],
            ["상태", selectedBusiness.status],
            ["홍보 SNS", selectedBusiness.snsUrl],
          ]}
        />
      )}
      {contentModal?.type === "notice" && (
        <NoticeEditor
          item={contentModal.item}
          onClose={() => setContentModal(null)}
          onSave={saveNotice}
        />
      )}
      {contentModal?.type === "benefit" && (
        <BenefitEditor
          item={contentModal.item}
          onClose={() => setContentModal(null)}
          onSave={saveBenefit}
        />
      )}
      {selectedInquiry && (
        <InquiryEditor
          item={selectedInquiry}
          onClose={() => setSelectedInquiry(null)}
          onSave={answerInquiry}
        />
      )}
    </>
  );
}
