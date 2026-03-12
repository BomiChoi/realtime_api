# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트

우리동네 날씨 실시간 파악 & 미세먼지 알림판 — 순수 HTML/CSS/Vanilla JS 클라이언트 사이드 앱. 백엔드 없음.

## 파일 구조

```
index.html      # 단일 페이지 진입점
style.css       # 스타일 (미세먼지 등급별 색상 포함)
script.js       # API 호출 및 UI 렌더링 로직
config.js       # 에어코리아 API 키 (git 제외)
```

## 개발 및 실행

빌드 도구 없음. Geolocation API는 HTTPS 또는 localhost에서만 동작하므로 반드시 로컬 서버 사용:

```bash
python -m http.server 8080
# 또는
npx serve .
```

## 사용 API

| 역할 | API | 키 |
|------|-----|----|
| 위치 | Browser Geolocation API (내장) | 불필요 |
| 날씨 | [Open-Meteo](https://open-meteo.com) | 불필요 |
| 미세먼지 | [에어코리아 (data.go.kr)](https://www.data.go.kr/data/15073861/openapi.do) | 필요 — `config.js`에 보관 |
| 주소 변환 (선택) | [카카오 로컬 API](https://developers.kakao.com/docs/latest/ko/local/dev-guide) | 필요 |

## 아키텍처

단일 페이지, 순수 클라이언트 사이드. 데이터 흐름:

```
Geolocation API → 위도/경도
  ├─ Open-Meteo API  → 기온/체감온도/습도/날씨코드 → UI 렌더링
  └─ 에어코리아 API  → PM10/PM2.5/CAI 등급 → 등급별 색상(초록/노랑/주황/빨강) 렌더링
```

## CORS 주의사항

에어코리아 API는 `http://` 엔드포인트 → 브라우저에서 직접 호출 시 CORS 차단 가능.
해결 순서: ① AQICN API로 대체 (HTTPS, CORS 지원) → ② 불가피할 경우 Node.js Express 프록시 추가.

## 성공 기준

- 현재 위치 기반 날씨 정보 표시
- 실시간 미세먼지 농도 및 등급 표시
- 5초 이내 데이터 로딩 완료
