# apiClient 기본 요청

`apiClient`는 `src/common/apiClient.js`에서 가져와 사용합니다.

```js
import apiClient from "../common/apiClient";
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

`post`, `put`, `patch`의 두 번째 인자로 객체를 넘기면 JSON body로 전송됩니다.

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
  status: "판매중",
});
```

## FormData 보내기

`FormData`는 두 번째 인자로 넣지 말고, 세 번째 인자의 `body`로 넣습니다.

```js
const formData = new FormData();
formData.append("name", "아메리카노");
formData.append("price", "4500");
formData.append("image", file);

const result = await apiClient.post("/product", undefined, {
  body: formData,
});
```

수정 요청도 같은 방식입니다.

```js
const formData = new FormData();
formData.append("name", "아이스 아메리카노");
formData.append("image", file);

await apiClient.put("/product/PROD-001", undefined, {
  body: formData,
});
```

`Content-Type`은 직접 지정하지 않습니다. 브라우저가 `multipart/form-data` boundary를 자동으로 설정해야 합니다.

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
  status: "판매중",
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
