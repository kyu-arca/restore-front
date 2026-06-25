# re:store 프론트 src 구조

세미프로젝트 JSP 구조처럼 큰 영역을 먼저 나누는 방식으로 정리했습니다.

```text
src/
├─ App.jsx              # 앱 최상위 컴포넌트
├─ router.jsx           # URL 라우터
├─ config.js            # 라우터 경로, 사용자/관리자/커뮤니티/공개 메뉴 설정
├─ main.jsx             # React 진입점
├─ index.css            # 전체 공통 CSS 진입점
├─ assets/              # 이미지, SVG
├─ atoms/               # 여러 화면에서 같이 쓰는 공통 UI 조각
├─ auth/                # API 인증 컨텍스트와 실제 로그인 전환용 코드
├─ common/              # 공통 API, 세션, 저장소, 공통 UI 데이터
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
공통 UI                          → atoms/
공통 API 요청                    → common/apiClient.js
로그인/권한 상태                 → auth/
mock 계정/사업장 선택값          → common/authSession.js
브라우저 저장소                  → common/storage.js
CRUD API 공통 팩토리              → common/resourceApi.js
메뉴/라우터 경로                 → config.js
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

관리자 화면에서만 쓰는 테이블, 모달, 에디터 컴포넌트는 `admin/common/AdminPageComponents.jsx`에 모았습니다.
`admin/AdminPage.jsx`는 관리자 화면 상태와 페이지 흐름만 담당합니다.

## 현재 mock 유지 방식

아직 백엔드가 완전히 붙기 전이므로 화면 데이터는 `*MockData.js`와 일부 localStorage 기반 공유 데이터로 유지합니다.
다만 직접 `localStorage`를 여러 화면에서 만지지 않도록 세션/저장소 접근은 아래 파일로 모았습니다.

```text
auth/                   # 로그인 상태, member, role, hasRole, mock 로그인 상태
common/authSession.js   # mock 계정/사업장 선택값 저장
landing/auth/authApi.js # 실제 로그인/로그아웃/내 정보 조회 API 래퍼
common/storage.js       # localStorage read/write/remove 래퍼
common/apiClient.js     # VITE_API_BASE_URL, query params, Authorization 헤더 처리
common/resourceApi.js   # list/get/create/update/delete 공통 API 팩토리
```

백엔드 연결 시에는 `.env`의 `VITE_API_BASE_URL`을 우선 사용하고, 로컬에서는 현재 접속 host 기준으로 `localhost:8080` 또는 `127.0.0.1:8080`에 자동 연결합니다.
화면별 `*Api.js`의 `BASE_PATH`는 실제 API 경로에 맞춥니다.
인증 화면과 라우터, 헤더는 `auth/`의 `AuthProvider`/`useAuth` 기준으로 동작합니다.
mock을 계속 보여줘야 하는 화면은 `common/resourceApi.js`의 `fetchWithMockFallback(apiCall, fallback)`을 사용하면 API 실패 시 기존 mock 데이터로 내려갈 수 있습니다.
