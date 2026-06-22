import { pageHelpItems } from "./pageHelpConfig";

export function getPageHelp(page) {
  return pageHelpItems.find((item) => item.match(page)) || {
    title: "현재 화면 사용 방법",
    summary: "이 화면에서 확인할 항목을 순서대로 살펴보세요.",
    steps: ["화면 제목과 안내 문구를 먼저 확인합니다.", "필수 입력값이 있는 경우 빠짐없이 입력합니다.", "저장, 조회, 이동 버튼을 눌러 다음 단계로 진행합니다."],
    note: "더 자세한 문의는 사장님 프로필 메뉴의 고객센터에서 남길 수 있습니다.",
  };
}
