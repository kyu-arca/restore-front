export default function makeRoom(kind, target, nickname, businessName) {
  const owner = target.owner || target.author || "작성자";
  return {
    id: `ROOM-${target.id}-${Date.now()}`,
    kind,
    targetId: target.id,
    title: target.title,
    participants: [nickname, owner],
    partner: owner,
    updatedAt: "방금",
    unread: 0,
    messages: [
      { id: `SYS-${Date.now()}`, sender: "system", text: `${kind} 문의 대화방이 생성되었습니다.`, createdAt: "방금" },
      { id: `MSG-${Date.now()}`, sender: nickname, text: `${businessName}입니다. 글 보고 문의드립니다.`, createdAt: "방금" },
    ],
  };
}
