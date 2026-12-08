# 1-1

# 개인 반응형 포트폴리오 웹사이트

외부 라이브러리 없이 순수 HTML5, CSS3, Vanilla JavaScript(ES6+)만으로 제작한 반응형 포트폴리오 웹사이트입니다.
사용자 이벤트에 따른 상태 변경과 DOM 렌더링 흐름을 구현하고, GitHub REST API를 연동해 저장소 목록을 동적으로 표시합니다.

## 배포 URL
- **Live Site:** https://byabii0.github.io/portfolio/

## 사용 기술
- **HTML5:** 시맨틱 태그(`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) 및 웹 접근성(`label`-`id` 매칭, `alt`)
- **CSS3:** CSS 변수(`:root`, `[data-theme="dark"]`), 모바일 퍼스트 반응형(768px / 1024px), Flexbox & CSS Grid
- **JavaScript (ES6+):** 상태 기반 DOM 렌더링, `IntersectionObserver`, `localStorage`, `fetch` + `async/await` 기반 GitHub API 연동

## 주요 기능 및 인터랙션 기준값
- **네비게이션 배경 변경:** 스크롤 `60px` 이상(`scrollY >= 60`) 이동 시 상단 헤더 배경색 전환
- **스크롤 탑 버튼 노출:** 스크롤 `300px` 이상(`scrollY >= 300`) 이동 시 맨 위로 이동 버튼 표시
- **스크롤 등장 애니메이션:** `IntersectionObserver` 임계값 `0.2` (요소가 화면에 20% 이상 보일 때 애니메이션 실행)
- **다크 모드 유지:** 테마 전환 시 `localStorage`에 설정 저장 및 시스템 다크 모드(`prefers-color-scheme`) 감지
- **GitHub API 연동 & 필터링:** 저장소 목록 조회(로딩/성공/에러/빈 상태 UI 처리) 및 프로그래밍 언어별 필터링
- **문의 폼 유효성 검사:** 이름, 이메일 형식, 메시지 필수 입력 검증 및 실시간 에러 메시지 표시

## 스크린샷

### 1. 데스크톱 화면
![alt text](image-1.png)

### 2. 모바일 화면
(여기에 모바일 캡처 이미지를 드래그해서 넣어주세요)

### 3. 다크 모드 화면
![alt text](image.png)