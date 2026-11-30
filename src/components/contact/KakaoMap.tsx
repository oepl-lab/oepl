"use client";

/**
 * Contact 페이지 지도 — 카카오맵 JavaScript SDK
 *
 * NEXT_PUBLIC_KAKAO_MAP_KEY(카카오 JavaScript 키)가 있으면 카카오맵을 그리고,
 * 키가 없거나 SDK를 불러오지 못하면 기존 구글 지도 iframe으로 대신 보여 준다.
 * 키는 브라우저에 그대로 노출되므로 카카오 개발자 콘솔에서 사이트 도메인을
 * 등록해 다른 곳에서는 쓰지 못하게 해야 한다.
 */

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

const KAKAO_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

/** 지도 중심을 찾을 검색어. 정확한 좌표를 알면 LAB_COORDS를 채우는 편이 더 빠르다. */
const SEARCH_KEYWORD = "울산대학교 자연과학대학";
/** 연구실 위치 좌표. 채우면 검색 없이 바로 이 위치를 보여 준다. */
const LAB_COORDS: { lat: number; lng: number } | null = null;
/** 검색도 실패했을 때 보여 줄 울산대학교 대략 위치 */
const FALLBACK_COORDS = { lat: 35.5434, lng: 129.2565 };
/** 이 시간 안에 카카오맵이 그려지지 않으면 구글 지도로 바꾼다 */
const MAP_TIMEOUT_MS = 8000;

const GOOGLE_EMBED_SRC =
  "https://maps.google.com/maps?q=울산대학교+자연과학대학&t=&z=16&ie=UTF8&iwloc=&output=embed";

/* eslint-disable @typescript-eslint/no-explicit-any -- 카카오 SDK는 타입 정의를 제공하지 않는다 */
declare global {
  interface Window {
    kakao?: any;
  }
}

export default function KakaoMap({ title }: { title: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!KAKAO_KEY);

  // 키가 틀렸거나 도메인이 등록되지 않으면 SDK 파일은 받아지지만 지도가 끝내 안 뜬다.
  // 그때 빈 칸이 계속 남지 않도록 일정 시간 안에 못 그리면 구글 지도로 바꾼다.
  useEffect(() => {
    if (ready || failed) return;
    const timer = setTimeout(() => setFailed(true), MAP_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [ready, failed]);

  function drawMap() {
    const kakao = window.kakao;
    const container = containerRef.current;
    if (!kakao?.maps || !container) return setFailed(true);

    // autoload=false로 불러왔으므로 load() 안에서만 지도 객체를 만들 수 있다.
    kakao.maps.load(() => {
      const show = (lat: number, lng: number) => {
        const position = new kakao.maps.LatLng(lat, lng);
        const map = new kakao.maps.Map(container, { center: position, level: 3 });
        new kakao.maps.Marker({ map, position });
        map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
        setReady(true);
      };

      if (LAB_COORDS) return show(LAB_COORDS.lat, LAB_COORDS.lng);

      new kakao.maps.services.Places().keywordSearch(
        SEARCH_KEYWORD,
        (results: any[], status: string) => {
          if (status === kakao.maps.services.Status.OK && results[0]) {
            show(Number(results[0].y), Number(results[0].x));
          } else {
            show(FALLBACK_COORDS.lat, FALLBACK_COORDS.lng);
          }
        },
      );
    });
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  if (failed) {
    return (
      <iframe
        title={title}
        src={GOOGLE_EMBED_SRC}
        width="100%"
        height="100%"
        className="map"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return (
    <>
      <Script
        src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_KEY}&libraries=services&autoload=false`}
        strategy="afterInteractive"
        onReady={drawMap}
        onError={() => setFailed(true)}
      />
      <div
        ref={containerRef}
        role="region"
        aria-label={title}
        className={ready ? "map kakao-map is-ready" : "map kakao-map"}
      />
    </>
  );
}

export const KAKAO_DIRECTIONS_URL = `https://map.kakao.com/link/search/${encodeURIComponent(SEARCH_KEYWORD)}`;
export const GOOGLE_DIRECTIONS_URL = "https://maps.google.com/?q=울산대학교+자연과학대학";
export const HAS_KAKAO_KEY = Boolean(KAKAO_KEY);
