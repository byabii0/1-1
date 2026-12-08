'use strict';

// ===== 1. 설정 상수 (README.md에 명시할 임계값 기준) =====
const GITHUB_USERNAME = 'byabii0'; // 본인의 GitHub 아이디로 변경 가능
const SCROLL_NAV_THRESHOLD = 60;   // 네비게이션 스타일 변경 스크롤 기준 (px)
const SCROLL_TOP_THRESHOLD = 300;  // 스크롤 탑 버튼 노출 스크롤 기준 (px)
const OBSERVER_THRESHOLD = 0.2;    // Intersection Observer 임계값 (20%)
const STORAGE_THEME_KEY = 'portfolio-theme';

// ===== 2. 애플리케이션 중앙 상태 (State) =====
const state = {
  theme: 'light',
  repos: [],
  selectedLanguage: 'All',
  isLoading: false,
  errorMessage: '',
};

// ===== 3. DOM 요소 선택 =====
const headerEl = document.querySelector('#header');
const navMenuEl = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const hamburgerBtn = document.querySelector('#hamburger-btn');
const themeToggleBtn = document.querySelector('#theme-toggle');
const scrollTopBtn = document.querySelector('#scroll-top-btn');
const typingTextEl = document.querySelector('#typing-text');

const projectFiltersEl = document.querySelector('#project-filters');
const projectsStatusEl = document.querySelector('#projects-status');
const projectsGridEl = document.querySelector('#projects-grid');

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#contact-name');
const emailInput = document.querySelector('#contact-email');
const messageInput = document.querySelector('#contact-message');
const nameErrorEl = document.querySelector('#name-error');
const emailErrorEl = document.querySelector('#email-error');
const messageErrorEl = document.querySelector('#message-error');
const formStatusEl = document.querySelector('#form-status');

// ===== 4. 유틸리티 함수 (XSS 방지용 HTML 이스케이프) =====
const escapeHTML = (str) => {
  if (!str) return '';
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
};

// ===== 5. 흐름 A: 다크 모드 (이벤트 -> 상태 변경 -> localStorage 저장 & DOM 렌더링) =====
const renderTheme = () => {
  document.documentElement.setAttribute('data-theme', state.theme);
  themeToggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  themeToggleBtn.setAttribute(
    'aria-label',
    state.theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'
  );
};

const setTheme = (nextTheme) => {
  state.theme = nextTheme;
  localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
  renderTheme();
};

const initTheme = () => {
  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    state.theme = savedTheme;
  } else {
    // 보너스: 저장된 설정이 없으면 OS 시스템 다크 모드 감지
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    state.theme = prefersDark ? 'dark' : 'light';
  }
  renderTheme();
};

// ===== 6. 흐름 B: 햄버거 메뉴 & 스크롤 인터랙션 =====
const toggleMobileMenu = () => {
  const isOpen = navMenuEl.classList.toggle('active');
  hamburgerBtn.classList.toggle('active', isOpen);
  hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
};

const closeMobileMenu = () => {
  navMenuEl.classList.remove('active');
  hamburgerBtn.classList.remove('active');
  hamburgerBtn.setAttribute('aria-expanded', 'false');
};

const handleScroll = () => {
  const currentY = window.scrollY;

  // 60px 이상 스크롤 시 헤더 배경 변경
  if (currentY >= SCROLL_NAV_THRESHOLD) {
    headerEl.classList.add('scrolled');
  } else {
    headerEl.classList.remove('scrolled');
  }

  // 300px 이상 스크롤 시 Top 버튼 표시
  if (currentY >= SCROLL_TOP_THRESHOLD) {
    scrollTopBtn.classList.add('visible');
  } else {
    scrollTopBtn.classList.remove('visible');
  }
};

const initScrollObserver = () => {
  const fadeElements = document.querySelectorAll('.fade-up');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: OBSERVER_THRESHOLD }
  );

  fadeElements.forEach((el) => observer.observe(el));
};

// ===== 7. 보너스: Hero 타이핑 애니메이션 =====
const initTypingEffect = () => {
  const titles = ['Web Developer', 'Python Programmer', 'Problem Solver'];
  let titleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const currentWord = titles[titleIndex];

    if (isDeleting) {
      charIndex -= 1;
      typingTextEl.textContent = currentWord.slice(0, charIndex);
    } else {
      charIndex += 1;
      typingTextEl.textContent = currentWord.slice(0, charIndex);
    }

    let delay = isDeleting ? 60 : 110;

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      delay = 1400;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      titleIndex = (titleIndex + 1) % titles.length;
      delay = 350;
    }

    setTimeout(tick, delay);
  };

  typingTextEl.textContent = '';
  tick();
};

// ===== 8. 흐름 C: GitHub API 비동기 데이터 & 필터 상태 -> Projects 렌더링 =====
const renderLanguageFilters = () => {
  const languages = [
    'All',
    ...new Set(state.repos.map((repo) => repo.language).filter(Boolean)),
  ];

  projectFiltersEl.innerHTML = languages
    .map((lang) => {
      const activeClass = state.selectedLanguage === lang ? 'active' : '';
      return `<button type="button" class="filter-btn ${activeClass}" data-lang="${escapeHTML(lang)}">${escapeHTML(lang)}</button>`;
    })
    .join('');

  // 동적으로 생성된 필터 버튼에 이벤트 연결
  const filterButtons = projectFiltersEl.querySelectorAll('.filter-btn');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedLanguage = btn.dataset.lang;
      renderProjectsSection();
    });
  });
};

const renderProjectsSection = () => {
  // 1) 로딩 상태
  if (state.isLoading) {
    projectsGridEl.innerHTML = '';
    projectsStatusEl.innerHTML = `
      <div class="status-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>프로젝트를 불러오는 중입니다...</p>
      </div>
    `;
    return;
  }

  // 2) 에러 상태 (재시도 버튼 포함)
  if (state.errorMessage) {
    projectsGridEl.innerHTML = '';
    projectsStatusEl.innerHTML = `
      <div class="status-box">
        <p>${escapeHTML(state.errorMessage)}</p>
        <button type="button" id="retry-fetch-btn" class="btn btn-primary">다시 시도</button>
      </div>
    `;
    const retryBtn = document.querySelector('#retry-fetch-btn');
    retryBtn.addEventListener('click', fetchGitHubRepos);
    return;
  }

  // 언어별 필터링 (filter 활용)
  const filteredRepos =
    state.selectedLanguage === 'All'
      ? state.repos
      : state.repos.filter((repo) => repo.language === state.selectedLanguage);

  // 3) 빈 상태
  if (filteredRepos.length === 0) {
    projectsGridEl.innerHTML = '';
    projectsStatusEl.innerHTML = `
      <div class="status-box">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
    return;
  }

  // 4) 성공 상태 (구조분해 할당 + map + 템플릿 리터럴)
  projectsStatusEl.innerHTML = '';
  renderLanguageFilters();

  projectsGridEl.innerHTML = filteredRepos
    .map((repo) => {
      const {
        name,
        description,
        html_url: htmlUrl,
        stargazers_count: stars,
        language,
      } = repo;

      return `
        <article class="project-card">
          <div>
            <h3 class="project-title">${escapeHTML(name)}</h3>
            <p class="project-desc">${escapeHTML(description || '설명이 등록되지 않은 저장소입니다.')}</p>
          </div>
          <div class="project-meta">
            <span class="project-badge">${escapeHTML(language || 'ETC')}</span>
            <span>★ ${stars}</span>
            <a href="${escapeHTML(htmlUrl)}" class="project-link" target="_blank" rel="noopener noreferrer">
              GitHub →
            </a>
          </div>
        </article>
      `;
    })
    .join('');
};

const fetchGitHubRepos = async () => {
  state.isLoading = true;
  state.errorMessage = '';
  renderProjectsSection();

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
    );

    if (response.status === 403) {
      throw new Error('GitHub API 요청 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해주세요.');
    }

    if (!response.ok) {
      throw new Error('프로젝트를 불러올 수 없습니다.');
    }

    const data = await response.json();
    // Fork된 저장소를 제외하고 원본 저장소만 최신순 유지
    state.repos = data.filter((repo) => !repo.fork);
    state.selectedLanguage = 'All';
  } catch (error) {
    state.errorMessage = error.message || '프로젝트를 불러올 수 없습니다.';
  } finally {
    state.isLoading = false;
    renderProjectsSection();
  }
};

// ===== 9. 흐름 D: 폼 입력 -> 유효성 상태 변경 -> 에러/성공 메시지 렌더링 =====
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const setFieldError = (inputEl, errorEl, message) => {
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add('invalid');
  } else {
    inputEl.classList.remove('invalid');
  }
};

const validateName = () => {
  const value = nameInput.value.trim();
  if (!value) {
    setFieldError(nameInput, nameErrorEl, '이름을 입력해주세요.');
    return false;
  }
  setFieldError(nameInput, nameErrorEl, '');
  return true;
};

const validateEmail = () => {
  const value = emailInput.value.trim();
  if (!value) {
    setFieldError(emailInput, emailErrorEl, '이메일을 입력해주세요.');
    return false;
  }
  if (!EMAIL_REGEX.test(value)) {
    setFieldError(emailInput, emailErrorEl, '올바른 이메일 형식을 입력해주세요. (예: user@example.com)');
    return false;
  }
  setFieldError(emailInput, emailErrorEl, '');
  return true;
};

const validateMessage = () => {
  const value = messageInput.value.trim();
  if (!value) {
    setFieldError(messageInput, messageErrorEl, '문의 메시지를 입력해주세요.');
    return false;
  }
  setFieldError(messageInput, messageErrorEl, '');
  return true;
};

const handleFormSubmit = (event) => {
  event.preventDefault();
  formStatusEl.textContent = '';
  formStatusEl.classList.remove('success');

  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isMessageValid = validateMessage();

  if (!isNameValid || !isEmailValid || !isMessageValid) {
    return;
  }

  formStatusEl.textContent = `${nameInput.value.trim()}님, 메시지가 성공적으로 전송되었습니다!`;
  formStatusEl.classList.add('success');
  contactForm.reset();
};

// ===== 10. 이벤트 리스너 등록 및 초기화 =====
const initEventListeners = () => {
  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = state.theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
  });

  hamburgerBtn.addEventListener('click', toggleMobileMenu);

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
      closeMobileMenu();
    });
  });

  window.addEventListener('scroll', handleScroll);

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  nameInput.addEventListener('input', validateName);
  emailInput.addEventListener('input', validateEmail);
  messageInput.addEventListener('input', validateMessage);
  contactForm.addEventListener('submit', handleFormSubmit);
};

// 앱 실행
initTheme();
initEventListeners();
handleScroll();
initScrollObserver();
initTypingEffect();
fetchGitHubRepos();
