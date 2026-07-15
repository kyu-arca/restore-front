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
선택 사업장 ID 저장              → common/authSession.js
브라우저 저장소                  → common/storage.js
CRUD API 공통 팩토리              → common/resourceApi.js
메뉴/라우터 경로                 → config.js
CSS                              → styles/
```

## 백엔드 연결 기준

백엔드가 연결된 화면은 각 기능 폴더의 `*Api.js`를 통해 데이터를 조회합니다.
예를 들어 상품 관리의 현재 연결 구조는 아래에서 확인할 수 있습니다.

```text
user/product/ProductListPage.jsx
user/product/productMockData.js
user/product/productApi.js
```

API가 확인되지 않은 기능은 endpoint를 임의로 만들지 않고 빈 상태 또는 이용 불가 상태를 표시합니다.

관리자 화면에서만 쓰는 테이블, 모달, 에디터 컴포넌트는 `admin/common/AdminPageComponents.jsx`에 모았습니다.
`admin/AdminPage.jsx`는 관리자 화면 상태와 페이지 흐름만 담당합니다.

## runtime 데이터 기준

로그인, 사업장, 대시보드와 일반 CRUD 화면은 실제 API 응답만 runtime 데이터로 사용합니다.
브라우저 저장소는 선택 사업장, 진행 중인 AI 작업 식별자처럼 새로고침 후 이어가기에 필요한 값에만 사용합니다.
장부, 상품 관리, 정부지원, 공지사항은 팀 병합이 끝날 때까지 기존 데이터 구조를 유지합니다.

```text
auth/                   # 로그인 상태, member, role, hasRole
common/authSession.js   # 선택 사업장 ID 저장
landing/auth/authApi.js # 실제 로그인/로그아웃/내 정보 조회 API 래퍼
common/storage.js       # localStorage read/write/remove 래퍼
common/apiClient.js     # VITE_API_BASE_URL, query params, Authorization 헤더 처리
common/resourceApi.js   # list/get/create/update/delete 공통 API 팩토리
```

백엔드 연결 시에는 `.env`의 `VITE_API_BASE_URL`을 우선 사용하고, 로컬에서는 현재 접속 host 기준으로 `localhost:8080` 또는 `127.0.0.1:8080`에 자동 연결합니다.
화면별 `*Api.js`의 `BASE_PATH`는 실제 API 경로에 맞춥니다.
인증 화면과 라우터, 헤더는 `auth/`의 `AuthProvider`/`useAuth` 기준으로 동작합니다.
