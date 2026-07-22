import { isCommunityContentEmpty } from "../common/communityContent";

const writeCopyByCategory = {
  free: {
    badge: "새 자유게시판 글",
    title: "자유게시판 글 작성",
    description:
      "오늘 있었던 일이나 궁금한 내용을 다른 사장님들과 공유해보세요.",
  },
  collab: {
    badge: "새 협업 모집",
    title: "협업 모집글 작성",
    description:
      "함께할 사장님을 찾을 수 있도록 협업 목적과 역할, 진행 기간을 구체적으로 알려주세요.",
  },
  trade: {
    badge: "새 재고거래 글",
    title: "재고거래 글 작성",
    description: "거래할 품목의 수량과 가격, 거래 지역을 정확하게 알려주세요.",
  },
};

export function getCommunityWriteCopy(category) {
  return writeCopyByCategory[category] || writeCopyByCategory.free;
}

export function validateCommunityWriteForm(form = {}) {
  const errors = {};

  if (!String(form.title || "").trim()) {
    errors.title = "제목을 입력해 주세요.";
  }

  if (isCommunityContentEmpty(form.content)) {
    errors.content =
      form.category === "collab"
        ? "모집 내용을 입력해 주세요."
        : "내용을 작성해 주세요.";
  }

  if (form.category === "free") return errors;

  if (form.category === "trade") {
    if (!String(form.product || "").trim()) {
      errors.product = "품목을 입력해 주세요.";
    }
    if (!String(form.quantity || "").trim()) {
      errors.quantity = "수량을 입력해 주세요.";
    }
    if (
      form.price === "" ||
      form.price === null ||
      form.price === undefined ||
      !Number.isFinite(Number(form.price))
    ) {
      errors.price = "가격을 입력해 주세요.";
    }
    if (!String(form.region || "").trim()) {
      errors.region = "거래지역을 입력해 주세요.";
    }
    return errors;
  }

  if (form.category !== "collab") return errors;
  if (!String(form.recruitRole || "").trim()) {
    errors.recruitRole = "모집 역할을 입력해 주세요.";
  }
  if (
    !Number.isFinite(Number(form.recruitCount)) ||
    Number(form.recruitCount) < 1
  ) {
    errors.recruitCount = "모집 인원은 1명 이상 입력해 주세요.";
  }
  if (!String(form.deadline || "").trim()) {
    errors.deadline = "모집 마감일을 선택해 주세요.";
  }
  if (!String(form.periodStart || "").trim()) {
    errors.periodStart = "진행 시작일을 선택해 주세요.";
  }
  if (!String(form.periodEnd || "").trim()) {
    errors.periodEnd = "진행 종료일을 선택해 주세요.";
  }
  if (
    form.periodStart &&
    form.periodEnd &&
    String(form.periodStart) > String(form.periodEnd)
  ) {
    errors.periodEnd = "진행 종료일은 시작일 이후로 선택해 주세요.";
  }
  if (!String(form.businessType || "").trim()) {
    errors.businessType = "찾는 업종을 선택해 주세요.";
  }
  if (!String(form.region || "").trim()) {
    errors.region = "지역을 입력해 주세요.";
  }

  return errors;
}
