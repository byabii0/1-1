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

### 1. HTML 시맨틱 태그를 쓰는 이유와 구조 설계 기준
- **왜 쓰나요?** 시맨틱(Semantic) 태그는 태그 이름만 보고도 그 안에 어떤 내용이 들어가는지 역할과 의미를 바로 알 수 있는 HTML 태그를 뜻합니다. 의미 없는 `<div>` 태그만 반복해서 쓰면 나중에 코드를 볼 때 어디가 메뉴이고 어디가 본문인지 헷갈립니다. 이름표가 달린 시맨틱 태그를 쓰면 검색 엔진(구글 등)이 페이지 내용을 잘 찾을 수 있고, 시각 장애인용 음성 안내 프로그램도 영역별로 내용을 정확히 읽어줄 수 있습니다.
- **어떻게 나누었나요?**
  - **`<header>` & `<nav>`:** 화면 맨 위에 고정되는 상단 바와 메뉴 버튼 영역
  - **`<main>`:** 페이지의 핵심 본문 전체를 감싸는 영역
  - **`<section>`:** 주제별로 나뉘는 큰 구역 (`Hero`, `About`, `Skills`, `Projects`, `Contact`)
  - **`<article>`:** 각각 독립된 하나의 카드 (`Skills`의 분야별 카드, `Projects`의 개별 프로젝트 카드)
  - **`<footer>`:** 페이지 맨 아래 저작권과 GitHub 링크 영역

---

### 2. CSS Flexbox와 Grid의 차이 및 선택 기준
- **무엇이 다른가요?** **Flexbox**는 가로 또는 세로 한 줄(한 방향)로 나란히 세울 때 쓰고, **Grid**는 가로 줄과 세로 칸을 동시에 맞추는 바둑판(격자) 모양을 만들 때 씁니다.
- **어디에 썼나요?**
  - **Flexbox를 쓴 곳:** 상단 메뉴 바(`.nav`)처럼 왼쪽에는 로고, 오른쪽에는 메뉴와 버튼을 **가로 한 줄 양끝**에 놓을 때와 Hero 섹션의 버튼 묶음처럼 한 방향으로 정렬할 때 썼습니다.
  - **Grid를 쓴 곳:** 프로젝트 카드 목록(`.projects-grid`)과 기술 스택 카드(`.skills-grid`)처럼 화면 크기에 따라 한 줄에 들어가는 카드 개수가 자동으로 바뀌고 위아래 줄 높이가 딱 맞아야 하는 곳에 썼습니다.

---

### 3. `querySelector`로 DOM을 선택하고 `addEventListener`로 이벤트를 연결하는 흐름
1. **HTML 화면 먼저 만들기 (`defer`):** `<script src="js/main.js" defer></script>`로 연결해 HTML 태그들이 화면에 다 만들어진 뒤에 자바스크립트가 실행되도록 했습니다.
2. **HTML 요소 찾아오기 (`querySelector`):** `js/main.js` 맨 위에서 조작할 버튼이나 입력칸(`#theme-toggle`, `#contact-form` 등)을 `document.querySelector()`로 찾아 변수에 담아 두었습니다.
3. **동작 연결하기 (`addEventListener`):** HTML 태그 안에 `onclick`을 직접 적지 않고, 페이지가 처음 열릴 때 `initEventListeners()`를 딱 1번만 실행해 클릭(`click`), 입력(`input`), 제출(`submit`), 스크롤(`scroll`) 동작을 연결했습니다.
4. **바깥 박스에서 대신 감지하기:** GitHub 데이터를 받아온 뒤 새로 생기는 언어 필터 버튼과 '다시 시도' 버튼은 버튼마다 이벤트를 달지 않고, 바깥쪽 고정 박스(`#project-filters`, `#projects-status`)에 1번만 이벤트를 연결해 대신 클릭을 감지하게 만들었습니다.

---

### 4. 화살표 함수, 구조분해 할당, 배열 메서드(`map`/`filter`)가 필요한 이유와 사용법
- **화살표 함수 (`() => {}`):** `function`이라는 단어를 길게 쓰지 않고 함수를 짧고 깔끔하게 쓰려고 사용했습니다.
- **구조분해 할당 (`const { name, description, language, html_url, stargazers_count } = repo`):** GitHub에서 받아온 프로젝트 데이터 상자(`repo`)에서 필요한 항목만 한 번에 꺼내 쓰려고 사용했습니다. 매번 `repo.name`, `repo.language`처럼 `repo.`을 반복해서 적지 않아도 됩니다.
- **배열 메서드 (`filter` / `map`):**
  - **`filter()`:** 전체 프로젝트 목록(`state.repos`) 원본을 지우거나 망가뜨리지 않고, 포크 저장소를 빼거나(`!repo.fork`) 사용자가 고른 언어(`Python` 등) 프로젝트만 골라 **새 목록**을 만들 때 썼습니다.
  - **`map()`:** 골라낸 프로젝트 데이터를 하나씩 꺼내 화면에 보여줄 HTML 카드 코드(`<article>...</article>`)로 바꾼 뒤, `.join('')`으로 합쳐 화면에 한 번에 넣을 때 썼습니다.

---

### 5. `fetch`와 `async/await` 비동기 데이터 처리 및 상태별 UI 표현
- **비동기 처리란?** GitHub 서버에서 데이터를 가져오는 동안 약간의 시간이 걸립니다. `fetch`와 `async/await`를 쓰면 데이터를 기다리는 동안에도 사용자가 화면을 스크롤하거나 다크 모드 버튼을 누르는 동작이 멈추지 않습니다. 또한 `try / catch`로 인터넷이 끊기거나 GitHub 요청 한도(시간당 60회, `403` 오류)를 넘겼을 때도 프로그램이 멈추지 않고 안내 문구를 띄우도록 만들었습니다.
- **4가지 상황별 화면 표시:**
  - **로딩 중 (`state.isLoading === true`):** 빙글빙글 도는 스피너와 `"로딩 중..."` 글자를 보여줍니다.
  - **성공 (`state.repos` 로드 완료):** 언어 필터 버튼과 프로젝트 카드 목록을 화면에 그립니다.
  - **실패 (`state.error` 발생):** 오류가 나면 `"프로젝트를 불러올 수 없습니다."` 안내와 `'다시 시도'` 버튼을 보여줍니다.
  - **데이터 없음 (`filteredRepos.length === 0`):** 보여줄 프로젝트가 하나도 없을 때 `"표시할 프로젝트가 없습니다."` 문구를 보여줍니다.

---

### 6. `이벤트 → 상태 변경 → DOM 업데이트`가 연결되는 흐름 (React의 기초)
사용자가 버튼을 눌렀을 때 화면(HTML)을 바로 고치지 않고, **먼저 데이터 저장소(`state`)의 값을 바꾼 뒤 그 값에 맞춰 화면을 다시 그리는 순서**를 지켰습니다. 이렇게 하면 데이터와 화면 표시가 서로 어긋나는 버그를 막을 수 있습니다.

- **예시 1 — 다크 모드 전환:**
  - **이벤트:** 사용자가 다크 모드 버튼(`#theme-toggle`)을 클릭
  - **상태 변경:** `setTheme()` 함수가 `state.theme` 값을 `'dark'`로 바꾸고 `localStorage`에 저장
  - **DOM 업데이트:** `renderTheme()` 함수가 바뀐 `state.theme`을 읽어 화면 색상(`data-theme`)과 버튼 아이콘(`☀️`)을 변경
- **예시 2 — 프로젝트 언어 필터링:**
  - **이벤트:** 사용자가 `Python` 필터 버튼을 클릭
  - **상태 변경:** `state.selectedLanguage` 값을 `'Python'`으로 변경
  - **DOM 업데이트:** `renderProjectsSection()` 함수가 바뀐 값을 확인해 버튼 강조 표시를 옮기고, `filter()`로 걸러낸 `Python` 프로젝트 카드만 화면에 다시 표시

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