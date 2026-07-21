import {
  CategoryManager,
  IngredientManager,
  ProductEditor,
  ReasonManager,
  WasteEditor,
} from "../../atoms";
import disposalApi, { canUseDisposalApi } from "../disposal/disposalApi";
import OwnerModalPortal from "./OwnerModalPortal";

const PRODUCT_MODAL_DEFAULT = { open: false, mode: "create", productId: null };
const WASTE_MODAL_DEFAULT = { open: false, mode: "create", wasteId: null };

export default function UserLayoutModals({
  assignmentModal,
  assignmentTaskGroup,
  availableTasksForSelectedWeek,
  categoryModalOpen,
  closeAssignmentModal,
  confirmAssignment,
  confirmDialog,
  activeBusiness,
  ingredientModalOpen,
  productCategories,
  productIngredients,
  productModal,
  products,
  selectedBusinessId,
  setAssignmentModal,
  setCategoryModalOpen,
  setConfirmDialog,
  setIngredientModalOpen,
  setProductCategories,
  setProductIngredients,
  setProductModal,
  setProducts,
  setWasteHistory,
  setWasteModal,
  setWasteReasonModalOpen,
  setWasteReasons,
  showMessage,
  targetMarginRate,
  toastMessage,
  wasteHistory,
  wasteModal,
  wasteReasonModalOpen,
  wasteReasons,
}) {
  return (
    <OwnerModalPortal>
      <>
      {productModal.open && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setProductModal(PRODUCT_MODAL_DEFAULT)}
        >
          <section
            className="crud-modal wide-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crud-modal-header">
              <div>
                <small>상품 관리</small>
                <h2>
                  {productModal.mode === "create" ? "상품 등록" : "상품 수정"}
                </h2>
              </div>
              <button onClick={() => setProductModal(PRODUCT_MODAL_DEFAULT)}>
                ×
              </button>
            </div>
            <div className="crud-modal-body">
              <ProductEditor
                initialProduct={
                  productModal.mode === "edit"
                    ? products.find(
                        (item) => item.id === productModal.productId,
                      )
                    : undefined
                }
                categories={productCategories}
                ingredients={productIngredients}
                targetMarginRate={targetMarginRate}
                onCancel={() => setProductModal(PRODUCT_MODAL_DEFAULT)}
                onSave={(item) => {
                  if (productModal.mode === "create") {
                    setProducts((prev) => [
                      ...prev,
                      {
                        ...item,
                        id: `PROD-${String(prev.length + 1).padStart(3, "0")}`,
                      },
                    ]);
                  } else {
                    setProducts((prev) =>
                      prev.map((product) =>
                        product.id === productModal.productId
                          ? { ...product, ...item }
                          : product,
                      ),
                    );
                  }
                  setProductModal(PRODUCT_MODAL_DEFAULT);
                }}
              />
            </div>
          </section>
        </div>
      )}

      {categoryModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setCategoryModalOpen(false)}
        >
          <CategoryManager
            categories={productCategories}
            products={products}
            business={activeBusiness}
            onChange={setProductCategories}
            onClose={() => setCategoryModalOpen(false)}
          />
        </div>
      )}

      {ingredientModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setIngredientModalOpen(false)}
        >
          <IngredientManager
            ingredients={productIngredients}
            products={products}
            onChange={setProductIngredients}
            onClose={() => setIngredientModalOpen(false)}
          />
        </div>
      )}

      {wasteModal.open && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setWasteModal(WASTE_MODAL_DEFAULT)}
        >
          <section
            className="crud-modal wide-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crud-modal-header">
              <div>
                <small>장부 손실</small>
                <h2>
                  {wasteModal.mode === "create" ? "손실 등록" : "손실 수정"}
                </h2>
              </div>
              <div className="modal-header-actions">
                <button onClick={() => setWasteModal(WASTE_MODAL_DEFAULT)}>
                  ×
                </button>
              </div>
            </div>
            <div className="crud-modal-body">
              <WasteEditor
                initialWaste={
                  wasteModal.mode === "edit"
                    ? wasteHistory.find(
                        (item) => item.id === wasteModal.wasteId,
                      )
                    : undefined
                }
                reasons={wasteReasons}
                onAddReason={() =>
                  showMessage(
                    "손실 사유 관리 API가 연결되지 않아 현재 이용할 수 없습니다.",
                  )
                }
                onCancel={() => setWasteModal(WASTE_MODAL_DEFAULT)}
                onSave={async (item) => {
                  if (!canUseDisposalApi() || !selectedBusinessId) {
                    showMessage("손실 저장 기능을 현재 사용할 수 없습니다.");
                    return;
                  }
                  try {
                    const saved =
                      wasteModal.mode === "create"
                        ? await disposalApi.create({
                            ...item,
                            businessId: selectedBusinessId,
                          })
                        : await disposalApi.update(wasteModal.wasteId, {
                            ...item,
                            businessId: selectedBusinessId,
                          });
                    setWasteHistory((prev) =>
                      wasteModal.mode === "create"
                        ? [saved, ...prev]
                        : prev.map((waste) =>
                            waste.id === wasteModal.wasteId ? saved : waste,
                          ),
                    );
                    setWasteModal(WASTE_MODAL_DEFAULT);
                    showMessage("손실 내역이 저장되었습니다.");
                  } catch {
                    showMessage("손실 내역 저장에 실패했습니다.");
                  }
                }}
              />
            </div>
          </section>
        </div>
      )}

      {wasteReasonModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setWasteReasonModalOpen(false)}
        >
          <ReasonManager
            reasons={wasteReasons}
            wasteHistory={wasteHistory}
            onChange={setWasteReasons}
            onClose={() => setWasteReasonModalOpen(false)}
          />
        </div>
      )}

      {assignmentModal.open && (
        <div className="modal-backdrop" onMouseDown={closeAssignmentModal}>
          <section
            className="assignment-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="assignment-modal-header">
              <div>
                <small>실행 항목 배치</small>
                <h2>{assignmentModal.date}</h2>
                <p>
                  {assignmentTaskGroup.title} 추천 항목 중 이 구간에 포함할 실행
                  항목을 선택하세요.
                </p>
              </div>
              <button className="modal-close" onClick={closeAssignmentModal}>
                ×
              </button>
            </div>

            <div className="assignment-week-summary">
              <span className="week-number-badge">
                {assignmentTaskGroup.title}
              </span>
              <div>
                <b>{assignmentTaskGroup.period}</b>
                <small>이 주차에서 선택한 추천 항목만 표시됩니다.</small>
              </div>
            </div>

            {availableTasksForSelectedWeek.length === 0 ? (
              <div className="empty-state small">
                <h3>이 주차에 배치할 미배치 항목이 없습니다.</h3>
                <p>
                  이 주차의 추천 항목을 실행 계획 생성 화면에서 선택하거나, 이미
                  배치된 항목을 해제한 뒤 다시 시도하세요.
                </p>
              </div>
            ) : (
              <div className="assignment-task-options">
                {availableTasksForSelectedWeek.map((task) => (
                  <label
                    key={task.id}
                    className={`assignment-task-option ${assignmentModal.selectedTaskId === task.id ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="assignment-task"
                      checked={assignmentModal.selectedTaskId === task.id}
                      onChange={() =>
                        setAssignmentModal((prev) => ({
                          ...prev,
                          selectedTaskId: task.id,
                        }))
                      }
                    />
                    <span className="tag">{task.category}</span>
                    <div>
                      <b>{task.title}</b>
                      <small>{task.description}</small>
                      <em>예상 효과: {task.expected}</em>
                    </div>
                    <span className={`priority ${task.priority}`}>
                      {task.priority}
                    </span>
                  </label>
                ))}
              </div>
            )}

            <div className="assignment-modal-footer">
              <button className="ghost" onClick={closeAssignmentModal}>
                취소
              </button>
              <button
                className="primary"
                disabled={!assignmentModal.selectedTaskId}
                onClick={confirmAssignment}
              >
                이 날짜에 배치
              </button>
            </div>
          </section>
        </div>
      )}

      {confirmDialog && (
        <div
          className="modal-backdrop confirm-dialog-backdrop"
          onMouseDown={() => setConfirmDialog(null)}
        >
          <section
            className="crud-modal compact-modal confirm-dialog"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crud-modal-header">
              <div>
                <small>
                  {confirmDialog.tone === "danger" ? "삭제 확인" : "확인"}
                </small>
                <h2>{confirmDialog.title}</h2>
              </div>
              <button type="button" onClick={() => setConfirmDialog(null)}>
                ×
              </button>
            </div>
            <div className="crud-modal-body">
              <p>{confirmDialog.message}</p>
              <div className="modal-actions confirm-dialog-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => setConfirmDialog(null)}
                >
                  {confirmDialog.cancelLabel}
                </button>
                <button
                  type="button"
                  className={
                    confirmDialog.tone === "danger"
                      ? "danger-button"
                      : "primary"
                  }
                  onClick={() => {
                    const next = confirmDialog;
                    setConfirmDialog(null);
                    next.onConfirm?.();
                  }}
                >
                  {confirmDialog.confirmLabel}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {toastMessage && (
        <div className="restore-toast" role="status">
          {toastMessage}
        </div>
      )}
      </>
    </OwnerModalPortal>
  );
}
