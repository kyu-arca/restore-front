const KAKAO_MAPS_SDK_URL = "https://dapi.kakao.com/v2/maps/sdk.js";
const DEFAULT_KAKAO_MAP_LIBRARIES = ["services"];
const KAKAO_MAPS_SCRIPT_ID = "restore-kakao-maps-sdk";

let kakaoMapsSdkPromise = null;

function resolveKakaoMaps(kakao) {
  return new Promise((resolve) => {
    if (typeof kakao?.maps?.load === "function") {
      kakao.maps.load(() => resolve(kakao));
      return;
    }

    resolve(kakao);
  });
}

export function getKakaoMapAppKey(env = import.meta.env) {
  return String(
    env?.VITE_KAKAO_MAP_JAVASCRIPT_KEY || env?.VITE_KAKAO_MAP_APP_KEY || "",
  ).trim();
}

export function buildKakaoMapsSdkUrl(
  appKey,
  { libraries = DEFAULT_KAKAO_MAP_LIBRARIES } = {},
) {
  if (!appKey) {
    throw new Error("Kakao Maps JavaScript app key is required.");
  }

  const url = new URL(KAKAO_MAPS_SDK_URL);
  url.searchParams.set("appkey", appKey);
  if (libraries.length) {
    url.searchParams.set("libraries", libraries.join(","));
  }
  url.searchParams.set("autoload", "false");
  return url.toString();
}

export function loadKakaoMapsSdk({
  appKey = getKakaoMapAppKey(),
  documentRef = typeof document === "undefined" ? null : document,
  windowRef = typeof window === "undefined" ? null : window,
} = {}) {
  if (!documentRef || !windowRef) {
    return Promise.reject(
      new Error("Kakao Maps SDK can only be loaded in a browser."),
    );
  }

  if (windowRef.kakao?.maps?.services) {
    return resolveKakaoMaps(windowRef.kakao);
  }

  if (!appKey) {
    return Promise.reject(
      new Error("Kakao Maps JavaScript key is not configured."),
    );
  }

  if (kakaoMapsSdkPromise) return kakaoMapsSdkPromise;

  kakaoMapsSdkPromise = new Promise((resolve, reject) => {
    const onLoad = () => {
      if (!windowRef.kakao?.maps) {
        kakaoMapsSdkPromise = null;
        reject(new Error("Kakao Maps SDK loaded without kakao.maps."));
        return;
      }

      resolveKakaoMaps(windowRef.kakao).then(resolve);
    };
    const onError = () => {
      kakaoMapsSdkPromise = null;
      reject(new Error("Failed to load Kakao Maps SDK."));
    };

    if (windowRef.kakao?.maps) {
      resolveKakaoMaps(windowRef.kakao).then(resolve);
      return;
    }

    const existingScript = documentRef.getElementById(KAKAO_MAPS_SCRIPT_ID);
    if (existingScript) {
      existingScript.addEventListener("load", onLoad, { once: true });
      existingScript.addEventListener("error", onError, { once: true });
      return;
    }

    const script = documentRef.createElement("script");
    script.id = KAKAO_MAPS_SCRIPT_ID;
    script.async = true;
    script.src = buildKakaoMapsSdkUrl(appKey);
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    documentRef.head.appendChild(script);
  });

  return kakaoMapsSdkPromise;
}

function toText(value) {
  return String(value || "").trim();
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function normalizeKakaoPlace(place = {}) {
  const lat = toNumber(place.y);
  const lng = toNumber(place.x);

  return {
    kakaoPlaceId: toText(place.id),
    placeName: toText(place.place_name),
    address: toText(place.road_address_name) || toText(place.address_name),
    roadAddress: toText(place.road_address_name),
    jibunAddress: toText(place.address_name),
    coordinates: lat === null || lng === null ? null : { lat, lng },
  };
}

export function getRegionCodeSummary(regionResults = []) {
  const legalDong = regionResults.find((item) => item.region_type === "B");
  const administrativeDong = regionResults.find(
    (item) => item.region_type === "H",
  );

  return {
    legalDongCode: toText(legalDong?.code),
    legalDongName: toText(legalDong?.address_name),
    administrativeDongCode: toText(administrativeDong?.code),
    administrativeDongName: toText(administrativeDong?.address_name),
  };
}

export function getAddressMetadataReset() {
  return {
    kakaoPlaceId: "",
    placeName: "",
    roadAddress: "",
    jibunAddress: "",
    coordinates: null,
    legalDongCode: "",
    legalDongName: "",
    administrativeDongCode: "",
    administrativeDongName: "",
  };
}

export function shouldAutoApplyKakaoPlaceName(currentName, placeName) {
  const normalizedCurrentName = toText(currentName);
  const normalizedPlaceName = toText(placeName);

  return Boolean(normalizedPlaceName && !normalizedCurrentName);
}

export function hasKakaoPlaceNameSuggestion(currentName, placeName) {
  const normalizedCurrentName = toText(currentName);
  const normalizedPlaceName = toText(placeName);

  return Boolean(
    normalizedPlaceName && normalizedCurrentName !== normalizedPlaceName,
  );
}
