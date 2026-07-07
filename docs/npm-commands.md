# npm 명령어 별칭 정리

이 문서는 npm에서 자주 쓰는 명령어의 축약형, 별칭, 주요 기능을 정리합니다.

## 명령어 별칭

| 자주 쓰는 명령어          | 같은 의미의 별칭                          | 기능                                                      |
| ------------------------- | ----------------------------------------- | --------------------------------------------------------- |
| `npm install`             | `npm i`, `npm add`, `npm in`, `npm ins`   | 의존성을 설치합니다.                                      |
| `npm install <package>`   | `npm i <package>`                         | 패키지를 설치하고 기본적으로 `dependencies`에 추가합니다. |
| `npm uninstall <package>` | `npm remove`, `npm rm`, `npm r`, `npm un` | 패키지를 제거합니다.                                      |
| `npm run <script>`        | `npm run-script <script>`                 | `package.json`의 `scripts`에 등록된 명령을 실행합니다.    |
| `npm ls`                  | `npm list`                                | 설치된 패키지 트리를 확인합니다.                          |
| `npm update`              | `npm up`, `npm upgrade`, `npm u`          | 허용된 버전 범위 안에서 패키지를 업데이트합니다.          |
| `npm exec`                | `npm x`                                   | 로컬 또는 원격 npm 패키지의 실행 파일을 실행합니다.       |
| `npm init`                | `npm create`                              | 새 `package.json`을 만들거나 create 도구를 실행합니다.    |
| `npm view <package>`      | `npm info`, `npm show`, `npm v`           | registry에 등록된 패키지 정보를 확인합니다.               |
| `npm explain <package>`   | `npm why <package>`                       | 특정 패키지가 왜 설치됐는지 확인합니다.                   |
| `npm config`              | `npm c`                                   | npm 설정을 조회하거나 수정합니다.                         |
| `npm dedupe`              | `npm ddp`                                 | 중복된 의존성 트리를 정리합니다.                          |
| `npm rebuild`             | `npm rb`                                  | 네이티브 패키지 등을 다시 빌드합니다.                     |
| `npm test`                | `npm run test`                            | `test` script를 실행합니다.                               |
| `npm start`               | `npm run start`                           | `start` script를 실행합니다.                              |
| `npm stop`                | `npm run stop`                            | `stop` script를 실행합니다.                               |
| `npm restart`             | `npm run restart`                         | `restart` script를 실행합니다.                            |
| `npm ci`                  | `npm clean-install`, `npm ic`             | `package-lock.json` 기준으로 깨끗하게 재설치합니다.       |
| `npm audit`               | 별칭 없음                                 | 알려진 보안 취약점을 검사합니다.                          |
| `npm outdated`            | 별칭 없음                                 | 설치된 패키지와 최신 버전 차이를 확인합니다.              |
| `npm prune`               | 별칭 없음                                 | `package.json`에 없는 불필요한 패키지를 제거합니다.       |
| `npm cache`               | 별칭 없음                                 | npm cache를 확인하거나 정리합니다.                        |
| `npm pkg`                 | 별칭 없음                                 | `package.json` 값을 CLI로 조회하거나 수정합니다.          |
| `npm doctor`              | 별칭 없음                                 | npm 환경 상태를 진단합니다.                               |

## 설치 옵션 축약형

| 명령어                      | 같은 의미                  | 기능                                                  |
| --------------------------- | -------------------------- | ----------------------------------------------------- |
| `npm i <package>`           | `npm install <package>`    | 일반 의존성으로 설치합니다.                           |
| `npm i -D <package>`        | `npm install --save-dev`   | 개발 의존성인 `devDependencies`에 설치합니다.         |
| `npm i -g <package>`        | `npm install --global`     | 전역 패키지로 설치합니다.                             |
| `npm i -E <package>`        | `npm install --save-exact` | `^` 없이 정확한 버전으로 저장합니다.                  |
| `npm i --no-save <package>` | 동일                       | `package.json`에 저장하지 않고 설치합니다.            |
| `npm i --package-lock-only` | 동일                       | `node_modules`는 건드리지 않고 lockfile만 갱신합니다. |
| `npm i --omit=dev`          | 동일                       | 개발 의존성을 제외하고 설치합니다.                    |
| `npm i --ignore-scripts`    | 동일                       | 설치 중 패키지의 lifecycle script 실행을 막습니다.    |
| `npm i --dry-run`           | 동일                       | 실제 변경 없이 어떤 작업이 일어날지 미리 확인합니다.  |

## 점검/복구 명령어

| 명령어                    | 기능                                                             |
| ------------------------- | ---------------------------------------------------------------- |
| `npm ls --depth=0`        | 최상위 의존성의 실제 설치 버전을 확인합니다.                     |
| `npm outdated`            | 설치된 버전, 허용 범위 최신 버전, registry 최신 버전을 봅니다.   |
| `npm audit`               | `package-lock.json` 기준으로 알려진 취약점을 검사합니다.         |
| `npm audit --omit=dev`    | 운영 의존성만 대상으로 취약점을 검사합니다.                      |
| `npm audit fix`           | 가능한 범위에서 취약한 의존성을 자동 업데이트합니다.             |
| `npm audit fix --dry-run` | 실제 수정 없이 `audit fix`가 무엇을 바꿀지 확인합니다.           |
| `npm audit signatures`    | registry signature와 provenance attestation을 검증합니다.        |
| `npm explain <package>`   | 특정 패키지가 어떤 의존성 때문에 설치됐는지 추적합니다.          |
| `npm prune`               | `package.json`에 없는 extraneous 패키지를 제거합니다.            |
| `npm dedupe`              | 중복 설치된 의존성 트리를 가능한 한 평평하게 정리합니다.         |
| `npm rebuild`             | 네이티브 모듈이나 설치 script가 필요한 패키지를 다시 빌드합니다. |
| `npm cache verify`        | npm cache 무결성을 확인하고 정리합니다.                          |
| `npm cache clean --force` | npm cache를 강제로 삭제합니다. 문제가 있을 때만 사용합니다.      |
| `npm doctor`              | npm, Node.js, registry, 권한, cache 상태를 진단합니다.           |

## 설정/정보 조회 명령어

| 명령어                            | 기능                                           |
| --------------------------------- | ---------------------------------------------- |
| `npm config get registry`         | 현재 사용하는 npm registry 주소를 확인합니다.  |
| `npm config set registry <url>`   | npm registry 주소를 설정합니다.                |
| `npm config list`                 | 현재 npm 설정 목록을 확인합니다.               |
| `npm pkg get scripts`             | `package.json`의 `scripts` 값을 조회합니다.    |
| `npm pkg set type=module`         | `package.json`에 값을 설정합니다.              |
| `npm pkg delete scripts.test`     | `package.json`의 특정 값을 삭제합니다.         |
| `npm view <package> version`      | registry의 최신 패키지 버전을 확인합니다.      |
| `npm view <package> versions`     | registry에 올라온 모든 버전 목록을 확인합니다. |
| `npm view <package> dependencies` | 패키지의 의존성 정보를 확인합니다.             |

## 배포 관련 명령어

이 프로젝트는 `package.json`에 `"private": true`가 있으므로 일반적으로 npm 배포 대상은 아닙니다. 패키지를 배포하는 프로젝트에서는 아래 명령을 사용합니다.

| 명령어                        | 기능                                              |
| ----------------------------- | ------------------------------------------------- |
| `npm login`                   | npm registry 계정에 로그인합니다.                 |
| `npm logout`                  | npm registry 계정에서 로그아웃합니다.             |
| `npm whoami`                  | 현재 로그인된 npm 계정을 확인합니다.              |
| `npm version patch`           | patch 버전을 올리고 git tag를 만들 수 있습니다.   |
| `npm version minor`           | minor 버전을 올리고 git tag를 만들 수 있습니다.   |
| `npm version major`           | major 버전을 올리고 git tag를 만들 수 있습니다.   |
| `npm publish --dry-run`       | 실제 배포 없이 배포될 파일을 미리 확인합니다.     |
| `npm publish --access public` | scoped public 패키지를 npm registry에 배포합니다. |

## 자주 쓰는 예시

### 전체 의존성 설치

```bash
npm install
npm i
```

두 명령은 같은 의미입니다. 현재 프로젝트의 `package.json`과 `package-lock.json`을 기준으로 의존성을 설치합니다.

### 패키지 설치

```bash
npm install react-router
npm i react-router
```

두 명령은 같은 의미입니다. 패키지를 설치하고 `dependencies`에 기록합니다.

### 특정 버전 설치

```bash
npm i react@latest
npm i react@19.2.7
```

`@latest`는 registry의 latest tag 버전을 설치하고, `@19.2.7`처럼 쓰면 특정 버전을 설치합니다.

### 개발용 패키지 설치

```bash
npm install --save-dev prettier
npm i -D prettier
```

두 명령은 같은 의미입니다. 빌드, 린트, 포맷, 테스트처럼 개발 중에만 필요한 패키지에 사용합니다.

### 정확한 버전으로 설치

```bash
npm install --save-exact prettier
npm i -E prettier
```

두 명령은 같은 의미입니다. `^3.8.4`가 아니라 `3.8.4`처럼 정확한 버전으로 저장합니다.

### 패키지 제거

```bash
npm uninstall prettier
npm rm prettier
```

두 명령은 같은 의미입니다. `node_modules`, `package.json`, `package-lock.json`에서 패키지를 제거합니다.

### 패키지 실행

```bash
npm exec prettier -- --check .
npm x prettier -- --check .
npx prettier --check .
```

`npm exec`와 `npm x`는 같은 의미입니다. `npx`도 패키지 실행에 자주 쓰이지만, 최신 npm에서는 `npm exec`를 명시적으로 쓰는 방식이 더 분명합니다.

### 새 프로젝트 생성

```bash
npm create vite@latest my-app -- --template react
npm init vite@latest my-app -- --template react
```

두 명령은 같은 의미입니다. `npm create <name>`은 내부적으로 `create-<name>` 패키지를 실행합니다.

### script 실행

```bash
npm run dev
npm run build
npm run lint
```

`package.json`의 `scripts`에 등록된 명령을 실행합니다.

이 프로젝트의 script는 다음과 같습니다.

| script         | 실행 명령              | 기능                    |
| -------------- | ---------------------- | ----------------------- |
| `dev`          | `npm run dev`          | Vite 개발 서버 실행     |
| `build`        | `npm run build`        | 프로덕션 빌드 생성      |
| `test`         | `npm run test`         | Vitest 테스트 실행      |
| `test:watch`   | `npm run test:watch`   | Vitest watch 모드 실행  |
| `lint`         | `npm run lint`         | ESLint 검사             |
| `format`       | `npm run format`       | Prettier 자동 포맷      |
| `format:check` | `npm run format:check` | Prettier 포맷 검사      |
| `preview`      | `npm run preview`      | 빌드 결과 로컬 미리보기 |

## PowerShell 참고

Windows PowerShell에서 `npm.ps1` 실행 정책 오류가 나면 `npm.cmd`를 사용하면 됩니다.

```bash
npm.cmd i
npm.cmd run dev
```
