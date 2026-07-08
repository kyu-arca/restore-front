# apiClient 기본 요청

`apiClient`는 `src/common/apiClient.js`에서 가져와 사용합니다.

```js
import apiClient from "../common/apiClient";
```

## 기본 규칙

`apiClient`는 query params만 `params`로 명시하고, 요청 body는 두 번째 인자로 받습니다.

- query string은 `params`
- 일반 객체 body는 JSON으로 전송됩니다.
- `FormData` body는 multipart로 전송됩니다.
- `Content-Type`은 직접 지정하지 않습니다.

```js
await apiClient.get("/product", {
  params: { page: 1, size: 20 },
});

await apiClient.post("/product", { name: "아메리카노" });

await apiClient.post("/product", formData);

await apiClient.post(
  "/product",
  { name: "아메리카노" },
  {
    params: { preview: true },
  },
);

await apiClient.post("/product", formData, {
  params: { draft: true },
});
```

body가 없고 `context`, `headers`, `signal` 같은 요청 옵션만 필요하면 두 번째 인자로 options 객체를 넘길 수 있습니다.
단, 실제 JSON body가 `context`, `headers`, `params`, `json` 같은 옵션 키만 가진 객체라면 `{ json: payload }`로 감싸서 보냅니다.

## 채팅과 WebSocket

`apiClient`는 REST 요청용입니다. SockJS/STOMP 채팅 연결에는 직접 사용하지 않습니다.
대신 연결 직전에 `apiClient.getAccessToken()` 또는 `apiClient.refreshAccessToken()`으로 access token을 확보한 뒤, STOMP `CONNECT` 헤더에 넣습니다.

`@stomp/stompjs`에서는 `connectHeaders`를 `Client` 생성 시 넘기거나, `activate()` 호출 전에 설정합니다.

```js
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import apiClient from "../common/apiClient";

const token =
  apiClient.getAccessToken() || (await apiClient.refreshAccessToken());

const client = new Client({
  webSocketFactory: () => new SockJS("/ws/chat"),
  connectHeaders: {
    Authorization: `Bearer ${token}`,
  },
});

client.activate();
```

이미 생성된 `Client`를 재사용한다면 `activate()` 전에 `connectHeaders`를 갱신합니다.

```js
const token =
  apiClient.getAccessToken() || (await apiClient.refreshAccessToken());

client.connectHeaders = {
  Authorization: `Bearer ${token}`,
};

client.activate();
```

채팅 연결이 인증 문제로 실패하면 access token을 다시 refresh한 뒤, 기존 연결을 종료하고 `connectHeaders`를 새 토큰으로 바꿔 재연결합니다.

```js
const token = await apiClient.refreshAccessToken();

await client.deactivate();

client.connectHeaders = {
  Authorization: `Bearer ${token}`,
};

client.activate();
```

## GET + query params

`params`로 넘기면 query string으로 붙습니다.

```js
const products = await apiClient.get("/product", {
  params: {
    page: 1,
    size: 20,
    category: "음료",
  },
});
```

요청 URL:

```text
GET /product?page=1&size=20&category=음료
```

## JSON 보내기

`post`, `put`, `patch`의 두 번째 인자에 일반 객체를 넣으면 JSON body로 전송됩니다.

```js
const created = await apiClient.post("/product", {
  name: "아메리카노",
  price: 4500,
});
```

```js
const updated = await apiClient.put("/product/PROD-001", {
  name: "아이스 아메리카노",
  price: 4800,
});
```

```js
const patched = await apiClient.patch("/product/PROD-001", {
  status: "모집중",
});
```

## FormData 보내기

`FormData`는 두 번째 인자로 그대로 넣습니다.

```js
const formData = new FormData();
formData.append("name", "아메리카노");
formData.append("price", "4500");
formData.append("image", file);

const result = await apiClient.post("/product", formData);
```

수정 요청도 같은 방식입니다.

```js
const formData = new FormData();
formData.append("name", "아이스 아메리카노");
formData.append("image", file);

await apiClient.put("/product/PROD-001", formData);
```

`Content-Type`은 직접 지정하지 않습니다. 브라우저가 `multipart/form-data` boundary를 자동으로 설정해야 합니다.

## 인증이 필요한 파일과 이미지 받기

인증이 필요한 파일이나 이미지는 `<img src="/api/...">`처럼 URL을 직접 넣지 않습니다.
브라우저의 일반 이미지 요청은 `Authorization` 헤더를 붙일 수 없기 때문입니다.

REST API로 파일을 받아야 하면 `apiClient.getBlob()`을 사용합니다. `apiClient`가 access token과 refresh 처리를 같은 방식으로 적용합니다.

```js
const blob = await apiClient.getBlob(`/members/${memberId}/profile-image`);
const objectUrl = URL.createObjectURL(blob);

setProfileImageUrl(objectUrl);
```

React 컴포넌트에서는 object URL을 만든 뒤 cleanup에서 해제합니다.

```js
useEffect(() => {
  let active = true;
  let objectUrl = "";

  apiClient
    .getBlob(`/members/${memberId}/profile-image`)
    .then((blob) => {
      objectUrl = URL.createObjectURL(blob);
      if (active) setProfileImageUrl(objectUrl);
    })
    .catch(() => {
      if (active) setProfileImageUrl("");
    });

  return () => {
    active = false;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  };
}, [memberId]);
```

공개 이미지처럼 인증이 필요 없는 리소스만 `<img src="...">`로 직접 연결합니다.
인증이 필요한 회원 프로필 이미지, 첨부 파일 미리보기, 비공개 다운로드는 `getBlob()`을 사용합니다.

## DELETE

```js
await apiClient.delete("/product/PROD-001");
```

query params가 필요한 삭제 요청은 이렇게 보냅니다.

```js
await apiClient.delete("/product/PROD-001", {
  params: {
    reason: "duplicate",
  },
});
```

## 응답 사용하기

JSON 응답은 바로 객체로 받을 수 있습니다.

```js
const product = await apiClient.get("/product/PROD-001");

console.log(product.id);
console.log(product.name);
console.log(product.price);
```

목록 응답도 그대로 변수에 담아 사용합니다.

```js
const products = await apiClient.get("/product", {
  params: {
    page: 1,
    size: 20,
  },
});

products.forEach((product) => {
  console.log(product.name);
});
```

생성/수정 응답도 반환값을 받아 화면 상태에 반영할 수 있습니다.

```js
const created = await apiClient.post("/product", {
  name: "라떼",
  price: 5000,
});

setProducts((prev) => [created, ...prev]);
```

```js
const updated = await apiClient.patch("/product/PROD-001", {
  status: "모집중",
});

setProducts((prev) =>
  prev.map((product) => (product.id === updated.id ? updated : product)),
);
```

응답이 `204 No Content`이면 반환값은 `null`입니다.

```js
const result = await apiClient.delete("/product/PROD-001");

if (result === null) {
  setProducts((prev) => prev.filter((product) => product.id !== "PROD-001"));
}
```

서버가 JSON이 아닌 text를 보내면 문자열로 받을 수 있습니다.

```js
const message = await apiClient.get("/health");

console.log(message);
```
