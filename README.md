# restore-ai-front

## 실행 방법

프로젝트 루트에서 실행합니다.

```bash
npm install
npm run dev
```

라우터는 `react-router@7.17.0`만 사용합니다. `react-router-dom`은 사용하지 않습니다.

## 중요

`AppRouter.jsx`는 반드시 아래 파일을 불러와야 합니다.

```jsx
import RestoreFullPrototype from "./RestoreFullPrototype";
```

`RestoreFullPrototype_v10`을 불러오면 상품·폐기·재고 거래 화면이 나오지 않습니다.

## 커뮤니티 분리 구조

- 개인 관리 화면: `/app`
- 커뮤니티 화면: `/community`
- 개인 사이드바의 `커뮤니티` 버튼을 누르면 독립 커뮤니티 화면으로 이동합니다.
- 재고 거래는 개인 메뉴에서 제거하고 커뮤니티 상단의 `재고 거래` 탭으로 이동했습니다.

## 테스트 로그인

- 사장님: kimsajang@restoreai.store / password123! → /app
- 관리자: admin / 1234 → /admin
- 일반 사용자 사이드바에는 관리자 메뉴가 표시되지 않습니다.

## 추가 화면

- 장부 관리: 장부 메인, 매출 입력, 지출 입력, 장부 상세
- 데이터 연동: POS, 배달앱, 정산 파일 업로드, 연동 이력
- 구독: 상품 선택, 결제, 완료, 상세, 취소

## 별도 POS

- POS 주소: `/pos`
- 개인 관리 화면의 `데이터 연동 > POS 데이터 > POS 실행` 버튼으로 이동합니다.
- 상품 선택, 주문 수량, 할인, 주문 보류, 카드·현금·계좌이체·플랫폼 결제, 영수증, 거래 내역, 환불, 재고 현황을 테스트할 수 있습니다.

## POS 이동

개인 관리 화면의 사이드바에서 `POS`를 누르면 `/pos`로 바로 이동합니다. 데이터 연동 메뉴에는 POS 데이터 화면이 없습니다.
