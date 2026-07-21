import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CommunityWritePage from "./CommunityWritePage";
import {
  getCommunityWriteCopy,
  validateCommunityWriteForm,
} from "./communityWriteForm";

describe("community collaboration write form", () => {
  it("협업 작성 화면에 협업 전용 문구를 제공한다", () => {
    expect(getCommunityWriteCopy("collab")).toEqual({
      badge: "새 협업 모집",
      title: "협업 모집글 작성",
      description:
        "함께할 사장님을 찾을 수 있도록 협업 목적과 역할, 진행 기간을 구체적으로 알려주세요.",
    });
  });

  it("협업 필수 항목과 진행 기간을 검증한다", () => {
    expect(
      validateCommunityWriteForm({
        category: "collab",
        recruitCount: 0,
      }),
    ).toEqual({
      title: "제목을 입력해 주세요.",
      content: "모집 내용을 입력해 주세요.",
      recruitRole: "모집 역할을 입력해 주세요.",
      recruitCount: "모집 인원은 1명 이상 입력해 주세요.",
      deadline: "모집 마감일을 선택해 주세요.",
      periodStart: "진행 시작일을 선택해 주세요.",
      periodEnd: "진행 종료일을 선택해 주세요.",
      businessType: "찾는 업종을 선택해 주세요.",
      region: "지역을 입력해 주세요.",
    });
  });

  it("빈 협업 글 제출 시 alert 대신 화면 내부 오류를 표시한다", () => {
    const onSubmit = vi.fn();
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <CommunityWritePage
        mode="collab"
        currentDistrict=""
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "게시글 등록하기" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "필수 입력 항목을 확인해 주세요.",
    );
    expect(screen.getByLabelText(/제목/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByText("모집 내용을 입력해 주세요.")).toBeInTheDocument();
    expect(screen.getByLabelText("협업 진행 시작일")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(onSubmit).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
