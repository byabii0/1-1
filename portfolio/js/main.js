// ===== 1. 상수 및 중앙 상태(State) =====
const GITHUB_USERNAME = 'byabii0';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

const HEADER_SCROLL_THRESHOLD = 60;
const SCROLL_TOP_THRESHOLD = 300;
const REVEAL_THRESHOLD = 0.2;

const state = {
  theme: 'light',
  repos: [],
  selectedLanguage: 'All',
  isLoading: false,
  error: null,
  isMenuOpen: false,
  isHeaderScrolled: false,
  showScrollTop: false,
};

// ===== 2. DOM 요소 참조 =====
const headerEl = document.querySelector('#header');
const themeToggleBtn = document.querySelector('#theme-toggle');
const menuToggleBtn = document.querySelector('#menu-toggle');
const navMenuEl = document.querySelector('#nav-menu');
const typingTextEl = document.querySelector('#typing-text');
const scrollTopBtn = document.querySelector('#scroll-top-btn');

const projectFiltersEl = document.querySelector('#project-filters');
const projectsStatusEl = document.querySelector('#projects-status');
const projectsGridEl = document.querySelector('#projects-grid');

const contactFormEl = document.querySelector('#contact-form');
const nameInputEl = document.querySelector('#contact-name');
const emailInputEl = document.querySelector('#contact-email');
const messageInputEl = document.querySelector('#contact-message');
const nameErrorEl = document.querySelector('#name-error');
const emailErrorEl = document.querySelector('#email-error');
const messageErrorEl = document.querySelector('#message-error');
const submitBtnEl = document.querySelector('#submit-btn');
const formStatusEl = document.querySelector('#form-status');

const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

// HTML 특수문자 이스케이프 헬퍼
const escapeHTML = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// ===== 3. 다크 모드 & 시스템 테마 감지 =====
const renderTheme = () => {
  const isDark = state.theme === 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  themeToggleBtn.textContent = isDark ? '☀️' : '🌙';
  themeToggleBtn.setAttribute(
    'aria-label',
    isDark ? '라이트 모드로 전환' : '다크 모드로 전환'
  );
};

const setTheme = (newTheme, persist = true) => {
  state.theme = newTheme;
  if (persist) {
    localStorage.setItem('theme', newTheme);
  }
  renderTheme();
};

const initTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    state.theme = savedTheme;
  } else {
    state.theme = systemDarkQuery.matches ? 'dark' : 'light';
  }
  renderTheme();
};

// ===== 4. 모바일 햄버거 메뉴 (classList.toggle('active') 활용) =====
const toggleMenu = () => {
  const isActive = navMenuEl.classList.toggle('active');
  state.isMenuOpen = isActive;
  menuToggleBtn.setAttribute('aria-expanded', String(isActive));
  menuToggleBtn.setAttribute('aria-label', isActive ? '메뉴 닫기' : '메뉴 열기');

  if (isActive) {
    const firstLink = navMenuEl.querySelector('.nav-link');
    if (firstLink) {
      firstLink.focus();
    }
  }
};

const closeMenu = (returnFocus = false) => {
  navMenuEl.classList.remove('active');
  state.isMenuOpen = false;
  menuToggleBtn.setAttribute('aria-expanded', 'false');
  menuToggleBtn.setAttribute('aria-label', '메뉴 열기');

  if (returnFocus) {
    menuToggleBtn.focus();
  }
};

// ===== 5. 스크롤 상태 업데이트 & UI 렌더링 (60px 헤더 / 300px 탑 버튼) =====
const renderScrollUI = () => {
  if (state.isHeaderScrolled) {
    headerEl.classList.add('scrolled');
  } else {
    headerEl.classList.remove('scrolled');
  }

  if (state.showScrollTop) {
    scrollTopBtn.classList.add('visible');
  } else {
    scrollTopBtn.classList.remove('visible');
  }
};

const handleScroll = () => {
  const currentY = window.scrollY;
  state.isHeaderScrolled = currentY >= HEADER_SCROLL_THRESHOLD;
  state.showScrollTop = currentY >= SCROLL_TOP_THRESHOLD;
  renderScrollUI();
};

// ===== 6. GitHub 프로젝트 조회 및 언어별 필터링 =====
const renderLanguageFilters = () => {
  if (state.isLoading || state.error || state.repos.length === 0) {
    projectFiltersEl.innerHTML = '';
    return;
  }

  const languages = [
    'All',
    ...new Set(state.repos.map((repo) => repo.language).filter(Boolean)),
  ];

  projectFiltersEl.innerHTML = languages
    .map((lang) => {
      const isActive = state.selectedLanguage === lang;
      return `
        <button
          type="button"
          class="filter-btn ${isActive ? 'active' : ''}"
          data-lang="${escapeHTML(lang)}"
          aria-pressed="${isActive}"
        >
          ${escapeHTML(lang)}
        </button>
      `;
    })
    .join('');
};

const renderProjectsSection = () => {
  renderLanguageFilters();

  if (state.isLoading) {
    projectsStatusEl.innerHTML = `
      <div class="loading-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>로딩 중...</p>
      </div>
    `;
    projectsGridEl.innerHTML = '';
    return;
  }

  if (state.error) {
    projectsStatusEl.innerHTML = `
      <div class="error-box">
        <p>프로젝트를 불러올 수 없습니다. (${escapeHTML(state.error)})</p>
        <button type="button" id="retry-fetch-btn" class="btn btn-outline">
          다시 시도
        </button>
      </div>
    `;
    projectsGridEl.innerHTML = '';
    return;
  }

  projectsStatusEl.innerHTML = '';

  const filteredRepos =
    state.selectedLanguage === 'All'
      ? state.repos
      : state.repos.filter((repo) => repo.language === state.selectedLanguage);

  if (filteredRepos.length === 0) {
    projectsStatusEl.innerHTML = '<p>표시할 프로젝트가 없습니다.</p>';
    projectsGridEl.innerHTML = '';
    return;
  }

  projectsGridEl.innerHTML = filteredRepos
    .map((repo) => {
      const { name, description, language, html_url, stargazers_count } = repo;
      return `
        <article class="project-card">
          <div>
            <h3>${escapeHTML(name)}</h3>
            <p>${escapeHTML(description || '설명이 등록되지 않은 저장소입니다.')}</p>
          </div>
          <div class="project-meta">
            <div class="project-stats">
              <span class="lang-badge">${escapeHTML(language || 'Etc')}</span>
              <span class="star-count">★ ${Number(stargazers_count)}</span>
            </div>
            <a
              href="${escapeHTML(html_url)}"
              class="repo-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub &rarr;
            </a>
          </div>
        </article>
      `;
    })
    .join('');
};

const fetchGitHubRepos = async () => {
  state.isLoading = true;
  state.error = null;
  renderProjectsSection();

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
    );

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('GitHub API 요청 한도 초과 (HTTP 403)');
      }
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    state.repos = data.filter((repo) => !repo.fork);
  } catch (error) {
    console.error('[GitHub API Fetch Error]', error);
    state.error = error.message || '네트워크 연결 오류';
  } finally {
    state.isLoading = false;
    renderProjectsSection();
  }
};

// ===== 7. Contact 폼 검증 및 Formspree 실제 전송 =====
const validateName = () => {
  const value = nameInputEl.value.trim();
  if (!value) {
    nameErrorEl.textContent = '이름을 입력해 주세요.';
    return false;
  }
  nameErrorEl.textContent = '';
  return true;
};

const validateEmail = () => {
  const value = emailInputEl.value.trim();
  if (!value) {
    emailErrorEl.textContent = '이메일을 입력해 주세요.';
    return false;
  }
  if (!EMAIL_REGEX.test(value)) {
    emailErrorEl.textContent = '올바른 이메일 형식(예: user@example.com)을 입력해 주세요.';
    return false;
  }
  emailErrorEl.textContent = '';
  return true;
};

const validateMessage = () => {
  const value = messageInputEl.value.trim();
  if (value.length < 5) {
    messageErrorEl.textContent = '메시지를 5자 이상 입력해 주세요.';
    return false;
  }
  messageErrorEl.textContent = '';
  return true;
};

const handleFormSubmit = async (event) => {
  event.preventDefault();
  formStatusEl.textContent = '';
  formStatusEl.className = 'form-status';

  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isMessageValid = validateMessage();

  if (!isNameValid || !isEmailValid || !isMessageValid) {
    return;
  }

  if (FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID')) {
    formStatusEl.textContent =
      '메시지 검증이 완료되었습니다. (실제 발송을 위해 YOUR_FORM_ID를 설정해 주세요.)';
    formStatusEl.classList.add('success');
    contactFormEl.reset();
    return;
  }

  submitBtnEl.disabled = true;
  submitBtnEl.textContent = '전송 중...';

  try {
    const formData = new FormData(contactFormEl);
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error('메일 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    }

    contactFormEl.reset();
    formStatusEl.textContent = '메시지가 성공적으로 전송되었습니다!';
    formStatusEl.classList.add('success');
  } catch (error) {
    console.error('[Form Submit Error]', error);
    formStatusEl.textContent = error.message;
    formStatusEl.classList.add('error');
  } finally {
    submitBtnEl.disabled = false;
    submitBtnEl.textContent = '메시지 보내기';
  }
};

// ===== 8. 보너스: Hero 타이핑 애니메이션 =====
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

// ===== 9. 스크롤 등장 애니메이션 (threshold: 0.2) =====
const initScrollReveal = () => {
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: REVEAL_THRESHOLD }
  );

  revealEls.forEach((el) => observer.observe(el));
};

// ===== 10. 이벤트 리스너 1회 등록 및 이벤트 위임 =====
const initEventListeners = () => {
  // 다크 모드 토글 및 시스템 테마 감지
  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme, true);
  });

  systemDarkQuery.addEventListener('change', (event) => {
    if (!localStorage.getItem('theme')) {
      setTheme(event.matches ? 'dark' : 'light', false);
    }
  });

  // 모바일 햄버거 메뉴 토글 및 닫기
  menuToggleBtn.addEventListener('click', toggleMenu);

  navMenuEl.addEventListener('click', (event) => {
    if (event.target.closest('.nav-link')) {
      closeMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.isMenuOpen) {
      closeMenu(true);
    }
  });

  // 스크롤 감지 (네비게이션 60px 스타일 변경 & 스크롤 탑 버튼 300px 노출)
  window.addEventListener('scroll', handleScroll, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 이벤트 위임: 언어 필터 버튼 및 에러 재시도 버튼
  projectFiltersEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.filter-btn');
    if (!btn) return;

    state.selectedLanguage = btn.dataset.lang;
    renderProjectsSection();
  });

  projectsStatusEl.addEventListener('click', (event) => {
    if (event.target.closest('#retry-fetch-btn')) {
      fetchGitHubRepos();
    }
  });

  // Contact 폼 실시간 입력 검증 및 제출
  nameInputEl.addEventListener('input', validateName);
  emailInputEl.addEventListener('input', validateEmail);
  messageInputEl.addEventListener('input', validateMessage);
  contactFormEl.addEventListener('submit', handleFormSubmit);
};

// ===== 11. 앱 초기화 =====
const init = () => {
  initTheme();
  initEventListeners();
  handleScroll();
  initTypingEffect();
  initScrollReveal();
  fetchGitHubRepos();
};

init();
