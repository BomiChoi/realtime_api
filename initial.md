# 오늘 만들 프로젝트 : 우리동네 날씨 실시간 파악 & 미세먼지 알림판

## 프로젝트 개요
브라우저에서 사용자의 현재 위치를 자동으로 감지하고, 실시간 날씨와 미세먼지 정보를 한눈에 보여주는 웹 알림판.

---

## 필요한 것들

### 1. 위치 파악 - Browser Geolocation API (무료, 키 불필요)
- **용도**: 사용자의 현재 위치(위도/경도) 자동 획득
- **방법**: 브라우저 내장 API, 별도 설치/가입 없음
- **사용법**:
  ```js
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
  });
  ```
- **비용**: 완전 무료
- **제약**: HTTPS 환경 또는 localhost에서만 동작

---

### 2. 날씨 정보 - Open-Meteo API (무료, 키 불필요)
- **용도**: 현재 기온, 체감온도, 습도, 강수량, 날씨 상태 등 실시간 날씨
- **URL**: https://open-meteo.com
- **특징**:
  - API 키, 회원가입, 신용카드 모두 불필요
  - 위도/경도 입력 → 즉시 날씨 데이터 반환
  - 한국 기상청 데이터 포함 (고해상도 1~11km)
- **예시 요청**:
  ```
  GET https://api.open-meteo.com/v1/forecast
    ?latitude=37.5665
    &longitude=126.9780
    &current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m
    &timezone=Asia/Seoul
  ```
- **비용**: 비상업적 사용 완전 무료

---

### 3. 미세먼지 정보 - 공공데이터포털 에어코리아 API (무료, 키 필요)
- **용도**: 초미세먼지(PM2.5), 미세먼지(PM10), 통합대기환경지수(CAI) 실시간 조회
- **제공기관**: 한국환경공단 (에어코리아)
- **URL**: https://www.data.go.kr/data/15073861/openapi.do
- **특징**:
  - 전국 측정소별 실시간 대기오염 데이터
  - 미세먼지 등급(좋음/보통/나쁨/매우나쁨) 제공
  - JSON 응답 지원
- **발급 방법**: 공공데이터포털(data.go.kr) 회원가입 → API 신청 → 즉시 발급 (무료)
- **예시 요청**:
  ```
  GET http://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty
    ?serviceKey={인증키}
    &returnType=json
    &numOfRows=10
    &pageNo=1
    &sidoName=서울
    &ver=1.0
  ```
- **비용**: 무료 (일 1,000 ~ 500,000 건)

---

### 4. 주소 변환 (선택) - Open-Meteo Geocoding API (무료, 키 불필요)
- **용도**: 위도/경도 → 지역명(동/구 이름) 표시용
- **URL**: https://geocoding-api.open-meteo.com/v1/search
- **대안**: 카카오 로컬 API (Reverse Geocoding) - 한국 주소 정확도 높음
  - https://developers.kakao.com/docs/latest/ko/local/dev-guide

---

## MVP 기능 목록
- [ ] 현재 위치 자동 감지
- [ ] 현재 기온 / 체감온도 / 날씨 상태 표시
- [ ] 미세먼지(PM10) / 초미세먼지(PM2.5) 등급 표시
- [ ] 미세먼지 등급에 따른 색상 알림 (초록/노랑/주황/빨강)
- [ ] 새로고침 버튼 (실시간 갱신)

---

## 기술 스택 (최대한 심플하게)
- **프론트엔드**: HTML + CSS + Vanilla JS (프레임워크 없음)
- **백엔드**: 없음 (순수 클라이언트 사이드)
- **API 통신**: fetch()

---

## 주의사항
- 에어코리아 API는 `http://` 엔드포인트이므로, CORS 문제가 생길 경우 간단한 프록시 서버(Node.js Express) 필요할 수 있음
- Open-Meteo는 HTTPS + CORS 지원으로 바로 사용 가능


## 빠른 시작 가이드
1.  **API키 발급**
- 에어코리아 키 발급

2. **기본 파일 생성**
```
index.html
style.css
script.js
config.js (API 키 저장)
```

3. **핵심 기능 구현 순서
-위치 정보 -> 날씨 API -> 미세먼지 API -> UI 연동

## 성공 지표
- 현재 위치 기반 정확한 날씨 정보 표시
- 실시간 미세먼지 농도 표시
- 직관적이고 깔끔한 UI
- 5초 이내 데이터 로딩