# re:store 프론트 src 구조

세미프로젝트 JSP 구조처럼 큰 영역을 먼저 나누는 방식으로 정리했습니다.

```text
src/
├─ App.jsx              # 앱 최상위 컴포넌트
├─ router.jsx           # URL 라우터
├─ config.jsx           # 라우터 경로, 사용자/관리자/커뮤니티/공개 메뉴 설정
├─ atoms.jsx            # 여러 화면에서 같이 쓰는 공통 UI 조각
├─ main.jsx             # React 진입점
├─ index.css            # 전체 공통 CSS 진입점
├─ assets/              # 이미지, SVG
├─ common/              # 공통 API 클라이언트, 공통 UI 데이터
├─ landing/             # 랜딩, 로그인, 회원가입, 공지사항, 혜택, 고객센터
├─ user/                # 사용자/사장님 관리화면
├─ admin/               # 관리자 화면
├─ community/           # 커뮤니티, 내가 작성한 글, 다이렉트 채팅
└─ styles/              # 영역별 CSS
```

## 수정 위치 기준

```text
랜딩/로그인/공지/혜택/고객센터 → landing/
사용자 관리화면                  → user/
관리자 화면                      → admin/
커뮤니티                         → community/
공통 UI                          → atoms.jsx
공통 API 요청                    → common/apiClient.js
메뉴/라우터 경로                 → config.jsx
CSS                              → styles/
```

## 백엔드 연결 기준

각 화면 폴더 안에 `*Api.js`와 `*MockData.js`가 같이 있습니다.
예를 들어 상품 관리를 DB와 연결할 때는 아래를 보면 됩니다.

```text
user/product/ProductListPage.jsx
user/product/productMockData.js
user/product/productApi.js
```

API 연결 후 해당 화면에서 mock import를 제거하면 그 기능만 DB 데이터로 전환할 수 있습니다.
