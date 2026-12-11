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
  - **배경 계층:** `--bg-primary`(기본 배경), `--bg-secondary`(교차 섹션 배경), `--bg-card`(카드 표면)
  - **텍스트 계층:** `--text-primary`(제목·본문), `--text-secondary`(보조 설명), `--text-inverse`(강조 버튼 위 반전 텍스트)
  - **강조 및 상태:** `--accent-color`, `--error-color`, `--success-color`
- **다크 모드 접근성:** `[data-theme="dark"]` 전환 시 어두운 배경(`#0f172a`) 위에 고명도 텍스트(`#f1f5f9`)를 배치하여 충분한 명도 대비(Contrast)를 확보하고 어두운 환경에서의 눈의 피로를 줄입니다.

### 4. 웹 접근성(A11y) 및 키보드 포커스 관리

- **ARIA 및 폼 레이블 매칭:** 햄버거 버튼에 `aria-expanded`와 `aria-controls="nav-menu"`를 연결해 열림 상태를 전달하고, 상태 안내 영역(`#projects-status`, `#form-status`)에는 `aria-live="polite"`를 적용했습니다. 문의 폼의 모든 입력 필드는 `<label for="contact-name">`과 `<input id="contact-name">` 형태로 1:1 매칭했습니다.
- **모바일 메뉴 포커스 제어:** 햄버거 버튼 클릭으로 모바일 메뉴가 열리면 첫 번째 메뉴 링크(`.nav-link`)로 포커스를 이동시키고, `Escape` 키를 누르면 메뉴를 닫은 뒤 햄버거 버튼으로 포커스를 복귀시켜 키보드 사용자 접근성을 보장합니다.

### 5. 이벤트 감지 방식과 데이터(상태) 관리 규칙

- **HTML·JS 분리 및 이벤트 위임:** HTML 태그 안에 `onclick`을 직접 쓰지 않고 JS 파일에 동작 코드를 모아, 나중에 버튼 동작을 고칠 때 HTML 파일을 뒤질 필요 없이 자바스크립트 파일만 수정하면 되므로 관리가 편리합니다. 처음 페이지가 열릴 때 이벤트 등록 함수 `initEventListeners()`를 딱 1번만 실행해 중복 작동을 막았으며, 나중에 새로 만들어지는 언어 필터·재시도 버튼은 바깥쪽 고정 박스(`#project-filters`, `#projects-status`)가 대신 클릭을 감지하는 **이벤트 위임(Event Delegation)**을 적용해 메모리를 아끼고 관리를 쉽게 했습니다.
- **한 방향으로 흐르는 데이터 처리 (`클릭 → 데이터 변경 → 화면 그리기`) 및 원본 보존(불변성):**
  - 화면 출력 함수(`renderTheme`, `renderProjectsSection`)는 중앙 저장소(`state`) 값을 읽기만 하며, GitHub에서 받아온 원본 목록(`state.repos`)을 지우거나 고치지 않고 `filter()`로 조건에 맞는 새 목록만 뽑아 화면에 그려 서버에 다시 요청하지 않고도 즉시 프로젝트를 전환합니다.
  - **동작 예시:** 다크 모드 버튼 클릭 → `setTheme()`이 `state.theme` 값 변경 및 `localStorage` 저장 → `renderTheme()`이 바뀐 값에 맞춰 `data-theme` 속성과 아이콘 일괄 변경

### 6. 비동기 API 오류 처리, 검증 범위 및 렌더링 최적화

- **에러 분류 및 재시도 정책:** `fetchGitHubRepos()` 실행 중 오류가 발생하면 `console.error('[GitHub API Fetch Error]', error)`로 상세 원인을 기록하고, `HTTP 403`(GitHub 시간당 60회 요청 한도 초과)과 일반 네트워크/HTTP 오류를 구분해 안내 메시지와 수동 재시도 버튼을 표시합니다. (추후 트래픽 확장 시 지수 백오프(Exponential Backoff) 기반 자동 재시도 및 세션 캐싱 적용 가능)
- **이메일 검증 범위:** `EMAIL_REGEX`는 일반적인 ASCII 기반 `로컬@도메인.최상위도메인` 형식을 실시간 검증하며, 국제화 도메인(IDN)이나 특수 인용부호 로컬 파트 등 `RFC 5322` 전체 예외 케이스는 서버 측 검증 범위로 분리합니다.
- **대량 데이터 렌더링 최적화:** `map().join('')`으로 HTML 문자열을 조합한 뒤 `projectsGridEl.innerHTML`에 1회 일괄 삽입하여 DOM 리플로우(Reflow)를 최소화했으며, 저장소가 수백 건 이상으로 늘어날 경우 페이지네이션 또는 가상 스크롤(Virtual Scroll)로 확장할 수 있습니다.

## 동작 방식

프로그램 실행 및 동작 흐름 (6단계)

웹사이트를 열었을 때 브라우저가 코드를 읽고 사용자 동작에 반응해 화면을 바꾸는 과정은 아래 6단계 순서대로 진행됩니다.

1. index.html을 위에서 아래로 읽고 준비하기 (HTML 파싱 및 리소스 로드)

사용자가 페이지에 접속하면 브라우저는 index.html 파일을 첫 줄부터 마지막 줄까지 순서대로 한 줄씩 읽습니다(이 과정을 파싱이라고 합니다).

위쪽 <head> 영역을 읽으면서 css/style.css 파일을 불러와 색상과 배치 규칙을 준비합니다.

같은 <head> 안에 있는 <script src="js/main.js" defer></script>도 확인하지만, defer 속성이 적혀 있기 때문에 자바스크립트를 바로 실행하지 않고 index.html을 끝까지 다 읽을 때까지 잠시 대기합니다. 아직 화면에 버튼이나 입력창이 만들어지기 전이기 때문입니다.

2. 화면 요소 완성 후 자바스크립트 시작하기 (DOM 생성 및 초기화 함수 실행)

브라우저가 body 안의 header, button, section, form 태그를 마지막 줄까지 모두 읽으면, 자바스크립트가 다룰 수 있는 실제 화면 요소들(DOM)이 메모리에 전부 만들어집니다.

HTML 읽기가 끝난 직후, 기다리고 있던 js/main.js가 첫 줄부터 실행됩니다.

먼저 document.querySelector('#theme-toggle') 같은 코드로 HTML에 있는 버튼과 입력창들을 자바스크립트 변수에 연결한 뒤, 맨 아래에 적힌 초기 실행 함수들(initTheme, initEventListeners, initScrollObserver, fetchGitHubRepos)을 차례대로 실행합니다.

3. 처음 화면 테마 맞추고 GitHub 데이터 요청하기 (초기 상태 적용 및 비동기 요청)

initTheme()가 실행되면서 브라우저 저장소(localStorage)에 이전에 저장해 둔 테마가 있는지 확인하고, 없으면 컴퓨터나 스마트폰의 다크 모드 설정(matchMedia)을 확인해 처음 화면을 라이트 모드 또는 다크 모드로 맞춥니다.

동시에 fetchGitHubRepos()가 실행되면서 먼저 state.isLoading = true로 바꾸어 화면에 빙글빙글 도는 로딩 표시(스피너)를 띄우고, 인터넷을 통해 GitHub 서버에 저장소 목록 데이터를 보내달라고 요청(fetch)합니다.

4. 사용자의 클릭·스크롤·입력 기다리기 (이벤트 감지 및 이벤트 위임)

초기 화면이 준비되면 프로그램은 사용자가 화면에서 무언가를 조작하기를 기다립니다.

initEventListeners()에서 앱 시작 시 딱 한 번만 등록해 둔 감시기(addEventListener)가 클릭(click), 스크롤(scroll), 키보드 누름(keydown), 글자 입력(input), 폼 제출(submit) 동작을 감지합니다.

언어 필터 버튼(All, Python 등)이나 에러 '다시 시도' 버튼처럼 GitHub 데이터를 받은 뒤에 새로 만들어지는 버튼들은 버튼마다 감시기를 달지 않고, 바깥쪽 고정 부모 태그(#project-filters, #projects-status)가 대신 클릭을 감지해 어떤 버튼이 눌렸는지 찾아냅니다(이 방식을 이벤트 위임이라고 합니다).


새로 만들어지는 버튼에 직접 addEventListener를 달지 않는 이유

초기화 시점에 요소가 존재하지 않음: 페이지가 처음 열려 initEventListeners()가 실행되는 순간에는 아직 GitHub 데이터를 받기 전이므로 .filter-btn이나 #retry-fetch-btn이 화면에 만들어지지 않은 상태입니다. 존재하지 않는 요소에 addEventListener를 호출하면 오류가 발생합니다.

화면 재렌더링 시 중복 등록 방지: 필터를 누르거나 재시도를 해서 innerHTML로 버튼 영역을 다시 그릴 때마다 addEventListener를 새로 실행하면 코드 관리가 복잡해집니다. 처음부터 존재하는 바깥쪽 부모 태그(#project-filters, #projects-status)에 딱 한 번만 등록해 두면 안쪽 버튼이 몇 번이고 새로 바뀌어도 추가 등록 없이 그대로 동작합니다.

5. 화면을 바로 고치지 않고 state 값부터 바꾸기 (중앙 상태 데이터 변경)

사용자가 버튼을 누르거나 입력을 하면, 코드가 화면 색깔이나 글자를 곧바로 수정하지 않고 js/main.js 위쪽에 만들어 둔 state 객체 안의 데이터 값부터 먼저 바꿉니다.

예를 들어 다크 모드 버튼을 누르면 state.theme 값을 'light'에서 'dark'로 바꾸고, Python 필터 버튼을 누르면 state.selectedLanguage 값을 'All'에서 'Python'으로 바꿉니다.

언어를 골라낼 때도 GitHub에서 받아온 원본 목록(state.repos)은 직접 지우거나 수정하지 않고, filter()로 조건에 맞는 항목만 골라 새 목록을 만들어 원본 데이터를 보존합니다(이 원칙을 불변성이라고 합니다).

6. 바뀐 state 값에 맞춰 화면 다시 그리기 (렌더링 함수 호출 및 DOM 업데이트)

state 객체 안의 값이 바뀌면, 그 바뀐 값을 읽어서 실제 화면을 다시 그리는 전용 함수(renderTheme(), renderProjectsSection())가 실행됩니다.

renderTheme()는 <html> 태그의 data-theme 값을 바꾸고 버튼 아이콘을 🌙에서 ☀️로 바꿉니다.

renderProjectsSection()는 새로 걸러낸 프로젝트 목록을 HTML 카드 문자열로 합친 뒤(map().join('')) 화면의 #projects-grid 안에 한 번에 넣어 최종 화면을 갱신합니다.

핵심 요약: 처음에 index.html을 끝까지 읽어 화면 요소를 모두 만든 뒤(defer) js/main.js를 실행하고, 이후 사용자가 화면을 조작할 때마다 이벤트 감지 → state 값 변경 → 렌더링 함수로 화면 갱신이라는 동일한 3단계 순서를 계속 반복하며 작동합니다.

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