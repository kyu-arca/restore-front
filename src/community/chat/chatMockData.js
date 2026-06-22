import { ownerAccountsSeed } from "../../user/business/businessMockData";
import { initialTradePosts as tradePostsSeed } from "../communityMockData";

export { tradePostsSeed, ownerAccountsSeed };

export const directChatSeedRooms = [
  { id: "CHAT-1", type: "재고거래", title: "원두 보관통 거래 문의", partner: "리본사장", last: "사진 확인 후 오늘 오후에 다시 말씀드릴게요.", time: "10:42", messages: [{sender:"모어사장", text:"안녕하세요. 원두 보관통 아직 가능할까요?", time:"10:40"}, {sender:"나", text:"네, 가능합니다. 상태 사진 보내드릴게요.", time:"10:42"}] },
  { id: "CHAT-2", type: "협업", title: "꽃집 시즌 세트 협업", partner: "꽃길대표", last: "구성안 먼저 공유드릴게요.", time: "어제", messages: [{sender:"꽃길대표", text:"협업 글 보고 문의드립니다.", time:"어제"}, {sender:"나", text:"가능합니다. 진행 범위를 먼저 맞춰볼까요?", time:"어제"}] },
  { id: "CHAT-3", type: "재고거래", title: "컵홀더 소량 나눔", partner: "문구사장", last: "완료 처리했습니다.", time: "월요일", messages: [{sender:"문구사장", text:"수령 완료했습니다. 감사합니다.", time:"월요일"}] },
];

