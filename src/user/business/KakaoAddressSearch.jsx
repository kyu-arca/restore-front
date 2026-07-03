import { useCallback, useEffect, useRef, useState } from "react";
import {
  getRegionCodeSummary,
  loadKakaoMapsSdk,
  normalizeKakaoPlace,
} from "@/common/kakaoMapAddress";

const SEARCH_STATUS_MESSAGE = {
  missingKeyword: "검색할 사업장명이나 주소를 입력하세요.",
  noResult: "검색 결과가 없습니다. 도로명, 지번, 상호명을 다시 확인하세요.",
  loadFailed: "카카오맵 주소 검색을 불러오지 못했습니다.",
  missingAppKey: "카카오맵 JavaScript 키가 설정되지 않았습니다. VITE_KAKAO_MAP_JAVASCRIPT_KEY를 확인하세요.",
};

function getSearchErrorMessage(error) {
  if (error?.message === "Kakao Maps JavaScript key is not configured.") {
    return SEARCH_STATUS_MESSAGE.missingAppKey;
  }

  return SEARCH_STATUS_MESSAGE.loadFailed;
}

function searchPlaces(kakao, keyword) {
  return new Promise((resolve, reject) => {
    const places = new kakao.maps.services.Places();

    places.keywordSearch(keyword, (data, status) => {
      if (status === kakao.maps.services.Status.OK) {
        resolve(data.map(normalizeKakaoPlace).filter((item) => item.address));
        return;
      }

      if (status === kakao.maps.services.Status.ZERO_RESULT) {
        resolve([]);
        return;
      }

      reject(new Error("Kakao place search failed."));
    });
  });
}

function findRegionCodes(kakao, coordinates) {
  return new Promise((resolve, reject) => {
    if (!coordinates) {
      resolve(getRegionCodeSummary([]));
      return;
    }

    const geocoder = new kakao.maps.services.Geocoder();
    geocoder.coord2RegionCode(coordinates.lng, coordinates.lat, (data, status) => {
      if (status === kakao.maps.services.Status.OK) {
        resolve(getRegionCodeSummary(data));
        return;
      }

      reject(new Error("Kakao region lookup failed."));
    });
  });
}

export default function KakaoAddressSearch({
  value,
  onChange,
  onSelect,
  searchHint = "",
  showMessage,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);
  const markerRef = useRef(null);

  const resetMapInstance = useCallback(() => {
    markerRef.current?.setMap?.(null);
    markerRef.current = null;
    mapRef.current = null;
    mapContainerRef.current = null;
  }, []);

  const closeSearch = () => {
    resetMapInstance();
    setOpen(false);
  };

  const openSearch = () => {
    const nextQuery = value || searchHint || "";
    resetMapInstance();
    setQuery(nextQuery);
    setResults([]);
    setSelectedPlace(null);
    setStatusMessage("");
    setOpen(true);
  };

  const handleSearch = async (event) => {
    event?.preventDefault();
    const keyword = query.trim();
    if (!keyword) {
      setStatusMessage(SEARCH_STATUS_MESSAGE.missingKeyword);
      return;
    }

    setLoading(true);
    setStatusMessage("");

    try {
      const kakao = await loadKakaoMapsSdk();
      const nextResults = await searchPlaces(kakao, keyword);
      setResults(nextResults);
      setSelectedPlace(nextResults[0] || null);
      setStatusMessage(nextResults.length ? "" : SEARCH_STATUS_MESSAGE.noResult);
    } catch (error) {
      setResults([]);
      setSelectedPlace(null);
      setStatusMessage(getSearchErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const applySelectedPlace = async (place) => {
    if (!place) return;

    try {
      const kakao = await loadKakaoMapsSdk();
      const regionCodes = await findRegionCodes(kakao, place.coordinates);
      onSelect({ ...place, ...regionCodes });
      showMessage?.(`${place.placeName || "선택한 위치"} 주소를 입력했습니다.`);
      closeSearch();
    } catch {
      onSelect(place);
      showMessage?.("주소를 입력했습니다. 일부 지역 정보는 자동으로 확인되지 않을 수 있습니다.");
      closeSearch();
    }
  };

  useEffect(() => {
    if (!open) {
      resetMapInstance();
      return undefined;
    }

    const mapElement = mapElementRef.current;
    if (!selectedPlace?.coordinates || !mapElement) return undefined;

    let canceled = false;

    loadKakaoMapsSdk()
      .then((kakao) => {
        if (canceled) return;

        const position = new kakao.maps.LatLng(
          selectedPlace.coordinates.lat,
          selectedPlace.coordinates.lng,
        );

        if (!mapRef.current || mapContainerRef.current !== mapElement) {
          resetMapInstance();
          mapRef.current = new kakao.maps.Map(mapElement, {
            center: position,
            level: 3,
          });
          mapContainerRef.current = mapElement;
          markerRef.current = new kakao.maps.Marker({ position });
          markerRef.current.setMap(mapRef.current);
        } else {
          mapRef.current.setCenter(position);
          markerRef.current?.setPosition(position);
        }

        window.requestAnimationFrame(() => {
          if (canceled || !mapRef.current) return;
          kakao.maps.event.trigger(mapRef.current, "resize");
          mapRef.current.setCenter(position);
        });
      })
      .catch(() => {
        if (!canceled) {
          setStatusMessage(SEARCH_STATUS_MESSAGE.loadFailed);
        }
      });

    return () => {
      canceled = true;
    };
  }, [open, resetMapInstance, selectedPlace]);

  return (
    <div className="kakao-address-search">
      <div className="account-inline-field">
        <input
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="카카오맵에서 주소를 검색하세요"
        />
        <button className="account-stationery-button" type="button" onClick={openSearch}>
          주소 찾기
        </button>
      </div>

      {open && (
        <div className="kakao-address-panel">
          <form className="kakao-address-searchbar" onSubmit={handleSearch}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="사업장명, 도로명, 지번 검색"
              autoFocus
            />
            <button className="account-dark-button" type="submit" disabled={loading}>
              {loading ? "검색 중" : "검색"}
            </button>
            <button className="account-stationery-button" type="button" onClick={closeSearch}>
              닫기
            </button>
          </form>

          {statusMessage && <p className="kakao-address-status" aria-live="polite">{statusMessage}</p>}

          <div className="kakao-address-content">
            <div className="kakao-address-results" aria-label="카카오맵 주소 검색 결과">
              {results.map((place) => {
                const active = selectedPlace?.kakaoPlaceId === place.kakaoPlaceId;
                return (
                  <button
                    className={active ? "active" : ""}
                    key={place.kakaoPlaceId || `${place.address}-${place.placeName}`}
                    type="button"
                    onClick={() => setSelectedPlace(place)}
                  >
                    <b>{place.placeName || place.address}</b>
                    <span>{place.roadAddress || place.address}</span>
                    {place.jibunAddress && <small>지번 {place.jibunAddress}</small>}
                  </button>
                );
              })}
            </div>

            <div className="kakao-address-map-wrap">
              <div className="kakao-address-map" ref={mapElementRef} aria-label="선택한 주소 지도" />
              {selectedPlace ? (
                <button className="account-dark-button" type="button" onClick={() => applySelectedPlace(selectedPlace)}>
                  이 주소 사용
                </button>
              ) : (
                <p>검색 결과를 선택하면 지도에서 위치를 확인할 수 있습니다.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
