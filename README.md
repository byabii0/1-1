# 1-1

# 개인 반응형 포트폴리오 웹사이트

외부 프레임워크 없이 순수 HTML5, CSS3, Vanilla JavaScript(ES6+)만으로 제작한 반응형 포트폴리오 웹사이트입니다.
`사용자 이벤트 → 상태(state) 변경 → DOM 렌더링`의 단방향 흐름을 기반으로 구현했으며, GitHub REST API를 연동해 저장소 목록과 비동기 상태를 처리합니다.

## 배포 URL
- **Live Site:** https://byabii0.github.io/portfolio/

## 사용 기술
- **HTML5:** 시맨틱 태그(`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) 및 웹 접근성 속성 적용
- **CSS3:** CSS 변수(`:root`, `[data-theme="dark"]`), 모바일 퍼스트 반응형(768px / 1024px), Flexbox & CSS Grid
- **JavaScript (ES6+):** 중앙 `state` 기반 DOM 렌더링, 이벤트 위임(Event Delegation), `IntersectionObserver`, `localStorage`, `fetch` + `async/await`

---

## 아키텍처 및 설계 근거

### 1. 모바일 퍼스트(Mobile-First) 및 브레이크포인트 기준
- **모바일 퍼스트 선택 이유:** 기본 스타일을 단일 열(1-column) 모바일 화면 기준으로 먼저 작성해 모바일 기기에서 불필요한 데스크톱 레이아웃 CSS 덮어쓰기(Override)를 줄여 초기 렌더링 성능을 높이고, 좁은 화면에서 핵심 콘텐츠 우선순위를 단순화한 뒤 `min-width` 미디어쿼리로 점진 확장하기 위함입니다.
- **브레이크포인트 전환 조건:**
  - **기본 (`< 768px`, 모바일):** 세로 단일 열 배치, 상단 가로 메뉴 숨김 및 햄버거 버튼 노출
  - **`768px` 이상 (태블릿):** 햄버거 버튼 숨김 및 가로형 네비게이션 전환, About 2단·Skills 3단 레이아웃 확장
  - **`1024px` 이상 (데스크톱):** 섹션 상하 여백(`6rem`) 및 본문 타이포그래피 스케일 확장

### 2. Flexbox와 CSS Grid 선택 근거
- **Flexbox (1차원 단일 축 정렬):** 상단 네비게이션(`.nav`)은 로고(좌측)와 메뉴·버튼(우측)을 가로 한 줄 양끝으로 정렬(`justify-content: space-between`)하고 수직 중앙 정렬만 수행하면 되므로 1차축 정렬에 최적화된 Flexbox를 선택했습니다.
- **CSS Grid (2차원 행·열 격자 배치):** 프로젝트 카드 목록(`.projects-grid`)은 화면 너비에 따라 열 개수가 유동적으로 변하고 행 단위 높이가 균등하게 맞아야 하므로 `repeat(auto-fit, minmax(280px, 1fr))`를 활용한 2차원 Grid를 선택했습니다.

### 3. CSS 변수 네이밍 규칙 및 테마 접근성
- **변수 네이밍 규칙:** `--[역할]-[계층/상태]` 규칙을 적용했습니다.
  - 배경 계층: `--bg-primary`(기본 배경), `--bg-secondary`(교차 섹션 배경), `--bg-card`(카드 표면)
  - 텍스트 계층: `--text-primary`(제목·본문), `--text-secondary`(보조 설명), `--text-inverse`(강조 버튼 위 반전 텍스트)
  - 강조 및 상태: `--accent-color`, `--error-color`, `--success-color`
- **다크 모드 접근성:** `[data-theme="dark"]` 전환 시 어두운 배경(`#0f172a`) 위에 고명도 텍스트(`#f1f5f9`)를 배치하여 충분한 명도 대비(Contrast)를 확보하고 어두운 환경에서의 눈의 피로를 줄입니다.

### 4. 웹 접근성(A11y) 및 키보드 포커스 관리
- **ARIA 및 폼 레이블 매칭:** 햄버거 버튼에 `aria-expanded`와 `aria-controls="nav-menu"`를 연결해 열림 상태를 전달하고, 상태 안내 영역(`#projects-status`, `#form-status`)에는 `aria-live="polite"`를 적용했습니다. 문의 폼의 모든 입력 필드는 `<label for="contact-name">`과 `<input id="contact-name">` 형태로 1:1 매칭했습니다.
- **모바일 메뉴 포커스 제어:** 햄버거 버튼 클릭으로 모바일 메뉴가 열리면 첫 번째 메뉴 링크(`.nav-link`)로 포커스를 이동시키고, `Escape` 키를 누르면 메뉴를 닫은 뒤 햄버거 버튼으로 포커스를 복귀시켜 키보드 사용자 접근성을 보장합니다.

### 5. 이벤트 리스너 등록 전략 및 상태 관리 규칙
- **`addEventListener` 및 이벤트 위임:** HTML 인라인 `onclick`을 배제해 구조와 로직을 분리하고, 앱 초기화 시 `initEventListeners()`를 1회만 호출해 리스너 중복 등록을 방지합니다. 동적으로 재생성되는 언어 필터 버튼과 에러 재시도 버튼은 상위 정적 컨테이너(`#project-filters`, `#projects-status`)에 **이벤트 위임(Event Delegation)**을 적용해 메모리 효율과 유지보수성을 높였습니다.
- **단방향 상태 흐름 (`이벤트 → 상태 변경 → DOM 렌더링`) 및 불변성 규칙:**
  - 모든 렌더링 함수(`renderTheme`, `renderProjectsSection`)는 중앙 `state` 객체를 읽기 전용으로 참조하며, 원본 배열(`state.repos`)을 직접 수정하지 않고 `filter()`로 파생 배열을 생성해 불변성을 유지합니다.
  - **동작 예시:** 다크 모드 버튼 `click` → `setTheme()`이 `state.theme` 갱신 및 `localStorage` 저장 → `renderTheme()`가 `data-theme` 속성 및 아이콘 일괄 업데이트.

### 6. 비동기 API 오류 처리, 검증 범위 및 렌더링 최적화
- **에러 분류 및 재시도 정책:** `fetchGitHubRepos()` 실행 중 오류가 발생하면 `console.error('[GitHub API Fetch Error]', error)`로 상세 원인을 기록하고, HTTP `403`(GitHub 시간당 60회 요청 한도 초과)과 일반 네트워크/HTTP 오류를 구분해 안내 메시지와 수동 재시도 버튼을 표시합니다. (추후 트래픽 확장 시 지수 백오프(Exponential Backoff) 기반 자동 재시도 및 세션 캐싱 적용 가능)
- **이메일 검증 범위:** `EMAIL_REGEX`는 일반적인 ASCII 기반 `로컬@도메인.최상위도메인` 형식을 실시간 검증하며, 국제화 도메인(IDN)이나 특수 인용부호 로컬 파트 등 RFC 5322 전체 예외 케이스는 서버 측 검증 범위로 분리합니다.
- **대량 데이터 렌더링 최적화:** `map().join('')`으로 HTML 문자열을 조합한 뒤 `projectsGridEl.innerHTML`에 1회 일괄 삽입하여 DOM 리플로우(Reflow)를 최소화했으며, 저장소가 수백 건 이상으로 늘어날 경우 페이지네이션 또는 가상 스크롤(Virtual Scroll)로 확장할 수 있습니다.

---

## 인터랙션 임계값 기준
- **네비게이션 배경 전환:** `scrollY >= 60px`
- **스크롤 탑 버튼 노출:** `scrollY >= 300px`
- **스크롤 등장 애니메이션:** `IntersectionObserver` `threshold: 0.2` (요소가 뷰포트에 20% 이상 진입 시 활성화)

## 스크린샷

### 1. 데스크톱 화면
![alt text](image-1.png)

### 2. 모바일 화면
![alt text](image-2.png)

### 3. 다크 모드 화면
![alt text](image.png)